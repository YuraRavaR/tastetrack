import { type ReactNode, useId } from "react";

// One block of results: a heading with how many it holds, then its list, which the heading names.
export function ResultsBlock({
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
