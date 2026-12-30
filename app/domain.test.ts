import { address, locationState } from "./navigation";
import { brands } from "./data";
import { it, expect } from "vitest";
import {
  blank,
  defaults,
  metrics,
  filter,
  pct,
  read,
  save,
  toggle,
} from "./domain";
import { feedback, topics } from "./data";
it("generates two unique cohorts", () => {
  expect(new Set(feedback.map((r) => r.id)).size).toBe(550);
  for (const [i, total] of [300, 250].entries()) {
    const m = metrics(feedback, i);
    expect(m.total).toBe(total);
    expect(m.counts).toEqual(i ? [90, 100, 60] : [120, 100, 80]);
    expect(m.distribution.map((d) => d.count)).toEqual(
      i ? [30, 25, 18, 12, 5] : [42, 30, 24, 18, 6],
    );
    expect(m.days).toHaveLength(30);
    expect(m.days.reduce((n, d) => n + d.Comments, 0)).toBe(total);
    expect(m.days.reduce((n, d) => n + d.Negative, 0)).toBe(m.counts[0]);
  }
});
it("separates relative growth and share changes", () => {
  expect(pct(300 - 250, 250)).toBe(20);
  expect(pct(120, 300) - pct(90, 250)).toBe(4);
  expect(pct(42, 120)).toBe(35);
  expect(pct(0, 0)).toBe(0);
});
it("combines filters", () => {
  const f = { ...defaults, topic: topics[0], tone: "Negative" };
  const rows = filter(feedback, f);
  expect(rows.length).toBe(42);
  expect(filter(feedback, { ...f, period: 1 })).toHaveLength(30);
  expect(
    filter(feedback, {
      ...f,
      query: rows[0].id.toLowerCase(),
      source: rows[0].source,
    }),
  ).toEqual([rows[0]]);
});
it("toggles selection without duplicates", () => {
  expect(toggle(toggle(["b"], "a"), "a")).toEqual(["b"]);
});
it("round trips and replaces by ID, rejects malformed storage", () => {
  let data = "";
  const storage = {
    getItem: () => data,
    setItem: (_: string, v: string) => {
      data = v;
    },
  };
  const item = {
    ...blank,
    id: "1",
    title: "Review",
    finding: "Retry",
    recommendation: "Explain",
    ids: [feedback[0].id],
  };
  save(storage, [], item);
  expect(read(storage)).toEqual([item]);
  save(storage, read(storage), { ...item, title: "edited" });
  expect(read(storage)).toEqual([{ ...item, title: "edited" }]);
  for (const invalid of [
    "{",
    "{}",
    JSON.stringify([item, item]),
    ...[
      { ids: [] },
      { ids: ["MI-00"] },
      { ids: ["missing"] },
      { ids: [...item.ids, ...item.ids] },
      { text: "untrusted" },
      { priority: "Urgent" },
      { title: " " },
      { recommendation: null },
    ].map((patch) => JSON.stringify([{ ...item, ...patch }])),
  ]) {
    data = invalid;
    expect(() => read(storage)).toThrow();
    expect(data).toBe(invalid);
  }
});
it("round trips filter links and bounds invalid external parameters", () => {
  const f = { ...defaults, topic: topics[0], tone: "Negative" };
  const companies = brands.slice(1);
  expect(locationState(address(1, f, 4, true, companies))).toEqual({
    screen: 1,
    f,
    page: 4,
    asc: true,
    companies,
  });
  const bad = locationState(
    "#bad?period=3&tone=unlisted&page=999&compare=" +
      [...brands, brands[0], "unknown"].join(","),
  );
  expect(bad.screen).toBe(0);
  expect(bad.page).toBe(29);
  expect(bad.f).toEqual(defaults);
  expect(bad.companies).toEqual(brands.slice(0, 3));
  expect(locationState("#research?query=missing-term&page=7").page).toBe(0);
});
