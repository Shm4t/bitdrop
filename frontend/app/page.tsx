"use client";
import Calculator from "./Calculator";
import { useEffect, useState, useRef } from "react";
import {
  Search,
  Heart,
  Package,
  SlidersHorizontal,
  LayoutGrid,
  Gamepad2,
  Send,
  Crown,
  Gift,
  Globe2,
  Check,
  Plus,
  X,
  ChevronDown,
  ArrowDownUp,
  Copy,
  ShoppingBag,
  Trash2,
  Pencil,
  Settings2,
  ChevronLeft,
  ChevronRight,
  Wifi,
  FlaskConical,
  RefreshCw,
} from "lucide-react";
import {
  cats,
  arts,
  validTarget,
  type Order,
  type Product,
} from "../lib/catalog";
const rub = (v: number) => v.toLocaleString("ru-RU") + " ₽";
const min = (p: Product) => Math.min(...p.plans.map((t) => t.price));
const icons = [LayoutGrid, Gamepad2, Send, Crown, Gift, Globe2];
const captions: Record<string, string> = {
  stars: "Пополни баланс себе или отправь звёзды другу",
  steam: "Выбери сумму и укажи логин аккаунта",
  esim: "Интернет в поездке без замены SIM-карты",
};
function Art({ a }: { a: string }) {
  const pic = a === "stars" ? "star" : a === "premium" ? "premium" : "";
  return (
    <div aria-hidden="true" className={"art " + a}>
      {pic ? (
        <img alt="" src={"/static/" + pic + ".webp"} />
      ) : a === "esim" ? (
        <span className="sim">
          <Wifi size={45} strokeWidth={2.6} />
          <strong>eSIM</strong>
        </span>
      ) : (
        <svg viewBox="0 0 100 100" fill="white" aria-hidden="true">
          {a === "steam" ? (
            <>
              <circle cx="50" cy="50" r="48" fill="#081b37" />
              <path d="M1 48 32 61l7-1 16-23a19 19 0 1 1 20 18L50 72a15 15 0 0 1-29 5L4 70Z" />
              <circle cx="73" cy="36" r="13" fill="#081b37" />
              <circle
                cx="73"
                cy="36"
                r="10"
                stroke="white"
                strokeWidth="1.5"
                fill="#081b37"
              />
              <circle cx="36" cy="73" r="11.5" fill="#081b37" />
              <path d="M3 53 39 68a7 7 0 1 1-6 13L4 69Z" />
            </>
          ) : a === "ps" ? (
            <path d="M41 6v75l16 5V24q0-5 4-4t4 6v25q20 10 20-12Q85 18 62 12ZM35 52 9 61q-19 8 7 14l19 2v-8l-11-1q-5-1 0-3l11-4ZM62 56q16-4 31 1 15 5-1 12L62 80v-9l21-7q4-2-2-3-7-1-19 4Z" />
          ) : a === "xbox" ? (
            <>
              <circle cx="50" cy="50" r="46" />
              <path
                fill="#118039"
                d="M16 19Q28 0 50 16 73 0 85 19 76 9 58 26 89 60 88 78 71 52 50 38 29 52 12 78 10 61 42 26 24 9 16 19"
              />
            </>
          ) : a === "apple" ? (
            <path d="M52 24Q52 7 71 3 71 19 52 24ZM90 72Q80 97 70 95C58 94 58 87 40 95Q25 99 14 67C5 37 25 21 41 27L51 31C60 28 75 18 88 35Q64 53 90 72" />
          ) : (
            <>
              <path fill="#52bcff" d="M13 5 59 51 13 95Z" />
              <path fill="#60e9a1" d="m13 5 64 34-18 12Z" />
              <path fill="#ff5369" d="m13 95 64-34-18-10Z" />
              <path fill="#ffe478" d="M59 51 77 39q26 11 0 22Z" />
            </>
          )}
        </svg>
      )}
    </div>
  );
}
function Modal({
  close,
  children,
}: {
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      aria-label="Bitdrop"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">
        <button className="close icon" aria-label="Закрыть" onClick={close}>
          <X size={21} />
        </button>
        {children}
      </div>
    </dialog>
  );
}
export default function Home() {
  const [products, setProducts] = useState<Product[]>([]),
    [orders, setOrders] = useState<Order[]>([]),
    [fav, setFav] = useState<string[]>([]),
    [favorites, F] = useState(false),
    [cat, C] = useState(0),
    [search, Q] = useState(""),
    [sort, S] = useState("По умолчанию"),
    [slide, L] = useState(0);
  const [staff, setStaff] = useState(false);
  const [panel, M] = useState(""),
    [p, P] = useState<Product>({
      id: "",
      title: "",
      cat: "",
      art: "",
      kind: "code",
      info: "",
      active: false,
      plans: [],
    }),
    [idx, I] = useState(0),
    [target, T] = useState(""),
    [order, O] = useState<Order>(),
    [busy, B] = useState(false),
    [error, E] = useState(""),
    [ready, R] = useState(false),
    [down, D] = useState(false),
    [copied, K] = useState(false);
  const key = useRef(""),
    input = useRef<HTMLInputElement>(null);
  async function reload() {
    D(false);
    try {
      const r = await fetch("/api/shop", { cache: "no-store" });
      if (!r.ok) throw Error();
      const v = (await r.json()) as {
        products: Product[];
        orders: Order[];
        staff: boolean;
      };
      setStaff(v.staff);
      setProducts(v.products);
      setOrders(v.orders);
      R(true);
    } catch {
      D(true);
    }
  }
  useEffect(() => {
    reload();
    try {
      setFav(JSON.parse(localStorage.bitdrop || "[]"));
    } catch {}
  }, []);
  function open(panel: string) {
    M(panel);
    E("");
    K(false);
  }
  function select(x: Product) {
    P(x);
    I(0);
    T(
      x.kind === "steam"
        ? "demo_player"
        : x.kind === "telegram"
          ? "@demo_user"
          : "",
    );
    key.current = crypto.randomUUID();
    open("item");
  }
  function wish(id: string) {
    const next = fav.includes(id) ? fav.filter((x) => x !== id) : [...fav, id];
    setFav(next);
    try {
      localStorage.bitdrop = JSON.stringify(next);
    } catch {}
  }
  function clear() {
    Q("");
    C(0);
    F(false);
  }
  const slides = ["stars", "steam", "esim"]
    .map((id) => products.find((x) => x.id === id && x.active))
    .filter(Boolean) as Product[];
  const hero = slides[slide % slides.length];
  const shown = products.filter(
    (x) =>
      x.active &&
      (!favorites || fav.includes(x.id)) &&
      (!cat || x.cat === cats[cat] || (cat === 3 && x.id === "premium")) &&
      [
        x.title,
        x.cat,
        x.info,
        ...x.plans.map((t) => t.name),
        (
          {
            steam: "стим",
            stars: "звёзды звезды телеграм",
            premium: "телеграм премиум",
            esim: "есим дубай",
            ps: "psn",
          } as any
        )[x.id],
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  if (sort === "Сначала дешевле") shown.sort((a, b) => min(a) - min(b));
  if (sort === "Сначала дороже") shown.sort((a, b) => min(b) - min(a));
  if (sort === "По названию")
    shown.sort((a, b) => a.title.localeCompare(b.title, "ru"));
  const plan = p.plans[idx] || p.plans[0];
  async function send(save = false) {
    if (busy || !ready) return;
    B(true);
    E("");
    try {
      const r = await fetch("/api/shop", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "X-CSRFToken":
            document.cookie.match(/(?:^|; )csrftoken=([^;]+)/)?.[1] || "",
        },
        body: JSON.stringify(
          save
            ? { action: "save", product: p }
            : {
                action: "order",
                pid: p.id,
                id: key.current,
                plan: idx,
                price: plan.price,
                name: plan.name,
                target,
              },
        ),
      });
      const result = await r.json();
      if (!r.ok) {
        E((result as { error?: string }).error || "Ошибка. Повтори попытку.");
        if (r.status === 409) await reload();
        return;
      }
      if (save) {
        const v = result as Product;
        setProducts((xs) =>
          [...xs.filter((x) => x.id !== p.id), v].sort((a, b) => {
            const rank = (x: Product) =>
              arts.includes(x.id) ? arts.indexOf(x.id) : 99;
            return rank(a) - rank(b);
          }),
        );
        open("manage");
      } else {
        const v = result as Order;
        O(v);
        setOrders((xs) => [v, ...xs.filter((x) => x.id !== v.id)]);
        open("result");
      }
    } catch {
      E("Нет ответа сервера. Попробуй ещё раз.");
    } finally {
      B(false);
    }
  }
  const valid = validTarget(p.kind, target);
  function logo() {
    return (
      <button
        className="brand"
        onClick={() => {
          clear();
          L(0);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      >
        <img src="/static/favicon.svg" alt="" />
        bitdrop
      </button>
    );
  }
  return (
    <>
      <header>
        <nav>
          {logo()}
          <label className="search">
            <Search size={21} />
            <input
              ref={input}
              value={search}
              onChange={(e) => Q(e.target.value)}
              placeholder="Найти игру или сервис"
              aria-label="Поиск"
            />
            {search && (
              <button aria-label="Очистить" onClick={() => Q("")}>
                <X size={19} />
              </button>
            )}
          </label>
          <div className="actions">
            <button
              aria-label="Избранное"
              title="Избранное"
              className={"icon " + (favorites ? "on" : "")}
              onClick={() => {
                clear();
                F(!favorites);
              }}
            >
              <Heart size={22} fill={favorites ? "currentColor" : "none"} />
              {fav.length > 0 && <i />}
            </button>
            <button
              className="orders"
              aria-label="Мои заказы"
              onClick={() => open("orders")}
            >
              <Package size={21} />
              <span>Мои заказы</span>
            </button>
            {staff && (
              <button
                className="icon manage"
                title="Управление магазином"
                aria-label="Управление магазином"
                onClick={() => open("manage")}
              >
                <SlidersHorizontal size={21} />
              </button>
            )}
          </div>
        </nav>
      </header>
      <main>
        {down && (
          <button className="warning" onClick={reload}>
            Не удалось загрузить заказы. Повторить <RefreshCw size={17} />
          </button>
        )}
        {!search && !favorites && hero && (
          <section className={"hero h" + hero.id}>
            <div className="orbit" />
            {hero.id === "stars" ? (
              <img className="mainpic" src="/static/hero.webp" alt="" />
            ) : (
              <div className="big">
                <Art a={hero.art} />
              </div>
            )}
            <div className="promo">
              <h1>{hero.title}</h1>
              <p>{captions[hero.id]}</p>
              <button
                className="white"
                disabled={!ready}
                onClick={() => select(hero)}
              >
                {hero.id === "stars"
                  ? "Купить звёзды"
                  : hero.id === "steam"
                    ? "Пополнить баланс"
                    : "Выбрать тариф"}
              </button>
            </div>
            {slides.length > 1 && (
              <>
                <div className="dots">
                  {slides.map((it, i) => (
                    <button
                      key={it.id}
                      aria-label={it.title}
                      className={it.id === hero.id ? "current" : ""}
                      onClick={() => L(i)}
                    />
                  ))}
                </div>
                <div className="arrows">
                  <button
                    aria-label="Предыдущий баннер"
                    onClick={() =>
                      L((slide + slides.length - 1) % slides.length)
                    }
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    aria-label="Следующий баннер"
                    onClick={() => L((slide + 1) % slides.length)}
                  >
                    <ChevronRight />
                  </button>
                </div>
              </>
            )}
          </section>
        )}
        <div className="bar">
          <h2>{favorites ? "Избранное" : search ? "Результаты" : "Каталог"}</h2>
          <label className="sort">
            <ArrowDownUp size={17} />
            <span>{sort}</span>
            <ChevronDown size={16} />
            <select
              aria-label="Сортировка"
              value={sort}
              onChange={(e) => S(e.target.value)}
            >
              {[
                "По умолчанию",
                "Сначала дешевле",
                "Сначала дороже",
                "По названию",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="cats">
          {cats.map((c, i) => {
            const Icon = icons[i];
            return (
              <button
                key={c}
                className={cat === i ? "sel" : ""}
                onClick={() => C(i)}
              >
                <Icon size={17} />
                {c}
              </button>
            );
          })}
        </div>
        <div className="grid">
          {shown.map((x) => (
            <article key={x.id}>
              <button
                className="tile"
                disabled={!ready}
                onClick={() => select(x)}
              >
                <div className={"cover bg" + x.art}>
                  <Art a={x.art} />
                </div>
                <div className="caption">
                  <strong>{x.title}</strong>
                  <span>
                    {ready
                      ? "от " + rub(min(x))
                      : down
                        ? "Нет связи"
                        : "Проверяем цену…"}
                  </span>
                  <span className="bag">
                    <ShoppingBag size={18} />
                  </span>
                </div>
              </button>
              <button
                aria-label={"Избранное " + x.title}
                aria-pressed={fav.includes(x.id)}
                className="heart"
                onClick={() => wish(x.id)}
              >
                <Heart size={18} fill={fav.includes(x.id) ? "white" : "none"} />
              </button>
            </article>
          ))}
        </div>
        {!shown.length && (
          <div className="empty">
            <h3>
              {favorites && !fav.length
                ? "В избранном пока пусто"
                : "Ничего не найдено"}
            </h3>
            <button className="primary" onClick={clear}>
              Ко всем товарам
            </button>
          </div>
        )}
        <footer>
          <button onClick={() => open("help")}>
            <FlaskConical size={17} />
            Демо-магазин · без списаний
          </button>
          {staff ? (
            <button onClick={() => open("manage")}>
              <Settings2 size={17} />
              Управление
            </button>
          ) : (
            <a href="/admin/login/?next=/" style={{ color: "inherit" }}>
              Вход для владельца
            </a>
          )}
        </footer>
      </main>
      {panel && (
        <Modal
          close={() => {
            if (!busy) open("");
          }}
        >
          {panel === "help" && (
            <>
              <h2>Как это работает</h2>
              <p>
                Все цены и товары в демоверсии тестовые. Выбери товар и
                подтверди заказ. Симулятор поставщика покажет результат, который
                сохранится в «Моих заказах». Настоящие платежи отключены.
              </p>
            </>
          )}
          {(panel === "item" || panel === "confirm") && (
            <>
              <div className="line">
                <div className={"mini bg" + p.art}>
                  <Art a={p.art} />
                </div>
                <h2>{p.title}</h2>
              </div>
              {panel === "item" ? (
                <>
                  <p>{p.info}</p>
                  <div className="plans">
                    {p.plans.map((t, i) => (
                      <button
                        key={i}
                        className={idx === i ? "picked" : ""}
                        onClick={() => I(i)}
                      >
                        <strong>{t.name}</strong>
                        <span>{rub(t.price)}</span>
                      </button>
                    ))}
                  </div>
                  {p.kind !== "code" && (
                    <label className="field">
                      {p.kind === "telegram" ? "Имя в Telegram" : "Логин Steam"}
                      <input
                        value={target}
                        onChange={(e) => T(e.target.value.trim())}
                        maxLength={33}
                        autoComplete="off"
                      />
                      {!valid && (
                        <small>
                          Используй латиницу, цифры и знак _
                          {p.kind === "telegram"
                            ? " (5–32 символа, начиная с буквы)"
                            : " (3–32 символа)"}
                        </small>
                      )}
                    </label>
                  )}
                  <div className="notice">
                    Демо · деньги не спишутся, товар не будет отправлен
                  </div>
                  <button
                    className="primary"
                    disabled={!valid || !ready}
                    onClick={() => open("confirm")}
                  >
                    Продолжить · {rub(plan.price)}
                  </button>
                </>
              ) : (
                <>
                  <p>Проверь тестовый заказ</p>
                  <div className="detail">
                    <span>{plan.name}</span>
                    <b>{rub(plan.price)}</b>
                  </div>
                  {target && (
                    <div className="detail">
                      Получатель<b>{target}</b>
                    </div>
                  )}
                  <div className="notice">
                    Сработает симулятор поставщика. Карта и платёж не нужны.
                  </div>
                  <button
                    className="primary"
                    disabled={busy}
                    onClick={() => send()}
                  >
                    {busy ? "Проверяем заказ…" : "Подтвердить демозаказ"}
                  </button>
                  <button
                    className="back"
                    disabled={busy}
                    onClick={() => open("item")}
                  >
                    Изменить
                  </button>
                </>
              )}
            </>
          )}
          {panel === "result" && order && (
            <>
              <div className="tick">
                <Check />
              </div>
              <h2>Демозаказ выполнен</h2>
              <p>
                № {order.id.slice(0, 8).toUpperCase()} ·{" "}
                {new Date(order.created).toLocaleString("ru-RU")}
              </p>
              <div className="detail">
                <span>
                  {order.title}
                  <br />
                  {order.name}
                </span>
                <b>{rub(order.price)}</b>
              </div>
              {order.target && (
                <div className="detail">
                  Получатель<b>{order.target}</b>
                </div>
              )}
              {order.code && (
                <button
                  className="code"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(order.code);
                      K(true);
                    } catch {
                      E("Скопируй код вручную");
                    }
                  }}
                >
                  {copied ? "Скопировано" : order.code}
                  <Copy size={17} />
                </button>
              )}
              <p>
                {order.code
                  ? "Тестовый код без возможности активации."
                  : "Зачисление сымитировано."}{" "}
                Списаний не было.
              </p>
              <button className="primary" onClick={() => open("orders")}>
                Мои заказы
              </button>
            </>
          )}
          {panel === "orders" && (
            <>
              <h2>Мои заказы</h2>
              <p>
                {orders.length
                  ? "История тестовых покупок"
                  : "Здесь появится твой первый демозаказ."}
              </p>
              {orders.map((o) => (
                <button
                  className="row"
                  key={o.id}
                  onClick={() => {
                    O(o);
                    open("result");
                  }}
                >
                  <div className={"mini bg" + o.art}>
                    <Art a={o.art} />
                  </div>
                  <span>
                    {o.title}
                    <small>
                      {o.name} · № {o.id.slice(0, 8)}
                    </small>
                  </span>
                  <b>{rub(o.price)}</b>
                </button>
              ))}
              {!orders.length && (
                <button
                  className="primary"
                  onClick={() => {
                    clear();
                    open("");
                  }}
                >
                  К каталогу
                </button>
              )}
            </>
          )}
          {panel === "calculator" && (
            <Calculator items={products} back={() => open("manage")} />
          )}
          {panel === "manage" && (
            <>
              <h2>Управление</h2>
              <p>Закрытая витрина · тестовый поставщик</p>
              <div className="summary">
                <span>
                  Демозаказы<b>{orders.length}</b>
                </span>
                <span>
                  Оборот<b>{rub(orders.reduce((s, o) => s + o.price, 0))}</b>
                </span>
                <span>
                  Разница
                  <b>{rub(orders.reduce((s, o) => s + o.price - o.cost, 0))}</b>
                </span>
              </div>
              <p className="hint">
                До комиссий и налогов, по последним 200 заказам. Все суммы
                условные.
              </p>
              <button
                className="back"
                style={{ background: "#392961", marginBottom: 10 }}
                disabled={!ready}
                onClick={() => open("calculator")}
              >
                Калькулятор прибыли
              </button>
              <button
                className="primary"
                disabled={!ready}
                onClick={() => {
                  P({
                    id: crypto.randomUUID(),
                    title: "",
                    kind: "code",
                    cat: cats[4],
                    art: "play",
                    active: true,
                    plans: [{ name: "", price: 100, cost: 90 }],
                    info: "",
                  });
                  open("edit");
                }}
              >
                <Plus size={19} />
                Добавить товар
              </button>
              {products.map((x) => (
                <button
                  key={x.id}
                  className="row"
                  disabled={!ready}
                  onClick={() => {
                    P(structuredClone(x));
                    open("edit");
                  }}
                >
                  <div className={"mini bg" + x.art}>
                    <Art a={x.art} />
                  </div>
                  <span>
                    {x.title}
                    <small>
                      {!ready
                        ? "Загрузка…"
                        : x.active
                          ? "от " + rub(min(x))
                          : "Скрыт"}
                    </small>
                  </span>
                  <Pencil size={17} />
                </button>
              ))}
            </>
          )}
          {panel === "edit" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(true);
              }}
            >
              <h2>Карточка товара</h2>
              <label className="field">
                Название
                <input
                  value={p.title}
                  required
                  minLength={2}
                  maxLength={50}
                  onChange={(e) => P({ ...p, title: e.target.value })}
                />
              </label>
              <div className="pair">
                <label className="field">
                  Категория
                  <select
                    value={p.cat}
                    onChange={(e) => P({ ...p, cat: e.target.value })}
                  >
                    {cats.slice(1).map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  Обложка
                  <select
                    value={p.art}
                    onChange={(e) => P({ ...p, art: e.target.value })}
                  >
                    {arts.map((art) => (
                      <option value={art} key={art}>
                        {art}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="field">
                Описание
                <textarea
                  maxLength={350}
                  value={p.info}
                  onChange={(e) => P({ ...p, info: e.target.value })}
                />
              </label>
              <label className="field">
                Тестовая выдача
                <select
                  value={p.kind}
                  onChange={(e) =>
                    P({ ...p, kind: e.target.value as Product["kind"] })
                  }
                >
                  <option value="steam">По логину Steam</option>
                  <option value="telegram">По имени Telegram</option>
                  <option value="code">Показать код</option>
                </select>
              </label>
              <div className="planedit">
                <span>Вариант</span>
                <span>Закупка ₽</span>
                <span>Цена ₽</span>
              </div>
              {p.plans.map((t, i) => (
                <div className="planedit" key={i}>
                  {(["name", "cost", "price"] as const).map((f) => (
                    <input
                      aria-label={f}
                      key={f}
                      type={f === "name" ? "text" : "number"}
                      required
                      min="1"
                      max="1000000"
                      maxLength={38}
                      value={t[f] || ""}
                      onChange={(e) =>
                        P({
                          ...p,
                          plans: p.plans.map((v, j) =>
                            i !== j
                              ? v
                              : {
                                  ...v,
                                  [f]:
                                    f === "name"
                                      ? e.target.value
                                      : Number(e.target.value),
                                },
                          ),
                        })
                      }
                    />
                  ))}
                  <button
                    type="button"
                    disabled={p.plans.length === 1}
                    aria-label="Удалить вариант"
                    onClick={() =>
                      P({ ...p, plans: p.plans.filter((_, j) => j !== i) })
                    }
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="add"
                disabled={p.plans.length >= 12}
                onClick={() =>
                  P({
                    ...p,
                    plans: [...p.plans, { name: "", cost: 1, price: 1 }],
                  })
                }
              >
                + Ещё вариант
              </button>
              <label className="check">
                <input
                  type="checkbox"
                  checked={p.active}
                  onChange={(e) => P({ ...p, active: e.target.checked })}
                />
                Показывать на витрине
              </label>
              <button className="primary" disabled={!ready || busy}>
                Сохранить
              </button>
              <button
                className="back"
                type="button"
                onClick={() => open("manage")}
              >
                Отмена
              </button>
            </form>
          )}
          {error && <p role="alert">{error}</p>}
        </Modal>
      )}
    </>
  );
}
