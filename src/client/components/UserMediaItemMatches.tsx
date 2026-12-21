import { Bookmark, BookOpen, Gamepad2, Heart, List, Star } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { MediaType } from "../../shared/api";
import { isLight } from "../../shared/catalog";
import { coverShape } from "../catalog/cover";
import { canProgress } from "../catalog/media-types";
import { type UserMediaItem, userMediaItemStatus } from "../catalog/user-media-items";
import { mediaWord, progressWord } from "../i18n/media-words";
import { t } from "../i18n/t";
import { gridByline, PosterGridItem } from "./PosterGridItem";
import { ResultsBlock } from "./ResultsBlock";

// "In your Saved": the User's Media Items that match, as covers in a sideways strip on a phone,
// bleeding to the screen's edges, and in a grid from md. Each cover opens its Media Item's
// page, where the User acts on it, and remembers the place in the results for coming Back. A square
// cover is shorter, so an album's is wider in the strip, 120 px (`docs/mockups/albums/`). A song,
// which only Collections hold, comes "In your Collections", with its artist under its title
// (`docs/mockups/songs/`), and an artist too, with their round photo and their type
// (`docs/mockups/artists/`).
export function UserMediaItemMatches({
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
