export function profit(
  price: number,
  cost: number,
  fee: number,
  tax: number,
  ads: number,
  fixed: number,
  qty: number,
) {
  const cents = (x: number) => Math.round(x * 100);
  const commission = Math.round(price * fee),
    taxes = Math.round(price * tax);
  const contribution =
    cents(price) - cents(cost) - commission - taxes - cents(ads);
  const total = contribution * qty - cents(fixed);
  return {
    commission: commission / 100,
    taxes: taxes / 100,
    unit: contribution / 100,
    total: total / 100,
    margin: price && qty ? total / (price * qty) : 0,
    threshold: contribution > 0 ? Math.ceil(cents(fixed) / contribution) : null,
  };
}
