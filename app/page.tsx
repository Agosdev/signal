"use client";
import { useEffect, useRef, useState, useMemo } from "react";
import {
  LayoutDashboard,
  MessagesSquare,
  ChartNoAxesCombined,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Search,
} from "lucide-react";
import {
  feedback,
  observations,
  topics,
  tones,
  sources,
  periods,
  brands,
} from "./data";
import {
  blank,
  defaults,
  filter,
  toggle,
  save,
  read,
  type Opportunity,
} from "./domain";
import { Overview } from "./overview";
import { EvidenceDrawer, type Panel } from "./drawer";
import { address, locationState } from "./navigation";
const screens = ["Overview", "Customer Research", "Market Intelligence"];
const icons = [LayoutDashboard, MessagesSquare, ChartNoAxesCombined];
export default function Home() {
  const [screen, setScreen] = useState(0),
    [f, set] = useState(defaults),
    [page, paginate] = useState(0),
    [asc, sort] = useState(false);
  const [ids, select] = useState<string[]>([]),
    [companies, compare] = useState(brands.slice(0, 2));
  const [panel, open] = useState<Panel | null>(null),
    [saved, update] = useState<Opportunity[]>([]),
    [error, warn] = useState("");
  const [ready, setReady] = useState(false);
  const [notice, announce] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    try {
      const list = read(localStorage);
      queueMicrotask(() => update(list));
    } catch {
      queueMicrotask(() =>
        warn(
          "Cannot read saved opportunities. Check browser storage before saving.",
        ),
      );
    }
  }, []);
  function focusView() {
    requestAnimationFrame(() => {
      heading.current?.focus();
      window.scrollTo(0, 0);
    });
  }
  useEffect(() => {
    function restore() {
      const state = locationState(location.hash);
      setScreen(state.screen);
      set(state.f);
      sort(state.asc);
      paginate(state.page);
      compare(state.companies);
      announce("");
      open(null);
      setReady(true);
    }
    function back() {
      restore();
      focusView();
    }
    queueMicrotask(restore);
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const url = address(screen, f, page, asc, companies);
    if (location.hash !== url) history.replaceState(null, "", url);
  }, [ready, screen, f, page, asc, companies]);
  function go(index: number) {
    if (index !== screen)
      history.pushState(null, "", address(index, f, page, asc, companies));
    announce("");
    setScreen(index);
    focusView();
  }
  function change(patch: Partial<typeof defaults>) {
    set({ ...f, ...patch });
    paginate(0);
  }
  const rows = useMemo(
    () =>
      filter(feedback, f).sort(
        (a, b) => (asc ? 1 : -1) * a.date.localeCompare(b.date),
      ),
    [f, asc],
  );
  const internal = useMemo(
    () => feedback.filter((r) => ids.includes(r.id)),
    [ids],
  );

  function submit(e: React.FormEvent, item: Opportunity) {
    e.preventDefault();
    try {
      const next = save(localStorage, read(localStorage), {
        ...item,
        id: item.id || crypto.randomUUID(),
      });
      update(next);
      warn("");
      if (!item.id) select([]);
      open(null);
      go(0);
      announce(
        item.id ? "Opportunity updated." : "Opportunity saved on this device.",
      );
    } catch {
      warn("Unable to save. Check storage access and available space.");
    }
  }
  return (
    <>
      <header>
        <div className="wrap">
          <div className="logo">
            <i />
            <i />
            <i />
            <strong>Signal</strong>
          </div>
          <nav>
            {screens.map((s, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={s}
                  aria-current={i === screen ? "page" : undefined}
                  onClick={() => go(i)}
                >
                  <Icon />
                  {s}
                </button>
              );
            })}
          </nav>
          <span className="demo">Simulated data</span>
        </div>
      </header>
      <main className="wrap">
        <div className="title">
          <div>
            <p className="kicker">
              Digital payments / Research & market intelligence
            </p>
            <h1 ref={heading} tabIndex={-1}>
              {screens[screen]}
            </h1>
          </div>
          {screen !== 2 ? (
            <label className="date">
              <CalendarDays />
              <select
                aria-label="Period"
                value={f.period}
                onChange={(e) => change({ period: +e.target.value })}
              >
                {periods.map((p, i) => (
                  <option key={p} value={i}>
                    {p}
                  </option>
                ))}
              </select>
              <ChevronDown />
            </label>
          ) : (
            <button
              className="primary"
              disabled={!internal.length}
              onClick={() => open({ ...blank, ids })}
            >
              Create opportunity <ArrowRight />
            </button>
          )}
        </div>
        <div role="status" className="notice">
          {notice}
        </div>
        {error && !panel && <p role="alert">{error}</p>}
        {screen === 0 && (
          <Overview
            period={f.period}
            saved={saved}
            edit={open}
            inspect={(topic) => {
              change({
                ...defaults,
                period: f.period,
                topic,
                tone: "Negative",
              });
              go(1);
            }}
          />
        )}
        {screen === 1 && (
          <>
            <div className="filters">
              <label className="search">
                <Search />
                <input
                  type="search"
                  placeholder="Search feedback"
                  aria-label="Search feedback"
                  value={f.query}
                  onChange={(e) => change({ query: e.target.value })}
                />
              </label>
              {(["topic", "tone", "source"] as const).map((key, i) => (
                <select
                  key={key}
                  aria-label={["Topic", "Sentiment", "Source"][i]}
                  value={f[key]}
                  onChange={(e) => change({ [key]: e.target.value })}
                >
                  <option value="">
                    All {["topics", "sentiments", "sources"][i]}
                  </option>
                  {[topics, tones, sources][i].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              ))}
              <button onClick={() => change({ ...defaults, period: f.period })}>
                Clear filters
              </button>
            </div>
            <div className="tools">
              <h2 aria-live="polite">{rows.length} comments</h2>
              <span role="status">
                {internal.length} selected across filters
              </span>
              <button
                className="primary"
                disabled={!internal.length}
                onClick={() => go(2)}
              >
                Compare in market <ArrowRight />
              </button>
            </div>
            <section className="tableBox">
              <table className="research" aria-label="Customer feedback">
                <thead>
                  <tr>
                    <th>Select</th>
                    <th aria-sort={asc ? "ascending" : "descending"}>
                      <button
                        onClick={() => {
                          sort(!asc);
                          paginate(0);
                        }}
                      >
                        Date {asc ? "↑" : "↓"}
                      </button>
                    </th>
                    <th>Feedback</th>
                    <th>Topic</th>
                    <th>Sentiment</th>
                    <th>Source</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(page * 10, page * 10 + 10).map((r) => (
                    <tr key={r.id}>
                      <td>
                        <input
                          type="checkbox"
                          aria-label={"Select " + r.id + " · " + r.text}
                          checked={ids.includes(r.id)}
                          onChange={() => select(toggle(ids, r.id))}
                        />
                      </td>
                      <td>{r.date}</td>
                      <td>
                        <button aria-haspopup="dialog" onClick={() => open(r)}>
                          {r.text}
                        </button>
                      </td>
                      <td>{r.topic}</td>
                      <td>
                        <span
                          className={"tone t" + (tones.indexOf(r.tone) + 1)}
                        >
                          {r.tone}
                        </span>
                      </td>
                      <td>{r.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!rows.length ? (
                <p className="empty">
                  No matches. Try clearing filters or changing the period.
                </p>
              ) : (
                <div className="tools">
                  <button disabled={!page} onClick={() => paginate(page - 1)}>
                    Previous
                  </button>
                  Page {page + 1} of {Math.ceil(rows.length / 10)}
                  <button
                    disabled={page * 10 + 10 >= rows.length}
                    onClick={() => paginate(page + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </section>
          </>
        )}
        {screen === 2 && (
          <>
            <p role="status">
              {internal.length
                ? internal.length +
                  " customer comments selected · " +
                  [...new Set(internal.map((i) => i.topic))].join(", ")
                : "Select customer evidence in Customer Research to create an opportunity."}{" "}
              · {ids.length - internal.length} market observations selected
              across competitors
            </p>
            <fieldset className="filters">
              <legend>Compare up to three competitors</legend>
              {brands.map((b) => (
                <label key={b}>
                  <input
                    type="checkbox"
                    checked={companies.includes(b)}
                    disabled={!companies.includes(b) && companies.length >= 3}
                    onChange={() => compare(toggle(companies, b))}
                  />{" "}
                  {b}
                </label>
              ))}
            </fieldset>
            <p className="guide">
              Open an observation to review evidence. “Not assessed” means we
              lack evidence, not that the feature is missing.
            </p>
            {companies.length ? (
              <section className="tableBox">
                <table
                  className="matrix"
                  aria-label="Competitor observations by topic"
                >
                  <thead>
                    <tr>
                      <th>Topic</th>
                      {companies.map((brand) => (
                        <th key={brand}>{brand}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {topics.map((t) => (
                      <tr key={t}>
                        <th>{t}</th>
                        {companies.map((brand) => {
                          const o = observations.find(
                            (r) => r.topic === t && r.brand === brand,
                          );
                          return (
                            <td
                              key={brand}
                              className={o ? undefined : "unknown"}
                            >
                              <strong className="brand">{brand}</strong>
                              {o ? (
                                <button
                                  aria-label={
                                    o.text + " · " + brand + " · " + t
                                  }
                                  aria-pressed={ids.includes(o.id)}
                                  onClick={() => open(o)}
                                >
                                  {ids.includes(o.id) && "✓ "}
                                  {o.text}
                                </button>
                              ) : (
                                "Not assessed"
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            ) : (
              <p>Choose a competitor to view observations.</p>
            )}
          </>
        )}
        <footer>
          Demo workspace · All companies, feedback and analysis are fictional
          and simulated.
        </footer>
      </main>
      {panel && (
        <EvidenceDrawer
          panel={panel}
          ids={ids}
          select={select}
          open={open}
          submit={submit}
          error={error}
        />
      )}
    </>
  );
}
