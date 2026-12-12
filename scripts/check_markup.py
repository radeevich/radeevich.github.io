#!/usr/bin/env python3
"""
Проверка технической целостности статического сайта.

Проверяет:
  1. каждый JSON-LD блок парсится как JSON;
  2. каждый inline <script> синтаксически валиден (через node --check);
  3. каждая внутренняя ссылка и ассет существуют;
  4. нет дубликатов id на странице;
  5. target="_blank" без rel="noopener".

Запуск: python3 scripts/check_markup.py
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTML = sorted(p for p in ROOT.rglob("*.html") if ".git" not in p.parts)

errors: list[str] = []
warnings: list[str] = []


def read(p: Path) -> str:
    return p.read_text(encoding="utf-8", errors="replace")


def rel(p: Path) -> str:
    return str(p.relative_to(ROOT))


def line_of(text: str, i: int) -> int:
    return text.count("\n", 0, i) + 1


def check_jsonld() -> None:
    for path in HTML:
        text = read(path)
        for m in re.finditer(r'<script[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', text, re.S):
            try:
                json.loads(m.group(1))
            except json.JSONDecodeError as exc:
                errors.append(f"{rel(path)}:{line_of(text, m.start())}: JSON-LD не парсится: {exc}")


def check_inline_scripts() -> None:
    node = shutil.which("node")
    if not node:
        warnings.append("node не найден — проверка inline-скриптов пропущена")
        return
    for path in HTML:
        text = read(path)
        for i, m in enumerate(re.finditer(r'<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>', text, re.S)):
            body = m.group(1).strip()
            if not body or body[0] in "{[":
                continue  # пустой блок или JSON-LD
            with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as fh:
                fh.write(body)
                tmp = fh.name
            proc = subprocess.run([node, "--check", tmp], capture_output=True, text=True)
            if proc.returncode != 0:
                first = (proc.stderr or "").strip().splitlines()
                errors.append(f"{rel(path)}:{line_of(text, m.start())}: JS-синтаксис — {first[0] if first else '?'}")
            Path(tmp).unlink(missing_ok=True)


def check_links() -> None:
    for path in HTML:
        text = read(path)
        base = path.parent
        for m in re.finditer(r'(?:href|src)\s*=\s*["\']([^"\']+)["\']', text):
            raw = m.group(1).strip()
            if not raw or raw.startswith(("http", "//", "mailto:", "tel:", "javascript:", "data:", "#", "${")):
                continue
            target = raw.split("#")[0].split("?")[0]
            if not target:
                continue
            resolved = (ROOT / target.lstrip("/")) if target.startswith("/") else (base / target)
            resolved = resolved.resolve()
            candidates = [resolved, resolved / "index.html", Path(str(resolved) + ".html")]
            if any(c.is_file() for c in candidates):
                continue
            errors.append(f"{rel(path)}:{line_of(text, m.start())}: битая ссылка {raw}")


def check_duplicate_ids() -> None:
    for path in HTML:
        text = read(path)
        ids = re.findall(r'\sid="([^"]+)"', text)
        dupes = {i for i in ids if ids.count(i) > 1}
        if dupes:
            warnings.append(f"{rel(path)}: дубликаты id — {sorted(dupes)[:6]}")


def check_noopener() -> None:
    for path in HTML:
        text = read(path)
        bad = 0
        for m in re.finditer(r'<a\b[^>]*target=["\']_blank["\'][^>]*>', text):
            tag = m.group(0)
            if "noopener" not in tag and "noreferrer" not in tag:
                bad += 1
        if bad:
            warnings.append(f"{rel(path)}: {bad} ссылок target=_blank без rel=noopener")


def check_canonicals() -> None:
    """У каждой индексируемой страницы canonical должен указывать на саму себя."""
    skip = {"yandex_686c2321e7263877.html"}  # служебный файл верификации, не страница
    for path in HTML:
        if path.name in skip:
            continue
        text = read(path)
        m = re.search(r'<link[^>]*\brel=["\']canonical["\'][^>]*\bhref=["\']([^"\']+)["\']', text) \
            or re.search(r'<link[^>]*\bhref=["\']([^"\']+)["\'][^>]*\brel=["\']canonical["\']', text)
        if not m:
            if "noindex" not in text and path.name != "404.html":
                warnings.append(f"{rel(path)}: нет canonical")
            continue
        canonical = m.group(1).rstrip("/")
        if not canonical.startswith("https://radeevich.ru"):
            continue
        expected_path = "/" + str(path.parent.relative_to(ROOT)).replace("\\", "/").strip(".")
        expected_path = expected_path.rstrip("/")
        if expected_path in ("", "/") and path.name == "index.html" and path.parent == ROOT:
            continue  # главная
        if not canonical.endswith(expected_path) and expected_path not in ("", "."):
            warnings.append(
                f"{rel(path)}: canonical ведёт на {m.group(1)}, ожидается ...{expected_path}/"
            )


def check_404() -> None:
    """На GitHub Pages 404.html должен существовать и вести на основные разделы."""
    page = ROOT / "404.html"
    if not page.exists():
        errors.append("нет 404.html — GitHub Pages отдаст служебную страницу GitHub")
        return
    text = read(page)
    for target in ("/", "/price/", "/blog/"):
        if f'href="{target}"' not in text:
            warnings.append(f"404.html: нет ссылки на {target}")


def main() -> int:
    check_jsonld()
    check_inline_scripts()
    check_links()
    check_duplicate_ids()
    check_noopener()
    check_canonicals()
    check_404()

    print(f"Файлов проверено: {len(HTML)}")
    if errors:
        print(f"\n❌ Ошибки: {len(errors)}")
        for e in errors:
            print("  -", e)
    if warnings:
        print(f"\n⚠️  Предупреждения: {len(warnings)}")
        for w in warnings:
            print("  -", w)
    if not errors and not warnings:
        print("\n✅ Разметка и скрипты в порядке.")
    return 0 if not errors else 1


if __name__ == "__main__":
    sys.exit(main())
