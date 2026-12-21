import type { ReactNode } from "react";
import { Link, Outlet, useLocation, useMatch } from "react-router";
import { cn } from "@/lib/utils";
import { version } from "../../../package.json";
import logoMark from "../assets/logo-mark.svg?raw";
import tmdbLogo from "../assets/tmdb-logo.svg";
import { type LoginLocationState, useAuth } from "../auth";
import { t, tRich } from "../i18n/t";
import { itemPath, listPath, listsPath, savedPath, searchPath } from "../navigation/paths";
import { AccountMenu } from "./AccountMenu";
import { SectionHeaderLinks, SectionTabBar } from "./SectionNav";

// The frame of every page: a header above a content column, and a footer with the credit TMDB's
// terms require (ADR-0004), Open Library's credit under it (ADR-0011), IGDB's under that
// (ADR-0012), MusicBrainz's last (ADR-0013), and the app version, which from `md` ends the last
// credit's line. Header and footer stop at `max-w-6xl`, which Saved uses for its tiles and grids
// of posters, Collections for its cards, one Collection and a Share Link's page for their grids;
// every other page keeps the narrower column, Search one a little wider for its grid of covers,
// and a Media Item's page wider still (960 px of content from `sm`) for its backdrop. Logged out,
// the header holds only the logo, and on a Share Link's page a "Log in" link that comes back to it.
// A logged-in User gets the sections, in a bottom tab bar on a phone and in the header from `md`,
// and the account menu. A User who must set a new password gets only the account menu, to log
// out.
export function AppLayout() {
  const { state } = useAuth();
  const authenticated = state.status === "authenticated";
  const sharePage = useMatch("/s/:token") !== null;
  const savedTiles = useMatch(savedPath) !== null;
  const savedTabs = useMatch("/saved/*") !== null;
  const collectionsPage = useMatch(listsPath) !== null;
  const collectionPage = useMatch(listPath(":listId")) !== null;
  const wide = savedTiles || savedTabs || collectionsPage || collectionPage || sharePage;
  const searchPage = useMatch(searchPath) !== null;
  const mediaItemPage = useMatch(itemPath(":mediaItemId")) !== null;
  const location = useLocation();

  return (
    <div className="flex min-h-svh flex-col pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]">
      <header className="border-b bg-card pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex min-h-14 w-full max-w-6xl items-center gap-7 px-4 md:min-h-15 md:px-6">
          <Link
            to={savedPath}
            aria-label={t("app.name")}
            className="flex min-h-11 shrink-0 items-center gap-1.75 md:gap-2"
          >
            <span
              aria-hidden="true"
              className="size-8.5 md:size-9 [&>svg]:size-full"
              // biome-ignore lint/security/noDangerouslySetInnerHtml: our own SVG file, inlined so its parts take the theme's colours
              dangerouslySetInnerHTML={{ __html: logoMark }}
            />
            <span
              aria-hidden="true"
              className="flex flex-col font-bold font-brand text-base leading-[0.95] tracking-[-0.035em] md:text-[17px]"
            >
              <span>{t("app.nameFirstLine")}</span>
              <span>{t("app.nameSecondLine")}</span>
            </span>
          </Link>
          {authenticated && <SectionHeaderLinks />}
          {(authenticated || state.status === "passwordChangeRequired") && <AccountMenu />}
          {sharePage && state.status === "anonymous" && (
            <Link
              to="/login"
              state={{ from: location.pathname } satisfies LoginLocationState}
              className="-mr-3 ml-auto flex min-h-11 items-center rounded-full px-3 font-semibold text-primary-strong"
            >
              {t("app.logIn")}
            </Link>
          )}
        </div>
      </header>
      <main
        className={cn(
          "mx-auto w-full flex-1 px-4 py-6 md:px-6",
          wide && "max-w-6xl",
          searchPage && "max-w-208",
          mediaItemPage && "max-w-252 sm:px-6",
          !(wide || searchPage || mediaItemPage) && "max-w-3xl",
        )}
      >
        <Outlet />
      </main>
      <footer className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1.5 px-4 py-4 text-muted-foreground text-xs md:px-6">
          <div className="flex flex-col gap-1.5 md:flex-row md:items-center md:gap-4">
            <a
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noreferrer"
              className="shrink-0 self-start md:self-auto"
            >
              <img src={tmdbLogo} alt={t("attribution.tmdbLogo")} className="h-3 w-auto" />
            </a>
            <p>{t("attribution.tmdb")}</p>
          </div>
          <div className="flex flex-col gap-1.5 md:flex-row md:items-center md:gap-4">
            <p>
              {tRich("attribution.openLibrary", {
                link: (text) => <CreditLink href="https://openlibrary.org/">{text}</CreditLink>,
              })}
            </p>
          </div>
          <div className="flex flex-col gap-1.5 md:flex-row md:items-center md:gap-4">
            <p>
              {tRich("attribution.igdb", {
                link: (text) => <CreditLink href="https://www.igdb.com/">{text}</CreditLink>,
              })}
            </p>
          </div>
          <div className="flex flex-col gap-1.5 md:flex-row md:items-center md:gap-4">
            <p>
              {tRich("attribution.musicBrainz", {
                link: (text) => <CreditLink href="https://musicbrainz.org/">{text}</CreditLink>,
              })}
            </p>
            <p className="shrink-0 md:ml-auto">{t("app.version", { version })}</p>
          </div>
        </div>
      </footer>
      {authenticated && <SectionTabBar />}
    </div>
  );
}

// An External Source's name in its credit, linking to the source in a new tab.
function CreditLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="text-foreground underline underline-offset-2"
    >
      {children}
    </a>
  );
}
