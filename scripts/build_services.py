#!/usr/bin/env python3
"""
Генератор сервисных страниц из scripts/services_data.json.

Зачем: три страницы /services/* были почти идентичны (261–273 слова, ~26 строк
различий). Они в sitemap, но не отвечают на вопросы своего сегмента и не могут
ранжироваться. Теперь каждая собирается из своего набора: аудитория, боли,
состав работ, что не входит, демо, цена и FAQ.

Цены и сроки берутся из scripts/canonical_facts.json, чтобы не расходиться с каноном.

Запуск:
    python3 scripts/build_services.py
    python3 scripts/build_services.py --check
"""
from __future__ import annotations

import html
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "scripts" / "services_data.json"
FACTS = ROOT / "scripts" / "canonical_facts.json"


def load_services() -> list[dict]:
    return json.loads(DATA.read_text(encoding="utf-8"))["services"]


def page_html(svc: dict) -> str:
    esc = html.escape

    pains = "".join(f"<li>{p}</li>" for p in svc["pain_points"])
    scope = "".join(f"<li>{s}</li>" for s in svc["scope_items"])
    excluded = "".join(f"<li>{n}</li>" for n in svc["not_included"])
    faq_items = "".join(
        f'<details class="faq"><summary>{esc(f["q"])}</summary><p>{esc(f["a"])}</p></details>'
        for f in svc["faq"]
    )

    faq_ld = json.dumps(
        {
            "@type": "FAQPage",
            "mainEntity": [
                {
                    "@type": "Question",
                    "name": f["q"],
                    "acceptedAnswer": {"@type": "Answer", "text": f["a"]},
                }
                for f in svc["faq"]
            ],
        },
        ensure_ascii=False,
    )

    ld = (
        '{"@context":"https://schema.org","@graph":['
        + json.dumps(
            {
                "@type": "Service",
                "name": svc["title"].split(" · ")[0],
                "description": svc["description"],
                "url": f"https://radeevich.ru/services/{svc['slug']}/",
                "serviceType": svc["eyebrow"],
                "provider": {
                    "@type": "Person",
                    "name": "Юрий Радеевич",
                    "url": "https://radeevich.ru/",
                },
                "areaServed": {"@type": "Country", "name": "Россия"},
                "availableChannel": {
                    "@type": "ServiceChannel",
                    "serviceUrl": f"https://radeevich.ru/services/{svc['slug']}/",
                },
            },
            ensure_ascii=False,
        )
        + ","
        + faq_ld
        + "]}"
    )

    return f"""<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{svc["title"]}</title>
<meta name="description" content="{esc(svc["description"])}">
<link rel="canonical" href="https://radeevich.ru/services/{svc["slug"]}/">
<meta property="og:type" content="website">
<meta property="og:title" content="{esc(svc["title"])}">
<meta property="og:description" content="{esc(svc["description"])}">
<meta property="og:url" content="https://radeevich.ru/services/{svc["slug"]}/">
<meta property="og:image" content="https://radeevich.ru/yuri_radeevich.png">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{ld}</script>
<style>
:root{{--bg:#070b14;--card:#101827;--line:#22304a;--text:#eef5ff;--muted:#a7b6cc;--accent:#38bdf8;--green:#34d399}}
*{{box-sizing:border-box}}
body{{margin:0;background:radial-gradient(circle at 90% -10%,#11345a 0,transparent 34%),var(--bg);color:var(--text);font:16px/1.62 Arial,sans-serif}}
a{{color:inherit}}
.wrap{{width:min(960px,calc(100% - 36px));margin:auto}}
header{{padding:22px 0;display:flex;justify-content:space-between;gap:16px;align-items:center;flex-wrap:wrap}}
.brand{{font-weight:800;text-decoration:none}}
.nav{{color:var(--muted);font-size:14px}}
.nav a{{color:var(--accent);text-decoration:none}}
.hero{{padding:58px 0 34px;max-width:820px}}
.eyebrow{{color:var(--accent);font-size:12px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}}
h1{{font-size:clamp(30px,5.6vw,52px);line-height:1.08;margin:14px 0 18px}}
h2{{font-size:clamp(20px,3vw,26px);margin:0 0 14px}}
h3{{font-size:17px;margin:0 0 8px}}
.lead{{font-size:19px;color:#d2def0;max-width:760px}}
.audience{{display:inline-block;margin-top:18px;font-size:14px;color:#a8ffbb;background:rgba(52,211,153,.1);border:1px solid rgba(52,211,153,.3);border-radius:999px;padding:7px 14px}}
.cta{{display:inline-block;margin-top:26px;padding:15px 21px;border-radius:10px;background:linear-gradient(135deg,#0284c7,#38bdf8);color:#03111c;text-decoration:none;font-weight:800}}
.note{{font-size:13px;color:var(--muted);margin-top:12px}}
.grid{{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:26px 0 50px}}
.card{{background:rgba(16,24,39,.92);border:1px solid var(--line);border-radius:16px;padding:22px}}
.card ul{{padding-left:19px;margin:0}}
.card li+li{{margin-top:10px}}
.label{{font-size:12px;color:var(--accent);font-weight:800;text-transform:uppercase;letter-spacing:.08em;margin-bottom:10px}}
section.block{{padding:30px 0;border-top:1px solid var(--line)}}
.proof{{border-left:3px solid var(--green);padding:16px 18px;background:rgba(52,211,153,.08);border-radius:0 12px 12px 0;margin:18px 0 0}}
.proof a{{color:var(--green);font-weight:700}}
.terms{{background:#0d1422;border:1px solid var(--line);border-radius:16px;padding:24px;margin:32px 0 20px}}
.faq{{border:1px solid var(--line);border-radius:10px;padding:12px 16px;margin:10px 0;background:rgba(16,24,39,.6)}}
.faq summary{{cursor:pointer;font-weight:700}}
.faq p{{margin:10px 0 0;color:#c7d5e6}}
footer{{border-top:1px solid var(--line);padding:25px 0 38px;color:var(--muted);font-size:14px;margin-top:22px}}
@media(max-width:760px){{.grid{{grid-template-columns:1fr}}header{{align-items:flex-start;flex-direction:column}}}}
</style>
<link rel="stylesheet" href="/assets/radeevich-signal.css">
</head>
<body>
<main class="wrap">
<header>
<a class="brand" href="/">Юрий Радеевич</a>
<nav class="nav"><a href="/price/">Цены</a> · <a href="/cases/">Демонстрации</a> · <a href="/checklist/">Чек-лист</a></nav>
</header>

<section class="hero">
<div class="eyebrow">{svc["eyebrow"]}</div>
<h1>{svc["h1"]}</h1>
<p class="lead">{svc["lead"]}</p>
<div class="audience">{esc(svc["audience"])}</div>
<br>
<a class="cta" href="/price/?utm_source=service_page&amp;utm_medium=cta&amp;utm_campaign={svc["slug"].replace("-", "_")}">Посмотреть условия и состав работ →</a>
<p class="note">Следующий шаг — сравнить состав работ и обсудить экспресс-аудит. Отправка заявки не происходит автоматически.</p>
</section>

<section class="grid">
<article class="card">
<div class="label">Что обычно мешает</div>
<h2>Задачи, которые нужно разобрать</h2>
<ul>{pains}</ul>
</article>
<article class="card">
<div class="label">Состав работ</div>
<h2>Что фиксируется в ТЗ</h2>
<ul>{scope}</ul>
</article>
<article class="card">
<div class="label">Границы</div>
<h2>Что не входит</h2>
<ul>{excluded}</ul>
</article>
</section>

<section class="block">
<div class="label">Публичное доказательство</div>
<h2>Механика, а не KPI</h2>
<p>{esc(svc["demo_note"])}</p>
<div class="proof"><a href="{svc["demo_link"]}">{svc["demo_label"]} →</a></div>
</section>

<section class="block" style="border-top:none;padding-top:0">
<h2>Частые вопросы</h2>
{faq_items}
</section>

<section class="terms">
<div class="label">Коммерческие условия</div>
<h2>Прозрачный следующий шаг</h2>
<p>{esc(svc["price_fact"])}</p>
<p>Работа ведётся по договору 50/50: 50% до старта, 50% после проверки стенда перед приёмкой. Гарантия 30 дней распространяется на ошибки согласованного ТЗ. Код и доступы передаются заказчику.</p>
<a class="cta" href="/price/?utm_source=service_page&amp;utm_medium=cta&amp;utm_campaign={svc["slug"].replace("-", "_")}">Открыть цены и условия →</a>
</section>
</main>
<footer><div class="wrap">Юрий Радеевич · интегратор AI-решений и fullstack-архитектор · работа удалённо по России</div></footer>
</body>
</html>
"""


def build(check_only: bool = False) -> int:
    from install_metrika import inject_metrika
    from site_nav import inject as nav_inject
    from version_assets import stamp_html
    services = load_services()
    changed = []
    for svc in services:
        path = ROOT / "services" / svc["slug"] / "index.html"
        # Навигацию применяем сразу после рендера: иначе сборка затирает блок,
        # и страница расходится с тем, что лежит в репозитории.
        new = inject_metrika(
            stamp_html(nav_inject(page_html(svc), f"services/{svc['slug']}/index.html")),
            f"services/{svc['slug']}/index.html",
        )
        old = path.read_text(encoding="utf-8") if path.exists() else ""
        if old != new:
            changed.append(str(path.relative_to(ROOT)))
            if not check_only:
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(new, encoding="utf-8")

    if check_only:
        if changed:
            print("❌ Сервисные страницы рассинхронизированы:")
            for c in changed:
                print("  -", c)
            return 1
        print("✅ Сервисные страницы соответствуют services_data.json")
        return 0

    print(f"Собрано сервисных страниц: {len(services)}")
    for c in changed:
        print("  обновлено:", c)
    if not changed:
        print("  изменений нет")
    return 0


if __name__ == "__main__":
    sys.exit(build(check_only="--check" in sys.argv))
