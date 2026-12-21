import type { Page } from "@playwright/test";
import type { NewLogEntryRequest } from "@shared/api";
import type { ApiClient } from "../support/api/ApiClient";
import { alien } from "../support/scenarios/films";
import type { LogEntryDialog } from "../support/ui/components/LogEntryDialog";
import { expect, test } from "../support/ui/fixtures";
import type { Ui } from "../support/ui/Ui";

// Locally the Worker calls a TMDB fake; on staging, the real TMDB. Both know Alien.

test("a User marks a search result Watched, rates it and finds the viewing on the film's page", async ({
  loggedInUi: ui,
}) => {
  const { searchPage, mediaItemPage } = ui;
  await searchPage.goto();
  await searchPage.search("alien");
  const alien = searchPage.searchResults.result("Alien (1979)");

  await alien.markWatchedButton.click();
  const dialog = searchPage.logEntryDialog("Alien");
  await dialog.rate("4.5 stars");
  await dialog.reviewInput.fill("Still terrifying.");
  await dialog.save();

  await expect(dialog.root).toBeHidden();
  await alien.itemHistoryLink("4.5 · 1 viewing").click();
  await expect(mediaItemPage.heading).toHaveText(/^Alien \(1979\)/);
  await expect(mediaItemPage.heading).toContainText("Чужий");
  await expect(mediaItemPage.historyRows).toHaveCount(1);
  const viewing = mediaItemPage.historyRow(0);
  await expect(viewing.ratingStars("4.5 stars")).toBeVisible();
  await expect(viewing.text("Still terrifying.")).toBeVisible();
});

// Opens the dialog for Alien from search, with the browser's clock on a day the Worker accepts.
async function openWatchedDialog(page: Page, { searchPage }: Ui) {
  await page.clock.setFixedTime(new Date("2026-03-15T12:00:00"));
  await searchPage.goto();
  await searchPage.search("alien");
  await searchPage.searchResults.result("Alien (1979)").markWatchedButton.click();
  return searchPage.logEntryDialog("Alien");
}

// Saves the dialog with a Rating of 3, and opens the film's page, where the new entry is the only
// one in Viewings.
async function saveRatedEntry({ searchPage, mediaItemPage }: Ui, dialog: LogEntryDialog) {
  await dialog.rate("3 stars");
  await dialog.save();
  await expect(dialog.root).toBeHidden();
  await searchPage.searchResults.result("Alien (1979)").itemHistoryLink("3 · 1 viewing").click();
  await expect(mediaItemPage.historyRows).toHaveCount(1);
  return mediaItemPage.historyRow(0);
}

test("a new Log Entry is dated today unless the User says otherwise", async ({
  page,
  loggedInUi: ui,
}) => {
  const dialog = await openWatchedDialog(page, ui);

  await expect(dialog.dateChip("Today")).toHaveAttribute("aria-pressed", "true");
  await expect(dialog.dateInput).toHaveCount(0);

  const entry = await saveRatedEntry(ui, dialog);
  await expect(entry.text("Mar 15, 2026")).toBeVisible();
});

test("Yesterday dates a Log Entry the day before", async ({ page, loggedInUi: ui }) => {
  const dialog = await openWatchedDialog(page, ui);

  await dialog.dateChip("Yesterday").click();

  const entry = await saveRatedEntry(ui, dialog);
  await expect(entry.text("Mar 14, 2026")).toBeVisible();
});

test("Other date saves the date in its field, bounded by 1900 and today", async ({
  page,
  loggedInUi: ui,
}) => {
  const dialog = await openWatchedDialog(page, ui);

  await dialog.dateChip("Other date").click();
  await expect(dialog.dateInput).toHaveAttribute("min", "1900-01-01");
  await expect(dialog.dateInput).toHaveAttribute("max", "2026-03-15");
  await dialog.dateInput.fill("2001-09-15");

  const entry = await saveRatedEntry(ui, dialog);
  await expect(entry.text("Sep 15, 2001")).toBeVisible();
});

test("Other date with an empty field asks for a date", async ({ page, loggedInUi: ui }) => {
  const dialog = await openWatchedDialog(page, ui);

  await dialog.rate("3 stars");
  await dialog.dateChip("Other date").click();
  await dialog.save();
  await expect(dialog.dateError).toBeVisible();

  await dialog.dateChip("Today").click();
  await expect(dialog.dateError).toBeHidden();
});

test("No date saves an undated Log Entry", async ({ page, loggedInUi: ui }) => {
  const dialog = await openWatchedDialog(page, ui);

  await dialog.dateChip("No date").click();

  const entry = await saveRatedEntry(ui, dialog);
  await expect(entry.text("No date")).toBeVisible();
});

test("a Rating is required, and Rewatch is kept", async ({ page, loggedInUi: ui }) => {
  const dialog = await openWatchedDialog(page, ui);

  await dialog.revisitSwitch.check();
  await dialog.save();
  await expect(dialog.errorMessage).toHaveText("Choose a Rating.");

  const entry = await saveRatedEntry(ui, dialog);
  await expect(entry.ratingStars("3 stars")).toBeVisible();
  await expect(entry.revisitBadge).toBeVisible();
});

test("the dialog shows the film, and its Rating as a number", async ({ page, loggedInUi: ui }) => {
  const dialog = await openWatchedDialog(page, ui);

  await expect(dialog.root).toHaveAccessibleDescription("1979");
  await expect(dialog.shownRating("–")).toBeVisible();
  await dialog.rate("4.5 stars");
  await expect(dialog.shownRating("4.5")).toBeVisible();
  await expect(dialog.watchlistNote).toHaveCount(0);
});

test("Close, Cancel and Esc close the dialog without saving", async ({ page, loggedInUi: ui }) => {
  const dialog = await openWatchedDialog(page, ui);
  const alien = ui.searchPage.searchResults.result("Alien (1979)");

  await dialog.rate("3 stars");
  await dialog.closeButton.click();
  await expect(dialog.root).toBeHidden();

  await alien.markWatchedButton.click();
  await dialog.cancelButton.click();
  await expect(dialog.root).toBeHidden();

  await alien.markWatchedButton.click();
  await page.keyboard.press("Escape");
  await expect(dialog.root).toBeHidden();
  await expect(alien.watchedAgainButton).toHaveCount(0);
});

// Logs Alien through the API, which is quicker than the dialog and not what these tests are about.
async function logAlien(api: ApiClient, entries: Omit<NewLogEntryRequest, "mediaItemId">[]) {
  const { id: mediaItemId } = await alien(api);
  for (const entry of entries) {
    const response = await api.log.createLogEntry({ mediaItemId, ...entry });
    expect(response.status()).toBe(201);
  }
  return mediaItemId;
}

// Opens the Item History of the film logAlien logged, from its poster in Watched.
async function openAlienFromWatched({ libraryPage, mediaItemPage }: Ui) {
  await libraryPage.goto("Watched");
  await libraryPage.poster("Watched", "Alien").link.click();
  await expect(mediaItemPage.heading).toHaveText(/^Alien \(1979\)/);
}

test("a User opens a film's Item History from Watched, edits an entry and deletes entries", {
  tag: "@smoke",
}, async ({ ui, loggedInApi: api }) => {
  await logAlien(api, [
    { rating: 3, date: "2001-09-15", review: "First time." },
    { rating: 4.5, date: "2026-10-01" },
  ]);
  await openAlienFromWatched(ui);
  const { mediaItemPage } = ui;
  const { stats, historyRows: viewings, deleteEntryDialog: confirm } = mediaItemPage;

  await expect(stats).toHaveText(["2 times", "4.5", "Sep 15, 2001"]);
  await expect(viewings.first()).toContainText("Oct 1, 2026");

  // Moving the 2001 entry after the other makes it newest, and its Rating current.
  await mediaItemPage.chooseEntryAction("Sep 15, 2001", "Edit");
  const editing = mediaItemPage.logEntryDialog("Edit your entry for Alien");
  await expect(editing.ratingRadio("3 stars")).toBeChecked();
  await expect(editing.reviewInput).toHaveValue("First time.");
  await editing.dateInput.fill("2026-10-02");
  await editing.save();
  await expect(editing.root).toBeHidden();
  await expect(viewings.first()).toContainText("Oct 2, 2026");
  await expect(viewings.last()).toContainText("Oct 1, 2026");
  await expect(stats).toHaveText(["2 times", "3", "Oct 1, 2026"]);

  // Deleting asks first, and cancelling keeps the entry.
  await mediaItemPage.chooseEntryAction("Oct 2, 2026", "Delete");
  await confirm.cancel();
  await expect(confirm.root).toBeHidden();
  await expect(viewings).toHaveCount(2);
  await mediaItemPage.chooseEntryAction("Oct 2, 2026", "Delete");
  await confirm.confirm("Delete");
  await expect(confirm.root).toBeHidden();
  await expect(viewings).toHaveCount(1);
  await expect(stats).toHaveText(["Once", "4.5", "Oct 1, 2026"]);

  // Deleting the only entry leaves the film not watched, with no tiles.
  await mediaItemPage.chooseEntryAction("Oct 1, 2026", "Delete");
  await confirm.confirm("Delete");
  await expect(mediaItemPage.emptyHistoryMessage).toBeVisible();
  await expect(viewings).toHaveCount(0);
  await expect(stats).toHaveCount(0);
});

test("the tiles name a film watched once, and a dash stands in for a date none has", async ({
  ui,
  loggedInApi: api,
}) => {
  await logAlien(api, [{ rating: 3.5 }]);
  await openAlienFromWatched(ui);
  const { mediaItemPage } = ui;

  await expect(mediaItemPage.statNames).toHaveText(["Watched", "Your rating", "First watched"]);
  await expect(mediaItemPage.stats).toHaveText(["Once", "3.5", "–"]);
  await expect(mediaItemPage.statImage("3.5 stars")).toBeVisible();
  await expect(mediaItemPage.statImage("No date")).toBeVisible();
});

test("Viewings lists the newest first, with undated entries at the bottom", async ({
  ui,
  loggedInApi: api,
}) => {
  await logAlien(api, [
    { rating: 2, date: "2019-03-02", review: "Too slow for me." },
    { rating: 3 },
    { rating: 4, date: "2026-10-11", revisit: true },
  ]);
  await openAlienFromWatched(ui);
  const { mediaItemPage } = ui;
  const { historyRows: viewings } = mediaItemPage;

  await expect(mediaItemPage.historyHeading).toBeVisible();
  await expect(viewings).toHaveCount(3);
  await expect(viewings.nth(0)).toContainText("Oct 11, 2026");
  await expect(mediaItemPage.historyRow(0).revisitBadge).toBeVisible();
  await expect(viewings.nth(1)).toContainText("Mar 2, 2019");
  await expect(mediaItemPage.historyRow(1).ratingStars("2 stars")).toBeVisible();
  await expect(mediaItemPage.historyRow(1).text("Too slow for me.")).toBeVisible();
  await expect(viewings.nth(2)).toContainText("No date");
  await expect(mediaItemPage.historyRow(2).actionsButton("No date")).toBeVisible();

  // The display order changes nothing else: the Current Rating is still the last in Log Order.
  await expect(mediaItemPage.stats).toHaveText(["3 times", "4", "Mar 2, 2019"]);
});

test('the "⋯" menu holds Edit, a separator and Delete, and the page works after it', async ({
  ui,
  loggedInApi: api,
}) => {
  await logAlien(api, [{ rating: 3, date: "2001-09-15" }]);
  await openAlienFromWatched(ui);
  const { mediaItemPage } = ui;
  const menu = mediaItemPage.entryActionsMenu;

  await mediaItemPage.entryActionsButton("Sep 15, 2001").click();
  await expect(menu.items).toHaveText(["Edit", "Delete"]);
  await expect(menu.separator).toBeVisible();

  // A dialog opened from the menu hands the page back when it closes.
  await menu.item("Edit").click();
  const editing = mediaItemPage.logEntryDialog("Edit your entry for Alien");
  await editing.cancelButton.click();
  await expect(editing.root).toBeHidden();
  await mediaItemPage.addToListButton.click();
  await expect(mediaItemPage.mediaItemListsDialog("Alien (1979)").root).toBeVisible();
});

test("Rewatch is on when the film is already in the Log, and can be turned off", async ({
  loggedInUi: ui,
}) => {
  const { searchPage, mediaItemPage } = ui;
  await searchPage.goto();
  await searchPage.search("alien");
  const alien = searchPage.searchResults.result("Alien (1979)");
  const dialog = searchPage.logEntryDialog("Alien");
  const revisit = dialog.revisitSwitch;

  await alien.markWatchedButton.click();
  await expect(revisit).not.toBeChecked();
  await dialog.rate("4 stars");
  await dialog.save();
  await expect(dialog.root).toBeHidden();

  await alien.watchedAgainButton.click();
  await expect(revisit).toBeChecked();
  await revisit.uncheck();
  await dialog.rate("5 stars");
  await dialog.save();
  await expect(dialog.root).toBeHidden();

  await alien.itemHistoryLink("5 · 2 viewings").click();
  await expect(mediaItemPage.historyRows).toHaveCount(2);
  await expect(mediaItemPage.historyRow(0).revisitBadge).toHaveCount(0);
  await expect(mediaItemPage.historyRow(1).revisitBadge).toHaveCount(0);
});

test("editing opens on the chip that matches the entry's date", async ({
  page,
  ui,
  loggedInApi: api,
}) => {
  await page.clock.setFixedTime(new Date("2026-03-15T12:00:00"));
  const id = await logAlien(api, [
    { rating: 1, date: "2026-03-15" },
    { rating: 2, date: "2026-03-14" },
    { rating: 3 },
    { rating: 4, date: "2001-09-15" },
  ]);
  const { mediaItemPage } = ui;
  await mediaItemPage.goto(id);
  const editing = mediaItemPage.logEntryDialog("Edit your entry for Alien");

  for (const [row, chip] of [
    ["Mar 15, 2026", "Today"],
    ["Mar 14, 2026", "Yesterday"],
    ["No date", "No date"],
    ["Sep 15, 2001", "Other date"],
  ] as const) {
    await mediaItemPage.chooseEntryAction(row, "Edit");
    await expect(editing.dateChip(chip)).toHaveAttribute("aria-pressed", "true");
    await expect(editing.pressedDateChips).toHaveCount(1);
    if (chip === "Other date") {
      await expect(editing.dateInput).toHaveValue("2001-09-15");
    }
    await editing.cancelButton.click();
    await expect(editing.root).toBeHidden();
  }
});

test("Delete in the edit dialog asks first, then removes the entry", async ({
  ui,
  loggedInApi: api,
}) => {
  const id = await logAlien(api, [
    { rating: 3, date: "2001-09-15" },
    { rating: 4, date: "2019-03-02" },
  ]);
  const { mediaItemPage } = ui;
  const confirm = mediaItemPage.deleteEntryDialog;
  await mediaItemPage.goto(id);

  await mediaItemPage.chooseEntryAction("Sep 15, 2001", "Edit");
  const editing = mediaItemPage.logEntryDialog("Edit your entry for Alien");
  await editing.deleteButton.click();
  await expect(editing.root).toBeHidden();
  await confirm.confirm("Delete");

  await expect(confirm.root).toBeHidden();
  await expect(mediaItemPage.entryActionsButton("Sep 15, 2001")).toHaveCount(0);
  // The page is usable again once both dialogs have closed.
  await mediaItemPage.entryActionsButton("Mar 2, 2019").click();
  await expect(mediaItemPage.entryActionsMenu.item("Edit")).toBeVisible();
});
