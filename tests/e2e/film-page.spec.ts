import type { Locator } from "@playwright/test";
import { alien, aliens, film, manualFilm, newFilm, noPosterFilm } from "../support/scenarios/films";
import { callsRealTmdb, holdImages } from "../support/scenarios/tmdb";
import { type Box, settledBoxOf as box } from "../support/ui/boxes";
import { expect, test } from "../support/ui/fixtures";
import type { MediaItemPage } from "../support/ui/pages/MediaItemPage";

async function openFilm(mediaItemPage: MediaItemPage, mediaItemId: number): Promise<void> {
  await mediaItemPage.goto(mediaItemId);
  await expect(mediaItemPage.heading).toBeVisible();
}

// On a phone 402 px wide, the picture runs edge to edge at 16:9, and the poster climbs 72 px into
// it. Both take their space before the images load, so the page doesn't jump.
async function expectPhoneBanner(mediaItemPage: MediaItemPage, poster: Locator): Promise<Box> {
  const picture = await box(mediaItemPage.picture);
  expect([picture.x, picture.width]).toEqual([0, 402]);
  expect(picture.height).toBeCloseTo((402 * 9) / 16, 0);
  const drawnPoster = await box(poster);
  expect([drawnPoster.width, drawnPoster.height]).toEqual([104, 156]);
  expect(drawnPoster.y).toBeCloseTo(picture.y + picture.height - 72, 0);
  return picture;
}

// From sm, 1440 px wide, the picture fills the film page's column, 960 px of content, and the
// poster grows and climbs 172 px.
async function expectWebBanner(mediaItemPage: MediaItemPage, poster: Locator): Promise<Box> {
  await expect.poll(async () => (await box(mediaItemPage.picture)).width).toBe(960);
  const picture = await box(mediaItemPage.picture);
  expect(picture.height).toBe(540);
  const drawnPoster = await box(poster);
  expect([drawnPoster.width, drawnPoster.height]).toEqual([176, 264]);
  expect(drawnPoster.y).toBeCloseTo(picture.y + picture.height - 172, 0);
  return picture;
}

test("a film's page opens with its whole backdrop, the poster over its bottom edge", async ({
  page,
  ui,
  loggedInApi: api,
}) => {
  await holdImages(page);
  const { id, metadata } = await alien(api);
  const { mediaItemPage } = ui;
  const poster = mediaItemPage.posterImage(metadata.posterUrls.large);

  await page.setViewportSize({ width: 402, height: 874 });
  await openFilm(mediaItemPage, id);

  await expect(mediaItemPage.pictureImage).toHaveAttribute("src", metadata.backdropUrls.small);
  await expect(mediaItemPage.pictureSource).toHaveAttribute("srcset", metadata.backdropUrls.large);
  await expectPhoneBanner(mediaItemPage, poster);

  await page.setViewportSize({ width: 1440, height: 900 });
  await expectWebBanner(mediaItemPage, poster);
});

test("a film without a backdrop opens with its poster, blurred, as the picture", async ({
  page,
  ui,
  loggedInApi: api,
}) => {
  test.skip(callsRealTmdb(), "Only the TMDB fake has a film without a backdrop");
  await holdImages(page);
  const { id, metadata } = await aliens(api);
  const { mediaItemPage } = ui;
  const poster = mediaItemPage.posterImage(metadata.posterUrls.large);

  // The same banner as with a backdrop. The picture is the poster's large image, a decoration.
  await page.setViewportSize({ width: 402, height: 874 });
  await openFilm(mediaItemPage, id);

  await expect(mediaItemPage.pictureImage).toHaveAttribute("src", metadata.posterUrls.large);
  await expect(mediaItemPage.pictureImage).toHaveAttribute("alt", "");
  await expect(mediaItemPage.pictureSource).toHaveCount(0);
  await expectToOverflow(
    mediaItemPage.pictureImage,
    await expectPhoneBanner(mediaItemPage, poster),
  );

  await page.setViewportSize({ width: 1440, height: 900 });
  await expectToOverflow(mediaItemPage.pictureImage, await expectWebBanner(mediaItemPage, poster));
});

// The blurred image is scaled past the picture's edges on every side, so the soft border the blur
// gives it falls outside the picture, which crops it.
async function expectToOverflow(image: Locator, picture: Box): Promise<void> {
  const drawn = await box(image);
  expect(drawn.x).toBeLessThan(picture.x);
  expect(drawn.y).toBeLessThan(picture.y);
  expect(drawn.x + drawn.width).toBeGreaterThan(picture.x + picture.width);
  expect(drawn.y + drawn.height).toBeGreaterThan(picture.y + picture.height);
}

test("a film with a backdrop and no poster shows the placeholder over it", async ({
  page,
  ui,
  loggedInApi: api,
}) => {
  test.skip(callsRealTmdb(), "Only the TMDB fake has this film");
  await holdImages(page);
  const { id } = await noPosterFilm(api);
  const { mediaItemPage } = ui;

  // On a phone it is the poster's size, too small for the caption, so only its icon shows.
  await page.setViewportSize({ width: 402, height: 874 });
  await openFilm(mediaItemPage, id);

  const backdrop = await box(mediaItemPage.picture);
  const phonePlaceholder = await box(mediaItemPage.noPosterPlaceholder);
  expect([phonePlaceholder.width, phonePlaceholder.height]).toEqual([104, 156]);
  expect(phonePlaceholder.y).toBeCloseTo(backdrop.y + backdrop.height - 72, 0);
  await expect(mediaItemPage.noPosterPlaceholder).toHaveText("", { useInnerText: true });

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(mediaItemPage.noPosterPlaceholder).toHaveText(/\S/, { useInnerText: true });
  const webPlaceholder = await box(mediaItemPage.noPosterPlaceholder);
  expect([webPlaceholder.width, webPlaceholder.height]).toEqual([176, 264]);
});

test("the Log Entry dialog shows the film's small poster", async ({
  page,
  ui,
  loggedInApi: api,
}) => {
  await holdImages(page);
  const { id, metadata } = await alien(api);
  const { mediaItemPage } = ui;
  await openFilm(mediaItemPage, id);

  await mediaItemPage.watchedButton.click();

  const dialog = mediaItemPage.logEntryDialog("Alien");
  await expect(dialog.posterImage).toHaveAttribute("src", metadata.posterUrls.small);
});

test("a film with neither has no picture, the placeholder with its caption at the top", async ({
  page,
  ui,
  loggedInApi: api,
}) => {
  test.skip(callsRealTmdb(), "Only the TMDB fake has a film no one has added");
  await holdImages(page);
  const { id, query } = newFilm();
  const added = await film(api, query, id);

  await openFilm(ui.mediaItemPage, added.id);

  await expect(ui.mediaItemPage.picture).toHaveCount(0);
  await expect(ui.mediaItemPage.noPosterPlaceholder).toHaveText(/\S/, { useInnerText: true });
  const placeholder = await box(ui.mediaItemPage.noPosterPlaceholder);
  expect([placeholder.width, placeholder.height]).toEqual([176, 264]);
  expect(placeholder.y).toBeGreaterThanOrEqual((await box(ui.mediaItemPage.main)).y);
});

test("before a first viewing, a film's page offers the actions and explains its empty Viewings", async ({
  page,
  ui,
  loggedInApi: api,
}) => {
  await holdImages(page);
  const { id } = await alien(api);
  const { mediaItemPage } = ui;

  await openFilm(mediaItemPage, id);

  await expect(mediaItemPage.watchedButton).toBeVisible();
  await expect(mediaItemPage.wantToWatchButton).toBeVisible();
  await expect(mediaItemPage.addToListButton).toBeVisible();
  await expect(mediaItemPage.historyHeading).toBeVisible();
  await expect(mediaItemPage.emptyHistoryMessage).toBeVisible();
  await expect(
    mediaItemPage.emptyHistoryHint(
      "Mark it Watched to keep the date, Rating and Review here, or add a thought at any time, even before you watch.",
    ),
  ).toBeVisible();
  await expect(mediaItemPage.ratingStatName).toBeHidden();
});

test("the Watchlist toggles from a film's page, and stays as it was left", async ({
  page,
  ui,
  loggedInApi: api,
}) => {
  await holdImages(page);
  const { id } = await alien(api);
  const { mediaItemPage, libraryPage } = ui;
  await openFilm(mediaItemPage, id);

  await mediaItemPage.wantToWatchButton.click();

  await expect(mediaItemPage.onWatchlistButton).toBeVisible();
  await expect(mediaItemPage.toast.root).toHaveText(/Put Alien \(1979\) on your Watchlist\./);

  await page.reload();
  await expect(mediaItemPage.onWatchlistButton).toBeVisible();

  await mediaItemPage.onWatchlistButton.click();

  await expect(mediaItemPage.wantToWatchButton).toBeVisible();
  await expect(mediaItemPage.toast.root).toHaveText(/Took Alien \(1979\) off your Watchlist\./);
  await libraryPage.goto("Watchlist");
  await expect(libraryPage.text("Nothing on your Watchlist yet.")).toBeVisible();
});

test("logging a Revisit from a film's page updates its tiles and Viewings at once", async ({
  page,
  ui,
  loggedInApi: api,
}) => {
  await holdImages(page);
  await page.clock.setFixedTime(new Date("2026-03-15T12:00:00"));
  const { id } = await alien(api);
  const first = await api.log.createLogEntry({
    mediaItemId: id,
    rating: 5,
    date: "2026-03-01",
    timeZone: "UTC",
  });
  expect(first.status(), await first.text()).toBe(201);
  const { mediaItemPage } = ui;
  await openFilm(mediaItemPage, id);
  await expect(mediaItemPage.watchedStat).toHaveText("Once");
  await expect(mediaItemPage.ratingStars("5 stars")).toBeVisible();

  await mediaItemPage.watchedAgainButton.click();
  const dialog = mediaItemPage.logEntryDialog("Alien");
  await expect(dialog.revisitSwitch).toBeChecked();
  await expect(dialog.kindLabel("Watched again")).toBeVisible();
  await expect(dialog.lastTime).toHaveText("Last time 5 · Mar 1, 2026");
  await dialog.rate("3 stars");
  await dialog.save();

  await expect(dialog.root).toBeHidden();
  await expect(mediaItemPage.watchedStat).toHaveText("2 times");
  await expect(mediaItemPage.ratingStars("3 stars")).toBeVisible();
  await expect(mediaItemPage.historyRows).toHaveCount(2);
  await expect(mediaItemPage.historyRow(0).revisitBadge).toBeVisible();
  await expect(mediaItemPage.toast.root).toContainText("Added Alien (1979) to your Log.");
});

test("a first viewing from a film's page takes it off the Watchlist, with an undo", async ({
  page,
  ui,
  loggedInApi: api,
}) => {
  await holdImages(page);
  await page.clock.setFixedTime(new Date("2026-03-15T12:00:00"));
  const { id } = await alien(api);
  const planned = await api.backlog.addBacklogItem({ mediaItemId: id });
  expect(planned.status(), await planned.text()).toBe(201);
  const { mediaItemPage } = ui;
  await openFilm(mediaItemPage, id);

  await mediaItemPage.watchedButton.click();
  const dialog = mediaItemPage.logEntryDialog("Alien");
  await expect(dialog.revisitSwitch).not.toBeChecked();
  await expect(dialog.watchlistNote).toBeVisible();
  await dialog.rate("3 stars");
  await dialog.save();

  await expect(mediaItemPage.watchedAgainButton).toBeVisible();
  await expect(mediaItemPage.historyRows).toHaveCount(1);
  await expect(mediaItemPage.wantToWatchButton).toBeVisible();

  await mediaItemPage.toast.undo();

  await expect(mediaItemPage.onWatchlistButton).toBeVisible();
  await expect(mediaItemPage.toast.root).toHaveText(/Put Alien \(1979\) back on your Watchlist\./);
});

test("the Watched again dialog's hint leaves out the date of a Log Entry with none", async ({
  ui,
  loggedInApi: api,
}) => {
  const { id: mediaItemId } = await alien(api);
  expect((await api.log.createLogEntry({ mediaItemId, rating: 3.5 })).status()).toBe(201);
  const { mediaItemPage } = ui;
  await openFilm(mediaItemPage, mediaItemId);

  await mediaItemPage.watchedAgainButton.click();

  await expect(mediaItemPage.logEntryDialog("Alien").lastTime).toHaveText("Last time 3.5");
});

test("a film's page shows its runtime and genres", async ({ ui, loggedInApi: api }) => {
  const { mediaItemPage } = ui;

  await mediaItemPage.goto((await alien(api)).id);

  await expect(mediaItemPage.heading).toContainText("Alien (1979)");
  await expect(mediaItemPage.text("117 min · Horror, Science Fiction")).toBeVisible();
});

test("the browser tab names the film and its year, or its title as typed when it has none", async ({
  page,
  ui,
  loggedInApi: api,
}) => {
  const { mediaItemPage } = ui;

  await openFilm(mediaItemPage, (await alien(api)).id);
  await expect(page).toHaveTitle("Alien (1979) · TasteTrack");

  const title = `Tom & "Jerry" <home movie>`;
  await openFilm(mediaItemPage, (await manualFilm(api, { title })).id);
  await expect(page).toHaveTitle(`${title} · TasteTrack`);
});
