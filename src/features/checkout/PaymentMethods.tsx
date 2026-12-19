import { methods, type blank } from "../../domain/payment";
import { money } from "../../domain/shop";
import { UpiPayment } from "./UpiPayment";
import { CardPayment } from "./CardPayment";
import { NetBanking } from "./NetBanking";
export type PaymentFields = {
  v: typeof blank;
  patch: (changes: Partial<typeof blank>) => void;
};
type Props = PaymentFields & {
  method: string;
  choose: (method: string) => void;
  amount: number;
  error: string;
  failure: string;
};
export function PaymentMethods({
  method,
  choose,
  amount,
  v,
  patch,
  error,
  failure,
}: Props) {
  return (
    <section className="panel mt-5">
      <h2>Payment method</h2>
      {methods.map((m) => (
        <div key={m}>
          <label className="choice">
            <input
              type="radio"
              name="method"
              checked={method === m}
              disabled={m === methods[3] && amount >= 500000}
              onChange={() => {
                choose(m);
              }}
            />
            {m}
            {m === methods[3] && <small>Below ₹5,000 only</small>}
          </label>
          {method === m && (
            <div className="pt-2 pb-4 [&_small]:mt-2.5">
              {m === "UPI" && <UpiPayment v={v} patch={patch} />}
              {m === "Card" && <CardPayment v={v} patch={patch} />}
              {m === "Net banking" && <NetBanking v={v} patch={patch} />}
              {m === methods[3] && (
                <p>Pay {money(amount)} when your coffee arrives.</p>
              )}
              <small aria-live="polite">{error}</small>
              {failure && <p role="alert">{failure}</p>}
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
