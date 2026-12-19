import { Link, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { useShop } from "../app/store";
import { money, quote } from "../domain/shop";
import { Back } from "../shared/ui";
import { Button } from "../shared/Button";
function CouponCode({ code }: { code: string }) {
  const label = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const { notify } = useShop();

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      if (label.current) {
        const range = document.createRange();
        range.selectNodeContents(label.current);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      notify("Clipboard unavailable. Copy the highlighted code manually.");
    }
  }

  return (
    <div className="flex items-center gap-2">
      <b
        ref={label}
        className="select-all rounded-md bg-[#ffebcd] py-[7px] px-3 tracking-[.08em]"
      >
        {code}
      </b>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? code + " copied" : "Copy " + code}
        className="flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-[14px] text-brand hover:bg-[#fff3e6]"
      >
        {copied ? <Check size={16} /> : <Copy size={16} />}
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}

export function Coupons() {
  const { bag, q, change, notify } = useShop();
  const [input, set] = useState(""),
    [error, fail] = useState("");
  const go = useNavigate();
  function apply(raw: string) {
    const code = raw.trim().toUpperCase();
    const deal = quote(bag).deals.find((o) => o.code === code);
    if (!code) return fail("Enter a coupon code.");
    if (!deal)
      return fail(
        "Code not found. Check the spelling or choose an offer below.",
      );
    if (deal.reason) return fail(deal.reason);
    if (code === bag.code) return fail("This coupon is already applied.");
    change({ type: "coupon", code });
    notify(code + " applied. You saved " + money(deal.saving) + ".");
    go("/bag");
  }
  const best = Math.max(...q.deals.map((o) => o.saving));
  return (
    <section className="mx-auto max-w-[1080px] [&_h2]:mt-8 [&_h2]:mb-4">
      <Back bag={!!q.count} />
      <h1>Coupons</h1>
      <p>One offer per order · Coffee subtotal {money(q.subtotal)}</p>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          apply(input);
        }}
      >
        <input
          className="min-w-0 flex-1"
          aria-label="Coupon code"
          placeholder="Enter coupon code"
          value={input}
          onChange={(e) => {
            set(e.target.value);
            fail("");
          }}
        />
        <Button>Apply</Button>
      </form>
      {error && <p role="alert">{error}</p>}
      {[false, true].map((locked) => {
        const deals = q.deals.filter((d) => !!d.reason === locked);
        return (
          <section key={String(locked)}>
            <h2>
              {locked ? "Unavailable" : "Available"} ({deals.length})
            </h2>
            {!deals.length && (
              <Link className="link" to="/">
                Shop coffee to unlock offers
              </Link>
            )}
            <div className="grid grid-cols-2 gap-4 phone:grid-cols-1">
              {deals.map((o) => (
                <article
                  className="panel [&_h3]:mt-3 [&_p]:my-1.5"
                  key={o.code}
                >
                  <div className="row flex-wrap">
                    <CouponCode code={o.code} />
                    {best > 0 && o.saving === best && (
                      <b className="green text-[14px]">Best offer</b>
                    )}
                  </div>
                  <h3>{o.title}</h3>
                  <p>
                    {o.flat
                      ? money(o.flat * 100) + " off"
                      : o.percent + "% off up to " + money(o.cap! * 100)}{" "}
                    · Min. {money(o.min * 100)}
                  </p>
                  <small>
                    Valid through{" "}
                    {new Date(o.expiry).toLocaleDateString("en-IN", {
                      dateStyle: "medium",
                      timeZone: "Asia/Kolkata",
                    })}
                  </small>
                  {o.reason ? (
                    <p>{o.reason}</p>
                  ) : (
                    <button
                      className="link"
                      disabled={bag.code === o.code}
                      onClick={() => apply(o.code)}
                    >
                      {bag.code === o.code
                        ? "Applied"
                        : "Apply · Save " + money(o.saving)}
                    </button>
                  )}
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </section>
  );
}
