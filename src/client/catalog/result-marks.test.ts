import { describe, expect, it } from "vitest";
import type { CatalogSearchResult } from "../../shared/api";
import { type Found, foundManual } from "./found";
import {
  cataloged,
  liked,
  listed,
  logged,
  marksOf,
  noMarkChanges,
  planned,
  saving,
} from "./result-marks";

// A source's result as the search answered it, with the marks a test gives it.
function result(id: string, marks: Partial<CatalogSearchResult> = {}): Found {
  return {
    kind: "catalog",
    externalReference: { source: "tmdb", mediaType: "film", id },
    title: "Alien",
    originalTitle: "Alien",
    year: 1979,
    posterUrl: null,
    titleLanguage: "en",
    authors: [],
    mediaItemId: null,
    inLog: false,
    inBacklog: false,
    inFavourites: false,
    currentRating: null,
    logEntryCount: 0,
    lists: [],
    ...marks,
  };
}

const alien = result("348");

describe("what the User did to a search's results", () => {
  it("shows the search's own marks for a result the User left alone", () => {
    const heat = result("949", {
      mediaItemId: 7,
      inLog: true,
      inBacklog: true,
      currentRating: 4.5,
      logEntryCount: 2,
      lists: [{ id: 5, name: "Heists" }],
    });

    expect(marksOf(noMarkChanges, heat)).toEqual({
      mediaItemId: 7,
      currentRating: 4.5,
      logEntryCount: 2,
      lists: [{ id: 5, name: "Heists" }],
      inBacklog: true,
      inFavourites: false,
      planning: false,
      liking: false,
    });
  });

  it("gives a result that joins the catalog its Media Item, and leaves the others alone", () => {
    const changes = cataloged(noMarkChanges, alien, 42);

    expect(marksOf(changes, alien).mediaItemId).toBe(42);
    expect(marksOf(changes, result("949")).mediaItemId).toBeNull();
  });

  it("plans a result and takes it off the Backlog again", () => {
    const onBacklog = planned(noMarkChanges, alien, true);
    expect(marksOf(onBacklog, alien).inBacklog).toBe(true);

    const takenOff = planned(onBacklog, alien, false);
    expect(marksOf(takenOff, alien).inBacklog).toBe(false);
  });

  it("takes a result off the Backlog that the search found on it", () => {
    const heat = result("949", { mediaItemId: 7, inBacklog: true });

    expect(marksOf(planned(noMarkChanges, heat, false), heat).inBacklog).toBe(false);
  });

  it("logs a result: its Media Item, Current Rating and Log Entry count, and off the Backlog", () => {
    const changes = logged(planned(noMarkChanges, alien, true), alien, {
      logEntry: { mediaItem: { id: 42 } },
      currentRating: 5,
      logEntryCount: 1,
      removedFromBacklog: { position: 0, note: null },
    });

    expect(marksOf(changes, alien)).toMatchObject({
      mediaItemId: 42,
      currentRating: 5,
      logEntryCount: 1,
      inBacklog: false,
    });
  });

  it("leaves the Backlog mark as it was when logging took nothing off", () => {
    const changes = logged(planned(noMarkChanges, alien, true), alien, {
      logEntry: { mediaItem: { id: 42 } },
      currentRating: 5,
      logEntryCount: 1,
      removedFromBacklog: null,
    });

    expect(marksOf(changes, alien).inBacklog).toBe(true);
  });

  it("keeps the Log Entry when the User undoes only its taking the result off the Backlog", () => {
    const afterLogging = logged(planned(noMarkChanges, alien, true), alien, {
      logEntry: { mediaItem: { id: 42 } },
      currentRating: 3.5,
      logEntryCount: 2,
      removedFromBacklog: { position: 3, note: "Olena's favourite." },
    });

    expect(marksOf(planned(afterLogging, alien, true), alien)).toMatchObject({
      inBacklog: true,
      currentRating: 3.5,
      logEntryCount: 2,
    });
  });

  it("likes a result and takes the Like back", () => {
    const inFavourites = liked(noMarkChanges, alien, true);
    expect(marksOf(inFavourites, alien).inFavourites).toBe(true);

    const takenBack = liked(inFavourites, alien, false);
    expect(marksOf(takenBack, alien).inFavourites).toBe(false);
  });

  it("shows the Lists that hold a result now, in place of the ones the search found", () => {
    const heat = result("949", { mediaItemId: 7, lists: [{ id: 5, name: "Heists" }] });

    const moved = listed(noMarkChanges, heat, [{ id: 6, name: "Long ones" }]);
    expect(marksOf(moved, heat).lists).toEqual([{ id: 6, name: "Long ones" }]);

    expect(marksOf(listed(moved, heat, []), heat).lists).toEqual([]);
  });

  it("says which results are saving, each on its own", () => {
    const heat = result("949");
    const both = saving(saving(noMarkChanges, alien, "planning", true), heat, "liking", true);
    expect(marksOf(both, alien)).toMatchObject({ planning: true, liking: false });
    expect(marksOf(both, heat)).toMatchObject({ planning: false, liking: true });

    const alienDone = saving(both, alien, "planning", false);
    expect(marksOf(alienDone, alien).planning).toBe(false);
    expect(marksOf(alienDone, heat).liking).toBe(true);
  });

  it("knows a Manual Media Item by its own id", () => {
    const mediaItem = {
      id: 9,
      mediaType: "film" as const,
      externalReference: null,
      metadata: null,
    };

    const changes = planned(noMarkChanges, foundManual(mediaItem), true);

    expect(marksOf(changes, foundManual(mediaItem))).toMatchObject({
      mediaItemId: 9,
      inBacklog: true,
    });
  });
});
