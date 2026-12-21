import type { Locator } from "@playwright/test";
import { expectBody } from "../support/api/responses";
import { alien, aliens } from "../support/scenarios/films";
import { expect, test } from "../support/ui/fixtures";

// Locally the Worker calls a TMDB fake; on staging, the real TMDB. Both know Alien and Aliens.

test("a User makes a List, adds a film and shares it, and someone logged out opens its Share Link", {
  tag: "@smoke",
}, async ({ page, ui, api, loggedInUser: owner, visitorPage, visitorUi }) => {
  // The owner's Rating, which a shared List never shows.
  const logged = api.log.createLogEntry({
    mediaItemId: (await alien(api)).id,
    rating: 4.5,
    review: "My secret.",
  });
  expect((await logged).status()).toBe(201);

  const { listsPage, listPage } = ui;
  await listsPage.goto();
  await listsPage.newListButton.click();
  const { newListDialog } = listsPage;
  await newListDialog.nameInput.fill("Space horror");
  await newListDialog.descriptionInput.fill("Lights off.");
  await newListDialog.createButton.click();
  await expect(listPage.heading("Space horror")).toBeVisible();
  await listPage.addFilm("Space horror", "alien", "Alien (1979)");
  await expect(listPage.items("Space horror")).toHaveCount(1);

  const shareLinkDialog = listPage.shareLinkDialog("Space horror");
  await listPage.act("Share");
  await expect(shareLinkDialog.root).toHaveAccessibleName("Share Space horror");
  await shareLinkDialog.share();
  // The link is on the app's own origin.
  const origin = new URL(page.url()).origin;
  await expect(shareLinkDialog.root).toHaveAccessibleName("Shared by link");
  await expect(shareLinkDialog.linkField).toHaveValue(/\/s\/[A-Za-z0-9_-]{22,}$/);
  const url = await shareLinkDialog.readLink();
  expect(url.startsWith(`${origin}/s/`)).toBe(true);
  await shareLinkDialog.closeButton.click();
  await expect(listPage.text("Shared by link")).toBeVisible();

  // Someone with no session opens the link.
  const { sharedPage } = visitorUi;
  await visitorUi.goto(url);
  await expect(visitorPage).toHaveTitle("Space horror · TasteTrack");
  await expect(sharedPage.text("Film collection")).toBeVisible();
  await expect(sharedPage.heading("Space horror")).toBeVisible();
  await expect(sharedPage.text("Lights off.")).toBeVisible();
  await expect(sharedPage.text(`Shared by ${owner.username} · 1 film`)).toBeVisible();
  const items = sharedPage.items("Space horror");
  await expect(items).toHaveCount(1);
  await expect(items.first()).toContainText("Alien");
  await expect(items.first()).toContainText("1979");
  await expect(sharedPage.list("Space horror").getByRole("link")).toHaveCount(0);
  await expect(sharedPage.text("My secret.")).toHaveCount(0);
  await expect(sharedPage.inviteLine).toBeVisible();
  // Logged out: the app name and a way to log in, and no sections.
  await expect(sharedPage.header.links).toHaveText(["TasteTrack", "Log in"]);
  await expect(sharedPage.header.accountMenu.button).toHaveCount(0);
  await expect(sharedPage.navigations).toHaveCount(0);

  // The owner stops sharing, once asked; the link stops working.
  await listPage.act("Share Link");
  await shareLinkDialog.stopSharing();
  await expect(shareLinkDialog.shareButton).toBeVisible();
  await visitorPage.reload();
  await expect(sharedPage.notSharedHeading).toBeVisible();
  await expect(sharedPage.text("Space horror")).toHaveCount(0);
  // The invite line, and no button to log in: the header has the link.
  await expect(sharedPage.inviteLine).toBeVisible();
  await expect(sharedPage.main.getByRole("link")).toHaveCount(0);
  await expect(sharedPage.header.logInLink).toBeVisible();
});

test("a new Share Link replaces the old one, once asked", async ({
  ui,
  loggedInApi: api,
  visitorUi,
}) => {
  const { list } = await expectBody(
    api.lists.createList({ name: "Space horror", mediaType: "film" }),
    201,
  );
  const added = await api.lists.addListItem(list.id, { mediaItemId: (await alien(api)).id });
  expect(added.status()).toBe(201);
  const { shareLink } = await expectBody(api.lists.createShareLink(list.id), 201);

  const { listPage } = ui;
  const shareLinkDialog = listPage.shareLinkDialog("Space horror");
  await listPage.goto(list.id);
  await listPage.act("Share Link");
  await expect(shareLinkDialog.linkField).toHaveValue(shareLink.url);

  // Cancel keeps the link.
  await shareLinkDialog.newLinkButton.click();
  const question = shareLinkDialog.confirmation("Make a new link?");
  await expect(question.root).toContainText("Anyone you sent it to will need the new one.");
  await expect(shareLinkDialog.linkField).toBeHidden();
  await question.cancel();
  await expect(shareLinkDialog.linkField).toHaveValue(shareLink.url);

  await shareLinkDialog.makeNewLink();
  await expect(shareLinkDialog.linkField).not.toHaveValue(shareLink.url);
  const newUrl = await shareLinkDialog.readLink();

  const { sharedPage } = visitorUi;
  await visitorUi.goto(newUrl);
  await expect(sharedPage.heading("Space horror")).toBeVisible();
  await expect(sharedPage.list("Space horror")).toContainText("Alien");
  await visitorUi.goto(shareLink.url);
  await expect(sharedPage.notSharedHeading).toBeVisible();
});

test("without a share sheet the dialog offers only Copy link, which puts the Share Link on the clipboard", async ({
  page,
  context,
  ui,
  loggedInApi: api,
}) => {
  // Most desktop browsers have no navigator.share.
  await page.addInitScript(() => Reflect.deleteProperty(Navigator.prototype, "share"));
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const { list } = await expectBody(
    api.lists.createList({ name: "Space horror", mediaType: "film" }),
    201,
  );
  const { shareLink } = await expectBody(api.lists.createShareLink(list.id), 201);

  const { listPage } = ui;
  const shareLinkDialog = listPage.shareLinkDialog("Space horror");
  await listPage.goto(list.id);
  await listPage.act("Share Link");
  await expect(shareLinkDialog.copyButton).toHaveText("Copy link");
  await expect(shareLinkDialog.sendLinkButton).toHaveCount(0);
  await shareLinkDialog.copyButton.click();
  await expect(shareLinkDialog.copyButton).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(shareLink.url);
});

test("an unknown Share Link says the Collection isn't shared any more", async ({ visitorUi }) => {
  const { sharedPage } = visitorUi;
  await sharedPage.goto("no-such-link");

  await expect(sharedPage.notSharedHeading).toBeVisible();
  await expect(sharedPage.inviteLine).toBeVisible();
  await expect(sharedPage.main.getByRole("link")).toHaveCount(0);
});

test("someone logs in from a Share Link and comes back to it, where posters open their films", async ({
  page,
  ui,
  registeredUser,
  otherUserClient: owner,
}) => {
  const { list } = await expectBody(
    owner.lists.createList({ name: "Space horror", mediaType: "film" }),
    201,
  );
  const alienItem = await alien(owner);
  const added = await owner.lists.addListItem(list.id, { mediaItemId: alienItem.id });
  expect(added.status()).toBe(201);
  const { shareLink } = await expectBody(owner.lists.createShareLink(list.id), 201);

  const { sharedPage, loginPage, mediaItemPage } = ui;
  await sharedPage.goto(shareLink.token);
  await sharedPage.header.logInLink.click();
  await expect(page).toHaveURL(loginPage.path());
  // Back without a page load, the tab drops "Log in" while the List loads, then names it.
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(`**/api/shared-lists/${shareLink.token}`, async (route) => {
    await held;
    await route.continue();
  });
  await loginPage.logIn(registeredUser);

  await expect(page).toHaveURL(sharedPage.path(shareLink.token));
  await expect(page).toHaveTitle("TasteTrack");
  release();
  await expect(sharedPage.film("Space horror", "Alien").root).toBeVisible();
  await expect(page).toHaveTitle("Space horror · TasteTrack");
  await expect(sharedPage.mainNav.links).toHaveText(["Saved", "Collections", "Search"]);
  await expect(sharedPage.header.accountMenu.button).toBeVisible();
  await expect(sharedPage.header.logInLink).toHaveCount(0);
  await expect(sharedPage.inviteLine).toHaveCount(0);

  // Logged in, a poster opens its film's page.
  await sharedPage.film("Space horror", "Alien").links.click();
  await expect(page).toHaveURL(mediaItemPage.path(alienItem.id));
});

// A long Note, past three lines on a phone.
const longNote =
  "Start here, with the lights off and the phone in another room. The first hour is slow on " +
  "purpose: the crew wake, eat, joke and answer a signal nobody understands. By the time the " +
  "egg chamber opens you know every face, which is what makes the rest of it hurt.";

test.describe("on a phone", () => {
  test.use({ viewport: { width: 402, height: 874 } });

  test("a long Note is cut at three lines, and More and Less open and cut it", async ({
    loggedInApi: api,
    visitorUi,
  }) => {
    const { list } = await expectBody(
      api.lists.createList({ name: "Space horror", mediaType: "film" }),
      201,
    );
    for (const [film, note] of [
      [await alien(api), longNote],
      [await aliens(api), "Then this."],
    ] as const) {
      const added = await api.lists.addListItem(list.id, { mediaItemId: film.id, note });
      expect(added.status()).toBe(201);
    }
    const { shareLink } = await expectBody(api.lists.createShareLink(list.id), 201);

    const { sharedPage } = visitorUi;
    await sharedPage.goto(shareLink.token);
    const alienFilm = sharedPage.film("Space horror", "Alien");
    const aliensFilm = sharedPage.film("Space horror", "Aliens");

    // A short Note is all there, and no button.
    await expect(aliensFilm.note("Then this.")).toBeVisible();
    await expect(aliensFilm.buttons).toHaveCount(0);

    await expect(alienFilm.moreButton).toContainText("More");
    const cutHeight = await heightOf(alienFilm.moreButton);
    await alienFilm.moreButton.click();
    await expect(alienFilm.lessButton).toContainText("Less");
    expect(await heightOf(alienFilm.lessButton)).toBeGreaterThan(cutHeight);

    await alienFilm.lessButton.click();
    await expect(alienFilm.moreButton).toBeVisible();
    expect(await heightOf(alienFilm.moreButton)).toBe(cutHeight);
    // The posters lead nowhere.
    await expect(alienFilm.links).toHaveCount(0);
  });

  test("Send link opens the share sheet with the List's name and its Share Link; closing it is no error, and a failure selects the link", async ({
    page,
    ui,
    loggedInApi: api,
  }) => {
    // The phone's share sheet, which rejects with `error`: AbortError when the User closes it
    // without sharing. The page notes what it was given, and any rejection the app left unhandled.
    await page.addInitScript(() => {
      const shareSheet: ShareSheet = { sent: [], unhandled: [], error: "AbortError" };
      Object.assign(window, { shareSheet });
      addEventListener("unhandledrejection", (event) =>
        shareSheet.unhandled.push(String(event.reason)),
      );
      Object.defineProperty(Navigator.prototype, "share", {
        configurable: true,
        value: async (data: ShareData) => {
          shareSheet.sent.push(data);
          throw new DOMException("No share", shareSheet.error);
        },
      });
    });
    // Read a moment later, once an unhandled rejection would have been reported.
    const readShareSheet = () =>
      page.evaluate(async () => {
        await new Promise((resolve) => setTimeout(resolve, 100));
        return (window as unknown as { shareSheet: ShareSheet }).shareSheet;
      });
    const { list } = await expectBody(
      api.lists.createList({ name: "Space horror", mediaType: "film" }),
      201,
    );
    const { shareLink } = await expectBody(api.lists.createShareLink(list.id), 201);
    const sent = { title: "Space horror", url: shareLink.url };

    const { listPage } = ui;
    const shareLinkDialog = listPage.shareLinkDialog("Space horror");
    await listPage.goto(list.id);
    await listPage.act("Share Link");
    await expect(shareLinkDialog.copyButton).toBeVisible();
    await shareLinkDialog.sendLinkButton.click();

    await expect.poll(readShareSheet).toEqual({ sent: [sent], unhandled: [], error: "AbortError" });
    // Closing the sheet leaves the dialog as it was, with no message.
    await expect(shareLinkDialog.linkField).toHaveValue(shareLink.url);
    await expect(shareLinkDialog.linkField).not.toBeFocused();
    await expect(shareLinkDialog.errorMessage).toHaveCount(0);

    // A sheet that fails for another reason leaves the link selected, to copy by hand.
    await page.evaluate(() => {
      (window as unknown as { shareSheet: ShareSheet }).shareSheet.error = "NotAllowedError";
    });
    await shareLinkDialog.sendLinkButton.click();
    await expect(shareLinkDialog.linkField).toBeFocused();
    await expect
      .poll(readShareSheet)
      .toEqual({ sent: [sent, sent], unhandled: [], error: "NotAllowedError" });
    await expect(shareLinkDialog.errorMessage).toHaveCount(0);
  });
});

// What the stubbed share sheet was given, the rejections the app left unhandled, and the error
// the sheet rejects with next.
type ShareSheet = { sent: ShareData[]; unhandled: string[]; error: string };

function heightOf(element: Locator) {
  return element.evaluate((node: HTMLElement) => node.offsetHeight);
}
