import { useEffect, useState } from "react";
import { ArrowDownUp, Check, Plus, Search, X } from "lucide-react";
import {
  grinds,
  discount,
  money,
  products,
  type Product,
} from "../domain/shop";
import { Dialog, Pack } from "../shared/ui";
import { useShop } from "../app/store";
import styles from "./Catalog.module.css";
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
      <button
        disabled={!grind}
        className="primary wide"
        onClick={() => {
          change({ type: "edit", line: { id: p.name, grind, qty: 1 } });
          notify(p.name + " added to your bag.");
          close();
        }}
      >
        Add to bag · {money(p.price * 100)}
      </button>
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
      <section className={styles.banner}>
        <div>
          <b className="eyebrow">Small-batch specialty coffee</b>
          <h1>
            Shop coffee<span>.</span>
          </h1>
          <p>Freshly roasted. Ground your way.</p>
        </div>
      </section>
      <div className={styles.tools}>
        <div className={styles.filters}>
          {["All", "Light", "Medium", "Dark"].map((r) => (
            <button
              key={r}
              aria-pressed={roast === r}
              onClick={() => setRoast(r)}
            >
              {r === "All" ? "All coffees" : r}
            </button>
          ))}
        </div>
        <div className={styles.actions}>
          <label>
            <Search size={18} />
            <input
              type="search"
              aria-label="Search coffees"
              placeholder="Search coffee"
              value={term}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <label>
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
        <div className={styles.grid}>
          {list.map((p) => {
            const count = bag.lines
              .filter((l) => l.id === p.name)
              .reduce((n, l) => n + l.qty, 0);
            return (
              <article key={p.name}>
                <button
                  className={styles.photo}
                  onClick={() => pick(p)}
                  aria-label={"Choose grind for " + p.name}
                >
                  <Pack p={p} />
                  <b>{discount(p)}% off</b>
                  <span>{p.art.length === 2 ? "2 × " : ""}250 g</span>
                </button>
                <div className={styles.meta}>Second Pour · {p.origin}</div>
                <h2>{p.name}</h2>
                <p>
                  {p.roast} roast · {p.notes}
                </p>
                <div className={"row " + styles.buy}>
                  <div>
                    <strong>{money(p.price * 100)}</strong>{" "}
                    <s>{money(p.mrp * 100)}</s>
                  </div>
                  <button aria-label={"Add " + p.name} onClick={() => pick(p)}>
                    {count ? (
                      <>
                        <Check size={16} />
                        {count} in bag
                      </>
                    ) : (
                      <>
                        Add <Plus size={17} />
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {picked && <Picker p={picked} close={() => pick(null)} />}
    </>
  );
}
