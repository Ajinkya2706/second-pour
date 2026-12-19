import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ShoppingBag, X } from "lucide-react";
import { money, type Product } from "../domain/shop";
import { useShop } from "../app/store";
export function Pack({ p }: { p: Product }) {
  return (
    <div
      className={"pack " + (p.art.length > 1 ? "duo" : "")}
      role="img"
      aria-label={p.name + " coffee packaging"}
    >
      {p.art.map((i) => (
        <i
          key={i}
          style={{
            backgroundPosition:
              (i % 3) * 50 + "% " + Math.floor(i / 3) * 50 + "%",
          }}
        />
      ))}
    </div>
  );
}
export function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      className="w-[min(460px,94%)] border-0 p-0 rounded-[22px] text-inherit bg-cream max-h-[92dvh] backdrop:bg-[#25160d80] backdrop:backdrop-blur-[3px] phone:mx-auto phone:mt-auto phone:mb-(--footer-height) phone:max-h-[calc(100dvh-var(--footer-height)-12px)] phone:w-full phone:max-w-full phone:rounded-b-none"
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="p-6 phone:p-4 [&_section]:mt-[25px]">
        <div className="row">
          <h2 id="modal-title">{title}</h2>
          <button aria-label="Close" className="icon" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Back({ bag = false }) {
  return (
    <Link className="back" to={bag ? "/bag" : "/"}>
      <ArrowLeft size={17} />
      {bag ? "Back to bag" : "Shop coffee"}
    </Link>
  );
}
export function Summary({
  children,
  className = "",
}: {
  children?: ReactNode;
  className?: string;
}) {
  const { q } = useShop();
  return (
    <aside
      className={"panel sticky top-[18px] [&>.row]:mt-[18px] " + className}
    >
      <h2>Order summary</h2>
      <div className="row">
        Total MRP ({q.count})<span>{money(q.mrp)}</span>
      </div>
      <div className="row">
        Product discount<span>−{money(q.mrp - q.subtotal)}</span>
      </div>
      <div className="row">
        Coupon discount
        <span>
          {q.saving ? "−" : ""}
          {money(q.saving)}
        </span>
      </div>
      <div className="row">
        Delivery<span>{q.delivery ? money(q.delivery) : "Free"}</span>
      </div>
      <strong className="row total">
        Amount payable<span>{money(q.payable)}</span>
      </strong>
      <p className="green">
        You’re saving {money(q.mrp - q.subtotal + q.saving)} on coffee.
      </p>
      {children}
    </aside>
  );
}
export function Empty() {
  return (
    <section className="empty">
      <ShoppingBag size={48} />
      <h1>Your bag is empty</h1>
      <p>Pick a coffee and choose your grind to get started.</p>
      <Link className="primary" to="/">
        Shop coffee
      </Link>
    </section>
  );
}
