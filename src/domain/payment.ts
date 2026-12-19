export const cards: Record<string, string> = {
  "4111111111111111": "Visa",
  "5555555555554444": "Mastercard",
  "6080000000000000": "RuPay",
};
export const banks = [
  "HDFC Bank",
  "ICICI Bank",
  "State Bank of India",
  "Axis Bank",
  "Bank of Baroda",
  "Bank of India",
  "Canara Bank",
  "Federal Bank",
  "IDBI Bank",
  "Indian Bank",
  "IndusInd Bank",
  "Kotak Mahindra Bank",
  "Punjab National Bank",
  "Union Bank of India",
  "Yes Bank",
];
export const methods = ["UPI", "Card", "Net banking", "Cash on delivery"];
export const blank = {
  upi: "",
  app: "",
  bank: "",
  number: "",
  expiry: "",
  cvv: "",
  name: "",
};
export const digits = (s: string, n: number) =>
  s.replace(/\D/g, "").slice(0, n);
export function network(n: string) {
  if (/^4/.test(n)) return "Visa";
  if (/^5[1-5]/.test(n)) return "Mastercard";
  if (/^60/.test(n)) return "RuPay";
  return "";
}
export function paymentError(
  method: string,
  v: typeof blank,
  amount: number,
  now = new Date(),
) {
  if (method === methods[3])
    return amount < 500000 ? "" : "COD requires an order below ₹5,000.";
  if (method === "Net banking")
    return banks.includes(v.bank) ? "" : "Select a bank.";
  if (method === "UPI")
    return ["Google Pay", "PhonePe", "Paytm"].includes(v.app) ||
      /^[a-z0-9][a-z0-9._-]{1,63}@[a-z][a-z0-9.-]{1,31}$/i.test(v.upi)
      ? ""
      : "Choose an app or enter an ID like demo@upi.";
  if (method !== "Card" || !cards[v.number])
    return "Use one of the test cards above.";
  const [m, y] = v.expiry.split("/").map(Number);
  if (
    !/^(0[1-9]|1[0-2])\/\d{2}$/.test(v.expiry) ||
    new Date(2000 + y, m, 1) <= now
  )
    return "Enter a valid, unexpired MM/YY.";
  if (!/^\d{3}$/.test(v.cvv)) return "Enter a three-digit test CVV.";
  if (!/^[\p{L}][\p{L} .’-]+$/u.test(v.name.trim()))
    return "Enter the test cardholder’s name.";
  return "";
}
export const saved = {
  Name: "Mira Rao",
  Street: "42, Sample Lane, Indiranagar",
  City: "Bengaluru",
  State: "Karnataka",
  PIN: "560038",
  Phone: "9800000000",
};
export function addressError(a: typeof saved) {
  for (const key of ["Name", "Street", "City", "State"] as const) {
    if (
      a[key].trim().length < (key === "Street" ? 5 : 2) ||
      !/[\p{L}]/u.test(a[key])
    )
      return "Check the " + key.toLowerCase() + " field.";
  }
  if (!/^[1-9]\d{5}$/.test(a.PIN)) return "Enter a six-digit Indian PIN.";
  return /^[6-9]\d{9}$/.test(a.Phone)
    ? ""
    : "Enter a 10-digit Indian mobile number.";
}
