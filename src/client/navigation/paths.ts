// The addresses of the sections, of one List and of one Media Item. A Media Type's tab in Saved is
// `libraryPath` in library/library-tabs. Code says List, as GLOSSARY does; the UI calls one a
// "Collection", and so do its addresses.
import type { MediaType } from "../../shared/api";

// Saved's tiles, one per Media Type.
export const savedPath = "/";

export const listsPath = "/collections";

// Collections on a Media Type, which `?type=` names, unless it is films.
export function listsPathOf(mediaType: MediaType): string {
  return mediaType === "film" ? listsPath : `${listsPath}?type=${mediaType}`;
}

export function listPath(listId: number | string): string {
  return `${listsPath}/${listId}`;
}

// The User's Favourites of a Media Type, among Collections: "Favourite artists".
export function favouritesPath(mediaType: MediaType | ":mediaType"): string {
  return `${listsPath}/favourites/${mediaType}`;
}

// A Media Item's page: what it is, and the User's History with it.
export function itemPath(mediaItemId: number | string): string {
  return `/items/${mediaItemId}`;
}

// Search, which opens on films; with `?q=` it opens on that query's results.
export const searchPath = "/search";

// Search on a Media Type, which `?type=` names, unless it is films.
export function searchPathOf(mediaType: MediaType): string {
  return mediaType === "film" ? searchPath : `${searchPath}?type=${mediaType}`;
}
