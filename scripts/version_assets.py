#!/usr/bin/env python3
"""
Версионирование подключений CSS: href="/assets/x.css" -> href="/assets/x.css?v=<хеш>".

Зачем: GitHub Pages отдаёт статику с cache-control: max-age=600 и не меняет URL
файла при обновлении. В итоге после деплоя часть посетителей продолжает видеть
старый CSS — именно так свежая типографика не доезжала до телефона, хотя сервер
уже отдавал новый файл.

Решение: в ссылке на CSS дописываем короткий хеш содержимого. Файл изменился —
изменился URL — кеш промахивается — новый стиль применяется сразу.

Запуск:
    python3 scripts/version_assets.py            # проставить/обновить версии
    python3 scripts/version_assets.py --check    # проверить, что версии актуальны
"""

import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Локальные файлы стилей, которые подключаются из HTML.
TRACKED = [
    "/assets/radeevich-signal.css",
    "/assets/radeevich-home.css",
    "/app/tma-signal.css",
]

SKIP_DIRS = {"scripts", "node_modules", ".git"}


def asset_hash(url: str) -> str:
    path = ROOT / url.lstrip("/")
    if not path.exists():
        return ""
    return hashlib.sha256(path.read_bytes()).hexdigest()[:8]


def pattern_for(url: str):
    # href="/x.css" или href="/x.css?v=abc123" — версию перезаписываем, а не плодим.
    return re.compile(r'(href="' + re.escape(url) + r')(\?v=[0-9a-f]+)?(")')


def stamp_html(html: str) -> str:
    """Проставить актуальные версии CSS в готовой строке HTML.
    Нужна генераторам: они собирают страницу с нуля и иначе теряли бы версию."""
    for url in TRACKED:
        ver = asset_hash(url)
        if not ver:
            continue
        html = pattern_for(url).sub(lambda m: f'{m.group(1)}?v={ver}{m.group(3)}', html)
    return html


def main() -> int:
    check = "--check" in sys.argv
    versions = {u: asset_hash(u) for u in TRACKED}
    missing = [u for u, h in versions.items() if not h]
    if missing:
        print("❌ Не найдены файлы стилей:", ", ".join(missing))
        return 1

    changed = []
    for path in sorted(ROOT.rglob("*.html")):
        rel = path.relative_to(ROOT)
        if set(rel.parts) & SKIP_DIRS:
            continue
        original = path.read_text(encoding="utf-8")
        updated = original
        for url, ver in versions.items():
            pat = pattern_for(url)
            updated = pat.sub(lambda m: f'{m.group(1)}?v={ver}{m.group(3)}', updated)
        if updated != original:
            changed.append(str(rel))
            if not check:
                path.write_text(updated, encoding="utf-8")

    if check:
        if changed:
            print("❌ Устаревшие версии CSS в ссылках:")
            for c in changed:
                print("  •", c)
            print("\nЗапустите: python3 scripts/version_assets.py")
            return 1
        print("✅ Версии CSS в ссылках актуальны:", ", ".join(f"{u}?v={v}" for u, v in versions.items()))
        return 0

    print(f"Обновлено страниц: {len(changed)}")
    for u, v in versions.items():
        print(f"  {u} -> v={v}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
