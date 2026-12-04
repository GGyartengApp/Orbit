export const money = (n: number, currency = "GHS") =>
  `${currency === "GHS" ? "GH₵" : currency + " "}${n.toLocaleString("en-GH", {
    minimumFractionDigits: n % 1 ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;

export const compact = (n: number) =>
  n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n);

export const URGENCY_LABEL: Record<number, string> = {
  1: "Nice to have",
  2: "Would like",
  3: "Planned",
  4: "Needed",
  5: "Urgent",
};
