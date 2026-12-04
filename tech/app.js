(()=>{
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rub = n => new Intl.NumberFormat('ru-RU').format(n) + ' ₽';
  const date = n => new Date(n * 1000).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const app = $('#app');
  let products = [], tab = 'home', selected = { model: '', memory: '', color: '' };
  let pending = null;

  try { pending = JSON.parse(sessionStorage.getItem('tp-demo-pending') || 'null'); } catch {};

  function notify(t) {
    const e = $('#toast');
    e.textContent = t;
    e.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#251c4e;color:white;padding:10px 14px;border-radius:9px;font-size:12px;z-index:100';
    setTimeout(() => e.style.display = 'none', 3000);
    e.style.display = 'block';
  }

  async function getProducts() {
    const r = await fetch('/api/products', { cache: 'no-store' });
    if (!r.ok) throw Error('Ошибка загрузки каталога');
    const d = await r.json();
    products = d.products;
    return products;
  }

  function options(label, vals, current) {
    return `<option value="">${label}</option>${vals.map(v => `<option value="${esc(v)}" ${v === current ? 'selected' : ''}>${esc(v)}</option>`).join('')}`;
  }

  function finder() {
    const models = [...new Set(products.map(x => x.model))].sort();
    const pool = products.filter(x => !selected.model || x.model === selected.model);
    const mem = [...new Set(pool.map(x => x.memory).filter(x => x !== 'Не указано'))].sort();
    const cols = [...new Set(pool.filter(x => !selected.memory || x.memory === selected.memory).map(x => x.color).filter(x => x !== 'Не указан'))].sort();
    return `<div class="finder">
      <b style="font-size:14px">Найдите свою версию</b>
      <p>Выберите модель, память и цвет из тестового набора.</p>
      <label class="field"><span>Модель</span><select id="model">${options('Все модели', models, selected.model)}</select></label>
      <div class="row">
        <label class="field"><span>Память</span><select id="memory">${options('Любая', mem, selected.memory)}</select></label>
        <label class="field"><span>Цвет</span><select id="color">${options('Любой', cols, selected.color)}</select></label>
      </div>
    </div>`;
  }

  function card(p) {
    return `<article class="product">
      <img src="${esc(p.image)}" alt="${esc(p.title)}">
      <div class="prod-body">
        <b>${esc(p.title)}</b>
        <div class="subtle">${esc(p.memory)} · ${esc(p.color)}</div>
        <div class="price">${rub(p.price)}</div>
        <div class="stock ${p.available ? '' : 'no'}">${p.available ? 'В демо доступно: ' + p.available + ' шт.' : 'Нет тестовых остатков'}</div>
        <a class="subtle" href="${esc(p.source)}" target="_blank" rel="noopener noreferrer">Источник товара ↗</a>
      </div>
      <button class="go" data-order="${esc(p.id)}" aria-label="Выбрать ${esc(p.title)}" ${p.available ? '' : 'disabled'}>+</button>
    </article>`;
  }

  function saved() {
    try {
      return JSON.parse(localStorage.getItem('tp-demo-order-history') || '[]').filter(x => x && x.id).slice(0, 20);
    } catch {
      return [];
    }
  }

  function getLiveOrderInfo(id) {
    try {
      const raw = localStorage.getItem('tp_demo_state_v1');
      if (raw) {
        const state = JSON.parse(raw);
        if (state && Array.isArray(state.orders)) {
          return state.orders.find(o => o.id === id);
        }
      }
    } catch (e) {}
    return null;
  }

  const statusBadges = {
    new: '<span style="display:inline-block; font-size:10px; font-weight:800; padding:4px 8px; border-radius:12px; background:#fff4dc; color:#8d6419;">🟡 На брони (30 мин)</span>',
    confirmed: '<span style="display:inline-block; font-size:10px; font-weight:800; padding:4px 8px; border-radius:12px; background:#e8f0fe; color:#1a73e8;">🔵 Подтверждён магазином</span>',
    completed: '<span style="display:inline-block; font-size:10px; font-weight:800; padding:4px 8px; border-radius:12px; background:#eef8f1; color:#2e7d32;">🟢 Выдан покупателю</span>',
    cancelled: '<span style="display:inline-block; font-size:10px; font-weight:800; padding:4px 8px; border-radius:12px; background:#fbe9e7; color:#c62828;">⚪ Отменён</span>',
    expired: '<span style="display:inline-block; font-size:10px; font-weight:800; padding:4px 8px; border-radius:12px; background:#f5f5f5; color:#757575;">⚪ Бронь истекла</span>'
  };

  const deliveryLabels = {
    pickup: 'Самовывоз (ул. Олеко Дундича, 3)',
    courier: 'Курьерская доставка по Москве',
    cdek: 'Доставка СДЭК по России'
  };

  function render() {
    document.querySelectorAll('.bottom [data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));

    if (tab === 'history') {
      const list = saved();
      app.innerHTML = `
        <div class="section-head">
          <h2>Мои заказы в демо</h2>
          <small>${list.length} заказ(ов)</small>
        </div>

        <div style="background:#f4f1fa; border-radius:12px; padding:12px 14px; margin-bottom:14px; border-left:3px solid #271e5d;">
          <b style="font-size:12px; color:#271e5d;">📱 Экран покупателя в Telegram</b>
          <p style="font-size:11px; color:#514394; margin:4px 0 8px; line-height:1.45;">
            Покупатель в реальном времени видит статус своей брони. Если менеджер в панели изменит статус на «Подтверждена» или «Выдана» — карточка здесь обновится автоматически!
          </p>
          <a href="admin.html" style="display:inline-flex; align-items:center; gap:4px; font-size:11px; font-weight:800; color:#271e5d; text-decoration:none; background:#fff; padding:6px 10px; border-radius:8px; border:1px solid #dedae8;">
            ⚙️ Открыть панель менеджера ↗
          </a>
        </div>

        ${list.length ? list.map(x => {
          const live = getLiveOrderInfo(x.id);
          const badge = live ? (statusBadges[live.status] || '<span class="badge">В обработке</span>') : '<span class="badge">Оформлен</span>';
          const deliv = live && deliveryLabels[live.delivery] ? deliveryLabels[live.delivery] : 'Самовывоз (ул. Олеко Дундича, 3)';
          const priceStr = live ? rub(live.price * (live.quantity || 1)) : '';
          const qtyStr = live && live.quantity ? ` · ${live.quantity} шт.` : '';

          return `<div class="history-item" style="background:#fff; border-radius:14px; padding:14px; margin-bottom:10px; border:1px solid #e9e8ef;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; gap:8px;">
              <b style="font-size:13px; color:#271e5d;">Заказ № ${esc(x.id)}</b>
              ${badge}
            </div>
            <div style="font-size:12px; font-weight:700; color:#1f1d29; margin-bottom:6px; line-height:1.35;">
              ${esc(x.title)}
            </div>
            <div style="font-size:11px; color:#5b5768; margin-bottom:6px;">
              ${priceStr ? `<b>${priceStr}</b>${qtyStr} · ` : ''}${esc(deliv)}
            </div>
            <div style="font-size:10px; color:#898596;">
              Время заказа: ${esc(x.time)}
            </div>
          </div>`;
        }).join('') : `
          <div class="empty">
            <p>У вас пока нет тестовых заявок.</p>
            <p style="font-size:11px; color:#888;">Перейдите на вкладку <b>«Каталог»</b> и нажмите <b>+</b>, чтобы оформить тестовый заказ на iPhone или Samsung!</p>
          </div>
        `}
      `;
      return;
    }

    const filtered = products.filter(p => (!selected.model || p.model === selected.model) && (!selected.memory || p.memory === selected.memory) && (!selected.color || p.color === selected.color));
    app.innerHTML = `
      ${tab === 'home' ? `
        <div class="banner">
          <small>TECHNOPERRY · ПРОТОТИП</small>
          <h1>ВАША ТЕХНИКА.<br><em>ВАШ ВЫБОР.</em></h1>
          <p>Модель, цвет и память —<br>быстрее и понятнее.</p>
        </div>
      ` : ''}
      <section class="section">${finder()}</section>
      ${pending ? '<div class="warn">Предыдущая отправка не подтверждена из-за потери связи. <button class="link" data-retry>Повторить</button></div>' : ''}
      <section class="section">
        <div class="section-head">
          <h2>Варианты</h2>
          <small>${filtered.length} в демо-каталоге</small>
        </div>
        <div class="results">${filtered.length ? filtered.map(card).join('') : '<div class="empty">Такого сочетания в тестовом наборе нет.</div>'}</div>
      </section>
      <p class="footer">Реальные товары и фото из публичного снимка technoperry.com. Все остатки и заявки тестовые. Разработчик: Юрий Радеевич (@radeevich).</p>
    `;
  }

  function editDialog(p) {
    if (pending) {
      notify('Сначала повторите предыдущую отправку');
      return;
    }
    $('#dialog').innerHTML = `
      <div class="overlay" data-dismiss>
        <section class="modal" role="dialog" aria-modal="true" aria-labelledby="order-title">
          <button class="close" data-close aria-label="Закрыть">×</button>
          <h2 id="order-title">Тестовая заявка</h2>
          <p>${esc(p.title)}</p>
          <div class="receipt">
            <b>Цена в демо: ${rub(p.price)}</b><br>
            Доступно в демо: ${p.available} шт.<br>
            Тестовая бронь действует 30 минут.
          </div>
          <div class="warn">Это демонстрация. Не вводите настоящие контакты. Заявка останется в демо-системе.</div>
          <label class="field">
            <span>Тестовый контакт</span>
            <input id="contact" value="@demo_test" maxlength="31" autocomplete="off">
            <small class="subtle">Только формат @demo_... (настоящие контакты запрещены)</small>
          </label>
          <label class="field">
            <span>Получение</span>
            <select id="delivery">
              <option value="pickup">Самовывоз (ул. Олеко Дундича, 3)</option>
              <option value="courier">Курьер по Москве</option>
              <option value="cdek">СДЭК по России</option>
            </select>
          </label>
          <label class="field">
            <span>Количество</span>
            <select id="quantity">${Array.from({ length: Math.min(3, p.available) }, (_, i) => `<option value="${i + 1}">${i + 1} шт.</option>`).join('')}</select>
          </label>
          <div id="order-error" class="error"></div>
          <button class="primary" data-submit="${esc(p.id)}">Создать тестовую заявку</button>
        </section>
      </div>
    `;
  }

  function uuid() {
    return crypto.randomUUID ? crypto.randomUUID() : ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
  }

  function savePending(x) {
    pending = x;
    try {
      x ? sessionStorage.setItem('tp-demo-pending', JSON.stringify(x)) : sessionStorage.removeItem('tp-demo-pending');
    } catch {}
  }

  async function submit(payload) {
    let button = $('[data-submit]');
    if (button) button.disabled = true;
    try {
      const r = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      let d = await r.json();
      if (!r.ok) {
        savePending(null);
        if ($('#order-error')) $('#order-error').textContent = d.error || 'Ошибка';
        else notify(d.error || 'Ошибка');
        await getProducts();
        if (!$('#dialog').innerHTML) render();
        return;
      }
      savePending(null);
      const p = products.find(x => x.id === payload.product);
      let h = saved();
      if (!h.some(x => x.id === d.id)) h.unshift({ id: d.id, title: p?.title || payload.product, time: new Date().toLocaleString('ru-RU') });
      try { localStorage.setItem('tp-demo-order-history', JSON.stringify(h.slice(0, 20))); } catch {}
      await getProducts();

      const statusText = {
        new: `Тестовый резерв до ${date(d.expires)}.`,
        confirmed: 'Тестовая заявка подтверждена менеджером.',
        cancelled: 'Тестовая заявка отменена, резерва нет.',
        expired: 'Срок тестового резерва истёк.',
        completed: 'Тестовая заявка отмечена как выданная.'
      }[d.status] || 'Текущий статус уточните в демо-панели.';

      $('#dialog').innerHTML = `
        <div class="overlay">
          <section class="modal" role="dialog" aria-modal="true">
            <h2>Тестовая заявка оформлена</h2>
            <p>Заявка № <b>${esc(d.id)}</b> записана в систему и отобразилась в панели менеджера.</p>
            <div class="success">${d.replayed ? 'Повтор того же запроса — дубликат не создан.<br>' : ''}${statusText}</div>
            <div class="actions">
              <button class="secondary" data-close>В каталог</button>
              <a class="secondary" href="admin.html" style="text-align:center; display:flex; align-items:center; justify-content:center;">Панель менеджера ↗</a>
            </div>
          </section>
        </div>
      `;
      render();
    } catch {
      savePending(payload);
      if ($('#order-error')) {
        $('#order-error').textContent = 'Нет подтверждения от сервера. Повторите тот же запрос.';
        if (button) button.textContent = 'Повторить запрос';
      } else notify('Нет подтверждения. Повторите запрос.');
      render();
    } finally {
      if (button) button.disabled = false;
    }
  }

  document.addEventListener('change', e => {
    if (e.target.id === 'model') {
      selected = { model: e.target.value, memory: '', color: '' };
      render();
    } else if (e.target.id === 'memory') {
      selected.memory = e.target.value;
      selected.color = '';
      render();
    } else if (e.target.id === 'color') {
      selected.color = e.target.value;
      render();
    }
  });

  document.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (e.target.matches('[data-dismiss]') || t?.matches('[data-close]')) {
      $('#dialog').innerHTML = '';
      return;
    }
    if (!t) return;
    if (t.dataset.tab) {
      tab = t.dataset.tab;
      render();
      app.scrollTop = 0;
      return;
    }
    if (t.dataset.order) {
      const p = products.find(x => x.id === t.dataset.order);
      if (p) editDialog(p);
      return;
    }
    if (t.hasAttribute('data-retry')) {
      if (pending) submit(pending);
      return;
    }
    if (t.dataset.submit) {
      if (pending) {
        submit(pending);
        return;
      }
      const p = products.find(x => x.id === t.dataset.submit);
      if (!p) return;
      const contact = $('#contact').value.trim();
      if (!/^@demo_[a-zA-Z0-9_]{3,25}$/.test(contact)) {
        $('#order-error').textContent = 'Введите только тестовый контакт вида @demo_test.';
        return;
      }
      const payload = {
        product: p.id,
        quantity: Number($('#quantity').value),
        delivery: $('#delivery').value,
        contact,
        expected_price: p.price,
        idempotency: uuid()
      };
      savePending(payload);
      submit(payload);
    }
  });

  (async () => {
    try {
      await getProducts();
      const start = window.Telegram?.WebApp?.initDataUnsafe?.start_param || new URLSearchParams(location.search).get('product');
      const p = products.find(x => x.id === start);
      if (p) selected = { model: p.model, memory: p.memory === 'Не указано' ? '' : p.memory, color: p.color === 'Не указан' ? '' : p.color };
      render();
      window.Telegram?.WebApp?.ready();
      window.Telegram?.WebApp?.expand();
    } catch (e) {
      app.innerHTML = '<div class="empty">Не удалось связаться с тестовым сервером. Обновите страницу.</div>';
    }
  })();
})();
