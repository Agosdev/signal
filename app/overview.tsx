import dynamic from "next/dynamic";
import {
  ArrowUpRight,
  Bookmark,
  ChevronRight,
  ScanFace,
  Clock3,
  Receipt,
  Headphones,
  Ellipsis,
} from "lucide-react";
import { feedback, tones, periods } from "./data";
import { metrics, pct, type Opportunity } from "./domain";
const Trend = dynamic(() => import("./trend"), {
  ssr: false,
  loading: () => <section>Loading trend…</section>,
});
const reports = periods.map((_, i) => metrics(feedback, i));
const icons = [ScanFace, Clock3, Receipt, Headphones, Ellipsis];
const round = (n: number) => Number(n.toFixed(1));
const delta = (n: number) => (n > 0 ? "+" : "") + round(n);
export function Overview({
  period,
  inspect,
  saved,
  edit,
}: {
  period: number;
  inspect: (topic: string) => void;
  saved: Opportunity[];
  edit: (o: Opportunity) => void;
}) {
  const { total, counts, days, distribution } = reports[period],
    prev = reports[1];
  return (
    <>
      <div className="stats">
        {["Total feedback", ...tones].map((label, i) => {
          const n = i ? counts[i - 1] : total;
          const change = i
            ? pct(n, total) - pct(prev.counts[i - 1], prev.total)
            : pct(total - prev.total, prev.total);
          return (
            <div key={label}>
              <span className={"tone t" + i}>{label}</span>
              <strong>{i ? round(pct(n, total)) + "%" : n}</strong>
              <small>
                {i ? n + " of " + total : "Comments"}
                {!period && (
                  <b>
                    {" "}
                    · {delta(change)}
                    {i ? " pp" : "%"}
                  </b>
                )}
              </small>
            </div>
          );
        })}
      </div>
      <p className="caption">
        {period
          ? "Earlier 30-day baseline"
          : "Change vs. " + periods[1] + " · pp = percentage points"}
      </p>
      <div className="split">
        <Trend days={days} />
        <section>
          <h2>Negative feedback by topic</h2>
          <p>{counts[0]} negative comments · Select a topic to review</p>
          {distribution.map(({ topic, count }, i) => {
            const Icon = icons[i],
              share = pct(count, counts[0]);
            return (
              <button
                key={topic}
                className="bar"
                onClick={() => inspect(topic)}
              >
                <Icon />
                {topic}
                <span>{count}</span>
                <b>{round(share)}%</b>
                <span className="sr-only">
                  of negative feedback. View comments
                </span>
                <ChevronRight />
                <i>
                  <em style={{ width: share + "%" }} />
                </i>
              </button>
            );
          })}
        </section>
      </div>
      <div className="split">
        <section>
          <h2>Research insights</h2>
          {distribution.slice(0, 2).map(({ topic, count }, i) => (
            <button className="row" key={topic} onClick={() => inspect(topic)}>
              <span>
                <b>{topic}</b>
                <small>
                  {i ? "Second most reported issue" : "Most reported issue"} ·{" "}
                  {count} of {counts[0]} negative comments.{" "}
                  {i
                    ? "Check when users expect funds to arrive."
                    : "Review rejection messages and retry instructions."}
                </small>
              </span>
              <ArrowUpRight />
            </button>
          ))}
        </section>
        <section>
          <h2>
            Saved opportunities <span>{saved.length}</span>
          </h2>
          {saved.length ? (
            saved.map((o) => (
              <button key={o.id} className="row" onClick={() => edit(o)}>
                <Bookmark />
                <span>
                  {o.title}
                  <small>
                    Priority · {o.priority} · {o.ids.length} pieces of evidence
                  </small>
                </span>
                <ChevronRight />
              </button>
            ))
          ) : (
            <p className="empty">
              <Bookmark />
              Select customer feedback and compare it in Market Intelligence to
              save your first opportunity.
            </p>
          )}
        </section>
      </div>
    </>
  );
}
