import { banks } from "../../domain/payment";
import type { PaymentFields } from "./PaymentMethods";
export function NetBanking({ v, patch }: PaymentFields) {
  return (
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
  );
}
