# Bitdrop

Демонстрационный магазин цифровых товаров. Сервер на Django 5.2 и PostgreSQL 16, витрина на React и TypeScript. Товары и цены в начальном каталоге условные. Платежи и поставщики отключены. Не вводите реальные данные.

## Запуск на компьютере

Нужны Git, Python 3 и Docker с Compose. В терминале выполните

```sh
git clone https://github.com/Shm4t/bitdrop.git
cd bitdrop
python3 init_env.py
docker compose up --build -d
docker compose logs -f web
```

В Windows вместо python3 можно использовать py. Скрипт создаёт локальный .env, запускать его нужно один раз. После запуска Gunicorn выйдите из просмотра логов Ctrl+C и создайте владельца.

```sh
docker compose exec web python manage.py createsuperuser
```

1. Откройте http://localhost:8000/ и оформите тестовый заказ.
2. Нажмите «Вход для владельца» внизу страницы и войдите под созданной учётной записью. После входа нажмите на ползунки справа вверху для изменения цен, добавления товаров и расчёта прибыли.
3. По адресу http://localhost:8000/admin/ доступны просмотр заказов и управление пользователями. На витрине управление доступно только суперпользователю.

Команда `docker compose down` остановит сервисы и сохранит том с данными. Для обновления после изменения кода повторите `docker compose up --build -d`.

## Разработка без Docker

Нужны Python 3.12, Node.js 24, npm и запущенный PostgreSQL. Создайте пользователя и базу bitdrop. Укажите параметры PGHOST, PGPORT, PGUSER, PGDATABASE и PGPASSWORD в окружении. Для тестов пользователю нужна возможность создавать тестовую базу. Пример для Linux и macOS

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cd frontend
npm ci
npm run check
npm run build
cd ..
export DEBUG=1
export SECRET_KEY=$(python -c 'import secrets; print(secrets.token_hex(40))')
python manage.py migrate
python manage.py collectstatic --noinput
python manage.py test
python manage.py runserver
```

После правок витрины повторите сборку в frontend. При запуске через Gunicorn повторите и collectstatic, затем перезапустите процесс.

## Структура

- shop/models.py — товары, наборы номиналов и заказы. Миграция 0002 добавляет восемь демотоваров из shop/catalog.json.
- shop/views.py — API /api/shop. GET возвращает каталог и до 200 последних видимых заказов. POST с CSRF-токеном создаёт тестовый заказ (order) или обновляет товар (save). Владелец видит весь список, обычный клиент только свою сессию. Цены сервер проверяет в транзакции. Повторный запрос с тем же идентификатором заказа не выдаёт второй код.
- frontend/app — витрина и калькулятор. Расчёт отражает прогноз при указанных пользователем ставках. Избранное и параметры калькулятора сохраняются в браузере.
- Для переноса истории из старой версии используйте `python manage.py import_demo_orders /path/to/private.json`. Файл должен содержать JSON-массив распакованных объектов detail из orders. Сохраните файл вне Git. Импортируйте после создания товаров с соответствующими идентификаторами. Архивные заказы видит только владелец.

## Границы демоверсии

Compose предназначен для локального запуска. Перед размещением на сервере отключите DEBUG, задайте постоянный SECRET_KEY и ALLOWED_HOSTS, настройте HTTPS, резервирование PostgreSQL, ограничение частоты запросов и проверьте настройки через `python manage.py check --deploy`. Не открывайте демо для реальных продаж. Нужны договор с поставщиком, подтверждение платежей со стороны сервера, контроль статусов выдачи и обработка возвратов. Изменения в GitHub не обновляют старую витрину ChatGPT Sites автоматически.
