import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import {
  empty,
  quote,
  reduce,
  restore,
  type Action,
  type Bag,
  type Quote,
  type Receipt,
} from "../domain/shop";
type Store = {
  bag: Bag;
  q: Quote;
  change: (a: Action) => void;
  receipt: Receipt | null;
  finish: (r: Receipt | null) => void;
  notify: (s: string) => void;
};
const Context = createContext<Store>(null!);
export const useShop = () => useContext(Context);
function readBag() {
  try {
    return restore(localStorage.getItem("sp.bag"));
  } catch {
    return empty;
  }
}
function readReceipt() {
  try {
    const r = JSON.parse(sessionStorage.getItem("sp.order") || "null");
    if (
      r?.id &&
      Array.isArray(r.summary) &&
      typeof r.time === "number" &&
      typeof r.method === "string" &&
      typeof r.amount === "number"
    )
      return r as Receipt;
  } catch {}
  return null;
}
export function Provider({ children }: { children: ReactNode }) {
  const [bag, dispatch] = useReducer(reduce, null, readBag);
  const [receipt, setReceipt] = useState(readReceipt);
  const [notice, notify] = useState("");
  const [warning, warn] = useState("");
  const q = quote(bag);
  function finish(r: Receipt | null) {
    setReceipt(r);
    try {
      if (r) sessionStorage.setItem("sp.order", JSON.stringify(r));
      else sessionStorage.removeItem("sp.order");
    } catch {
      warn("Session storage unavailable. Save your receipt before refreshing.");
    }
  }
  function change(a: Action) {
    if (a.type === "edit" && receipt) finish(null);
    if (a.type === "edit" && bag.code) {
      const next = reduce(bag, a);
      if (!next.code)
        notify(
          bag.code +
            " removed. " +
            (quote({ ...next, code: bag.code }).deal?.reason ||
              "Offer unavailable."),
        );
    }
    dispatch(a);
  }
  useEffect(() => {
    try {
      localStorage.setItem("sp.bag", JSON.stringify(bag));
    } catch {
      warn("Storage unavailable. Your bag may reset on refresh.");
    }
    if (bag.code && !quote(bag).saving) {
      notify("Your saved offer is no longer available.");
      dispatch({ type: "refresh" });
    }
  }, [bag]);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => notify(""), 3600);
    return () => clearTimeout(id);
  }, [notice]);
  return (
    <Context.Provider value={{ bag, q, change, receipt, finish, notify }}>
      {warning && <div role="alert">{warning}</div>}
      {children}
      <div
        role="status"
        className={
          notice
            ? "toast pointer-events-none fixed bottom-[calc(var(--footer-height)+16px)] left-1/2 -translate-x-1/2 bg-ink text-white rounded-2xl py-4 px-[22px] z-10 w-max max-w-[92%] shadow-[0_4px_25px_#39221224]"
            : ""
        }
      >
        {notice}
      </div>
    </Context.Provider>
  );
}
