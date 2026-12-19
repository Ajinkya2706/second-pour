import { it, expect } from "vitest";
import {
  quote,
  reduce,
  restore,
  grinds,
  empty,
  evaluate,
  offers,
  money,
} from "./shop";
import { paymentError, blank, addressError, saved, cards } from "./payment";
const line = { id: "Yirgacheffe", grind: grinds[0], qty: 2 };
const now = Date.parse("2026-12-01");
it("applies and removes an offer as quantities change", () => {
  const bag = { lines: [line], code: "POUR15" };
  expect(quote(bag, now)).toMatchObject({
    mrp: 150000,
    subtotal: 120000,
    saving: 18000,
    payable: 102000,
  });
  const next = reduce(bag, {
    type: "edit",
    index: 0,
    line: { ...line, qty: 1 },
  });
  expect(next.code).toBe("");
  expect(quote(next).payable).toBe(64900);
});
it("charges at 999 and waives above it even with discounts", () => {
  expect(
    quote({ lines: [{ ...line, id: "Slow Sunday Duo", qty: 1 }], code: "" })
      .delivery,
  ).toBe(4900);
  expect(quote({ lines: [line], code: "POUR15" }, now).delivery).toBe(0);
  expect(quote(empty).payable).toBe(0);
});
it("caps percentage savings and respects Indian expiry", () => {
  expect(evaluate(offers[1], 240000, now).saving).toBe(30000);
  expect(
    evaluate(offers[0], 50000, Date.parse("2028-12-31T18:29Z")).saving,
  ).toBe(5000);
  expect(
    evaluate(offers[0], 50000, Date.parse("2028-12-31T18:30Z")).saving,
  ).toBe(0);
  expect(money(12345678)).toBe("₹1,23,456.78");
});
it("merges edited variants and ignores stale data", () => {
  const bag = { lines: [line, { ...line, grind: grinds[1] }], code: "" };
  expect(reduce(bag, { type: "edit", line, index: 1 }).lines).toEqual([
    { ...line, qty: 4 },
  ]);
  expect(
    restore(JSON.stringify({ lines: [null, line, { ...line, qty: -1 }] }))
      .lines,
  ).toEqual([line]);
});
it("checks payment and address boundaries", () => {
  expect(paymentError("Cash on delivery", blank, 499999)).toBe("");
  expect(paymentError("Cash on delivery", blank, 500000)).toBeTruthy();
  expect(paymentError("UPI", { ...blank, upi: "me@@upi" }, 500)).toBeTruthy();
  expect(addressError({ ...saved, PIN: "011111" })).toBeTruthy();
  for (const number of Object.keys(cards)) {
    const v = {
      ...blank,
      number,
      cvv: "123",
      name: "Test Name",
      expiry: "12/26",
    };
    expect(paymentError("Card", v, 500, new Date(2026, 11, 31))).toBe("");
    expect(paymentError("Card", v, 500, new Date(2027, 0, 1))).toBeTruthy();
  }
});
