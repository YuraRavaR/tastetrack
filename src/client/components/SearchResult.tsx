import { Bookmark, ListPlus, RotateCw, Star } from "lucide-react";
import { useId } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  type Found,
  foundDisambiguation,
  foundMediaType,
  foundRowTitle,
  foundSubtitle,
} from "../catalog/found";
import { can } from "../catalog/media-types";
import type { ResultMarks } from "../catalog/result-marks";
import { mediaWord } from "../i18n/media-words";
import { t } from "../i18n/t";
import { itemPath } from "../navigation/paths";
import { LikeButton, type LikeError, LikeErrorLine } from "./LikeButton";
import { ListChips } from "./ListChips";
import { Poster } from "./Poster";

// One of the External Source's results. Its title opens its page and stretches over the whole
// row, so on a phone a tap on the cover or around the title opens it too; the row's other controls
// sit above. A book is named without its year, which follows its authors on the next line. The
// row has the controls its Media Type can use so far. A song's or an artist's disambiguation
// follows quietly, in italics. `marks` is what the row shows of the User's own.
export function SearchResult({
  found,
  marks,
  likeError,
  pageOpening,
  onOpened,
  onOpenThroughCatalog,
  onExperienced,
  onTogglePlanned,
  onToggleLiked,
  onListed,
}: {
  found: Found;
  marks: ResultMarks;
  likeError: LikeError | null;
  pageOpening: boolean;
  onOpened: () => void;
  onOpenThroughCatalog: () => void;
  onExperienced: () => void;
  onTogglePlanned: () => void;
  onToggleLiked: () => void;
  onListed: () => void;
}) {
  const likeErrorId = useId();
  const mediaType = foundMediaType(found);
  const { mediaItemId, currentRating, logEntryCount, lists, inBacklog } = marks;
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
              disabled={marks.planning}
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
              liked={marks.inFavourites}
              busy={marks.liking}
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
