import { useEffect, useState } from "react";
import { ArrowDownUp, Search, X } from "lucide-react";
import {
  grinds,
  discount,
  money,
  products,
  type Product,
} from "../domain/shop";
import { Dialog, Pack } from "../shared/ui";
import { useShop } from "../app/store";
import { Button } from "../shared/Button";
import { ProductCard } from "./ProductCard";
export const grindInfo = [
  "For grinding fresh at home",
  "Fine · Espresso machine or moka pot",
  "Medium · Pour-over or drip brewer",
];
function Picker({ p, close }: { p: Product; close: () => void }) {
  const [grind, set] = useState("");
  const { change, notify } = useShop();
  return (
    <Dialog title="Choose your grind" close={close}>
      <div className="line">
        <Pack p={p} />
        <div>
          <h3>{p.name}</h3>
          {p.art.length * 250} g · {money(p.price * 100)}
        </div>
      </div>
      {grinds.map((g, i) => (
        <label className="choice" key={g}>
          <input
            type="radio"
            name="grind"
            checked={g === grind}
            onChange={() => set(g)}
          />
          <span>
            {g}
            <small>{grindInfo[i]}</small>
          </span>
        </label>
      ))}
      <Button
        fullWidth
        disabled={!grind}
        onClick={() => {
          change({ type: "edit", line: { id: p.name, grind, qty: 1 } });
          notify(p.name + " added to your bag.");
          close();
        }}
      >
        Add to bag · {money(p.price * 100)}
      </Button>
    </Dialog>
  );
}
const sorts = {
  Featured: () => 0,
  "Price: low to high": (a: Product, b: Product) => a.price - b.price,
  "Price: high to low": (a: Product, b: Product) => b.price - a.price,
  "Highest discount": (a: Product, b: Product) => discount(b) - discount(a),
};
export function Catalog() {
  const [roast, setRoast] = useState("All"),
    [term, search] = useState(""),
    [sort, order] = useState<keyof typeof sorts>("Featured"),
    [picked, pick] = useState<Product | null>(null);
  const [status, setStatus] = useState("loading");
  const { bag } = useShop();
  useEffect(() => {
    if (status !== "loading") return;
    const img = new Image();
    img.onload = () => setStatus("ready");
    img.onerror = () => setStatus("failed");
    img.src = "/coffee.png";
    return () => {
      img.onload = img.onerror = null;
    };
  }, [status]);
  const list = products
    .filter(
      (p) =>
        (roast === "All" || roast === p.roast) &&
        [p.name, p.origin, p.notes]
          .join(" ")
          .toLowerCase()
          .includes(term.trim().toLowerCase()),
    )
    .sort(sorts[sort]);
  return (
    <>
      <section className="coffee-banner relative isolate overflow-hidden rounded-[22px] flex items-center min-h-[218px] px-[4%] py-[38px] compact:p-6 compact:min-h-[180px] small:p-5 small:min-h-[155px] small:rounded-2xl">
        <div>
          <b className="uppercase text-[12px] tracking-[.15em] text-[#a23310] small:text-[9px] small:tracking-[.08em]">
            Small-batch specialty coffee
          </b>
          <h1 className="text-[clamp(52px,5.9vw,88px)] tracking-[-.065em] my-1.5 small:text-[39px] small:max-w-[150px] small:leading-[.96]">
            Shop coffee<span className="text-[#ed5119]">.</span>
          </h1>
          <p className="m-0 text-[#594031] text-[18px] compact:text-[15px] small:hidden">
            Freshly roasted. Ground your way.
          </p>
        </div>
      </section>
      <div className="flex items-center gap-2.5 justify-between mt-7 mb-[22px] flex-wrap compact:my-[18px]">
        <div className="flex items-center gap-2.5 compact:w-full small:gap-[5px] tiny:flex-wrap">
          {["All", "Light", "Medium", "Dark"].map((r) => (
            <button
              className="catalog-control px-5 py-2.5 laptop:px-[15px] laptop:py-[9px] small:px-0.5 small:py-1.5 small:text-[13px] small:flex-1 small:first:flex-[1.3] aria-pressed:bg-ink aria-pressed:text-white aria-pressed:border-ink"
              key={r}
              aria-pressed={roast === r}
              onClick={() => setRoast(r)}
            >
              {r === "All" ? "All coffees" : r}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2.5 compact:w-full small:gap-[5px] tiny:flex-col">
          <label className="catalog-search">
            <Search size={18} />
            <input
              type="search"
              aria-label="Search coffees"
              placeholder="Search coffee"
              value={term}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <label className="catalog-search">
            <ArrowDownUp size={17} />
            <select
              value={sort}
              onChange={(e) => order(e.target.value as keyof typeof sorts)}
              aria-label="Sort coffees"
            >
              {Object.keys(sorts).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
      </div>
      {status === "failed" ? (
        <div className="empty" role="alert">
          Coffee images couldn’t load.{" "}
          <button onClick={() => setStatus("loading")}>Try again</button>
        </div>
      ) : status === "loading" ? (
        <p role="status">Loading coffees…</p>
      ) : !list.length ? (
        <div className="empty">
          <h2>No coffees found</h2>
          <button
            className="back"
            onClick={() => {
              search("");
              setRoast("All");
            }}
          >
            <X />
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-4 laptop:grid-cols-3 compact:grid-cols-2 tiny:grid-cols-1 gap-y-[42px] gap-x-[22px] small:gap-y-7 small:gap-x-3">
          {list.map((p, index) => {
            const count = bag.lines
              .filter((l) => l.id === p.name)
              .reduce((n, l) => n + l.qty, 0);
            return (
              <ProductCard
                key={p.name}
                p={p}
                count={count}
                index={index}
                pick={pick}
              />
            );
          })}
        </div>
      )}
      {picked && <Picker p={picked} close={() => pick(null)} />}
    </>
  );
}
