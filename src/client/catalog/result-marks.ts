// What Search's rows show of the User's own for each result: the search's marks, and over them what
// the User did to the results since it ran, which the search doesn't know about yet. Pure functions
// with no I/O.
import type { CatalogSearchResult, HoldingList, NewLogEntryResponse } from "../../shared/api";
import { type Found, foundKey, foundMediaItemId } from "./found";

// A result's state now.
export interface ResultMarks
  extends Pick<
    CatalogSearchResult,
    "mediaItemId" | "currentRating" | "logEntryCount" | "lists" | "inBacklog" | "inFavourites"
  > {
  // Whether going on or off the Backlog, or in or out of Favourites, is saving.
  planning: boolean;
  liking: boolean;
}

// What changed since the search ran, by the result's key.
export type MarkChanges = ReadonlyMap<string, Partial<ResultMarks>>;

export const noMarkChanges: MarkChanges = new Map();

export function marksOf(changes: MarkChanges, found: Found): ResultMarks {
  return {
    mediaItemId: foundMediaItemId(found),
    currentRating: found.currentRating,
    logEntryCount: found.logEntryCount,
    lists: found.lists,
    inBacklog: found.inBacklog,
    inFavourites: found.inFavourites,
    planning: false,
    liking: false,
    ...changes.get(foundKey(found)),
  };
}

function change(changes: MarkChanges, found: Found, marks: Partial<ResultMarks>): MarkChanges {
  const key = foundKey(found);
  return new Map(changes).set(key, { ...changes.get(key), ...marks });
}

// The result joined the catalog, so it has a Media Item.
export function cataloged(changes: MarkChanges, found: Found, mediaItemId: number): MarkChanges {
  return change(changes, found, { mediaItemId });
}

// The result went on the Backlog, was put back on it, or was taken off.
export function planned(changes: MarkChanges, found: Found, inBacklog: boolean): MarkChanges {
  return change(changes, found, { inBacklog });
}

// The User logged the result, which takes it off the Backlog if it was there.
export function logged(
  changes: MarkChanges,
  found: Found,
  saved: Pick<NewLogEntryResponse, "currentRating" | "logEntryCount" | "removedFromBacklog"> & {
    logEntry: { mediaItem: { id: number } };
  },
): MarkChanges {
  return change(changes, found, {
    mediaItemId: saved.logEntry.mediaItem.id,
    currentRating: saved.currentRating,
    logEntryCount: saved.logEntryCount,
    ...(saved.removedFromBacklog && { inBacklog: false }),
  });
}

// The User liked the result, or took the Like back.
export function liked(changes: MarkChanges, found: Found, inFavourites: boolean): MarkChanges {
  return change(changes, found, { inFavourites });
}

// The Lists that hold the result now, oldest first.
export function listed(changes: MarkChanges, found: Found, lists: HoldingList[]): MarkChanges {
  return change(changes, found, { lists });
}

// Whether a plan or a Like of the result is saving.
export function saving(
  changes: MarkChanges,
  found: Found,
  what: "planning" | "liking",
  busy: boolean,
): MarkChanges {
  return change(changes, found, { [what]: busy });
}
