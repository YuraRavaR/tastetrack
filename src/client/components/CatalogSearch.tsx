import {
  Bookmark,
  BookOpen,
  Clock,
  Disc3,
  Gamepad2,
  Heart,
  List,
  ListPlus,
  type LucideIcon,
  MicVocal,
  Music,
  RotateCcw,
  RotateCw,
  SearchX,
  Star,
  Tv,
} from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { HoldingList, MediaType, RemovedListItem } from "../../shared/api";
import { isLight } from "../../shared/catalog";
import { maxListItems } from "../../shared/lists";
import * as api from "../api";
import { coverShape } from "../catalog/cover";
import {
  type Found,
  foundDisambiguation,
  foundKey,
  foundLabel,
  foundManual,
  foundMediaItemId,
  foundMediaType,
  foundRowTitle,
  foundSubtitle,
  mediaItemOf,
} from "../catalog/found";
import { can, canProgress } from "../catalog/media-types";
import { useCatalogSearch } from "../catalog/use-catalog-search";
import { useResultsScroll, useSearchQuery } from "../catalog/use-search-query";
import { useUserMediaItems } from "../catalog/use-user-media-items";
import {
  matchUserMediaItems,
  type UserMediaItem,
  userMediaItemStatus,
  withoutUserMediaItems,
} from "../catalog/user-media-items";
import { mediaWord, progressWord } from "../i18n/media-words";
import { type MessageId, t } from "../i18n/t";
import { itemPath, listPath } from "../navigation/paths";
import { EmptyState } from "./EmptyState";
import { LikeButton, type LikeError, LikeErrorLine } from "./LikeButton";
import { LogEntryDialog } from "./LogEntryDialog";
import { ManualMediaItemDialog } from "./ManualMediaItemDialog";
import { type ListsMediaItem, MediaItemListsDialog } from "./MediaItemListsDialog";
import { Poster } from "./Poster";
import { gridByline, PosterGridItem } from "./PosterGridItem";
import { type MediaItemAction, MediaItemActionMessage, Toast } from "./Toast";

// The User's last action on a result, which the toast reports.
type LastAction = MediaItemAction & { found: Found };

// What the toast fills in: the result's label, and its Media Type.
function actionValues(found: Found) {
  return { title: foundLabel(found), mediaType: foundMediaType(found) };
}

type PlanError = "backlog_full" | "unavailable";

// What a result's row says of the User's Log Entries for it.
type RowLog = { currentRating: number | null; logEntryCount: number };

// How many of a result's Lists its row names, before saying how many more hold it.
const maxListChips = 2;

// What Search says when it finds nothing, by Media Type.
const noMatchIcons: Record<MediaType, LucideIcon> = {
  film: SearchX,
  book: BookOpen,
  series: Tv,
  game: Gamepad2,
  album: Disc3,
  song: Music,
  artist: MicVocal,
};

// What Search adds when it finds nothing: IGDB knows games by their English names alone,
// MusicBrainz finds an album or a song best by its title and artist together, and an artist by the
// name on their records.
const noMatchHints: Partial<Record<MediaType, MessageId>> = {
  game: "search.englishTitleHint",
  album: "search.artistHint",
  song: "search.songArtistHint",
  artist: "search.artistNameHint",
};

// What Search finds of one Media Type as the User types, with no button, for the query in the URL.
// The User's Media Items that match, those in their Library or on their Lists, come first, "In
// your Saved", or "In your Collections" for a song, which only Collections hold: a strip of covers
// matched against their titles on every keystroke, each with one status line and linking to its
// page. The External Source's results follow, under its name,
// after a short pause in typing, without the User's Media Items, the User's own Manual Media Items
// first. A source's result with a Media Item links to its page, and shows the User's Current
// Rating, how many viewings they have and the Lists that hold it, and one without a Media Item
// yet adds it to the catalog when the User opens it, then opens its page. A book's row says its
// authors and first-published year under its title.
//
// Any result can be marked Watched, which records a Log Entry for it, as a Revisit by default if
// it is in the Log, and takes it off the Watchlist with an undo. Want to watch is a toggle, which
// puts a result on the Watchlist or takes it off again, and any result can be added to or taken
// off the User's Lists. Below the results, a Media Item that search doesn't find can be added by
// hand, and then shows first. A Media Type offers only what it can do (catalog/media-types.ts).
// When the source is busy, as MusicBrainz can be, its results give way to a box that says so, with
// Try again (`docs/mockups/albums/`). A song has one button, Add to collection
// (`docs/mockups/songs/`), and so has an artist, whose row shows their initials, their type,
// country and years and their disambiguation (`docs/mockups/artists/`).
export function CatalogSearch({ mediaType }: { mediaType: MediaType }) {
  const navigate = useNavigate();
  const backlogName = mediaWord(mediaType, "backlog");
  const addable = can(mediaType, "addByHand");
  const [query] = useSearchQuery();
  const search = useCatalogSearch(mediaType, query);
  const userItems = useUserMediaItems(mediaType, query);
  // The User's Media Items have loaded, or failed to.
  const userItemsReady = userItems.status !== "loading";
  // Both blocks are in place once the User's Media Items are ready and the source answered.
  const rememberScroll = useResultsScroll(search.status === "done" && userItemsReady);
  const [logging, setLogging] = useState<Found | null>(null);
  const [listing, setListing] = useState<ListsMediaItem | null>(null);
  const [addingManually, setAddingManually] = useState(false);
  // Media Items added by hand since the search ran, by the query they were added from.
  const [added, setAdded] = useState<{ query: string; found: Found[] }>({ query: "", found: [] });
  const [lastAction, setLastAction] = useState<LastAction | null>(null);
  const [planError, setPlanError] = useState<PlanError | null>(null);
  // The result joining the catalog so its page can open, and one that couldn't, by the query it
  // was opened from.
  const [opening, setOpening] = useState<string | null>(null);
  const [openFailure, setOpenFailure] = useState<{ query: string; found: Found } | null>(null);
  // Results logged since the search ran, which the search's own marks don't know about yet.
  const [loggedNow, setLoggedNow] = useState<ReadonlyMap<string, RowLog>>(new Map());
  // The Lists holding results since the User last put them on or took them off one.
  const [listedNow, setListedNow] = useState<ReadonlyMap<string, HoldingList[]>>(new Map());
  // Results put on or taken off the Watchlist since the search ran, by whether they are on it.
  const [plannedNow, setPlannedNow] = useState<ReadonlyMap<string, boolean>>(new Map());
  const [planning, setPlanning] = useState<ReadonlySet<string>>(new Set());
  // Results liked or taken out of Favourites since the search ran, by whether they are liked, the
  // ones whose Like is saving, and why the last one failed, by its result.
  const [likedNow, setLikedNow] = useState<ReadonlyMap<string, boolean>>(new Map());
  const [liking, setLiking] = useState<ReadonlySet<string>>(new Set());
  const [likeError, setLikeError] = useState<{ key: string; error: LikeError } | null>(null);
  // Results that joined the catalog since the search ran, by their Media Item's id.
  const [catalogedNow, setCatalogedNow] = useState<ReadonlyMap<string, number>>(new Map());

  const logOf = (found: Found) => loggedNow.get(foundKey(found)) ?? found;
  const inLog = (found: Found) => logOf(found).logEntryCount > 0;
  const inBacklog = (found: Found) => plannedNow.get(foundKey(found)) ?? found.inBacklog;
  const inFavourites = (found: Found) => likedNow.get(foundKey(found)) ?? found.inFavourites;
  const mediaItemIdOf = (found: Found) => {
    return catalogedNow.get(foundKey(found)) ?? foundMediaItemId(found);
  };

  const trimmed = query.trim();
  const searched = new Set(search.results.map(foundKey));
  const matches = matchUserMediaItems(userItems.items, trimmed);
  const results = withoutUserMediaItems(
    [
      ...(added.query === trimmed
        ? added.found.filter((found) => !searched.has(foundKey(found)))
        : []),
      ...search.results,
    ],
    userItems.items,
  );
  // The source's results wait for the User's Media Items, so one never shows there before it moves
  // up.
  const showResults = userItemsReady && results.length > 0;
  const noMatch =
    trimmed !== "" &&
    search.status === "done" &&
    userItemsReady &&
    matches.length === 0 &&
    results.length === 0;

  function markCataloged(found: Found, mediaItemId: number) {
    setCatalogedNow((current) => new Map(current).set(foundKey(found), mediaItemId));
  }

  // Adds a result to the catalog, as mediaItemOf does, so that it links to its page from now on.
  async function addToCatalog(found: Found) {
    const mediaItem = await mediaItemOf(found);
    if (mediaItem) markCataloged(found, mediaItem.id);
    return mediaItem;
  }

  // The errors from the User's last action, which their next one clears.
  function clearErrors() {
    setPlanError(null);
    setOpenFailure(null);
    setLikeError(null);
  }

  // Opens the page of a result with no Media Item yet, adding it to the catalog first. One at a
  // time, and the place in the results is remembered at the click, with the query of the moment.
  async function openThroughCatalog(found: Found) {
    if (opening !== null) return;
    clearErrors();
    rememberScroll();
    setOpening(foundKey(found));
    const mediaItem = await addToCatalog(found);
    setOpening(null);
    if (!mediaItem) {
      setOpenFailure({ query: trimmed, found });
      return;
    }
    navigate(itemPath(mediaItem.id));
  }

  function markPlanned(found: Found, planned: boolean) {
    setPlannedNow((current) => new Map(current).set(foundKey(found), planned));
  }

  function setPlanningOf(found: Found, busy: boolean) {
    setPlanning((current) => {
      const next = new Set(current);
      if (busy) next.add(foundKey(found));
      else next.delete(foundKey(found));
      return next;
    });
  }

  async function togglePlanned(found: Found) {
    const adding = !inBacklog(found);
    clearErrors();
    setPlanningOf(found, true);
    const mediaItem = await addToCatalog(found);
    const outcome = !mediaItem
      ? ({ ok: false, error: "unavailable" } as const)
      : adding
        ? await api.plan({ mediaItemId: mediaItem.id })
        : await api.removeFromBacklog(mediaItem.id);
    setPlanningOf(found, false);
    if (!outcome.ok) {
      setPlanError(outcome.error);
      return;
    }
    markPlanned(found, adding);
    userItems.changed();
    setLastAction({ kind: adding ? "planned" : "unplanned", found });
  }

  function setLikingOf(found: Found, busy: boolean) {
    setLiking((current) => {
      const next = new Set(current);
      if (busy) next.add(foundKey(found));
      else next.delete(foundKey(found));
      return next;
    });
  }

  // Likes a result, adding it to the catalog first, or takes its Like back.
  async function toggleLiked(found: Found) {
    const adding = !inFavourites(found);
    clearErrors();
    setLikingOf(found, true);
    const mediaItem = await addToCatalog(found);
    const outcome: { ok: true } | { ok: false; error: LikeError } = !mediaItem
      ? { ok: false, error: "unavailable" }
      : adding
        ? await api.like(mediaItem.id)
        : await api.unlike(mediaItem.id);
    setLikingOf(found, false);
    if (!outcome.ok) {
      setLikeError({ key: foundKey(found), error: outcome.error });
      return;
    }
    setLikedNow((current) => new Map(current).set(foundKey(found), adding));
    userItems.changed();
  }

  function logged(found: Found, entry: api.SavedLogEntry) {
    setLogging(null);
    clearErrors();
    setLastAction({
      kind: "logged",
      found,
      mediaItemId: entry.logEntry.mediaItem.id,
      removedFromBacklog: entry.removedFromBacklog,
    });
    const { currentRating, logEntryCount } = entry;
    setLoggedNow((current) => {
      return new Map(current).set(foundKey(found), { currentRating, logEntryCount });
    });
    markCataloged(found, entry.logEntry.mediaItem.id);
    if (entry.removedFromBacklog) markPlanned(found, false);
    userItems.changed();
  }

  // Puts a logged Media Item back on the Backlog where it was, with its Note.
  async function undo(found: Found, mediaItemId: number, removed: RemovedListItem) {
    clearErrors();
    const outcome = await api.plan({ mediaItemId, ...removed });
    if (!outcome.ok) {
      setPlanError(outcome.error);
      return;
    }
    markPlanned(found, true);
    userItems.changed();
    setLastAction({ kind: "putBack", found });
  }

  function markListed(found: Found, lists: HoldingList[]) {
    setListedNow((current) => new Map(current).set(foundKey(found), lists));
    userItems.changed();
  }

  function addedManually(found: Found) {
    setAddingManually(false);
    clearErrors();
    setAdded((current) => ({
      query: trimmed,
      found: [found, ...(current.query === trimmed ? current.found : [])],
    }));
    setLastAction({ kind: "added", found });
  }

  return (
    <>
      {trimmed === "" && (
        <p className="text-[0.9375rem] text-muted-foreground">
          {mediaWord(mediaType, "searchHint")}
        </p>
      )}
      <p aria-live="polite" className="text-muted-foreground text-sm empty:hidden">
        {search.status === "searching" && t("search.searching")}
      </p>
      <Toast onDismiss={() => setLastAction(null)}>
        {lastAction && (
          <MediaItemActionMessage
            action={lastAction}
            {...actionValues(lastAction.found)}
            onUndo={(mediaItemId, removed) => undo(lastAction.found, mediaItemId, removed)}
          />
        )}
      </Toast>
      {planError && (
        <p role="alert" className="text-destructive text-sm">
          {planError === "backlog_full"
            ? mediaWord(mediaType, "backlogFull", { max: maxListItems })
            : t("backlog.updateFailed", { backlogName })}
        </p>
      )}
      {openFailure?.query === trimmed && (
        <p role="alert" className="text-destructive text-sm">
          {t("search.openFailed", { title: foundLabel(openFailure.found) })}
        </p>
      )}
      {trimmed !== "" && userItems.status === "failed" && (
        <p role="alert" className="text-destructive text-sm">
          {t("search.savedUnavailable")}
        </p>
      )}
      {search.status === "failed" && (
        <p role="alert" className="text-destructive text-sm">
          {t("search.unavailable")}
        </p>
      )}
      {matches.length > 0 && (
        <UserMediaItemMatches mediaType={mediaType} items={matches} onOpened={rememberScroll} />
      )}
      {search.status === "busy" && (
        <div role="alert">
          <EmptyState
            icon={Clock}
            message={t("search.musicBrainzBusy")}
            hint={
              userItemsReady && matches.length === 0
                ? t(isLight(mediaType) ? "search.collectionsNoMatch" : "search.savedNoMatch", {
                    query: trimmed,
                  })
                : undefined
            }
            action={{ label: t("search.tryAgain"), icon: RotateCcw, onClick: search.retry }}
          />
        </div>
      )}
      {showResults && (
        <ResultsBlock heading={mediaWord(mediaType, "searchSource")} count={results.length}>
          {(headingId) => (
            <ul
              aria-labelledby={headingId}
              className="flex flex-col divide-y rounded-lg border bg-card"
            >
              {results.map((found) => (
                <SearchResult
                  key={foundKey(found)}
                  found={found}
                  mediaItemId={mediaItemIdOf(found)}
                  onOpened={rememberScroll}
                  pageOpening={opening !== null}
                  onOpenThroughCatalog={() => openThroughCatalog(found)}
                  log={logOf(found)}
                  lists={listedNow.get(foundKey(found)) ?? found.lists}
                  inBacklog={inBacklog(found)}
                  planning={planning.has(foundKey(found))}
                  liked={inFavourites(found)}
                  liking={liking.has(foundKey(found))}
                  likeError={likeError?.key === foundKey(found) ? likeError.error : null}
                  onToggleLiked={() => toggleLiked(found)}
                  onExperienced={() => setLogging(found)}
                  onTogglePlanned={() => togglePlanned(found)}
                  onListed={() =>
                    setListing({
                      label: foundLabel(found),
                      mediaType: foundMediaType(found),
                      mediaItem: () => addToCatalog(found),
                      onHeld: (lists) => markListed(found, lists),
                    })
                  }
                />
              ))}
            </ul>
          )}
        </ResultsBlock>
      )}
      {noMatch ? (
        <EmptyState
          icon={noMatchIcons[mediaType]}
          message={mediaWord(mediaType, "searchNoMatch", { query: trimmed })}
          hint={noMatchHints[mediaType] && t(noMatchHints[mediaType])}
          action={
            addable
              ? {
                  label: t("search.addManually"),
                  onClick: () => setAddingManually(true),
                  outline: true,
                }
              : undefined
          }
        />
      ) : (
        addable &&
        trimmed !== "" &&
        (search.status === "done" || search.status === "busy") && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <span className="text-muted-foreground">{t("search.notFound")}</span>
            <Button variant="outline" size="sm" onClick={() => setAddingManually(true)}>
              {t("search.addManually")}
            </Button>
          </div>
        )
      )}
      <LogEntryDialog
        found={logging}
        mediaItemId={logging && mediaItemIdOf(logging)}
        inLog={logging !== null && inLog(logging)}
        inBacklog={logging !== null && inBacklog(logging)}
        onClose={() => setLogging(null)}
        onLogged={logged}
      />
      <MediaItemListsDialog listing={listing} onClose={() => setListing(null)} />
      <ManualMediaItemDialog
        open={addingManually}
        mediaType={mediaType}
        title={trimmed}
        onClose={() => setAddingManually(false)}
        onSaved={(mediaItem) => addedManually(foundManual(mediaItem))}
      />
    </>
  );
}

// One block of results: a heading with how many it holds, then its list, which the heading names.
function ResultsBlock({
  heading,
  count,
  children,
}: {
  heading: string;
  count: number;
  children: (headingId: string) => ReactNode;
}) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-2.5">
      <h2 className="flex items-baseline gap-1.5 font-bold text-base">
        <span id={headingId}>{heading}</span>
        <span className="font-medium text-muted-foreground text-sm">{count}</span>
      </h2>
      {children(headingId)}
    </section>
  );
}

// "In your Saved": the User's Media Items that match, as covers in a sideways strip on a phone,
// bleeding to the screen's edges, and in a grid from md. Each cover opens its Media Item's
// page, where the User acts on it, and remembers the place in the results for coming Back. A square
// cover is shorter, so an album's is wider in the strip, 120 px (`docs/mockups/albums/`). A song,
// which only Collections hold, comes "In your Collections", with its artist under its title
// (`docs/mockups/songs/`), and an artist too, with their round photo and their type
// (`docs/mockups/artists/`).
function UserMediaItemMatches({
  mediaType,
  items,
  onOpened,
}: {
  mediaType: MediaType;
  items: readonly UserMediaItem[];
  onOpened: () => void;
}) {
  const light = isLight(mediaType);
  return (
    <ResultsBlock heading={t(light ? "song.inCollections" : "search.saved")} count={items.length}>
      {(headingId) => (
        <ul
          aria-labelledby={headingId}
          className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-[repeat(auto-fill,minmax(120px,1fr))] md:gap-x-4 md:gap-y-4.5 md:overflow-visible md:px-0 md:pb-0"
        >
          {items.map((item) => (
            <PosterGridItem
              key={item.mediaItem.id}
              mediaItem={item.mediaItem}
              byline={light ? gridByline(item.mediaItem) : undefined}
              meta={<UserMediaItemStatusLine item={item} />}
              className={cn(
                "shrink-0 md:w-auto",
                coverShape(item.mediaItem.mediaType) === "1:1" ? "w-30" : "w-26",
              )}
              onOpened={onOpened}
            />
          ))}
        </ul>
      )}
    </ResultsBlock>
  );
}

// A User's Media Item's one status line, cut with an ellipsis: "★ 5 · Watchlist",
// "★ 4.5 · Watched", "Watchlist" with a bookmark, or the oldest of its Lists.
function UserMediaItemStatusLine({ item }: { item: UserMediaItem }) {
  const status = userMediaItemStatus(item);
  if (!status) return null;
  const mediaType = item.mediaItem.mediaType;
  if (status.kind === "rated") {
    return (
      <StatusLine
        icon={<Star role="img" aria-label={t("rating.label")} className="size-3 fill-current" />}
        className="font-semibold text-primary-strong"
      >
        {t("search.savedRating", {
          rating: status.rating,
          status: mediaWord(mediaType, status.inBacklog ? "backlog" : "experienced"),
        })}
      </StatusLine>
    );
  }
  if (status.kind === "inProgress") {
    // Only a Media Type that has In Progress can be In Progress. A game being played shows its
    // gamepad, as its Playing card does.
    const InProgressIcon = mediaType === "game" ? Gamepad2 : BookOpen;
    return (
      canProgress(mediaType) && (
        <StatusLine icon={<InProgressIcon aria-hidden className="size-3.5" />}>
          {progressWord(mediaType, "inProgress")}
        </StatusLine>
      )
    );
  }
  if (status.kind === "backlog") {
    return (
      <StatusLine icon={<Bookmark aria-hidden className="size-3 fill-current" />}>
        {mediaWord(mediaType, "backlog")}
      </StatusLine>
    );
  }
  if (status.kind === "favourite") {
    return (
      <StatusLine
        icon={<Heart aria-hidden className="size-3.5 fill-current text-primary-strong" />}
      >
        {t("artist.favouritesStatus", { place: status.place })}
      </StatusLine>
    );
  }
  return (
    <StatusLine icon={<List role="img" aria-label={t("search.savedList")} className="size-3.5" />}>
      {status.name}
    </StatusLine>
  );
}

function StatusLine({
  icon,
  className = "font-medium",
  children,
}: {
  icon: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={cn("flex min-w-0 items-center gap-1 [&>svg]:shrink-0", className)}>
      {icon}
      <span className="truncate">{children}</span>
    </span>
  );
}

// One of the External Source's results. Its title opens its page and stretches over the whole
// row, so on a phone a tap on the cover or around the title opens it too; the row's other controls
// sit above. A book is named without its year, which follows its authors on the next line. The
// row has the controls its Media Type can use so far. A song's or an artist's disambiguation
// follows quietly, in italics.
function SearchResult({
  found,
  mediaItemId,
  onOpened,
  pageOpening,
  onOpenThroughCatalog,
  log,
  lists,
  inBacklog,
  planning,
  liked,
  liking,
  likeError,
  onExperienced,
  onTogglePlanned,
  onToggleLiked,
  onListed,
}: {
  found: Found;
  mediaItemId: number | null;
  onOpened: () => void;
  pageOpening: boolean;
  onOpenThroughCatalog: () => void;
  log: RowLog;
  lists: HoldingList[];
  inBacklog: boolean;
  planning: boolean;
  liked: boolean;
  liking: boolean;
  likeError: LikeError | null;
  onExperienced: () => void;
  onTogglePlanned: () => void;
  onToggleLiked: () => void;
  onListed: () => void;
}) {
  const likeErrorId = useId();
  const mediaType = foundMediaType(found);
  const { currentRating, logEntryCount } = log;
  const inLog = logEntryCount > 0;
  const name = foundRowTitle(found);
  const subtitle = foundSubtitle(found);
  const disambiguation = foundDisambiguation(found);
  // A song or an artist, which can only be collected, has the one button, labelled
  // (`docs/mockups/songs/`).
  const collectOnly = !can(mediaType, "log") && !can(mediaType, "plan");
  // An artist has ♥ beside Add to collection, both under the whole row on a phone and at its right
  // from md, with a refused Like's error under them (`docs/mockups/artists/`).
  const likeable = can(mediaType, "like");

  return (
    <li
      className={cn("relative flex items-start gap-3 p-3 md:items-center", likeable && "flex-wrap")}
    >
      <Poster subject={found} size="search" />
      <div
        className={cn(
          "min-w-0 flex-1 gap-2 md:flex md:flex-row md:items-center md:gap-3",
          likeable ? "contents" : "flex flex-col",
        )}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {mediaItemId !== null ? (
            <Link
              to={itemPath(mediaItemId)}
              onClick={onOpened}
              className="break-words font-semibold underline-offset-4 after:absolute after:inset-0 hover:underline focus-visible:underline"
            >
              {name}
            </Link>
          ) : (
            <button
              type="button"
              onClick={onOpenThroughCatalog}
              disabled={pageOpening}
              className="cursor-pointer break-words text-left font-semibold underline-offset-4 after:absolute after:inset-0 hover:underline focus-visible:underline disabled:cursor-wait"
            >
              {name}
            </button>
          )}
          {subtitle && (
            <span className="break-words text-muted-foreground text-sm">{subtitle}</span>
          )}
          {disambiguation && (
            <span className="break-words text-muted-foreground text-xs italic">
              {disambiguation}
            </span>
          )}
          <span className="relative flex flex-wrap items-center gap-x-2 text-xs empty:hidden">
            {found.kind === "manual" && (
              <span className="font-medium text-muted-foreground">{t("search.addedByYou")}</span>
            )}
            {currentRating !== null && mediaItemId !== null && (
              <Link
                to={itemPath(mediaItemId)}
                onClick={onOpened}
                className="flex items-center gap-1 font-semibold text-primary-strong underline-offset-4 hover:underline focus-visible:underline"
              >
                <Star role="img" aria-label={t("rating.label")} className="size-3 fill-current" />
                {mediaWord(mediaType, "ratingAndCount", {
                  rating: currentRating,
                  count: logEntryCount,
                })}
              </Link>
            )}
          </span>
          <ListChips lists={lists} onOpened={onOpened} />
        </div>
        <div
          className={cn(
            "relative flex shrink-0 gap-1.5 md:gap-2",
            // Under 340 px or so the two buttons may not fit side by side, so the second wraps.
            likeable && "basis-full flex-wrap md:basis-auto",
          )}
        >
          {can(mediaType, "log") && (
            <Button
              variant={inLog ? "pressed" : "outline"}
              className="h-11 gap-1.5 px-2 font-semibold has-[>svg]:px-2 md:h-9 md:w-37.5"
              onClick={onExperienced}
            >
              {inLog && <RotateCw aria-hidden className="hidden min-[380px]:block" />}
              {mediaWord(mediaType, inLog ? "experiencedAgain" : "markExperienced")}
            </Button>
          )}
          {can(mediaType, "plan") && (
            <Button
              variant={inBacklog ? "pressed" : "outline"}
              size="icon"
              className="size-11 md:size-9"
              disabled={planning}
              aria-pressed={inBacklog}
              aria-label={mediaWord(mediaType, "planned")}
              title={mediaWord(mediaType, "planned")}
              onClick={onTogglePlanned}
            >
              <Bookmark aria-hidden className={cn(inBacklog && "fill-current")} />
            </Button>
          )}
          {likeable && (
            <LikeButton
              liked={liked}
              busy={liking}
              errorId={likeError ? likeErrorId : undefined}
              className="h-11 px-3 has-[>svg]:px-3 md:h-9"
              onClick={onToggleLiked}
            />
          )}
          {can(mediaType, "collect") && collectOnly && (
            <Button
              variant="outline"
              className="h-11 gap-1.5 px-3 font-semibold has-[>svg]:px-3 md:h-9"
              onClick={onListed}
            >
              <ListPlus aria-hidden />
              {t("mediaItemLists.open")}
            </Button>
          )}
          {can(mediaType, "collect") && !collectOnly && (
            <Button
              variant="outline"
              size="icon"
              className="size-11 md:size-9"
              aria-label={t("mediaItemLists.open")}
              title={t("mediaItemLists.open")}
              onClick={onListed}
            >
              <ListPlus aria-hidden />
            </Button>
          )}
        </div>
      </div>
      {likeError && (
        <div className="relative basis-full md:pl-15">
          <LikeErrorLine id={likeErrorId} error={likeError} />
        </div>
      )}
    </li>
  );
}

// The User's Lists holding a result, each linking to its List: the first few, then how many more.
function ListChips({ lists, onOpened }: { lists: HoldingList[]; onOpened: () => void }) {
  if (lists.length === 0) return null;
  const more = lists.length - maxListChips;
  return (
    <div className="relative flex min-w-0 items-center gap-1 text-muted-foreground">
      <List role="img" aria-label={t("search.lists")} className="mr-0.5 size-3.5 shrink-0" />
      {lists.slice(0, maxListChips).map((list) => (
        <Badge
          key={list.id}
          variant="outline"
          className="block min-w-0 max-w-1/2 shrink truncate text-muted-foreground"
          asChild
        >
          <Link to={listPath(list.id)} onClick={onOpened}>
            {list.name}
          </Link>
        </Badge>
      ))}
      {more > 0 && (
        <Badge variant="outline" className="text-muted-foreground">
          {t("search.moreLists", { count: more })}
        </Badge>
      )}
    </div>
  );
}
