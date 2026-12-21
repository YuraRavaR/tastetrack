import { expect, test } from "../support/ui/fixtures";
import type { Ui } from "../support/ui/Ui";

// A film neither the TMDB fake nor the real TMDB knows, so only the User's own copy is found.
const wedding = "Весілля Олени та Тараса";

// Adds the wedding from Search with its title alone.
async function addWeddingByTitle({ searchPage }: Ui) {
  await searchPage.goto();
  await searchPage.search("весілля олени");
  await searchPage.addManuallyButton.click();
  const adding = searchPage.addManuallyDialog;
  await adding.titleInput.fill(wedding);
  await adding.addButton.click();
}

test("a User adds a film search doesn't find, logs it, edits it, and deletes it with its Log Entry", async ({
  page,
  loggedInUi: ui,
}) => {
  const { searchPage, libraryPage, mediaItemPage } = ui;
  await searchPage.goto();
  await searchPage.search("весілля олени");
  await expect(searchPage.noResultsMessage).toBeVisible();

  // Adding it manually starts from the query.
  await searchPage.addManuallyButton.click();
  const adding = searchPage.addManuallyDialog;
  await expect(adding.titleInput).toHaveValue("весілля олени");
  await adding.titleInput.fill(wedding);
  await adding.yearInput.fill("2019");
  await adding.minutesInput.fill("95");
  await adding.genreCheckbox("Documentary").check();
  await adding.addButton.click();

  await expect(adding.root).toBeHidden();
  await expect(
    searchPage.toast.message(`Added ${wedding} (2019). Only you can see it.`),
  ).toBeVisible();
  const film = searchPage.searchResults.result(`${wedding} (2019)`);
  await expect(film.addedByYouLabel).toBeVisible();

  // It is planned and logged like any film.
  await film.wantToWatchButton.click();
  await expect(film.onWatchlistButton).toBeVisible();
  await film.markWatchedButton.click();
  const logging = searchPage.logEntryDialog(wedding);
  await logging.rate("5 stars");
  await logging.save();
  await expect(film.itemHistoryLink("5 · 1 viewing")).toBeVisible();

  // A later search finds it in Saved, and only there.
  await page.reload();
  await searchPage.search("олени");
  await expect(searchPage.userMediaItems.film(wedding).root).toContainText("5 · Watched");
  // "Can't find it?" shows once the search is done.
  await expect(searchPage.addManuallyButton).toBeVisible();
  await expect(searchPage.searchResults.resultWithText(wedding).root).toHaveCount(0);

  // Its page, reached from Watched, edits it.
  await searchPage.mainNav.link("Saved").click();
  await ui.savedPage.tile("Films").link.click();
  await libraryPage.tab("Watched").click();
  await libraryPage.poster("Watched", wedding).link.click();
  await expect(mediaItemPage.text("You added this film manually.")).toBeVisible();
  await expect(mediaItemPage.text("95 min · Documentary")).toBeVisible();
  await mediaItemPage.editFilmButton.click();
  const editing = mediaItemPage.editMediaItemDialog(`${wedding} (2019)`);
  await expect(editing.minutesInput).toHaveValue("95");
  await expect(editing.genreCheckbox("Documentary")).toBeChecked();
  await editing.originalTitleInput.fill("Olena and Taras's wedding");
  await editing.saveButton.click();
  const renamed = `${wedding} (Olena and Taras's wedding, 2019)`;
  await expect(mediaItemPage.heading).toContainText(renamed);

  // Deleting it says what goes with it, then leads to Watched, where it is gone.
  await mediaItemPage.deleteFilmButton.click();
  const confirm = mediaItemPage.deleteMediaItemDialog(renamed);
  await expect(confirm.root).toContainText("Your Log Entry for it will be deleted.");
  await expect(confirm.root).toContainText(
    "It isn't on your Watchlist or in any of your Collections.",
  );
  await confirm.confirm("Delete");
  await expect(page).toHaveURL(libraryPage.path("Watched"));
  await expect(libraryPage.tab("Watched")).toHaveAccessibleName("Watched 0");
});

test("adding a film with the same title and year again warns first, then adds it anyway", async ({
  ui,
  loggedInApi: api,
}) => {
  const created = await api.catalog.addManualMediaItem({
    mediaType: "film",
    title: wedding,
    year: 2019,
  });
  expect(created.status()).toBe(201);
  const { searchPage } = ui;
  const result = searchPage.searchResults.result(`${wedding} (2019)`);
  await searchPage.goto();
  await searchPage.search("весілля олени");
  await expect(result.root).toHaveCount(1);

  await searchPage.addManuallyButton.click();
  const adding = searchPage.addManuallyDialog;
  await adding.titleInput.fill(wedding);
  await adding.yearInput.fill("2019");
  await adding.addButton.click();

  await expect(adding.errorMessage).toHaveText(
    "You've already added a film with this title and year. Add another one anyway?",
  );
  await adding.addAnywayButton.click();
  await expect(adding.root).toBeHidden();
  await expect(result.root).toHaveCount(2);
});

test("a thumbnail without a poster shows no caption, and the film's banner does", async ({
  loggedInUi: ui,
}) => {
  await addWeddingByTitle(ui);
  const result = ui.searchPage.searchResults.result(wedding);

  await expect(result.noPosterPlaceholder).toHaveText("");
  await result.filmLink(wedding).click();

  await expect(ui.mediaItemPage.noPosterPlaceholder).toHaveText(/\S/);
});

test("a film added manually but never logged or planned is still reached from search, to delete it", async ({
  loggedInUi: ui,
}) => {
  await addWeddingByTitle(ui);
  const { searchPage, mediaItemPage } = ui;

  await searchPage.searchResults.result(wedding).filmLink(wedding).click();

  await expect(mediaItemPage.emptyHistoryMessage).toBeVisible();
  await mediaItemPage.deleteFilmButton.click();
  const confirm = mediaItemPage.deleteMediaItemDialog(wedding);
  await expect(confirm.root).toContainText("You have no Log Entries for it.");
  await confirm.confirm("Delete");
  await searchPage.goto();
  await searchPage.search("весілля олени");
  await expect(searchPage.noResultsMessage).toBeVisible();
});
