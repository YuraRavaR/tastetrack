import type { MediaType, RemovedListItem } from "../../shared/api";
import { maxListItems } from "../../shared/lists";
import * as api from "../api";
import { mediaWord } from "../i18n/media-words";
import { t } from "../i18n/t";

// Why a change to the Backlog failed: it holds its limit already, or the server couldn't be
// reached.
export type PlanError = Extract<api.PlanResult, { ok: false }>["error"];

// A change to the Backlog: whether the Media Item is on it now, and what the toast says of it, or
// why it failed.
export type BacklogOutcome =
  | { ok: true; inBacklog: boolean; action: { kind: "planned" | "unplanned" | "putBack" } }
  | { ok: false; error: PlanError };

// Marks a Media Item Planned, or takes it off the Backlog if it is on it.
export async function toggleBacklog(
  mediaItemId: number,
  inBacklog: boolean,
): Promise<BacklogOutcome> {
  const outcome = inBacklog
    ? await api.removeFromBacklog(mediaItemId)
    : await api.plan({ mediaItemId });
  if (!outcome.ok) return outcome;
  return { ok: true, inBacklog: !inBacklog, action: { kind: inBacklog ? "unplanned" : "planned" } };
}

// Puts a Media Item that logging or starting took off the Backlog back where it was, with its Note.
export async function putBack(
  mediaItemId: number,
  removed: RemovedListItem,
): Promise<BacklogOutcome> {
  const outcome = await api.plan({ mediaItemId, ...removed });
  if (!outcome.ok) return outcome;
  return { ok: true, inBacklog: true, action: { kind: "putBack" } };
}

export function planErrorMessage(mediaType: MediaType, error: PlanError): string {
  return error === "backlog_full"
    ? mediaWord(mediaType, "backlogFull", { max: maxListItems })
    : t("backlog.updateFailed", { backlogName: mediaWord(mediaType, "backlog") });
}
