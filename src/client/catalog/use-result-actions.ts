import { useState } from "react";
import { useNavigate } from "react-router";
import type { HoldingList, RemovedListItem } from "../../shared/api";
import * as api from "../api";
import type { LikeError } from "../components/LikeButton";
import type { MediaItemAction } from "../components/Toast";
import { type PlanError, putBack, togglePlanned } from "../lists/backlog";
import { itemPath } from "../navigation/paths";
import { type Found, foundKey, mediaItemOf } from "./found";
import * as marks from "./result-marks";

// What the User does to Search's results, and what became of it: each result's marks now, the last
// action, which the toast reports, and the errors from it, which the next action clears. `query` is
// the trimmed query of the moment. `onSavedChanged` hears of each change to the User's Library or
// Lists, and `onOpening` of a page about to open.
export function useResultActions({
  query,
  onSavedChanged,
  onOpening,
}: {
  query: string;
  onSavedChanged: () => void;
  onOpening: () => void;
}) {
  const navigate = useNavigate();
  const [changes, setChanges] = useState(marks.noMarkChanges);
  const [lastAction, setLastAction] = useState<(MediaItemAction & { found: Found }) | null>(null);
  const [planError, setPlanError] = useState<PlanError | null>(null);
  // Why the last Like failed, by its result.
  const [likeError, setLikeError] = useState<{ key: string; error: LikeError } | null>(null);
  // Whether a result is joining the catalog so its page can open, and one that couldn't, by the
  // query it was opened from.
  const [opening, setOpening] = useState(false);
  const [openFailure, setOpenFailure] = useState<{ query: string; found: Found } | null>(null);

  const marksOf = (found: Found) => marks.marksOf(changes, found);

  function clearErrors() {
    setPlanError(null);
    setOpenFailure(null);
    setLikeError(null);
  }

  // Adds a result to the catalog, as mediaItemOf does, so that it links to its page from now on.
  async function addToCatalog(found: Found) {
    const mediaItem = await mediaItemOf(found);
    if (mediaItem) setChanges((current) => marks.cataloged(current, found, mediaItem.id));
    return mediaItem;
  }

  // Opens the page of a result with no Media Item yet, adding it to the catalog first. One at a
  // time, and `onOpening` runs at the click, with the query of the moment.
  async function open(found: Found) {
    if (opening) return;
    clearErrors();
    onOpening();
    setOpening(true);
    const mediaItem = await addToCatalog(found);
    setOpening(false);
    if (!mediaItem) {
      setOpenFailure({ query, found });
      return;
    }
    navigate(itemPath(mediaItem.id));
  }

  // Plans a result, adding it to the catalog first, or takes it off the Backlog.
  async function togglePlannedOf(found: Found) {
    const { inBacklog } = marksOf(found);
    clearErrors();
    setChanges((current) => marks.saving(current, found, "planning", true));
    const mediaItem = await addToCatalog(found);
    const outcome = mediaItem
      ? await togglePlanned(mediaItem.id, inBacklog)
      : ({ ok: false, error: "unavailable" } as const);
    setChanges((current) => marks.saving(current, found, "planning", false));
    if (!outcome.ok) {
      setPlanError(outcome.error);
      return;
    }
    setChanges((current) => marks.planned(current, found, outcome.inBacklog));
    onSavedChanged();
    setLastAction({ ...outcome.action, found });
  }

  // Puts a logged Media Item back on the Backlog where it was, with its Note.
  async function undo(found: Found, mediaItemId: number, removed: RemovedListItem) {
    clearErrors();
    const outcome = await putBack(mediaItemId, removed);
    if (!outcome.ok) {
      setPlanError(outcome.error);
      return;
    }
    setChanges((current) => marks.planned(current, found, outcome.inBacklog));
    onSavedChanged();
    setLastAction({ ...outcome.action, found });
  }

  // Likes a result, adding it to the catalog first, or takes its Like back.
  async function toggleLiked(found: Found) {
    const adding = !marksOf(found).inFavourites;
    clearErrors();
    setChanges((current) => marks.saving(current, found, "liking", true));
    const mediaItem = await addToCatalog(found);
    const outcome: { ok: true } | { ok: false; error: LikeError } = !mediaItem
      ? { ok: false, error: "unavailable" }
      : adding
        ? await api.like(mediaItem.id)
        : await api.unlike(mediaItem.id);
    setChanges((current) => marks.saving(current, found, "liking", false));
    if (!outcome.ok) {
      setLikeError({ key: foundKey(found), error: outcome.error });
      return;
    }
    setChanges((current) => marks.liked(current, found, adding));
    onSavedChanged();
  }

  // The User saved a Log Entry for a result.
  function logged(found: Found, entry: api.SavedLogEntry) {
    clearErrors();
    setLastAction({
      kind: "logged",
      found,
      mediaItemId: entry.logEntry.mediaItem.id,
      removedFromBacklog: entry.removedFromBacklog,
    });
    setChanges((current) => marks.logged(current, found, entry));
    onSavedChanged();
  }

  // Other Lists hold a result now.
  function listed(found: Found, lists: HoldingList[]) {
    setChanges((current) => marks.listed(current, found, lists));
    onSavedChanged();
  }

  // The User added a Media Item by hand, which shows as a result.
  function addedByHand(found: Found) {
    clearErrors();
    setLastAction({ kind: "added", found });
  }

  return {
    marksOf,
    likeErrorOf: (found: Found) => (likeError?.key === foundKey(found) ? likeError.error : null),
    planError,
    openFailed: openFailure?.query === query ? openFailure.found : null,
    opening,
    lastAction,
    dismiss: () => setLastAction(null),
    addToCatalog,
    open,
    togglePlanned: togglePlannedOf,
    undo,
    toggleLiked,
    logged,
    listed,
    addedByHand,
  };
}
