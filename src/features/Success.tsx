import { Navigate, useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import { useShop } from "../app/store";
import { methods } from "../domain/payment";
import { money } from "../domain/shop";
import { Button } from "../shared/Button";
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
    <section className="receipt panel mx-auto max-w-[680px] text-center py-[60px] px-5 phone:p-4">
      <div className="mx-auto mb-5 grid size-[74px] place-items-center rounded-full bg-[#285f44] text-white animate-stamp">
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
      <Button
        fullWidth
        onClick={() => {
          finish(null);
          change({ type: "clear" });
          go("/", { replace: true });
        }}
      >
        Continue shopping
      </Button>
    </section>
  );
}
