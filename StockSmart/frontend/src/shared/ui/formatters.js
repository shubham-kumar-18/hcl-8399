export function formatDate(value) {
  return value ? new Date(value).toLocaleDateString("en-IN") : "—";
}

export function money(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(Number(value ?? 0));
}
