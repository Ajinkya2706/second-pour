import type { PaymentFields } from "./PaymentMethods";
export function UpiPayment({ v, patch }: PaymentFields) {
  return (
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
          onChange={(e) => patch({ upi: e.target.value.trim(), app: "" })}
        />
      </label>
      <small>Try fail@upi to simulate a failed payment.</small>
    </>
  );
}
