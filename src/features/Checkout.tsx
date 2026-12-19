import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Check, ChevronDown } from "lucide-react";
import { useShop } from "../app/store";
import { Back, Dialog, Summary } from "../shared/ui";
import { money, product, quote } from "../domain/shop";
import {
  addressError,
  banks,
  blank,
  cards,
  digits,
  methods,
  network,
  paymentError,
  saved,
} from "../domain/payment";
import { simulatePayment } from "../data/simulator";
function Addresses() {
  const [list, update] = useState([saved]),
    [selected, select] = useState(0),
    [draft, edit] = useState<typeof saved | null>(null),
    [adding, add] = useState(false);
  const error = draft ? addressError(draft) : "";
  return (
    <section className="panel">
      <h2>Delivery address</h2>
      {list.map((a, i) => (
        <label className="choice" key={i}>
          <input
            type="radio"
            name="address"
            checked={selected === i}
            onChange={() => select(i)}
          />
          <span>
            {a.Name}
            <small>
              {a.Street}, {a.City}, {a.State} {a.PIN} · {a.Phone}
            </small>
          </span>
        </label>
      ))}
      <div className="row">
        <button
          className="link"
          onClick={() => {
            edit(list[selected]);
            add(false);
          }}
        >
          Edit address
        </button>
        <button
          className="link"
          onClick={() => {
            edit({
              Name: "",
              Street: "",
              City: "",
              State: "",
              PIN: "",
              Phone: "",
            });
            add(true);
          }}
        >
          + Add address
        </button>
      </div>
      {draft && (
        <Dialog
          title={adding ? "Add address" : "Edit address"}
          close={() => edit(null)}
        >
          <p>Use fictional details only.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (error) return;
              const next = adding ? list.length : selected;
              const copy = list.slice();
              copy[next] = draft;
              update(copy);
              select(next);
              edit(null);
            }}
          >
            {(Object.keys(draft) as (keyof typeof saved)[]).map((k) => (
              <label className="field" key={k}>
                {k}
                <input
                  required
                  autoComplete="off"
                  maxLength={k === "PIN" ? 6 : k === "Phone" ? 10 : 100}
                  inputMode={["PIN", "Phone"].includes(k) ? "numeric" : "text"}
                  value={draft[k]}
                  onChange={(e) => edit({ ...draft, [k]: e.target.value })}
                />
              </label>
            ))}
            <p role="status">{error}</p>
            <button className="primary wide" disabled={!!error}>
              Save address
            </button>
          </form>
        </Dialog>
      )}
    </section>
  );
}
export function Checkout() {
  const { q, finish, change, bag, receipt } = useShop();
  const [method, choose] = useState("UPI"),
    [v, set] = useState(blank),
    [busy, process] = useState(false),
    [failure, fail] = useState(""),
    [show, toggle] = useState(false);
  const lock = useRef(false),
    mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const cod = method === methods[3],
    error = paymentError(method, v, q.payable);
  function patch(data: Partial<typeof blank>) {
    set({ ...v, ...data });
    fail("");
  }
  async function pay() {
    if (lock.current || error) return;
    if (quote(bag).payable !== q.payable) {
      change({ type: "refresh" });
      fail("The offer changed. Review the new total and try again.");
      return;
    }
    lock.current = true;
    process(true);
    const ok = await simulatePayment(
      method === "UPI" && v.upi.toLowerCase() === "fail@upi",
    );
    if (!mounted.current) return;
    if (!ok) {
      lock.current = false;
      process(false);
      fail(
        "Payment failed. No money was taken. Change the UPI ID or choose another method to retry.",
      );
      return;
    }
    finish({
      id:
        "SP-" +
        Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) =>
          n.toString(16).padStart(2, "0"),
        )
          .join("")
          .toUpperCase(),
      time: Date.now(),
      amount: q.payable,
      method:
        method === "Card"
          ? cards[v.number] + " card"
          : v.app || v.bank || method,
      lines: bag.lines,
      summary: bag.lines.map(
        (l) =>
          l.qty +
          " × " +
          l.id +
          " · " +
          l.grind +
          " · " +
          money(product(l.id).price * l.qty * 100),
      ),
    });
    change({ type: "clear" });
  }
  if (!q.count) return <Navigate replace to={receipt ? "/success" : "/bag"} />;
  return (
    <>
      <Back bag />
      <h1>Checkout</h1>
      <p className="strip">
        Demo checkout · Use fictional details only. No money will be taken.
      </p>
      <div className="split checkout">
        <fieldset disabled={busy}>
          <Addresses />
          <section className="panel">
            <h2>Payment method</h2>
            {methods.map((m) => (
              <div key={m}>
                <label className="choice">
                  <input
                    type="radio"
                    name="method"
                    checked={method === m}
                    disabled={m === methods[3] && q.payable >= 500000}
                    onChange={() => {
                      choose(m);
                      set(blank);
                      fail("");
                    }}
                  />
                  {m}
                  {m === methods[3] && <small>Below ₹5,000 only</small>}
                </label>
                {method === m && (
                  <div className="payment">
                    {m === "UPI" && (
                      <>
                        <div className="pills">
                          {["Google Pay", "PhonePe", "Paytm"].map((app) => (
                            <button
                              key={app}
                              aria-pressed={v.app === app}
                              onClick={() => patch({ app, upi: "" })}
                            >
                              {app}
                            </button>
                          ))}
                        </div>
                        <label className="field">
                          Or enter UPI ID
                          <input
                            placeholder="demo@upi"
                            autoComplete="off"
                            value={v.upi}
                            onChange={(e) =>
                              patch({ upi: e.target.value.trim(), app: "" })
                            }
                          />
                        </label>
                        <small>
                          Try fail@upi to simulate a failed payment.
                        </small>
                      </>
                    )}
                    {m === "Card" && (
                      <>
                        <p>
                          Choose a test card. Use a future expiry, 123 and a
                          fictional name.
                        </p>
                        <div className="pills">
                          {Object.entries(cards).map(([number, label]) => (
                            <button
                              key={number}
                              onClick={() => patch({ number })}
                            >
                              {label} · {number.slice(-4)}
                            </button>
                          ))}
                        </div>
                        <label className="field">
                          Test card number · {network(v.number)}
                          <input
                            autoComplete="off"
                            inputMode="numeric"
                            placeholder="4111 1111 1111 1111"
                            value={v.number.replace(/(.{4})(?=.)/g, "$1 ")}
                            onChange={(e) =>
                              patch({ number: digits(e.target.value, 16) })
                            }
                          />
                        </label>
                        <div className="row">
                          <label className="field">
                            Expiry
                            <input
                              placeholder="MM/YY"
                              inputMode="numeric"
                              value={v.expiry}
                              onChange={(e) =>
                                patch({
                                  expiry: digits(e.target.value, 4).replace(
                                    /^(..)(.+)/,
                                    "$1/$2",
                                  ),
                                })
                              }
                            />
                          </label>
                          <label className="field">
                            CVV
                            <input
                              type="password"
                              autoComplete="off"
                              inputMode="numeric"
                              value={v.cvv}
                              onChange={(e) =>
                                patch({ cvv: digits(e.target.value, 3) })
                              }
                            />
                          </label>
                        </div>
                        <label className="field">
                          Cardholder name
                          <input
                            autoComplete="off"
                            value={v.name}
                            onChange={(e) => patch({ name: e.target.value })}
                          />
                        </label>
                      </>
                    )}
                    {m === "Net banking" && (
                      <>
                        <div className="pills">
                          {banks.slice(0, 3).map((bank) => (
                            <button
                              key={bank}
                              aria-pressed={v.bank === bank}
                              onClick={() => patch({ bank })}
                            >
                              {bank}
                            </button>
                          ))}
                        </div>
                        <label className="field">
                          All banks
                          <select
                            value={v.bank}
                            onChange={(e) => patch({ bank: e.target.value })}
                          >
                            <option value="">Select bank</option>
                            {banks.map((b) => (
                              <option key={b}>{b}</option>
                            ))}
                          </select>
                        </label>
                      </>
                    )}
                    {cod && (
                      <p>Pay {money(q.payable)} when your coffee arrives.</p>
                    )}
                    <small aria-live="polite">{error}</small>
                    {failure && <p role="alert">{failure}</p>}
                  </div>
                )}
              </div>
            ))}
          </section>
        </fieldset>
        <div className={"paybox " + (show ? "open" : "")}>
          <button
            className="mobile row"
            onClick={() => toggle(!show)}
            aria-expanded={show}
          >
            Order summary <ChevronDown size={18} />
          </button>
          <Summary />
          <button
            className="primary wide"
            onClick={pay}
            disabled={busy || !!error}
          >
            {busy
              ? "Processing…"
              : (cod
                  ? "Place order · Due on delivery "
                  : failure
                    ? "Retry · "
                    : "Pay ") + money(q.payable)}
          </button>
        </div>
      </div>
    </>
  );
}
export function Success() {
  const { receipt: r, finish, change } = useShop();
  const go = useNavigate();
  if (!r) return <Navigate replace to="/" />;
  const cod = r.method === methods[3];
  const date = (days: number) =>
    new Date(r.time + days * 86400000).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: days ? undefined : "short",
      timeZone: "Asia/Kolkata",
    });
  return (
    <section className="narrow panel receipt">
      <div className="stamp">
        <Check size={38} />
      </div>
      <h1>Order confirmed!</h1>
      <p>
        Mock order {r.id} · {date(0)} IST
      </p>
      <h3>Estimated delivery · {date(4)}</h3>
      {r.summary.map((s) => (
        <p key={s}>{s}</p>
      ))}
      <div className="row total">
        Amount paid <strong>{money(cod ? 0 : r.amount)}</strong>
      </div>
      {cod && <p>Due on delivery · {money(r.amount)}</p>}
      <p>{r.method}</p>
      <button
        className="primary wide"
        onClick={() => {
          finish(null);
          change({ type: "clear" });
          go("/", { replace: true });
        }}
      >
        Continue shopping
      </button>
    </section>
  );
}
