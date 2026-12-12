#!/usr/bin/env python3
"""
Установка счётчика Яндекс.Метрики №115035514 на все страницы сайта.

Устройство (два независимых блока с разными маркерами):

  1. СЧЁТЧИК + ЦЕЛИ — один <script>-блок сразу после <head>. Обработчики целей
     ставятся делегированием на document, поэтому работают и для новых ссылок
     и не требуют правок существующей разметки. В <head> блок стоит потому, что
     конец <body> принадлежит site_nav.py: два владельца одной зоны неизбежно
     переставляют блоки друг друга.

  2. <noscript> с пикселем — сразу после открывающего <body>. Требование Яндекса
     для посетителей без JavaScript. В начале <body> он никому не мешает.

Обновление блоков идёт заменой СПАНА между маркерами: окружение не трогается,
поэтому скрипт идемпотентен — повторный запуск ничего не меняет. Старая схема
(два блока с одинаковыми маркерами: счётчик в <head> и цели в конце <body>)
мигрируется автоматически: первый блок заменяется, второй удаляется.

Применяется автоматически в build_blog.py и build_services.py — иначе пересборка
статьи или сервисной страницы стёрла бы счётчик.

Запуск:
    python3 scripts/install_metrika.py            # установить/обновить
    python3 scripts/install_metrika.py --check    # проверить, что счётчик везде
"""

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COUNTER_ID = "115035514"

MARK_START = "<!-- YANDEX-METRIKA:START -->"
MARK_END = "<!-- /YANDEX-METRIKA:END -->"
NS_START = "<!-- YANDEX-METRIKA-NOSCRIPT:START -->"
NS_END = "<!-- /YANDEX-METRIKA-NOSCRIPT:END -->"

BLOCK = f"""{MARK_START}
<script type="text/javascript">
    (function(m,e,t,r,i,k,a){{m[i]=m[i]||function(){{(m[i].a=m[i].a||[]).push(arguments)}};
    m[i].l=1*new Date();
    for (var j = 0; j < document.scripts.length; j++) {{if (document.scripts[j].src === r) {{ return; }}}}
    k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)}})
    (window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");

    ym({COUNTER_ID}, "init", {{
        clickmap: true,
        trackLinks: true,
        accurateTrackBounce: true,
        webvisor: true
    }});

    /* Цели Метрики. Один делегированный слушатель на документ вместо
       обработчиков на каждой кнопке: работает и для новых ссылок, ничего не
       ломает в существующей разметке. Имена целей — то, что нужно создать
       в интерфейсе Метрики (Настройки -> Цели -> JavaScript-событие):
         tg_click    — клик по ссылке в Telegram
         tel_click   — клик по номеру телефона
         calc_click  — переход к калькулятору сметы
         lead_click  — переход к форме заявки
         form_submit — отправка любой формы
         lead_success — лид-форма отправлена УСПЕШНО (вызывается из обработчика)
    */
    (function () {{
      function goal(name) {{
        try {{ window.ym({COUNTER_ID}, "reachGoal", name); }} catch (e) {{}}
      }}
      document.addEventListener("click", function (e) {{
        var a = e.target && e.target.closest ? e.target.closest("a") : null;
        if (!a) return;
        var href = a.getAttribute("href") || "";
        if (href.indexOf("t.me/") !== -1) goal("tg_click");
        else if (href.indexOf("tel:") === 0) goal("tel_click");
        else if (href.indexOf("#calculator") !== -1) goal("calc_click");
        else if (href.indexOf("#leadform") !== -1) goal("lead_click");
      }}, true);
      document.addEventListener("submit", function () {{ goal("form_submit"); }}, true);
    }})();
</script>
{MARK_END}"""

NOSCRIPT = f"""{NS_START}
<noscript><div><img src="https://mc.yandex.ru/watch/{COUNTER_ID}" style="position:absolute; left:-9999px;" alt="" /></div></noscript>
{NS_END}"""

# Файл подтверждения прав Яндекса — служебный, счётчик там не нужен.
SKIP = {"yandex_686c2321e7263877.html"}
SKIP_DIRS = {"scripts", "node_modules", ".git"}

MAIN_PAT = re.compile(re.escape(MARK_START) + r".*?" + re.escape(MARK_END), re.S)
NS_PAT = re.compile(re.escape(NS_START) + r".*?" + re.escape(NS_END), re.S)


def inject_metrika(html: str, rel: str = "") -> str:
    """Вставить или обновить счётчик. Служебные файлы возвращает без изменений."""
    if Path(rel).name in SKIP:
        return html

    # --- Блок счётчика и целей ---
    matches = list(MAIN_PAT.finditer(html))
    if matches:
        # Замена спана между маркерами: окружение сохраняется байт в байт.
        # Повторные совпадения — остатки старой схемы (цели в конце <body>):
        # удаляются вместе с добавленным после них переводом строки.
        out, pos = [], 0
        for n, m in enumerate(matches):
            out.append(html[pos:m.start()])
            if n == 0:
                out.append(BLOCK)
                pos = m.end()
            else:
                pos = m.end()
                if html[pos:pos + 1] == "\n":
                    pos += 1
        out.append(html[pos:])
        html = "".join(out)
    else:
        m = re.search(r"<head(\s[^>]*)?>", html, re.I)
        if m:
            html = html[: m.end()] + "\n" + BLOCK + "\n" + html[m.end():]
        elif "</head>" in html:
            html = html.replace("</head>", BLOCK + "\n</head>", 1)

    # --- noscript-пиксель ---
    if NS_PAT.search(html):
        html = NS_PAT.sub(lambda _: NOSCRIPT, html, count=1)
    else:
        m = re.search(r"<body(\s[^>]*)?>", html, re.I)
        if m:
            html = html[: m.end()] + "\n" + NOSCRIPT + html[m.end():]

    return html


def main() -> int:
    check_only = "--check" in sys.argv
    changed, missing = [], []

    for path in sorted(ROOT.rglob("*.html")):
        rel = str(path.relative_to(ROOT)).replace("\\", "/")
        if set(Path(rel).parts) & SKIP_DIRS or Path(rel).name in SKIP:
            continue
        original = path.read_text(encoding="utf-8")
        updated = inject_metrika(original, rel)

        if updated != original:
            changed.append(rel)
            if not check_only:
                path.write_text(updated, encoding="utf-8")
        if COUNTER_ID not in updated:
            missing.append(rel)

    if check_only:
        if changed or missing:
            if missing:
                print("❌ Счётчик Метрики отсутствует:", ", ".join(missing))
            if changed:
                print(f"❌ Требуется обновление счётчика на {len(changed)} страницах:")
                for c in changed[:10]:
                    print("  •", c)
            print("\nЗапустите: python3 scripts/install_metrika.py")
            return 1
        print(f"✅ Счётчик {COUNTER_ID} на месте на всех страницах.")
        return 0

    print(f"Обновлено страниц: {len(changed)}")
    for c in changed[:12]:
        print("  •", c)
    if len(changed) > 12:
        print(f"  … и ещё {len(changed)-12}")
    if missing:
        print("⚠️ Без счётчика остались:", ", ".join(missing))
    return 0


if __name__ == "__main__":
    sys.exit(main())
