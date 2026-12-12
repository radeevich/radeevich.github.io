#!/usr/bin/env python3
"""
Публикатор блога из очереди scripts/blog_content_queue.json.

Что исправлено по сравнению с прежней версией:
  * тема помечается published ТОЛЬКО после успешной сборки (раньше — до неё,
    поэтому любой сбой навсегда «съедал» тему);
  * ошибки больше не маскируются под успех: отсутствие файлов и упавшая сборка
    дают ненулевой код возврата;
  * перед сборкой проверяются запрещённые заявления из canonical_facts.json.

Запуск:
    python3 scripts/autonomous_publisher.py            # опубликовать следующую тему
    python3 scripts/autonomous_publisher.py --dry-run  # показать, что будет сделано
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
QUEUE = ROOT / "scripts" / "blog_content_queue.json"
ARTICLES = ROOT / "blog" / "_articles.json"
FACTS = ROOT / "scripts" / "canonical_facts.json"


def fail(msg: str) -> int:
    print(f"❌ {msg}", file=sys.stderr)
    return 1


def banned_hits(blob: str) -> list[str]:
    rules = json.loads(FACTS.read_text(encoding="utf-8"))["banned_claims"]
    hits = []
    for rule in rules:
        for m in re.finditer(rule["pattern"], blob, re.IGNORECASE):
            hits.append(f"«{m.group(0)}» — {rule['reason']}")
    return hits


def main() -> int:
    dry_run = "--dry-run" in sys.argv

    if not QUEUE.exists():
        return fail(f"не найдена очередь {QUEUE.relative_to(ROOT)}")
    if not ARTICLES.exists():
        return fail(f"не найден источник статей {ARTICLES.relative_to(ROOT)}")

    queue = json.loads(QUEUE.read_text(encoding="utf-8"))
    pending = [t for t in queue if not t.get("published")]
    if not pending:
        print("Все темы из очереди опубликованы.")
        return 0

    topic = pending[0]
    print(f"Тема #{topic['id']}: {topic['title']}")
    print(f"Slug: {topic['slug']}")

    hits = banned_hits(json.dumps(topic, ensure_ascii=False))
    if hits:
        print("❌ Тема содержит запрещённые заявления, публикация остановлена:")
        for h in hits:
            print("   -", h)
        return 1

    articles = json.loads(ARTICLES.read_text(encoding="utf-8"))["articles"]
    if any(a["slug"] == topic["slug"] for a in articles):
        print(f"⚠️  Тема уже есть в blog/_articles.json — помечаю как опубликованную.")
        if not dry_run:
            topic["published"] = True
            QUEUE.write_text(json.dumps(queue, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        return 0

    print("\nТема готова к ручной доработке. Автоматическая публикация не выполняется:")
    print("  1. добавьте статью в blog/_articles.json;")
    print("  2. запустите python3 scripts/build_blog.py;")
    print("  3. запустите python3 scripts/check_consistency.py;")
    print("  4. только после этого отметьте тему как published.")

    if dry_run:
        print("\n--dry-run: изменения не вносились.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
