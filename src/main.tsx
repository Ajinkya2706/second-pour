import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  NavLink,
  Route,
  Routes,
  Navigate,
  useLocation,
} from "react-router-dom";
import { useEffect, useState } from "react";
import { ShoppingBag, Truck } from "lucide-react";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";
import "./styles.css";
import { Provider, useShop } from "./app/store";
import { Catalog, grindInfo } from "./features/Catalog";
import { Bag, Coupons } from "./features/Bag";
import { Checkout, Success } from "./features/Checkout";
import { Dialog } from "./shared/ui";
import { grinds } from "./domain/shop";
function App() {
  const { q } = useShop(),
    { pathname } = useLocation();
  const [guide, show] = useState(false);
  useEffect(() => {
    document.title =
      (document.querySelector("h1")?.textContent || "Shop") + " | Second Pour";
    document.querySelector("main")?.focus();
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <div className="shipping">
        <Truck size={16} />
        Free delivery on orders above ₹999
      </div>
      <header>
        <div className="wrap row">
          <Link className="brand" to="/">
            <img src="/cup.svg" alt="" />
            Second Pour
          </Link>
          <nav>
            <NavLink to="/">Shop coffee</NavLink>
            <button onClick={() => show(true)}>Grind guide</button>
            <NavLink to="/coupons">Offers</NavLink>
          </nav>
          <Link className="bag" to="/bag">
            <ShoppingBag size={18} />
            Bag <b aria-live="polite">{q.count}</b>
          </Link>
        </div>
      </header>
      <main className="wrap" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/bag" element={<Bag />} />
          <Route path="/coupons" element={<Coupons />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/success" element={<Success />} />
          <Route path="*" element={<Navigate replace to="/" />} />
        </Routes>
      </main>
      <footer>Made with ❤️ by Ajinkya</footer>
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
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <Provider>
      <App />
    </Provider>
  </BrowserRouter>,
);
