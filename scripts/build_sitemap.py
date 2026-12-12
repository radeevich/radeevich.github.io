#!/usr/bin/env python3
"""
Генератор sitemap.xml с реальными датами изменения (lastmod).

Зачем нужен lastmod: Яндекс и Google используют его, чтобы понять, что
страница обновилась, и переобойти её раньше. Без lastmod поисковик решает
сам — страницы, которые меняли сегодня, могут неделю ждать обхода.

Дата берётся из истории git: последний коммит, который коснулся файла.
Автоматически проставить её в HTML нельзя — любая пересборка создавала бы
ложный сигнал «страница обновилась», и поисковик быстро перестал бы
доверять lastmod. Поэтому даты берём там, где они настоящие.

Запуск:
    python3 scripts/build_sitemap.py            # пересобрать sitemap.xml
    python3 scripts/build_sitemap.py --check    # проверить, что актуален
"""

import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://radeevich.ru"
SITEMAP = ROOT / "sitemap.xml"

# Порядок как в sitemap: сначала главные страницы, потом разделы.
# value = приоритет, changefreq = частота изменений.
PAGES = [
    ("/", "weekly", "1.0"),
    ("/telegram-mini-app/", "weekly", "1.0"),
    ("/price/", "weekly", "1.0"),
    ("/blog/", "daily", "0.9"),
    ("/checklist/", "monthly", "0.9"),
    ("/cases/", "weekly", "0.9"),
    ("/app/", "monthly", "0.8"),
    ("/services/catalog-orders/", "monthly", "0.8"),
    ("/services/online-booking/", "monthly", "0.8"),
    ("/services/b2b-cabinet/", "monthly", "0.8"),
]

# Статьи подтягиваем из blog/_articles.json — новый файл появится в sitemap сам.
ARTICLE_PRIORITY = ("monthly", "0.7")


def html_path(url: str) -> Path:
    rel = url.strip("/")
    return ROOT / rel / "index.html" if rel else ROOT / "index.html"


def last_commit_date(path: Path) -> str:
    """Дата последнего изменения файла (YYYY-MM-DD).

    Сначала — последний коммит, коснувшийся файла. Но если файл изменён и ещё
    не закоммичен (мы прямо сейчас правим страницу перед публикацией), берём
    время файла: коммит случится через минуту, а sitemap обязан уже нести
    новую дату, иначе lastmod навсегда отстаёт на один коммит.
    """
    rel = path.relative_to(ROOT)
    try:
        dirty = subprocess.run(
            ["git", "status", "--porcelain", "--", str(rel)],
            cwd=ROOT, capture_output=True, text=True, timeout=15,
        ).stdout.strip()
    except Exception:
        dirty = ""
    if not dirty:
        try:
            out = subprocess.run(
                ["git", "log", "-1", "--format=%cd", "--date=format:%Y-%m-%d", "--", str(rel)],
                cwd=ROOT, capture_output=True, text=True, timeout=15,
            )
            date = out.stdout.strip()
            if date:
                return date
        except Exception:
            pass
    # Незакоммиченное изменение или файл вне git — время файла.
    from datetime import datetime, timezone
    return datetime.fromtimestamp(path.stat().st_mtime, tz=timezone.utc).strftime("%Y-%m-%d")


def article_urls() -> list[str]:
    import json
    data = json.loads((ROOT / "blog" / "_articles.json").read_text(encoding="utf-8"))
    items = data["articles"] if isinstance(data, dict) else data
    return [f"/blog/{a['slug']}/" for a in items]


def build_xml() -> str:
    entries = list(PAGES)
    for url in article_urls():
        entries.append((url, *ARTICLE_PRIORITY))

    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    missing = []
    for url, freq, prio in entries:
        path = html_path(url)
        if not path.exists():
            missing.append(url)
            continue
        lines += [
            "  <url>",
            f"    <loc>{SITE}{url}</loc>",
            f"    <lastmod>{last_commit_date(path)}</lastmod>",
            f"    <changefreq>{freq}</changefreq>",
            f"    <priority>{prio}</priority>",
            "  </url>",
        ]
    lines.append("</urlset>")
    if missing:
        print("⚠️ Нет файлов для URL из sitemap:", ", ".join(missing))
    return "\n".join(lines) + "\n"


def main() -> int:
    check = "--check" in sys.argv
    new = build_xml()
    old = SITEMAP.read_text(encoding="utf-8") if SITEMAP.exists() else ""

    if check:
        if new != old:
            print("❌ sitemap.xml устарел — даты или состав страниц разошлись.")
            print("   Запустите: python3 scripts/build_sitemap.py")
            return 1
        urls = len(re.findall(r"<loc>", new))
        print(f"✅ sitemap.xml актуален: {urls} адресов, lastmod на месте.")
        return 0

    if new == old:
        print("sitemap.xml без изменений")
        return 0
    SITEMAP.write_text(new, encoding="utf-8")
    print(f"sitemap.xml пересобран: {len(re.findall(r'<loc>', new))} адресов")
    return 0


if __name__ == "__main__":
    sys.exit(main())
