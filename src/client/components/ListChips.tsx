import { List } from "lucide-react";
import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import type { HoldingList } from "../../shared/api";
import { t } from "../i18n/t";
import { listPath } from "../navigation/paths";

// How many of a result's Lists its row names, before saying how many more hold it.
const maxListChips = 2;

// The User's Lists holding a result, each linking to its List: the first few, then how many more.
export function ListChips({ lists, onOpened }: { lists: HoldingList[]; onOpened: () => void }) {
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
