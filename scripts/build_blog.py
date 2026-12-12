#!/usr/bin/env python3
"""
Генератор блога из blog/_articles.json.

Зачем: карточки в blog/index.html обещали «10 мин чтения», а статьи были на 200 слов.
Теперь заголовки, описания, даты, время чтения и JSON-LD считаются из одного файла,
поэтому расхождение невозможно по построению.

Генерирует:
  blog/<slug>/index.html        — страницу статьи
  blog/index.html               — карточки + JSON-LD hasPart (между маркерами)

Запуск:
    python3 scripts/build_blog.py           # пересобрать
    python3 scripts/build_blog.py --check   # только проверить, что всё актуально
"""
from __future__ import annotations

import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "blog" / "_articles.json"

WORDS_PER_MINUTE = 180  # консервативно: русский текст с кодом и таблицами

MONTHS = {
    1: "января", 2: "февраля", 3: "марта", 4: "апреля", 5: "мая", 6: "июня",
    7: "июля", 8: "августа", 9: "сентября", 10: "октября", 11: "ноября", 12: "декабря",
}


def load() -> list[dict]:
    return json.loads(DATA.read_text(encoding="utf-8"))["articles"]


def text_len(fragment: str) -> int:
    """Количество слов в HTML-фрагменте."""
    plain = re.sub(r"<[^>]+>", " ", fragment)
    plain = html.unescape(plain)
    return len(plain.split())


def reading_time(article: dict) -> int:
    total = text_len(article["lead"]) + text_len(article["notice"])
    for sec in article["sections"]:
        total += text_len(sec["heading"]) + text_len(sec["html"])
    for item in article.get("faq", []):
        total += text_len(item["q"]) + text_len(item["a"])
    return max(1, round(total / WORDS_PER_MINUTE))


def human_date(iso: str) -> str:
    y, m, d = (int(x) for x in iso.split("-"))
    return f"{d} {MONTHS[m]} {y}"


def short_date(iso: str) -> str:
    y, m, d = (int(x) for x in iso.split("-"))
    return f"{d:02d}.{m:02d}.{y}"


def wrap_tables(fragment: str) -> str:
    """Оборачивает таблицы в горизонтально прокручиваемый контейнер + подсказку для мобильных."""
    hint = '<div class="table-hint">← таблицу можно прокрутить вбок →</div>'
    return fragment.replace('<table class="data-table">', hint + '<div class="table-scroll"><table class="data-table">') \
                   .replace("</table>", "</table></div>")


def article_html(a: dict, all_articles: dict[str, dict]) -> str:
    esc = html.escape
    sections = []
    for sec in a["sections"]:
        sections.append(
            f'<section><h2>{sec["heading"]}</h2>{wrap_tables(sec["html"])}</section>'
        )

    faq_html = ""
    if a.get("faq"):
        items = "".join(
            f'<details class="faq"><summary>{item["q"]}</summary><p>{item["a"]}</p></details>'
            for item in a["faq"]
        )
        faq_html = f'<section class="faq-block"><h2>Частые вопросы</h2>{items}</section>'

    service_html = ""
    svc_map = {
        "catalog-migration-tma": ("/services/catalog-orders/", "Каталог и заказы в Telegram"),
        "tma-vs-mobile-app-2026": ("/services/b2b-cabinet/", "B2B-кабинет и MVP"),
        "telegram-mini-app-architecture-fastapi-react": ("/services/catalog-orders/", "Каталог и заказы в Telegram"),
        "sbp-payments-telegram-mini-app": ("/services/catalog-orders/", "Каталог и заказы в Telegram"),
        "ai-agents-ecommerce-b2b": ("/services/b2b-cabinet/", "B2B-кабинет и MVP"),
        "skolko-stoit-telegram-mini-app": ("/services/online-booking/", "Запись и бронь в Telegram"),
    }
    if a["slug"] in svc_map:
        href, label = svc_map[a["slug"]]
        service_html = f'<section class="related"><h2>Смежный сценарий</h2><p><a href="{href}">{label} →</a> — состав работ, границы и условия по этому направлению.</p></section>'

    related_html = ""
    if a.get("related"):
        links = []
        for slug in a["related"]:
            other = all_articles.get(slug)
            if other:
                links.append(f'<li><a href="/blog/{slug}/">{other["title"]}</a></li>')
        if links:
            related_html = (
                '<section class="related"><h2>Читать дальше</h2><ul>'
                + "".join(links) + "</ul></section>"
            )

    faq_jsonld = ""
    if a.get("faq"):
        faq_jsonld = "," + json.dumps(
            {
                "@type": "FAQPage",
                "mainEntity": [
                    {
                        "@type": "Question",
                        "name": item["q"],
                        "acceptedAnswer": {"@type": "Answer", "text": item["a"]},
                    }
                    for item in a["faq"]
                ],
            },
            ensure_ascii=False,
        )

    ld = (
        '{"@context":"https://schema.org","@graph":['
        + json.dumps(
            {
                "@type": "TechArticle",
                "headline": a["title"],
                "description": a["description"],
                "inLanguage": "ru-RU",
                "datePublished": a["date"],
                "dateModified": a["date"],
                "mainEntityOfPage": f"https://radeevich.ru/blog/{a['slug']}/",
                "author": {
                    "@type": "Person",
                    "name": "Юрий Радеевич",
                    "url": "https://radeevich.ru/",
                    "jobTitle": "Интегратор AI-решений и fullstack-архитектор",
                },
                "publisher": {"@type": "Person", "name": "Юрий Радеевич"},
            },
            ensure_ascii=False,
        )
        + faq_jsonld
        + "]}"
    )

    return f"""<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{a["title"]} · Блог Юрия Радеевича</title>
<meta name="description" content="{esc(a["description"])}">
<link rel="canonical" href="https://radeevich.ru/blog/{a["slug"]}/">
<meta property="og:type" content="article">
<meta property="og:title" content="{esc(a["title"])}">
<meta property="og:description" content="{esc(a["description"])}">
<meta property="og:url" content="https://radeevich.ru/blog/{a["slug"]}/">
<meta property="og:image" content="https://radeevich.ru/yuri_radeevich.png">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{ld}</script>
<style>
:root{{--bg:#070b14;--card:#101827;--text:#edf5ff;--muted:#a7b6cc;--line:#24324a;--accent:#38bdf8}}
*{{box-sizing:border-box}}
body{{margin:0;background:var(--bg);color:var(--text);font:17px/1.72 Arial,sans-serif}}
.wrap{{width:min(820px,calc(100% - 36px));margin:auto}}
header,footer{{padding:24px 0;color:var(--muted);font-size:14px}}
header{{display:flex;justify-content:space-between;gap:15px;border-bottom:1px solid var(--line);flex-wrap:wrap}}
a{{color:var(--accent)}}
.brand{{color:var(--text);font-weight:800;text-decoration:none}}
article{{padding:48px 0}}
.tag{{font-size:12px;font-weight:800;color:var(--accent);text-transform:uppercase;letter-spacing:.1em}}
h1{{font-size:clamp(28px,5.4vw,46px);line-height:1.14;margin:14px 0 17px}}
h2{{font-size:clamp(21px,3.4vw,27px);line-height:1.28;margin:0 0 12px}}
.lead{{font-size:19px;color:#d2def0;margin-bottom:30px}}
section{{padding:26px 0;border-top:1px solid var(--line)}}
.notice{{background:rgba(56,189,248,.08);border-left:3px solid var(--accent);padding:16px 18px;border-radius:0 10px 10px 0;color:#d7e6f8;margin-bottom:26px}}
.table-scroll{{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:18px 0;border-radius:10px}}
.table-hint{{display:none;font-size:12px;color:var(--muted);margin:16px 0 -10px}}
@media(max-width:680px){{.table-hint{{display:block}}}}
.data-table{{width:100%;min-width:520px;border-collapse:collapse;font-size:15px}}
.data-table th,.data-table td{{border:1px solid var(--line);padding:10px 12px;text-align:left;vertical-align:top}}
.data-table th{{background:rgba(56,189,248,.08);font-weight:700}}
pre{{background:#0b1220;border:1px solid var(--line);border-radius:10px;padding:16px;overflow-x:auto;font-size:13.5px;line-height:1.55}}
code{{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}}
p code,li code{{background:rgba(56,189,248,.1);padding:1px 5px;border-radius:4px;font-size:.92em}}
.faq{{border:1px solid var(--line);border-radius:10px;padding:12px 16px;margin:10px 0;background:rgba(16,24,39,.6)}}
.faq summary{{cursor:pointer;font-weight:700}}
.faq p{{margin:10px 0 0;color:#c7d5e6}}
.related ul{{padding-left:20px}}
.cta{{display:inline-block;margin-top:26px;background:linear-gradient(135deg,#0284c7,#38bdf8);color:#03111c;text-decoration:none;font-weight:800;padding:14px 20px;border-radius:10px}}
footer{{border-top:1px solid var(--line);padding-bottom:38px}}
@media(max-width:580px){{header{{flex-direction:column}}}}
</style>
<link rel="stylesheet" href="/assets/radeevich-signal.css">
</head>
<body>
<div class="wrap">
<header>
<a class="brand" href="/">Юрий Радеевич</a>
<span><a href="/blog/">Блог</a> · <a href="/price/">Цены</a> · <a href="/checklist/">Чек-лист</a></span>
</header>
<article>
<div class="tag">{a["category"]} · {human_date(a["date"])} · ⏱️ {reading_time(a)} мин чтения</div>
<h1>{a["title"]}</h1>
<p class="lead">{a["lead"]}</p>
<div class="notice">{a["notice"]}</div>
{"".join(sections)}
{faq_html}
{service_html}
{related_html}
<a class="cta" href="/price/?utm_source=blog&utm_medium=cta&utm_campaign={a["slug"]}">Посмотреть условия и состав работ →</a>
</article>
<footer>Юрий Радеевич · интегратор AI-решений и fullstack-архитектор · <a href="https://t.me/radeevich">написать в Telegram</a></footer>
</div>
</body>
</html>
"""


CARD_START = "<!-- ARTICLES:CARDS:START -->"
CARD_END = "<!-- ARTICLES:CARDS:END -->"
LD_START = "<!-- ARTICLES:JSONLD:START -->"
LD_END = "<!-- ARTICLES:JSONLD:END -->"


def cards_html(articles: list[dict]) -> str:
    esc = html.escape
    parts = []
    for a in articles:
        parts.append(
            f"""        <article class="article-card">
          <div class="card-top">
            <span class="card-badge">{a["category"]}</span>
            <h2 class="card-title">
              <a href="https://radeevich.ru/blog/{a["slug"]}/">{esc(a["title"])}</a>
            </h2>
            <p class="card-desc">{esc(a["description"])}</p>
          </div>
          <div class="card-bottom">
            <span>{short_date(a["date"])} · ⏱️ {reading_time(a)} мин чтения</span>
            <a href="https://radeevich.ru/blog/{a["slug"]}/" class="card-link">Читать →</a>
          </div>
        </article>"""
        )
    return "\n".join(parts)


def jsonld_html(articles: list[dict]) -> str:
    return json.dumps(
        {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "name": "Блог & База знаний · Юрий Радеевич",
            "description": "Инженерный блог: Telegram Mini Apps, AI-консультанты, платежи и интеграции.",
            "url": "https://radeevich.ru/blog/",
            "hasPart": [
                {
                    "@type": "TechArticle",
                    "headline": a["title"],
                    "description": a["description"],
                    "url": f"https://radeevich.ru/blog/{a['slug']}/",
                    "datePublished": a["date"],
                }
                for a in articles
            ],
        },
        ensure_ascii=False,
        indent=2,
    )


def build(check_only: bool = False) -> int:
    articles = load()
    by_slug = {a["slug"]: a for a in articles}
    changed: list[str] = []

    from install_metrika import inject_metrika
    from site_nav import inject as nav_inject
    from version_assets import stamp_html

    for a in articles:
        path = ROOT / "blog" / a["slug"] / "index.html"
        new = inject_metrika(
            stamp_html(nav_inject(article_html(a, by_slug), f"blog/{a['slug']}/index.html")),
            f"blog/{a['slug']}/index.html",
        )
        old = path.read_text(encoding="utf-8") if path.exists() else ""
        if old != new:
            changed.append(str(path.relative_to(ROOT)))
            if not check_only:
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(new, encoding="utf-8")

    index = ROOT / "blog" / "index.html"
    text = index.read_text(encoding="utf-8")

    def replace_region(src: str, start: str, end: str, body: str) -> str:
        pattern = re.compile(re.escape(start) + r".*?" + re.escape(end), re.S)
        if not pattern.search(src):
            raise SystemExit(f"Нет маркеров {start} / {end} в blog/index.html")
        return pattern.sub(lambda _: start + "\n" + body + "\n" + end, src)

    text = replace_region(text, CARD_START, CARD_END, cards_html(articles))
    text = replace_region(text, LD_START, LD_END, '<script type="application/ld+json">' + jsonld_html(articles) + "</script>")

    if text != index.read_text(encoding="utf-8"):
        changed.append("blog/index.html")
        if not check_only:
            index.write_text(text, encoding="utf-8")

    if check_only:
        if changed:
            print("❌ Блог рассинхронизирован с blog/_articles.json:")
            for c in changed:
                print("  -", c)
            print("\nЗапустите: python3 scripts/build_blog.py")
            return 1
        print("✅ Блог соответствует blog/_articles.json")
        return 0

    print(f"Собрано статей: {len(articles)}")
    for c in changed:
        print("  обновлено:", c)
    if not changed:
        print("  изменений нет")
    return 0


if __name__ == "__main__":
    sys.exit(build(check_only="--check" in sys.argv))
