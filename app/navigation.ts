import { feedback, brands, sources, tones, topics } from "./data";
import { defaults, filter } from "./domain";

const routes = ["overview", "research", "market"];
export function address(
  screen: number,
  f: typeof defaults,
  page: number,
  asc: boolean,
  companies: string[],
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(f)) {
    if (value) params.set(key, String(value));
  }
  if (page) params.set("page", String(page + 1));
  if (asc) params.set("order", "asc");
  if (companies.join() !== brands.slice(0, 2).join())
    params.set("compare", companies.join());
  return "#" + routes[screen] + (params.size ? "?" + params : "");
}

export function locationState(hash: string) {
  const [route, search] = hash.slice(1).split("?");
  const params = new URLSearchParams(search);
  const choice = (key: string, values: string[]) =>
    values.find((v) => v === params.get(key)) ?? "";
  const f = {
    ...defaults,
    period: params.get("period") === "1" ? 1 : 0,
    topic: choice("topic", topics),
    tone: choice("tone", tones),
    source: choice("source", sources),
    query: params.get("query") ?? "",
  };
  const last = Math.ceil(filter(feedback, f).length / 10) - 1;
  const requested = Number(params.get("page"));
  const page = Number.isInteger(requested)
    ? Math.max(0, Math.min(last, requested - 1))
    : 0;
  const names = params.get("compare");
  const companies =
    names === null
      ? brands.slice(0, 2)
      : [
          ...new Set(names.split(",").filter((name) => brands.includes(name))),
        ].slice(0, 3);
  return {
    screen: Math.max(0, routes.indexOf(route)),
    f,
    page,
    asc: params.get("order") === "asc",
    companies,
  };
}
