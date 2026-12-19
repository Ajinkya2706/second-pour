import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { money } from "../../domain/shop";
import { Summary } from "../../shared/ui";
import { Button } from "../../shared/Button";
type Props = {
  amount: number;
  pay: () => void;
  busy: boolean;
  cod: boolean;
  error: string;
  failure: string;
};
export function PaymentSummary({
  amount,
  pay,
  busy,
  cod,
  error,
  failure,
}: Props) {
  const [show, toggle] = useState(false);
  return (
    <div className="paybox sticky top-[18px] tablet:fixed tablet:inset-x-0 tablet:bottom-(--footer-height) tablet:top-auto tablet:z-3 tablet:bg-cream tablet:shadow-[0_-3px_20px_#382e2217] tablet:px-[5%] tablet:pt-2 tablet:pb-3 tablet:max-h-[76dvh] tablet:overflow-auto">
      <button
        className="row hidden tablet:flex w-full min-h-10"
        onClick={() => toggle(!show)}
        aria-expanded={show}
      >
        Order summary <ChevronDown size={18} />
      </button>
      <Summary className={show ? "tablet:static" : "tablet:hidden"} />
      <Button
        fullWidth
        className="tablet:mt-1"
        onClick={pay}
        disabled={busy || !!error}
      >
        {busy
          ? "Processing…"
          : (cod
              ? "Place order · Due on delivery "
              : failure
                ? "Retry · "
                : "Pay ") + money(amount)}
      </Button>
    </div>
  );
}
