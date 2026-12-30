import {
  dateAt,
  feedback,
  observations,
  tones,
  topics,
  type Entry,
} from "./data";
export const defaults = {
  period: 0,
  topic: "",
  tone: "",
  source: "",
  query: "",
};
export function filter(rows: Entry[], f: typeof defaults) {
  const q = f.query.toLowerCase().trim();
  return rows.filter(
    (r) =>
      r.period === f.period &&
      (!f.topic || r.topic === f.topic) &&
      (!f.tone || r.tone === f.tone) &&
      (!f.source || r.source === f.source) &&
      (r.text + " " + r.id + " " + r.topic).toLowerCase().includes(q),
  );
}
export const pct = (n: number, total: number) =>
  total ? (100 * n) / total : 0;
export function metrics(rows: Entry[], period: number) {
  const all = filter(rows, { ...defaults, period });
  const negative = all.filter((r) => r.tone === tones[0]);
  const days = Array.from({ length: 30 }, (_, i) => ({
    date: dateAt(period, i),
    Comments: 0,
    Negative: 0,
  }));
  for (const r of all) {
    const d = days.find((day) => day.date === r.date)!;
    d.Comments++;
    if (r.tone === tones[0]) d.Negative++;
  }
  return {
    days,
    total: all.length,
    counts: tones.map((t) => all.filter((r) => r.tone === t).length),
    distribution: topics
      .map((topic) => ({
        topic,
        count: negative.filter((r) => r.topic === topic).length,
      }))
      .sort((a, b) => b.count - a.count),
  };
}
export const toggle = (ids: string[], id: string) =>
  ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id];
export const priorities = ["Not set", "High", "Medium", "Low"];
export const blank = {
  id: "",
  title: "",
  finding: "",
  recommendation: "",
  limitations: "",
  priority: priorities[0],
  ids: [] as string[],
};
export type Opportunity = typeof blank;
const key = "signal:v1";
const customers = new Set(feedback.map((r) => r.id));
const known = new Set([...customers, ...observations.map((r) => r.id)]);
function validate(list: Opportunity[]) {
  if (!Array.isArray(list)) throw Error("Invalid opportunity list");
  const seen = new Set<string>();
  for (const item of list) {
    if (
      !item ||
      "text" in Object(item) ||
      ![item.id, item.title, item.finding, item.recommendation].every(
        (v) => typeof v === "string" && v.trim(),
      ) ||
      typeof item.limitations !== "string" ||
      !priorities.includes(item.priority) ||
      seen.has(item.id) ||
      !Array.isArray(item.ids) ||
      new Set(item.ids).size !== item.ids.length ||
      !item.ids.every((id) => known.has(id)) ||
      !item.ids.some((id) => customers.has(id))
    ) {
      throw Error("Invalid saved opportunity");
    }
    seen.add(item.id);
  }
  return list;
}
export function save(
  storage: Pick<Storage, "getItem" | "setItem">,
  items: Opportunity[],
  item: Opportunity,
) {
  const next = [item, ...items.filter((i) => i.id !== item.id)];
  storage.setItem(key, JSON.stringify(validate(next)));
  return next;
}
export function read(
  storage: Pick<Storage, "getItem" | "setItem">,
): Opportunity[] {
  const list = JSON.parse(storage.getItem(key) ?? "[]");
  return validate(list);
}
