export const cats = [
  "Все товары",
  "Игры",
  "Telegram",
  "Подписки",
  "Подарочные карты",
  "eSIM",
];
export const arts = [
  "steam",
  "stars",
  "premium",
  "esim",
  "ps",
  "xbox",
  "apple",
  "play",
];
export type Plan = { name: string; price: number; cost: number };
export type Product = {
  id: string;
  title: string;
  cat: string;
  art: string;
  kind: "steam" | "telegram" | "code";
  info: string;
  active: boolean;
  plans: Plan[];
};
export type Order = {
  id: string;
  title: string;
  art: string;
  target: string;
  name: string;
  price: number;
  cost: number;
  code: string;
  created: number;
  pid: string;
};
export function validTarget(kind: string, v: string) {
  return kind === "steam"
    ? /^[a-zA-Z0-9_]{3,32}$/.test(v)
    : kind === "telegram"
      ? /^@?[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(v)
      : v === "";
}
