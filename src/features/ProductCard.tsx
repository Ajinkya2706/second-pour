import { clsx } from "clsx";
import { Check, Plus } from "lucide-react";
import { money, discount, type Product } from "../domain/shop";
import { Pack } from "../shared/ui";
const backgrounds = [
  "bg-[#f9e5d4]",
  "bg-[#e1e9f0]",
  "bg-[#edf0d7]",
  "bg-[#efe4f1]",
];
type Props = {
  p: Product;
  count: number;
  index: number;
  pick: (product: Product) => void;
};
export function ProductCard({ p, count, index, pick }: Props) {
  return (
    <article className="flex flex-col">
      <button
        className={clsx(
          "product-photo relative isolate grid place-items-center w-full aspect-[1.08] rounded-[18px] overflow-hidden small:aspect-[.85] small:rounded-[13px]",
          backgrounds[index % 4],
        )}
        onClick={() => pick(p)}
        aria-label={"Choose grind for " + p.name}
      >
        <Pack p={p} />
        <b className="absolute top-3.5 left-3.5 bg-[#fffaf0] text-[#a3340e] py-1.5 px-2.5 rounded-[30px] text-[12px] tracking-[.01em] small:text-[10px] small:top-[5px] small:left-[5px] small:py-1 small:px-[7px]">
          {discount(p)}% off
        </b>
        <span className="absolute bottom-[13px] right-3.5 text-[12px] tracking-[.01em] small:text-[10px] small:right-2 small:bottom-[5px]">
          {p.art.length === 2 ? "2 × " : ""}250 g
        </span>
      </button>
      <div className="mt-4 mb-[5px] uppercase tracking-[.09em] font-[750] text-[11px] text-[#82513b] small:text-[9px] small:mt-3">
        Second Pour · {p.origin}
      </div>
      <h2 className="text-[27px] small:text-[21px]">{p.name}</h2>
      <p className="text-[14px] small:text-[13px] mt-1.5 mb-3.5">
        {p.roast} roast · {p.notes}
      </p>
      <div className="row mt-auto small:flex-wrap">
        <div>
          <strong className="text-[21px] tracking-[-.04em] small:text-[18px]">
            {money(p.price * 100)}
          </strong>{" "}
          <s className="text-[14px] text-[#766a60]">{money(p.mrp * 100)}</s>
        </div>
        <button
          className="catalog-control flex items-center py-2 px-[17px] gap-[7px] border-[#b43a0a] text-[#b43a0a] small:justify-center small:w-full small:text-[14px]"
          aria-label={"Add " + p.name}
          onClick={() => pick(p)}
        >
          {count ? (
            <>
              <Check size={16} />
              {count} in bag
            </>
          ) : (
            <>
              Add <Plus size={17} />
            </>
          )}
        </button>
      </div>
    </article>
  );
}
