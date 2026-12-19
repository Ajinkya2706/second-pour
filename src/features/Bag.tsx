import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  Minus,
  Plus,
  Trash2,
  TicketPercent,
  Truck,
  ArrowRight,
} from "lucide-react";
import { useShop } from "../app/store";
import { product, money, grinds, quote } from "../domain/shop";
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
                <div className="grow">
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
                    <div className="step">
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
export function Coupons() {
  const { bag, q, change, notify } = useShop();
  const [input, set] = useState(""),
    [error, fail] = useState("");
  const go = useNavigate();
  function apply(raw: string) {
    const code = raw.trim().toUpperCase();
    const deal = quote(bag).deals.find((o) => o.code === code);
    if (!code) return fail("Enter a coupon code.");
    if (!deal)
      return fail(
        "Code not found. Check the spelling or choose an offer below.",
      );
    if (deal.reason) return fail(deal.reason);
    if (code === bag.code) return fail("This coupon is already applied.");
    change({ type: "coupon", code });
    notify(code + " applied. You saved " + money(deal.saving) + ".");
    go("/bag");
  }
  const best = Math.max(...q.deals.map((o) => o.saving));
  return (
    <section className="narrow">
      <Back bag={!!q.count} />
      <h1>Coupons</h1>
      <p>One offer per order · Coffee subtotal {money(q.subtotal)}</p>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          apply(input);
        }}
      >
        <input
          className="grow"
          aria-label="Coupon code"
          placeholder="Enter coupon code"
          value={input}
          onChange={(e) => {
            set(e.target.value);
            fail("");
          }}
        />
        <button className="primary">Apply</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {[false, true].map((locked) => {
        const deals = q.deals.filter((d) => !!d.reason === locked);
        return (
          <section key={String(locked)}>
            <h2>
              {locked ? "Unavailable" : "Available"} ({deals.length})
            </h2>
            {!deals.length && (
              <Link className="link" to="/">
                Shop coffee to unlock offers
              </Link>
            )}
            {deals.map((o) => (
              <article className="panel offer" key={o.code}>
                <div className="row">
                  <b className="code">{o.code}</b>
                  {best > 0 && o.saving === best && (
                    <b className="green">Best offer</b>
                  )}
                </div>
                <h3>{o.title}</h3>
                <p>
                  {o.flat
                    ? money(o.flat * 100) + " off"
                    : o.percent + "% off up to " + money(o.cap! * 100)}{" "}
                  · Min. {money(o.min * 100)}
                </p>
                <small>
                  Valid through{" "}
                  {new Date(o.expiry).toLocaleDateString("en-IN", {
                    dateStyle: "medium",
                    timeZone: "Asia/Kolkata",
                  })}
                </small>
                {o.reason ? (
                  <p>{o.reason}</p>
                ) : (
                  <button
                    className="link"
                    disabled={bag.code === o.code}
                    onClick={() => apply(o.code)}
                  >
                    {bag.code === o.code
                      ? "Applied"
                      : "Apply · Save " + money(o.saving)}
                  </button>
                )}
              </article>
            ))}
          </section>
        );
      })}
    </section>
  );
}
