import { useEffect, useState, useRef } from "react";
import { Navigate } from "react-router-dom";
import { useShop } from "../../app/store";
import { Back } from "../../shared/ui";
import { money, product, quote } from "../../domain/shop";
import { blank, cards, methods, paymentError } from "../../domain/payment";
import { simulatePayment } from "../../data/simulator";
import { Addresses } from "./Addresses";
import { PaymentMethods } from "./PaymentMethods";
import { PaymentSummary } from "./PaymentSummary";
export function Checkout() {
  const { q, finish, change, bag, receipt } = useShop();
  const [method, choose] = useState("UPI"),
    [v, set] = useState(blank),
    [busy, process] = useState(false),
    [failure, fail] = useState("");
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
      <div className="split tablet:pb-[100px]">
        <fieldset disabled={busy}>
          <Addresses />
          <PaymentMethods
            method={method}
            choose={(m) => {
              choose(m);
              patch(blank);
            }}
            amount={q.payable}
            v={v}
            patch={patch}
            error={error}
            failure={failure}
          />
        </fieldset>
        <PaymentSummary
          amount={q.payable}
          pay={pay}
          busy={busy}
          cod={cod}
          error={error}
          failure={failure}
        />
      </div>
    </>
  );
}
