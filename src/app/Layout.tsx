import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ShoppingBag, Truck } from "lucide-react";
import { useShop } from "./store";
import { Dialog } from "../shared/ui";
import { grinds } from "../domain/shop";
import { grindInfo } from "../features/Catalog";
export function Header() {
  const { q } = useShop();
  const [guide, show] = useState(false);
  return (
    <>
      <div className="flex items-center gap-2 justify-center bg-ink text-[#fff7e7] text-[13px] p-[9px] font-[550]">
        <Truck size={16} />
        Free delivery on orders above ₹999
      </div>
      <header className="border-b border-line">
        <div className="wrap row h-20 phone:h-auto phone:flex-wrap phone:pt-3 phone:gap-0.5">
          <Link
            className="flex items-center gap-2 font-display text-[32px] tablet:text-[26px] leading-[1.08] font-[820] tracking-[-.065em]"
            to="/"
          >
            <img className="w-[39px] phone:w-8" src="/cup.svg" alt="" />
            Second Pour
          </Link>
          <nav className="flex items-center gap-[38px] font-semibold mr-[8%] tablet:gap-[18px] tablet:m-0 tablet:text-[14px] phone:order-3 phone:w-full phone:justify-center phone:gap-[26px] [&>*]:py-3 [&>*]:border-b-2 [&>*]:border-transparent [&>.active]:border-brand [&>.active]:text-brand [&>*:hover]:text-brand [&>*:hover]:border-brand">
            <NavLink to="/">Shop coffee</NavLink>
            <button onClick={() => show(true)}>Grind guide</button>
            <NavLink to="/coupons">Offers</NavLink>
          </nav>
          <Link
            className="flex items-center justify-center min-h-[46px] gap-[9px] rounded-[40px] bg-ink text-white font-[650] px-4 py-2.5 hover:bg-brand-dark phone:min-h-[42px] phone:py-[7px] phone:px-3 phone:text-[14px]"
            to="/bag"
          >
            <ShoppingBag size={18} />
            Bag{" "}
            <b
              className="rounded-[30px] bg-[#ffcfaa] text-ink px-[7px] py-[3px] text-[13px]"
              aria-live="polite"
            >
              {q.count}
            </b>
          </Link>
        </div>
      </header>
      {guide && (
        <Dialog title="Grind guide" close={() => show(false)}>
          {grinds.map((g, i) => (
            <section key={g}>
              <h3>{g}</h3>
              <p>{grindInfo[i]}</p>
            </section>
          ))}
        </Dialog>
      )}
    </>
  );
}
export function Footer() {
  return (
    <footer className="fixed inset-x-0 bottom-0 z-4 h-(--footer-height) pb-[env(safe-area-inset-bottom,0px)] grid place-items-center bg-paper border-t border-line text-[#594031] text-[13px] font-semibold">
      Made with ❤️ by Ajinkya
    </footer>
  );
}
