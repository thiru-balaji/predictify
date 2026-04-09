const formatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
});

export function formatInr(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) {
    return formatter.format(0);
  }

  return formatter.format(Math.round(amount));
}

