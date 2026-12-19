import { cards, network, digits } from "../../domain/payment";
import type { PaymentFields } from "./PaymentMethods";
export function CardPayment({ v, patch }: PaymentFields) {
  return (
    <>
      <p>Choose a test card. Use a future expiry, 123 and a fictional name.</p>
      <div className="pills">
        {Object.entries(cards).map(([number, label]) => (
          <button key={number} onClick={() => patch({ number })}>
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
          onChange={(e) => patch({ number: digits(e.target.value, 16) })}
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
                expiry: digits(e.target.value, 4).replace(/^(..)(.+)/, "$1/$2"),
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
            onChange={(e) => patch({ cvv: digits(e.target.value, 3) })}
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
  );
}
