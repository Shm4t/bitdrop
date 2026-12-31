import { useState, useEffect } from "react";
import { profit } from "../lib/profit";
import type { Product } from "../lib/catalog";
const amount = (n: number) =>
  n.toLocaleString("ru-RU", { maximumFractionDigits: 2 }) + " ₽";
const labels = [
  "Комиссия, %",
  "Налог с выручки, %",
  "Реклама на заказ, ₽",
  "Расходы в месяц, ₽",
  "Заказов в месяц",
];
export default function Calculator({
  items,
  back,
}: {
  items: Product[];
  back: () => void;
}) {
  const options = items.flatMap((p) =>
    p.plans.map((t) => ({ ...t, label: p.title + " · " + t.name })),
  );
  const [index, choose] = useState(0);
  const [fields, set] = useState(["3", "0", "0", "500", "100"]);
  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.bitCosts);
      if (
        Array.isArray(data) &&
        data.length === 5 &&
        data.every((x) => typeof x === "string")
      )
        set(data);
    } catch {}
  }, []);
  const t = options[index] || options[0];
  const [fee, tax, ads, fixed, qty] = fields.map(Number);
  const v = profit(t.price, t.cost, fee, tax, ads, fixed, qty);
  const valid =
    fields.every(
      (x, i) =>
        x !== "" && +x >= (i === 4 ? 1 : 0) && +x <= (i < 2 ? 100 : 1000000),
    ) && Number.isInteger(qty);
  return (
    <>
      <h2>Калькулятор прибыли</h2>
      <label className="field">
        Товар и номинал
        <select value={index} onChange={(e) => choose(Number(e.target.value))}>
          {options.map((o, i) => (
            <option key={i} value={i}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      <div className="detail">
        Продажа / закупка
        <b>
          {amount(t.price)} / {amount(t.cost)}
        </b>
      </div>
      <div className="costs">
        {labels.map((l, i) => (
          <label className="field" key={l}>
            {l}
            <input
              type="number"
              step={i === 4 ? 1 : 0.01}
              min={i === 4 ? 1 : 0}
              max={i < 2 ? 100 : 1000000}
              value={fields[i]}
              onChange={(e) => {
                const next = fields.map((x, j) =>
                  i === j ? e.target.value : x,
                );
                set(next);
                try {
                  localStorage.bitCosts = JSON.stringify(next);
                } catch {}
              }}
            />
          </label>
        ))}
      </div>
      {valid ? (
        <>
          <div className="detail">
            Комиссия и налог за заказ<b>{amount(v.commission + v.taxes)}</b>
          </div>
          <div className="detail">
            С заказа до постоянных затрат<b>{amount(v.unit)}</b>
          </div>
          <div className="detail">
            Заказов для безубыточности<b>{v.threshold ?? "Не окупается"}</b>
          </div>
          <div
            className="detail"
            style={{ color: v.total < 0 ? "#ffa2a2" : "#82e9cb" }}
          >
            Прибыль за месяц
            <b>
              {amount(v.total)} · {v.margin.toFixed(1)}%
            </b>
          </div>
        </>
      ) : (
        <p>
          Проверь поля. Ставки от 0 до 100%, число заказов целое от 1 до 1 000
          000. Расходы от 0 до 1 000 000 ₽.
        </p>
      )}
      <p className="hint">
        Прогноз по одному тарифу. Комиссия и налог считаются от цены продажи.
        Ставки условные. Настройки сохраняются в этом браузере.
      </p>
      <button className="primary" onClick={back}>
        К управлению
      </button>
    </>
  );
}
