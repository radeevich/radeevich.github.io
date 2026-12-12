#!/usr/bin/env python3
"""
Единый блок переходов перед подвалом на каждой странице.

Зачем: подвалы были неоднородны. На /legal/* и /app/ подвала не было вообще,
на сервисных страницах и в статьях блога — одна строка текста без единой ссылки.
Страницы-посадочные превращались в тупики: уйти можно было только по одной CTA.

Что делает:
  • вставляет блок <nav class="site-nav-links"> перед </footer>, а если подвала нет —
    перед </body>;
  • набор ссылок зависит от типа страницы (SERVICE_PAGES, ARTICLE_PAGES);
  • текущая страница из блока исключается, чтобы не было ссылки на саму себя;
  • повторный запуск не дублирует блок (идемпотентно);
  • стили встроены — внешних зависимостей нет, работает в офлайне.

Запуск:
    python3 scripts/site_nav.py            # применить
    python3 scripts/site_nav.py --check    # только проверить, ничего не менять
"""

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# --- Наборы ссылок по типам страниц ------------------------------------------
# Порядок значим: сверху — самый вероятный следующий шаг.

CORE = [
    ("/telegram-mini-app/", "Разработка TMA"),
    ("/price/", "Цены и условия"),
    ("/cases/", "Демо-стенды"),
    ("/checklist/", "Чек-лист перед заказом"),
    ("/blog/", "Инженерный блог"),
    ("/services/catalog-orders/", "Магазин и заказы"),
    ("/services/online-booking/", "Запись и бронь"),
    ("/services/b2b-cabinet/", "B2B-кабинет"),
]

CORE_ONLY = [
    ("/", "Главная"),
    ("/telegram-mini-app/", "Разработка TMA"),
    ("/price/", "Цены и условия"),
    ("/services/catalog-orders/", "Магазин и заказы"),
    ("/services/online-booking/", "Запись и бронь"),
    ("/services/b2b-cabinet/", "B2B-кабинет"),
    ("/cases/", "Демо-стенды"),
    ("/blog/", "Инженерный блог"),
]

LEGAL_REMOVE = {"/legal/privacy/", "/legal/offer/", "/legal/consent/"}

ARTICLES = [
    ("/telegram-mini-app/", "Разработка Telegram Mini App"),
    ("/price/", "Цены и условия"),
    ("/checklist/", "Чек-лист перед заказом"),
    ("/blog/", "Все статьи"),
    ("/cases/", "Демо-стенды"),
]

LEGAL = [
    ("/", "Главная"),
    ("/price/", "Цены и условия"),
    ("/telegram-mini-app/", "Разработка TMA"),
    ("/legal/offer/", "Публичная оферта"),
    ("/legal/privacy/", "Политика конфиденциальности"),
    ("/legal/consent/", "Согласие на обработку данных"),
]

APP = [
    ("/", "Основной сайт"),
    ("/telegram-mini-app/", "Как это делается"),
    ("/price/", "Цены и условия"),
    ("/checklist/", "Чек-лист перед заказом"),
]

TELEGRAM = ("https://t.me/radeevich", "Написать в Telegram")

# --- Стили ------------------------------------------------------------------
# Изолированы префиксом .snl-, чтобы не конфликтовать с разметкой разных страниц.

STYLE = """<style id="site-nav-links-styles">
  .snl{margin:34px auto 0;padding:22px 0 4px;border-top:1px solid rgba(148,163,184,.16);max-width:960px;box-sizing:border-box}
  .snl-t{font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#64748b;margin:0 0 12px}
  .snl-list{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}
  .snl-list a{display:inline-block;padding:8px 13px;border:1px solid rgba(148,163,184,.22);border-radius:9px;
    color:#cbd5e1;font-size:13px;font-weight:600;text-decoration:none;line-height:1.3;
    -webkit-tap-highlight-color:transparent;transition:border-color .18s,color .18s,background .18s}
  .snl-list a:hover,.snl-list a:focus-visible{color:#f8fafc;border-color:rgba(56,189,248,.55);background:rgba(56,189,248,.09)}
  .snl-tg{display:inline-flex;align-items:center;gap:7px;margin-top:16px;padding:10px 18px;border-radius:10px;
    background:linear-gradient(135deg,#0284c7,#38bdf8);color:#06080e !important;font-weight:800;font-size:13.5px;
    text-decoration:none;line-height:1.2}
  .snl-tg:hover,.snl-tg:focus-visible{filter:brightness(1.08)}
  @media (max-width:520px){
    .snl{margin-top:28px;padding-left:16px;padding-right:16px}
    .snl-list{gap:7px}
    .snl-list a{padding:9px 12px;font-size:12.5px}
  }
</style>"""

MARK_START = "<!-- SITE-NAV-LINKS:START (генерируется scripts/site_nav.py) -->"
MARK_END = "<!-- SITE-NAV-LINKS:END -->"


def page_path(rel: str) -> str:
    """Путь страницы в URL-виде: index.html схлопываем в каталог."""
    rel = rel.replace("\\", "/")
    if rel.endswith("index.html"):
        rel = rel[: -len("index.html")]
    if not rel.startswith("/"):
        rel = "/" + rel
    return rel


def links_for(rel: str):
    """Набор ссылок для конкретной страницы."""
    p = page_path(rel)
    if p.startswith("/legal/"):
        return LEGAL, True
    if p.startswith("/app/"):
        return APP, True
    if p.startswith("/blog/") and p != "/blog/":
        return ARTICLES, False
    if p == "/blog/":
        return [l for l in CORE if l[0] != "/blog/"], True
    if p in ("/cases/", "/checklist/", "/price/", "/telegram-mini-app/"):
        return CORE, True
    if p.startswith("/services/"):
        return CORE_ONLY, True
    if p == "/":
        return [l for l in CORE if l[0] not in ("/cases/",)], False
    return CORE, True


def build_block(rel: str) -> str:
    links, with_tg = links_for(rel)
    cur = page_path(rel)
    items = []
    for href, label in links:
        if href == cur:
            continue
        items.append(f'<li><a href="{href}">{label}</a></li>')
    lis = "".join(items)
    tg = (f'\n  <a class="snl-tg" href="{TELEGRAM[0]}" target="_blank" rel="noopener noreferrer">'
          f'✈️ {TELEGRAM[1]}</a>') if with_tg else ""
    return (f'{MARK_START}\n{STYLE}\n<nav class="snl" aria-label="Полезные разделы">\n'
            f'  <p class="snl-t">Смотреть дальше</p>\n'
            f'  <ul class="snl-list">{lis}</ul>{tg}\n</nav>\n{MARK_END}')


def strip_existing(html: str) -> str:
    return re.sub(re.escape(MARK_START) + r".*?" + re.escape(MARK_END) + r"\n?", "", html, flags=re.S)


def inject(html: str, rel: str) -> str:
    html = strip_existing(html)
    block = build_block(rel)
    # Вставляем ПЕРЕД открывающим тегом подвала. Вставка перед </footer> кладёт блок
    # внутрь подвала — после строки с копирайтом, и он выглядит как её продолжение.
    open_tag = [m.start() for m in re.finditer(r"<footer[\s>]", html)]
    if open_tag:
        idx = open_tag[-1]
        return html[:idx] + block + "\n" + html[idx:]
    if "</body>" in html:
        idx = html.rindex("</body>")
        return html[:idx] + block + "\n" + html[idx:]
    return html


# Страницы, которые не являются посадочными: служебные демо, верификация Яндекса,
# standalone-демо без шапки и подвала.
SKIP = {
    "yandex_686c2321e7263877.html",
    "widget_demo.html",
    "app/widget_demo.html",
    "hedo.html",
    "food.html",
    "parfum/admin.html",
    "tech/admin.html",
    "tech/index.html",
}


def main() -> int:
    check = "--check" in sys.argv
    changed, skipped, missing = [], [], []

    for path in sorted(ROOT.rglob("*.html")):
        rel = str(path.relative_to(ROOT)).replace("\\", "/")
        if rel in SKIP or rel.startswith("parfum/") or rel.startswith("tech/"):
            skipped.append(rel)
            continue
        if rel.startswith("scripts/"):
            continue
        original = path.read_text(encoding="utf-8")
        updated = inject(original, rel)
        if updated != original:
            changed.append(rel)
            if not check:
                path.write_text(updated, encoding="utf-8")
        if MARK_START not in updated:
            missing.append(rel)

    if check:
        if changed:
            print("Требуется обновление навигации:")
            for c in changed:
                print("  •", c)
            print(f"\n❌ {len(changed)} страниц без актуального блока переходов.")
            return 1
        print(f"✅ Блок переходов на месте на {len(list(ROOT.rglob('*.html'))) - len(skipped)} страницах.")
        return 0

    print(f"Обновлено страниц: {len(changed)}")
    for c in changed:
        print("  •", c)
    if skipped:
        print(f"Пропущено служебных: {len(skipped)}")
    if missing:
        print("⚠️ Без блока остались:", ", ".join(missing))
    return 0


if __name__ == "__main__":
    sys.exit(main())
