# Radeevich public site mirror

This repository is the static GitHub Pages mirror for [radeevich.ru](https://radeevich.ru/).

The application source and Vercel bot endpoint live in the sibling repository `radeevich-ai-platform`. Public static pages shared by both repositories must remain byte-identical unless there is a documented platform-only reason.

## Единый источник коммерческих фактов

Цены, сроки и формулировки услуг считаются каноническими в одном месте:

- `scripts/canonical_facts.json` — машиночитаемый канон;
- `pricing.json` — публичный прайс для нейросетей (`schema.org/OfferCatalog`);
- `https://radeevich.ru/price/` — страница, с которой канон сверяется глазами.

Канон на 2026-12-11:

| Услуга | Цена | Срок |
| :--- | :--- | :--- |
| Экспресс-аудит и ТЗ | 9 900 ₽ (засчитывается при старте) | 24–48 часов |
| Чат-бот, квиз или воронка | 29 900 ₽ | 48 часов |
| Mini App-магазин с оплатой по СБП | 59 900 ₽ | 3–5 рабочих дней |
| Mini App + AI-консультант (RAG) | 99 000 ₽ | 5–7 рабочих дней |
| B2B-кабинет / MVP / платформа под ТЗ | от 149 000 ₽ | 7–10 рабочих дней |

Условия: гарантия 30 дней (только ошибки согласованного ТЗ), оплата 50/50, комиссия СБП 0,4–0,7%, сервер от 400 ₽/мес, конструкторы 11 000–25 000 ₽/мес как ориентир сравнения, 1-й месяц поддержки включён при заказе от 59 900 ₽; далее сопровождение по желанию — 4 900 / 9 900 / 19 900 ₽/мес.

**Правило:** менять цены и сроки начинаем с `scripts/canonical_facts.json`, затем правим страницы и `pricing.json`. CI не пропустит расхождение.


## Генераторы вместо ручного HTML

Две группы страниц собираются из данных, а не правятся руками:

| Что | Источник | Генератор | Проверка |
| :--- | :--- | :--- | :--- |
| Блог (6 статей + карточки + JSON-LD) | `blog/_articles.json` | `scripts/build_blog.py` | `--check` в CI |
| Сервисные страницы (3 шт.) | `scripts/services_data.json` | `scripts/build_services.py` | `--check` в CI |

Правило: **никогда не правьте `blog/*/index.html` и `services/*/index.html` напрямую** — следующий запуск генератора перезапишет изменения. Правьте JSON и пересобирайте:

```bash
python3 scripts/build_blog.py && python3 scripts/build_services.py
```

Почему так: раньше карточки блога обещали «10 минут чтения» при тексте на 200 слов, а три сервисные страницы совпадали на 100% при разных обещаниях. Генерация делает такое расхождение невозможным.

## Проверки перед каждым релизом

```bash
python3 scripts/check_consistency.py   # цены, сроки, запрещённые заявления, sitemap, llms*.txt, pricing.json
python3 scripts/check_markup.py        # JSON-LD, inline-скрипты, битые ссылки, дубликаты id, noopener
```

Оба скрипта запускаются в GitHub Actions (`.github/workflows/check-consistency.yml`) на каждый PR и push в `main`.

## Редакционные запреты

Без подтверждённого первичного источника не публикуем:

- окупаемость, экономию, рост продаж/конверсии/LTV/CTR, любые KPI;
- «гарантированный результат», «0% оверсейла», «заменяет N% рутины»;
- бенчмарки скорости (миллисекунды ответа) без замера на конкретном проекте;
- клиентские результаты для демонстрационных стендов;
- «бесплатно»/«в подарок» вместо точной формулировки состава пакета;
- агрессивные сравнения с агентствами и студиями в процентах.

Публичные TechnoPerry, Aroma Atelier, HEDO и FRESH BALANCE — демонстрационные стенды и концепты, а не «боевые кейсы» и не доказательство KPI.

Денилист реализован в `scripts/canonical_facts.json` → `banned_claims` и проверяется автоматически.

## Поверхности, которые обязаны совпадать

| Поверхность | Файл | Что проверяется |
| :--- | :--- | :--- |
| HTML-страницы | `index.html`, `price/index.html`, `telegram-mini-app/index.html`, `app/index.html`, `services/*` | цены, сроки, отсутствие запрещённых заявлений |
| Метаданные и JSON-LD | те же файлы | `priceRange`, цены в `Offer`, валидность JSON |
| Прайс для нейросетей | `pricing.json` | цены и сроки = канон |
| AEO-тексты | `llms.txt`, `llms-full.txt` | канон, отсутствие устаревших сроков и KPI, живые ссылки |
| Карта сайта | `sitemap.xml` | все индексируемые страницы присутствуют |
| Калькуляторы | `price/index.html`, `widget_demo.html`, `app/widget_demo.html` | канонические сроки в опциях и результатах |

## Important maintenance rules

- Preserve public paths and filenames. Assets such as historical PDFs, demo pages and images can have external links even if they are not referenced by the current navigation.
- Do not move or delete a public static file without first adding and validating a redirect on every hosting target that serves it.
- After a release, verify `/`, `/price/`, `/telegram-mini-app/` and `/app/` with a cache-busting query parameter. GitHub Pages may temporarily serve CDN-cached HTML.

## Технические обязательства

- **`404.html`** обязателен: без него GitHub Pages отдаёт служебную страницу GitHub.
- **Canonical самоссылающийся** на каждой индексируемой странице. `noindex`-страница не должна каноникалить на другой URL (частый случай — legal-страницы, каноникалящие на главную).
- **`ProfessionalService` в JSON-LD** требует `address` (хотя бы `addressCountry`), иначе rich results не применяются.
- **Встроенные калькуляторы** (`widget_demo.html`) помечены `noindex` и не попадают в sitemap.
- **Демо-админки** (`tech/admin.html`, `parfum/admin.html`) несут плашку «публичное демо»: вход не требуется, ключ не проверяется.

## Hosting files

- `CNAME` binds the custom domain.
- `.nojekyll` ensures GitHub Pages serves the files as-is.
- `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt` and `pricing.json` are production SEO/AEO assets and must be maintained with the public pages.
