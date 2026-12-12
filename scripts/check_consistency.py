#!/usr/bin/env python3
"""
Проверка согласованности коммерческих фактов на всех публичных поверхностях.

Зачем: цены, сроки и услуги должны совпадать на сайте, в метаданных, JSON-LD,
sitemap, llms.txt / llms-full.txt и в моках. Ручная сверка не работает —
этот скрипт делает её механической.

Запуск:
    python3 scripts/check_consistency.py           # отчёт и код возврата
    python3 scripts/check_consistency.py --strict  # падать на предупреждениях

Коды возврата: 0 — всё сошлось, 1 — есть расхождения.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FACTS = json.loads((Path(__file__).resolve().parent / "canonical_facts.json").read_text(encoding="utf-8"))

HTML_FILES = sorted(p for p in ROOT.rglob("*.html") if ".git" not in p.parts)
TEXT_FILES = sorted(
    p for p in list(ROOT.glob("*.txt")) + list(ROOT.glob("*.xml"))
    if ".git" not in p.parts
)

# страницы, где цена уместна как иллюстрация, а не как оферта
EXCLUDE_CLAIMS = {"hedo.html", "food.html"}          # демо-стенды с чужим контентом
EXCLUDE_DURATION = {"hedo.html", "food.html"}        # "24 часа маринования" — не срок услуги


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="replace")


def rel(path: Path) -> str:
    return str(path.relative_to(ROOT))


def line_of(text: str, index: int) -> int:
    return text.count("\n", 0, index) + 1


class Report:
    def __init__(self) -> None:
        self.errors: list[str] = []
        self.warnings: list[str] = []

    def error(self, where: str, msg: str) -> None:
        self.errors.append(f"{where}: {msg}")

    def warn(self, where: str, msg: str) -> None:
        self.warnings.append(f"{where}: {msg}")


def check_banned_claims(rep: Report) -> None:
    """1. Запрещённые заявления (KPI, экономия, гарантии результата)."""
    for path in HTML_FILES + TEXT_FILES:
        if path.name in EXCLUDE_CLAIMS:
            continue
        text = read(path)
        for rule in FACTS["banned_claims"]:
            for m in re.finditer(rule["pattern"], text, re.IGNORECASE):
                snippet = text[max(0, m.start() - 40): m.end() + 40].replace("\n", " ")
                rep.error(
                    f"{rel(path)}:{line_of(text, m.start())}",
                    f"запрещённое заявление «{m.group(0)}» ({rule['reason']}) … {snippet.strip()}…",
                )


def check_durations(rep: Report) -> None:
    """2. Сроки: только канонические формулировки «рабочих дней»."""
    for path in HTML_FILES + TEXT_FILES:
        if path.name in EXCLUDE_DURATION:
            continue
        text = read(path)
        for rule in FACTS["banned_durations"]:
            for m in re.finditer(rule["pattern"], text, re.IGNORECASE):
                if path.name == "hedo.html":
                    continue
                rep.error(
                    f"{rel(path)}:{line_of(text, m.start())}",
                    f"срок «{m.group(0)}» → должно быть «{rule['canonical']}» ({rule['note']})",
                )


# Цены, которые НЕ являются офертой: входные данные калькуляторов сметы,
# себестоимость сервера, рыночные ориентиры конкурентов. Для них отчёт не нужен.
SCENARIO_PRICES = {
    400, 600, 900, 1000, 1250, 1500, 1950, 2100, 2400, 3500, 3600, 4200, 4800,
    6000, 7000, 8500, 9000, 10000, 12000, 15000, 18000, 20000, 24000, 24900,
    25000, 40000, 75000, 75900, 81900, 84000, 110000, 180000, 250000,
    262500, 300000, 350000, 400000, 437500, 500000, 700000, 900000,
    1000000, 1500000, 3500000, 3516000, 3600000, 12000000,
    8400, 132000, 65900, 4900, 9900, 19900, 25000,
}


def check_prices(rep: Report) -> None:
    """3. Цена в публичном тексте — либо канон, либо известная сценарная вводная."""
    canonical = {o["price"] for o in FACTS["offers"]}
    canonical_strs = {o["price_label"].replace("от ", "") for o in FACTS["offers"]}
    # числа вида "12 345 ₽" / "12345 ₽"
    price_re = re.compile(r"(\d{1,3}(?:[\s\u00a0]\d{3})+|\d{4,7})\s*₽")
    extra_ok = {f"{n:,}".replace(",", " ") for n in SCENARIO_PRICES}
    for path in HTML_FILES + TEXT_FILES:
        if path.name in EXCLUDE_CLAIMS:
            continue
        text = read(path)
        for m in price_re.finditer(text):
            num = int(re.sub(r"[\s\u00a0]", "", m.group(1)))
            label = m.group(1)
            if num in canonical or label in canonical_strs or label in extra_ok:
                continue
            if num in SCENARIO_PRICES:   # сценарная вводная, а не оферта
                continue
            if num < 400:            # мелкие суммы: сервер, домен, комиссии
                continue
            rep.warn(
                f"{rel(path)}:{line_of(text, m.start())}",
                f"цена «{label} ₽» отсутствует в каноне — проверить вручную",
            )


def check_required_facts(rep: Report) -> None:
    """4. Ключевые страницы обязаны содержать весь канон цен и сроков."""
    required = {
        "price/index.html": True,
        "index.html": True,
        "llms.txt": True,
        "llms-full.txt": True,
    }
    for name in required:
        path = ROOT / name
        if not path.exists():
            rep.error(name, "обязательный файл отсутствует")
            continue
        text = read(path)
        for offer in FACTS["offers"]:
            price_label = offer["price_label"].replace("от ", "")
            if price_label not in text:
                rep.error(name, f"нет цены «{offer['price_label']}» ({offer['name']})")
            if offer["term_label"] not in text:
                rep.error(name, f"нет срока «{offer['term_label']}» ({offer['name']})")


def check_jsonld(rep: Report) -> None:
    """5. JSON-LD парсится, priceRange и цены в нём совпадают с каноном."""
    for path in HTML_FILES:
        text = read(path)
        for m in re.finditer(r'<script[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', text, re.S):
            try:
                json.loads(m.group(1))
            except json.JSONDecodeError as exc:
                rep.error(f"{rel(path)}:{line_of(text, m.start())}", f"JSON-LD не парсится: {exc}")
    # priceRange на главной: должен начинаться с минимальной и заканчиваться максимальной ценой канона
    home = read(ROOT / "index.html")
    lo = min(o["price"] for o in FACTS["offers"])
    hi = max(o["price"] for o in FACTS["offers"])
    for m in re.finditer(r'"priceRange"\s*:\s*"([^"]+)"', home):
        digits = [int(re.sub(r"\D", "", part)) for part in re.split(r"[–—]|\s-\s", m.group(1)) if re.sub(r"\D", "", part)]
        if len(digits) != 2 or digits[0] != lo or digits[1] != hi:
            rep.error("index.html", f"priceRange «{m.group(1)}» не совпадает с каноном ({lo}–{hi})")


def check_llms_generated(rep: Report) -> None:
    """6. llms*.txt должны ссылаться только на существующие страницы."""
    for name in ("llms.txt", "llms-full.txt"):
        path = ROOT / name
        if not path.exists():
            rep.error(name, "файл отсутствует")
            continue
        text = read(path)
        for m in re.finditer(r"https://radeevich\.ru(/\S*)", text):
            url_path = m.group(1).rstrip(")».,")
            if not url_path or url_path == "/":
                continue
            local = ROOT / url_path.strip("/")
            if local.is_file() or (local / "index.html").is_file():
                continue
            rep.error(f"{name}:{line_of(text, m.start())}", f"ссылка на несуществующую страницу {m.group(0)}")


def check_sitemap_coverage(rep: Report) -> None:
    """7. Каждая публичная индексируемая страница должна быть в sitemap."""
    sitemap = read(ROOT / "sitemap.xml")
    locs = set(re.findall(r"<loc>https://radeevich\.ru(/[^<]*)</loc>", sitemap))
    skip_dirs = {"tech", "parfum"}
    for path in HTML_FILES:
        parts = path.relative_to(ROOT).parts
        if parts[0] in skip_dirs:
            continue
        if path.name not in ("index.html",) and not path.name.endswith("index.html"):
            continue
        text = read(path)
        if "noindex" in text:
            continue
        url = "/" + str(path.parent.relative_to(ROOT)) + "/"
        url = "/" if url == "/./" else url
        if url not in locs:
            rep.warn(rel(path), f"индексируемая страница отсутствует в sitemap.xml ({url})")


def check_pricing_json(rep: Report) -> None:
    """8. pricing.json — машиночитаемый прайс для нейросетей, должен совпадать с каноном."""
    path = ROOT / "pricing.json"
    if not path.exists():
        rep.error("pricing.json", "файл отсутствует — нейросети не увидят машинoчитаемый прайс")
        return
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        rep.error("pricing.json", f"не парсится: {exc}")
        return
    offers = data.get("itemListElement", [])
    canon = {o["price"]: o for o in FACTS["offers"]}
    seen = set()
    for off in offers:
        try:
            price = int(off.get("price", ""))
        except (TypeError, ValueError):
            rep.error("pricing.json", f"некорректная цена в «{off.get('name')}»")
            continue
        seen.add(price)
        if price not in canon:
            rep.error("pricing.json", f"цена {price} отсутствует в каноне")
            continue
        service = off.get("itemOffered", {})
        props = service.get("additionalProperty")
        if isinstance(props, dict):
            props = [props]
        term = next((p["value"] for p in (props or []) if p.get("name") == "Срок"), None)
        expected_term = canon[price]["term_label"]
        if term != expected_term:
            rep.error("pricing.json", f"срок «{term}» для {price} ≠ канон «{expected_term}»")
    missing = set(canon) - seen
    if missing:
        rep.error("pricing.json", f"нет тарифов: {sorted(missing)}")


def check_jsonld_prices(rep: Report) -> None:
    """9. Цены внутри JSON-LD должны встречаться в каноне."""
    canon = {o["price_label"].replace("от ", "") for o in FACTS["offers"]}
    for path in HTML_FILES:
        text = read(path)
        for m in re.finditer(r'<script[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', text, re.S):
            body = m.group(1)
            for pm in re.finditer(r'"price"\s*:\s*"?([\d\s]+)"?', body):
                try:
                    val = int(re.sub(r"\D", "", pm.group(1)))
                except ValueError:
                    continue
                if val and val not in {o["price"] for o in FACTS["offers"]}:
                    rep.error(f"{rel(path)}:{line_of(text, m.start())}",
                              f"цена {val} в JSON-LD отсутствует в каноне")


def check_blog_build(rep: Report) -> None:
    """10. Страницы блога и карточки должны быть собраны из blog/_articles.json."""
    data_path = ROOT / "blog" / "_articles.json"
    if not data_path.exists():
        rep.error("blog/_articles.json", "нет источника статей")
        return
    import subprocess
    proc = subprocess.run(
        [sys.executable, str(ROOT / "scripts" / "build_blog.py"), "--check"],
        capture_output=True, text=True,
    )
    if proc.returncode != 0:
        for line in (proc.stdout or "").strip().splitlines():
            if line.strip().startswith("-"):
                rep.error(line.strip("- "), "рассинхронизировано с blog/_articles.json — запустите scripts/build_blog.py")
            elif "рассинхрон" in line:
                rep.error("blog/", line.strip())

    # время чтения в карточке должно совпадать со страницей
    blog = read(ROOT / "blog" / "index.html")
    for m in re.finditer(r'blog/([\w-]+)/" class="card-link"', blog):
        slug = m.group(1)
        page = ROOT / "blog" / slug / "index.html"
        if not page.exists():
            continue
        card_min = re.findall(r'⏱️ (\d+) мин', blog[max(0, m.start() - 900):m.start()])
        page_min = re.findall(r'⏱️ (\d+) мин', read(page))
        if card_min and page_min and card_min[-1] != page_min[0]:
            rep.error("blog/index.html", f"время чтения для {slug}: карточка {card_min[-1]} мин, страница {page_min[0]} мин")


def check_services_build(rep: Report) -> None:
    """11. Сервисные страницы должны быть собраны из scripts/services_data.json."""
    data_path = ROOT / "scripts" / "services_data.json"
    if not data_path.exists():
        rep.error("scripts/services_data.json", "нет источника сервисных страниц")
        return
    import subprocess
    proc = subprocess.run(
        [sys.executable, str(ROOT / "scripts" / "build_services.py"), "--check"],
        capture_output=True, text=True,
    )
    if proc.returncode != 0:
        for line in (proc.stdout or "").strip().splitlines():
            if line.strip().startswith("-"):
                rep.error(line.strip("- "), "рассинхронизировано с services_data.json — запустите scripts/build_services.py")


def main() -> int:
    strict = "--strict" in sys.argv
    rep = Report()
    check_banned_claims(rep)
    check_durations(rep)
    check_prices(rep)
    check_required_facts(rep)
    check_jsonld(rep)
    check_llms_generated(rep)
    check_sitemap_coverage(rep)
    check_pricing_json(rep)
    check_jsonld_prices(rep)
    check_blog_build(rep)
    check_services_build(rep)

    print(f"Файлов проверено: {len(HTML_FILES)} HTML, {len(TEXT_FILES)} txt/xml")
    if rep.errors:
        print(f"\n❌ Расхождения: {len(rep.errors)}")
        for e in rep.errors:
            print("  -", e)
    if rep.warnings:
        print(f"\n⚠️  Предупреждения: {len(rep.warnings)}")
        for w in rep.warnings:
            print("  -", w)
    if not rep.errors and not rep.warnings:
        print("\n✅ Все коммерческие факты совпадают с каноном.")
    elif not rep.errors:
        print("\n✅ Критических расхождений нет.")
    return 0 if (not rep.errors and (not strict or not rep.warnings)) else 1


if __name__ == "__main__":
    sys.exit(main())
