import products from "../data/products.json";
export { products };
export type Product = (typeof products)[number];
export const grinds = ["Whole bean", "Espresso grind", "Filter grind"];
export type Line = { id: string; grind: string; qty: number };
export type Bag = { lines: Line[]; code: string };
export const empty: Bag = { lines: [], code: "" };
export const product = (id: string) => products.find((p) => p.name === id)!;
export const money = (paise: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: paise % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(paise / 100);
export const discount = (p: Product) =>
  Math.round((100 * (p.mrp - p.price)) / p.mrp);
export const offers = [
  { code: "BREW50", title: "A little pick-me-up", min: 499, flat: 50 },
  {
    code: "POUR15",
    title: "The daily ritual",
    min: 999,
    percent: 15,
    cap: 300,
  },
  { code: "ROAST200", title: "Restock the shelf", min: 1499, flat: 200 },
  {
    code: "STOCKUP",
    title: "Fill the pantry",
    min: 2499,
    percent: 20,
    cap: 500,
  },
  { code: "FIRSTCUP", title: "Opening weekend", min: 699, flat: 100 },
].map((o) => ({
  ...o,
  expiry: o.code === "FIRSTCUP" ? "2025-05-01" : "2028-12-31",
}));
export function evaluate(
  o: (typeof offers)[number],
  subtotal: number,
  now = Date.now(),
) {
  const reason =
    now >= Date.parse(o.expiry + "T23:59:59.999+05:30")
      ? "This offer has expired."
      : subtotal < o.min * 100
        ? "Add " + money(o.min * 100 - subtotal) + " more to unlock."
        : "";
  const value = o.flat
    ? o.flat * 100
    : Math.min(o.cap! * 100, Math.round((subtotal * o.percent!) / 100));
  return { ...o, reason, saving: reason ? 0 : Math.min(value, subtotal) };
}
export function quote(bag: Bag, now = Date.now()) {
  const total = (field: "price" | "mrp") =>
    bag.lines.reduce((s, l) => s + product(l.id)[field] * 100 * l.qty, 0);
  const subtotal = total("price"),
    mrp = total("mrp");
  const deals = offers.map((o) => evaluate(o, subtotal, now));
  const deal = deals.find((o) => o.code === bag.code);
  const saving = deal?.saving ?? 0,
    delivery = subtotal > 99900 || !subtotal ? 0 : 4900;
  return {
    subtotal,
    mrp,
    deals,
    deal,
    saving,
    delivery,
    payable: subtotal - saving + delivery,
    count: bag.lines.reduce((s, l) => s + l.qty, 0),
  };
}
export type Quote = ReturnType<typeof quote>;
export type Action =
  | { type: "edit"; line: Line; index?: number }
  | { type: "coupon"; code: string }
  | { type: "clear" }
  | { type: "refresh" };
export function reduce(bag: Bag, a: Action): Bag {
  if (a.type === "clear") return empty;
  let { lines, code } = bag;
  if (a.type === "coupon") code = a.code;
  if (a.type === "edit") {
    const { line, index } = a;
    lines = lines.filter((_, i) => i !== index);
    if (line.qty > 0) {
      const same = lines.find(
        (l) => l.id === line.id && l.grind === line.grind,
      );
      if (same)
        lines = lines.map((l) =>
          l === same ? { ...l, qty: l.qty + line.qty } : l,
        );
      else lines.splice(index ?? lines.length, 0, line);
    }
  }
  const q = quote({ lines, code });
  return { lines, code: q.saving ? code : "" };
}
export function restore(raw: string | null): Bag {
  const data = JSON.parse(raw || "null");
  if (!Array.isArray(data?.lines)) return empty;
  const lines = data.lines.filter(
    (l: Line) =>
      l &&
      product(l.id) &&
      grinds.includes(l.grind) &&
      Number.isSafeInteger(l.qty) &&
      l.qty > 0 &&
      l.qty <= 1000000,
  );
  return { lines, code: typeof data.code === "string" ? data.code : "" };
}
export type Receipt = {
  id: string;
  time: number;
  method: string;
  lines: Line[];
  amount: number;
  summary: string[];
};
