import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Route,
  Routes,
  Navigate,
  useLocation,
} from "react-router-dom";
import { useEffect } from "react";
import { Header, Footer } from "./app/Layout";
import { Provider } from "./app/store";
import { Catalog } from "./features/Catalog";
import { Bag } from "./features/Bag";
import { Coupons } from "./features/Coupons";
import { Checkout } from "./features/checkout/Checkout";
import { Success } from "./features/Success";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";
import "./styles.css";
function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title =
      (document.querySelector("h1")?.textContent || "Shop") + " | Second Pour";
    document.querySelector("main")?.focus();
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <Header />
      <main
        className="wrap pt-7 phone:pt-4 pb-[calc(80px+var(--footer-height))]"
        tabIndex={-1}
      >
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/bag" element={<Bag />} />
          <Route path="/coupons" element={<Coupons />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/success" element={<Success />} />
          <Route path="*" element={<Navigate replace to="/" />} />
        </Routes>
      </main>
      <Footer />{" "}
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
