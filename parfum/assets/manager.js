'use strict';
(() => {
  const {e,ic,money,date,dateISO,badge,api,demo,toast}=RP;
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const desk=$('#manager-ui'), output=$('#manager-data'), status=$('#order-filter'), auth=$('#manager-auth');
  let key='',tab='orders',seq=0,cancelTarget='',busy=false;
  const channelLabels={demo:'Демо',telegram:'Telegram',web:'Сайт'};
  const noticeLabels={pending:'В очереди',sending:'Отправляется',sent:'Отправлено',failed:'Не доставлено'};
  function error(text,id='#manager-error'){let p=$(id);p.textContent=text||'';p.hidden=!text;}
  function renderCard(o){
    const h=o.contact;
    const contact=h&&/^@[A-Za-z0-9_]{1,32}$/.test(h)?`<a href="https://t.me/${e(h.slice(1))}" target="_blank" rel="noopener noreferrer">${e(h)} ${ic('up-right')}</a>`:
      h&&/^\+?\d{10,15}$/.test(h)?`<a href="tel:${e(h)}">${e(h)}</a>`:o.tg_id?`<a href="tg://user?id=${Number(o.tg_id)}">Открыть профиль Telegram</a>`:'—';
    const cancel=cancelTarget===o.code?`<button class="btn btn-danger" type="button" data-status="cancelled" data-code="${e(o.code)}">Да, отменить</button><button class="btn btn-outline" type="button" data-reset-cancel>Назад</button>`:`<button class="btn btn-outline" type="button" data-ask-cancel="${e(o.code)}">Отменить</button>`;
    const operations=o.status==='new'?`<button class="btn btn-primary" type="button" data-status="confirmed" data-code="${e(o.code)}">Подтвердить и закрепить ${ic('check')}</button>${cancel}`:
      o.status==='confirmed'?`<button class="btn btn-primary" type="button" data-status="completed" data-code="${e(o.code)}">Отметить выполненной</button>${cancel}`:'';
    return `<article class="order-card manager-card"><header><div><strong>${e(o.code)}</strong><time datetime="${dateISO(o.created)}">${date(o.created)}</time></div>${badge(o.status)}</header><ul>${o.lines.map(l=>`<li>${e(l.brand)} · <b>${e(l.name)}</b> — ${l.ml} мл × ${l.qty}${l.kind==='preorder'?' · под заказ':l.kind==='bottle'?' · флакон':''}</li>`).join('')}</ul><b class="money">${money(o.total)}</b> ${o.discount?`<span class="micro">(скидка ${money(o.discount)})</span>`:''}<div class="manager-meta">${e(channelLabels[o.channel])} · ${e(o.source)}${demo?'':` · Контакт: ${contact} · Оповещение: ${e(noticeLabels[o.notification]??'—')}`}</div>${operations?`<div class="manager-card-actions">${operations}</div>`:''}</article>`;
  }
  let cachedOrders=[];
  function renderOrders(){
    output.innerHTML=cachedOrders.length?`<div class="order-list">${cachedOrders.map(renderCard).join('')}</div>`:
      `<div class="empty-card">${ic('list')}<h3>Заявок пока нет</h3><p>${demo?'Соберите корзину в каталоге и отправьте тестовую заявку из этого браузера.':'В этой очереди нет заявок с выбранным статусом.'}</p><a class="btn btn-outline" href="./index.html#catalog">В каталог ${ic('arrow')}</a></div>`;
  }
  function renderStock(stock){
    output.innerHTML=`<div class="stock-table">${stock.map(p=>`<div class="stock-row"><div><div class="product-brand">${e(p.brand)}</div><h3>${e(p.name)}</h3></div>${p.kind==='preorder'?'<span class="micro">Под заказ</span>':`<form data-sku="${e(p.id)}"><label class="sr-only" for="stock-${e(p.id)}">Свободный остаток: ${e(p.name)}</label><input id="stock-${e(p.id)}" type="number" name="free" min="0" max="${p.kind==='bottle'?1:10000}" step="1" value="${p.free}" required><span class="micro">${p.kind==='bottle'?'шт.':'мл'}</span><button class="btn btn-outline" type="submit">Сохранить</button></form>`}</div>`).join('')}</div>`;
  }
  function renderMetrics(d){
    const tiles=[['Открытия каталога',d.events.catalog_view??0],['Открытия аромабокса',d.events.box_open??0],['Переходы к заявке',d.events.checkout_open??0],['Созданные заявки',d.requests],['Выполненные заявки',d.completed],['Товары по выполненным',money(d.value)]];
    output.innerHTML=`<p class="section-desc">Последние ${d.days} календарных дней (UTC).</p><div class="metrics-grid">${tiles.map(([label,n])=>`<div class="metric-card"><span>${e(label)}</span><strong>${e(n)}</strong></div>`).join('')}</div><div class="checkout-note">${ic('list')}<span>Открытия — события, не уникальные люди. Сумма товаров не равна выручке: платежи не подключены.</span></div>${d.sources.length?`<div class="order-card"><strong>Источники заявок</strong><ul>${d.sources.map(s=>`<li>${e(s.source)} · ${s.n}</li>`).join('')}</ul></div>`:''}`;
  }
  async function load(initial=false,keepError=false){
    if(!keepError)error('');
    const n=++seq, selected=tab;
    $('#manager-options').hidden=selected!=='orders';$('#manager-counts').hidden=selected!=='orders';
    if(!initial){output.textContent='Загружаем…';output.setAttribute('aria-busy','true');}
    try{
      const data=await api(selected==='orders'?`/api/manager/orders?status=${encodeURIComponent(status.value)}`:selected==='stock'?'/api/manager/stock':'/api/manager/metrics',{admin:key});
      if(n!==seq)return;
      if(selected==='orders'){
        cachedOrders=data.orders;
        const counts=data.counts;
        $('#manager-counts').innerHTML=[['Новые','new'],['Подтверждённые','confirmed'],['Выполненные','completed'],['Отменённые','cancelled']].map(([label,s])=>`<span class="status-badge status-${s}">${label} · ${counts[s]??0}</span>`).join('');
        renderOrders();
      }else if(selected==='stock')renderStock(data.stock);else renderMetrics(data);
      if(initial){auth.hidden=true;desk.hidden=false;$('#admin-key').value='';}
    }catch(err){
      if(n!==seq)return;
      if(initial||err.status===401){if(!demo){desk.hidden=true;auth.hidden=false;key='';error(err.message,'#auth-error');}else{output.innerHTML='';error(err.message);}}
      else {output.innerHTML='';error(err.message);}
    }finally{if(n===seq)output.setAttribute('aria-busy','false');}
  }
  auth.addEventListener('submit',ev=>{ev.preventDefault();key=$('#admin-key').value.trim();error('','#auth-error');void load(true);});
  $('#manager-logout')?.addEventListener('click',()=>{key='';seq++;desk.hidden=true;output.textContent='';cachedOrders=[];auth.hidden=false;$('#admin-key').focus();});
  $('#manager-refresh').addEventListener('click',()=>{if(!busy)void load();});
  status.addEventListener('change',()=>{if(!busy){cancelTarget='';void load();}});
  $$('.manager-tabs [data-tab]').forEach(b=>b.addEventListener('click',()=>{if(busy)return;tab=b.dataset.tab;cancelTarget='';$$('.manager-tabs [data-tab]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));void load();}));
  output.addEventListener('click',async ev=>{
    const b=ev.target.closest('button');if(!b||busy)return;
    if(b.dataset.askCancel){cancelTarget=b.dataset.askCancel;renderOrders();output.querySelector('[data-status="cancelled"]')?.focus();return;}
    if(b.hasAttribute('data-reset-cancel')){cancelTarget='';renderOrders();return;}
    if(!b.dataset.status||!b.dataset.code)return;
    busy=true;b.disabled=true;error('');
    try{
      await api('/api/manager/orders/'+encodeURIComponent(b.dataset.code),{method:'PATCH',admin:key,data:{status:b.dataset.status}});
      cancelTarget='';toast('Статус обновлён');await load();
    }catch(err){error(err.message);}
    finally{busy=false;b.disabled=false;}
  });
  output.addEventListener('submit',async ev=>{
    const form=ev.target.closest('[data-sku]');if(!form)return;
    ev.preventDefault();if(busy)return;busy=true;const button=form.querySelector('button');button.disabled=true;error('');
    try{
      await api('/api/manager/stock/'+encodeURIComponent(form.dataset.sku),{method:'PATCH',admin:key,data:{free:Number(new FormData(form).get('free'))}});
      toast('Остаток сохранён');
    }catch(err){error(err.message);}
    finally{busy=false;button.disabled=false;}
  });
  if(demo)void load();
})();
