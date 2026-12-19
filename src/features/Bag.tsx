import { Link } from "react-router-dom";

import {
  Minus,
  Plus,
  Trash2,
  TicketPercent,
  Truck,
  ArrowRight,
} from "lucide-react";
import { useShop } from "../app/store";
import { product, money, grinds } from "../domain/shop";
import { Back, Pack, Summary, Empty } from "../shared/ui";
export function Bag() {
  const { bag, q, change } = useShop();
  if (!q.count) return <Empty />;
  return (
    <>
      <Back />
      <h1>
        Your bag <em>({q.count})</em>
      </h1>
      <div className="split">
        <section>
          <div className="strip">
            <Truck />
            {q.delivery
              ? "Add " + money(100000 - q.subtotal) + " more for free delivery."
              : "Your order ships free."}
          </div>
          {bag.lines.map((l, index) => {
            const p = product(l.id);
            const edit = (qty: number, grind = l.grind) =>
              change({ type: "edit", index, line: { ...l, qty, grind } });
            return (
              <article className="line" key={l.id + l.grind}>
                <Pack p={p} />
                <div className="min-w-0 flex-1">
                  <div className="row">
                    <h3>{l.id}</h3>
                    <strong>{money(p.price * l.qty * 100)}</strong>
                  </div>
                  <small>
                    {p.art.length * 250} g · {money(p.price * 100)} each
                  </small>
                  <select
                    aria-label={"Grind for " + l.id}
                    value={l.grind}
                    onChange={(e) => edit(l.qty, e.target.value)}
                  >
                    {grinds.map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                  <div className="row">
                    <div className="flex items-center gap-1 rounded-[32px] border border-line bg-surface [&_button]:grid [&_button]:size-[42px] [&_button]:place-items-center [&_svg]:w-4">
                      <button
                        disabled={l.qty === 1}
                        aria-label={"Decrease " + l.id}
                        onClick={() => edit(l.qty - 1)}
                      >
                        <Minus />
                      </button>
                      {l.qty}
                      <button
                        aria-label={"Increase " + l.id}
                        onClick={() => edit(l.qty + 1)}
                      >
                        <Plus />
                      </button>
                    </div>
                    <button
                      className="icon"
                      aria-label={"Remove " + l.id}
                      onClick={() => edit(0)}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
          <div className="row panel">
            <Link className="back" to="/coupons">
              <TicketPercent />
              {bag.code ? bag.code + " applied · Change" : "Browse coupons"}
            </Link>
            {bag.code && (
              <button
                className="link"
                onClick={() => change({ type: "coupon", code: "" })}
              >
                Remove
              </button>
            )}
          </div>
        </section>
        <Summary>
          <Link className="primary wide" to="/checkout">
            Checkout <ArrowRight size={18} />
          </Link>
        </Summary>
      </div>
    </>
  );
}
