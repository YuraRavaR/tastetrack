import {
  BookOpen,
  Clock,
  Disc3,
  Gamepad2,
  type LucideIcon,
  MicVocal,
  Music,
  RotateCcw,
  SearchX,
  Tv,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { MediaType } from "../../shared/api";
import { isLight } from "../../shared/catalog";
import { type Found, foundKey, foundLabel, foundManual, foundMediaType } from "../catalog/found";
import { can } from "../catalog/media-types";
import { useCatalogSearch } from "../catalog/use-catalog-search";
import { useResultActions } from "../catalog/use-result-actions";
import { useResultsScroll, useSearchQuery } from "../catalog/use-search-query";
import { useUserMediaItems } from "../catalog/use-user-media-items";
import { matchUserMediaItems, withoutUserMediaItems } from "../catalog/user-media-items";
import { mediaWord } from "../i18n/media-words";
import { type MessageId, t } from "../i18n/t";
import { planErrorMessage } from "../lists/backlog";
import { EmptyState } from "./EmptyState";
import { LogEntryDialog } from "./LogEntryDialog";
import { ManualMediaItemDialog } from "./ManualMediaItemDialog";
import { type ListsMediaItem, MediaItemListsDialog } from "./MediaItemListsDialog";
import { ResultsBlock } from "./ResultsBlock";
import { SearchResult } from "./SearchResult";
import { MediaItemActionMessage, Toast } from "./Toast";
import { UserMediaItemMatches } from "./UserMediaItemMatches";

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
  const trimmed = query.trim();
  const actions = useResultActions({
    query: trimmed,
    onSavedChanged: userItems.changed,
    onOpening: rememberScroll,
  });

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

  const { lastAction } = actions;
  const loggingMarks = logging && actions.marksOf(logging);

  function addedManually(found: Found) {
    setAddingManually(false);
    setAdded((current) => ({
      query: trimmed,
      found: [found, ...(current.query === trimmed ? current.found : [])],
    }));
    actions.addedByHand(found);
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
      <Toast onDismiss={actions.dismiss}>
        {lastAction && (
          <MediaItemActionMessage
            action={lastAction}
            title={foundLabel(lastAction.found)}
            mediaType={foundMediaType(lastAction.found)}
            onUndo={(mediaItemId, removed) => actions.undo(lastAction.found, mediaItemId, removed)}
          />
        )}
      </Toast>
      {actions.planError && (
        <p role="alert" className="text-destructive text-sm">
          {planErrorMessage(mediaType, actions.planError)}
        </p>
      )}
      {actions.openFailed && (
        <p role="alert" className="text-destructive text-sm">
          {t("search.openFailed", { title: foundLabel(actions.openFailed) })}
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
                  marks={actions.marksOf(found)}
                  likeError={actions.likeErrorOf(found)}
                  pageOpening={actions.opening}
                  onOpened={rememberScroll}
                  onOpenThroughCatalog={() => actions.open(found)}
                  onExperienced={() => setLogging(found)}
                  onTogglePlanned={() => actions.togglePlanned(found)}
                  onToggleLiked={() => actions.toggleLiked(found)}
                  onListed={() =>
                    setListing({
                      label: foundLabel(found),
                      mediaType: foundMediaType(found),
                      mediaItem: () => actions.addToCatalog(found),
                      onHeld: (lists) => actions.listed(found, lists),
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
        mediaItemId={loggingMarks?.mediaItemId ?? null}
        inLog={loggingMarks !== null && loggingMarks.logEntryCount > 0}
        inBacklog={loggingMarks?.inBacklog ?? false}
        onClose={() => setLogging(null)}
        onLogged={(found, entry) => {
          setLogging(null);
          actions.logged(found, entry);
        }}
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
