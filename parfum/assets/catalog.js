'use strict';
(() => {
  const {e,ic,money,date,dateISO,labels,badge,demo,api,track,toast,storage,key,query,source,getTg,hasTelegram}=RP;
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const families={all:'Все ароматы',woody:'Древесные',floral:'Цветочные',fresh:'Свежие',gourmand:'Гурманские',bottle:'Флаконы'};
  const savedCart=storage.get('cart',[]), savedFav=storage.get('favorites',[]);
  let modeFamily=query.get('family'); if(!Object.hasOwn(families,modeFamily)) modeFamily='all';
  const st={products:[],map:new Map(),promo:{percent:0,min_distinct:3},loading:true,loadError:'',family:modeFamily,brand:'',ml:0,available:false,query:'',sort:'editorial',
    cart:Array.isArray(savedCart)?savedCart.filter(r=>r&&typeof r.id==='string'&&/^[a-z0-9-]{1,60}$/.test(r.id)&&Number.isInteger(r.ml)&&Number.isInteger(r.qty)&&r.qty>0&&r.qty<=10).slice(0,25):[],
    fav:new Set(Array.isArray(savedFav)?savedFav.filter(x=>typeof x==='string'):[]), chosen:new Map(), dialog:null, boxMode:false, detail:null, checkout:null, latest:null, history:null, historyError:'', pausePaint:false};
  const dg=$('#panel-dialog'), panel=$('#panel');
  const body=document.body;
  let returnFocus=null, searchTrack;
  const ruWord=(n,forms)=>forms[n%100>=11&&n%100<=14?2:n%10===1?0:n%10>=2&&n%10<=4?1:2];
  const aroma=n=>`${n} ${ruWord(n,['аромат','аромата','ароматов'])}`;
  const textnorm=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[^\p{L}\d]+/gu,' ').trim();
  const canWeb=()=>body.dataset.webOrders==='yes';
  const getOffer=(p,ml)=>p?.offers.find(v=>v.ml===ml);
  const isChanged=()=>st.family!=='all'||st.brand||st.ml||st.available||st.query;
  const pref=(p)=>{
    const v=getOffer(p,st.chosen.get(p.id));
    if(v?.available) return v;
    return (st.ml?getOffer(p,st.ml):null) ?? p.offers.find(o=>o.available) ?? p.offers[0];
  };
  function amount(o) {return o?money(o.price):'—';}
  function detailFormat(p,ml){
    if(p.kind==='bottle') return 'Остаток в родном флаконе. Заявка не является бронью.';
    if(p.kind==='preorder') return 'Под заказ: менеджер уточнит цену и возможность выкупа.';
    return ml===1?'1 мл — фиолка с палочкой.':'Формат тары и наличие подтвердит менеджер.';
  }
  function art(p,loading='lazy') {
    if(!p)return '';
    return `<img src="./assets/media/${e(p.image)}" alt="" loading="${loading}" decoding="async">`;
  }
  function visualFav(p){const on=st.fav.has(p.id);return `<button type="button" class="icon-btn favorite-btn ${on?'is-favorite':''}" data-action="fav-toggle" data-id="${e(p.id)}" aria-pressed="${on}" aria-label="Избранное: ${e(p.name)}" title="${on?'Убрать из избранного':'В избранное'}">${ic('heart')}</button>`;}
  function variants(p,selected,details=false){
    return `<div class="variant-group ${details?'detail-variants':''}" role="group" aria-label="Объём: ${e(p.name)}">${p.offers.map(v=>`<button class="variant" type="button" data-action="variant" data-id="${e(p.id)}" data-ml="${v.ml}" aria-pressed="${selected===v.ml}" ${!v.available?'disabled':''}>${v.ml} мл${details?`<small>${amount(v)}</small>`:''}</button>`).join('')}</div>`;
  }
  function card(p,i){
    const v=pref(p), tag=p.tag||(p.kind!=='decant'?labels[p.kind]:'');
    return `<article class="product-card" data-product="${e(p.id)}"><div class="product-art tone-${e(p.tone)}"><button class="open-art" type="button" data-action="detail" data-id="${e(p.id)}" aria-label="Подробнее: ${e(p.name)}">${art(p,i<4?'eager':'lazy')}</button>${tag?`<span class="product-tag">${e(tag)}</span>`:''}${visualFav(p)}</div><div class="product-content"><div class="product-brand">${e(p.brand)}</div><button type="button" class="product-name" data-action="detail" data-id="${e(p.id)}">${e(p.name)}</button><p class="product-notes" title="${e(p.notes.join(' · '))}">${e(p.notes.join(' · '))}</p>${variants(p,v?.ml)}<div class="product-bottom"><span class="money" data-price>${amount(v)}</span><button type="button" class="add-btn" data-action="add" data-id="${e(p.id)}" data-ml="${v?.ml??0}" aria-label="Добавить ${e(p.name)} ${v?.ml??0} мл в корзину" title="Добавить в корзину" ${!v?.available?'disabled':''}>${ic('plus')}</button></div></div></article>`;
  }
  function empty(title,desc,button='',icon='search'){return `<div class="empty-card">${ic(icon)}<h3>${title}</h3><p>${desc}</p>${button}</div>`;}
  function matches(p){
    if(st.family==='bottle'&&p.kind!=='bottle')return false;
    if(st.family!=='all'&&st.family!=='bottle'&&p.family!==st.family)return false;
    if(st.brand&&p.brand!==st.brand)return false;
    if(st.ml&&!getOffer(p,st.ml))return false;
    if(st.available&&(p.kind==='preorder'||!p.offers.some(o=>o.available&&(!st.ml||st.ml===o.ml))))return false;
    const tokens=textnorm(st.query).split(' ').filter(Boolean);
    if(!tokens.length)return true;
    const text=textnorm([p.brand,p.name,p.aliases,families[p.family],...p.notes].join(' '));
    return tokens.every(t=>text.includes(t));
  }
  function renderGrid(){
    const grid=$('#product-grid');
    grid.setAttribute('aria-busy',String(st.loading));
    if(st.loading)return;
    $$('#families button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.family===st.family)));
    $('#filter-dot').hidden=!(st.brand||st.ml||st.available);
    $('#reset-results').hidden=!isChanged();
    let found=st.products.filter(matches);
    if(st.sort.includes('price')){
      const pMin=p=>Math.min(...p.offers.filter(v=>!st.ml||v.ml===st.ml).map(v=>v.price));
      found.sort((a,b)=>(pMin(a)-pMin(b))*(st.sort==='price-up'?1:-1));
    }
    if(st.sort==='name')found.sort((a,b)=>a.name.localeCompare(b.name,'ru'));
    $('#result-count').textContent=st.loadError?'Коллекция недоступна':aroma(found.length);
    grid.innerHTML=st.loadError?empty('Нет связи с каталогом',e(st.loadError),`<button class="btn btn-outline" type="button" data-action="reload-catalog">Повторить ${ic('refresh')}</button>`):found.length?found.map(card).join(''):empty('Ничего не нашлось','Попробуйте другую ноту или ослабьте фильтры.',`<button type="button" class="btn btn-outline" data-action="reset">Сбросить фильтры</button>`);
    $('#benefit-promo').textContent=st.promo.percent?`−${st.promo.percent}% от ${st.promo.min_distinct} разных ароматов`:'Своя подборка отливантов';
    renderPrompt();
  }
  function updateCard(p){
    const wrap=$(`.product-card[data-product="${p.id}"]`);
    if(!wrap) return;
    const v=pref(p);
    wrap.querySelectorAll('.variant').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.ml===v?.ml)));
    const add=wrap.querySelector('.add-btn');
    wrap.querySelector('[data-price]').textContent=amount(v);
    add.disabled=!v?.available;add.dataset.ml=v?.ml??0;add.setAttribute('aria-label',`Добавить ${p.name} ${v?.ml??0} мл в корзину`);
  }
  function localQuote(){
    const items=st.cart.map(l=>{const p=st.map.get(l.id), v=getOffer(p,l.ml);return {...l,kind:p?.kind,unit:v?.price??0,sum:(v?.price??0)*l.qty,missing:!v?.available};});
    const distinct=new Set(items.filter(l=>l.kind==='decant').map(l=>l.id)).size;
    const subtotal=items.reduce((s,l)=>s+l.sum,0);
    const base=items.filter(l=>l.kind==='decant').reduce((s,l)=>s+l.sum,0);
    const discount=distinct>=st.promo.min_distinct?Math.round(base*st.promo.percent/100):0;
    return {subtotal,discount,total:subtotal-discount,distinct,items};
  }
  function renderPrompt(){
    const el=$('#box-prompt'), q=localQuote();
    el.hidden=!st.boxMode;
    if(st.boxMode) el.innerHTML=`<span>${ic('box')} <button class="text-btn" type="button" data-action="box">Аромабокс: ${aroma(q.distinct)} в подборке</button></span><button class="icon-btn close-prompt" aria-label="Скрыть подсказку" data-action="hide-box" type="button">${ic('x')}</button>`;
  }
  function counts(){
    const n=st.cart.reduce((s,l)=>s+l.qty,0);
    $$('[data-cart-count]').forEach(b=>{b.textContent=String(n);b.classList.toggle('has-items',n>0);});
    renderPrompt();
  }
  function storeCart(){storage.set('cart',st.cart);counts();}
  function scrollCatalog(){const h=$('#catalog');h.scrollIntoView({block:'start',behavior:'smooth'});}
  function reset(){st.family='all';st.brand='';st.ml=0;st.available=false;st.query='';$('#search').value='';renderGrid();}
  async function load(soft=false){
    try{
      const r=await api('/api/catalog'); st.products=r.products;st.map=new Map(r.products.map(p=>[p.id,p]));st.promo=r.promotion;st.loadError='';
    }catch(err){if(!soft)st.loadError=err.message;}
    st.loading=false;renderGrid();counts();
    if(['box','cart','favorites','product'].includes(st.dialog))renderPanel(true);
  }
  function add(p,ml){
    const v=getOffer(p,ml);
    if(!v?.available){toast('Этот объём недоступен.');return;}
    const row=st.cart.find(l=>l.id===p.id&&l.ml===ml);
    if(row&&p.kind==='bottle'){toast('Этот флакон уже в корзине.');return;}
    if(row&&row.qty>=10){toast('Не больше 10 единиц одного объёма.');return;}
    if(!row&&st.cart.length>=25){toast('Не больше 25 строк в одной заявке.');return;}
    if(row)row.qty++;else st.cart.push({id:p.id,ml,qty:1});
    storeCart();track('add_to_cart');
    if(st.dialog==='box'||st.dialog==='product')renderPanel(true);
    toast(`${p.name}, ${ml} мл — в корзине`);
    if(getTg()?.initData){try{getTg().HapticFeedback?.impactOccurred('light');}catch{}}
  }
  function favorite(p){
    if(st.fav.has(p.id))st.fav.delete(p.id);else st.fav.add(p.id);
    storage.set('favorites',[...st.fav]);
    $$(`.favorite-btn[data-id="${p.id}"]`).forEach(b=>{b.classList.toggle('is-favorite',st.fav.has(p.id));b.setAttribute('aria-pressed',String(st.fav.has(p.id)));b.title=st.fav.has(p.id)?'Убрать из избранного':'В избранное';});
    if(st.dialog==='favorites') renderPanel(true);
    toast(st.fav.has(p.id)?'Добавлено в избранное':'Убрано из избранного');
  }
  function changeQty(id,ml,delta){
    const row=st.cart.find(l=>l.id===id&&l.ml===ml);
    if(row){if(delta>0&&(row.qty>=10||st.map.get(id)?.kind==='bottle'))return;row.qty+=delta;st.cart=st.cart.filter(l=>l.qty>0);storeCart();renderPanel(true);}
  }
  function head(title,tag='AROMA ATELIER'){
    return `<div class="panel-head"><div><p class="eyebrow accent"><span></span> ${e(tag)}</p><h2 id="panel-title">${e(title)}</h2></div><button class="icon-btn" data-action="close" type="button" aria-label="Закрыть">${ic('x')}</button></div>`;
  }
  function summary(q){
    return `<div class="summary-box"><div class="summary-line"><span>Товары</span><b>${money(q.subtotal)}</b></div>${q.discount?`<div class="summary-line savings"><span>Скидка аромабокса</span><b>−${money(q.discount)}</b></div>`:''}<div class="summary-line total"><span>Итого за товары</span><b class="money" data-total>${money(q.total)}</b></div><p class="micro">Доставка не включена.</p></div>`;
  }
  const info=(p,text='')=>`<div class="mini-info"><div class="product-brand">${e(p?.brand??'Коллекция')}</div><span class="mini-name">${e(p?.name??'Позиция недоступна')}</span>${text?`<small>${e(text)}</small>`:''}</div>`;
  const miniArt=p=>`<div class="mini-art tone-${e(p?.tone??'sand')}">${art(p)}</div>`;
  function cartRows(lines){
    return `<div class="mini-list">${lines.map(l=>{const p=st.map.get(l.id), desc=`${l.ml} мл${l.kind&&l.kind!=='decant'?' · '+labels[l.kind]:''}${l.missing?' · недоступно':''}`;
      return `<div class="mini-row">${miniArt(p)}${info(p,desc)}<div class="mini-right"><span class="money">${money(l.sum)}</span><div class="qty"><button type="button" data-action="qty" data-id="${e(l.id)}" data-ml="${l.ml}" data-delta="-1" aria-label="Уменьшить количество ${e(p?.name??'')}">${ic('minus')}</button><span>${l.qty}</span><button type="button" data-action="qty" data-id="${e(l.id)}" data-ml="${l.ml}" data-delta="1" aria-label="Увеличить количество ${e(p?.name??'')}" ${l.qty>=10||l.kind==='bottle'||l.missing?'disabled':''}>${ic('plus')}</button><button type="button" class="remove-btn" data-action="qty" data-id="${e(l.id)}" data-ml="${l.ml}" data-delta="-10" aria-label="Убрать ${e(p?.name??'')} из корзины">${ic('x')}</button></div></div></div>`;
    }).join('')}</div>`;
  }
  function renderCart(){
    const q=localQuote();
    if(!q.items.length)return head('Корзина','ВАША ПОДБОРКА')+`<div class="panel-body panel-empty">${empty('Пока пусто','Выберите объём и добавьте аромат. Корзина сохранится в этом браузере.',`<button class="btn btn-primary" type="button" data-action="browse">В каталог ${ic('arrow')}</button>`,'bag')}<div class="panel-actions-row"><button class="text-btn" type="button" data-action="orders">${ic('list')} Мои заявки</button></div></div>`;
    const more=st.promo.min_distinct-q.distinct;
    return head('Корзина','ВАША ПОДБОРКА')+`<div class="panel-body">${cartRows(q.items)}${summary(q)}${st.promo.percent&&more>0?`<div class="checkout-note">${ic('box')}<span>Добавьте ещё ${aroma(more)} в формате отливанта для скидки −${st.promo.percent}% на подходящие позиции.</span></div>`:''}${q.items.some(l=>l.missing)?'<p class="inline-error">Уберите недоступные позиции или выберите другой объём.</p>':''}<div class="panel-actions-row"><button class="text-btn" type="button" data-action="box">${ic('box')} Конструктор аромабокса</button><button class="text-btn" type="button" data-action="orders">${ic('list')} Мои заявки</button></div></div><div class="panel-foot"><button class="btn btn-primary btn-full" type="button" data-action="checkout" ${q.items.some(l=>l.missing)?'disabled':''}>Перейти к заявке ${ic('arrow')}</button><p class="micro">Без оплаты. Наличие подтверждает менеджер.</p></div>`;
  }
  function renderBox(){
    const q=localQuote(), picked=[...new Set(q.items.filter(l=>l.kind==='decant'&&!l.missing).map(l=>l.id))];
    const slots=Array.from({length:st.promo.min_distinct},(_,i)=>{const p=st.map.get(picked[i]);return `<div class="box-slot ${p?'filled':''}">${ic(p?'check':'plus')} ${p?e(p.name):'Аромат '+(i+1)}</div>`;}).join('');
    const recs=st.products.filter(p=>p.kind==='decant'&&!picked.includes(p.id)&&p.offers.some(o=>o.available)).slice(0,3);
    return head('Аромабокс','КОНСТРУКТОР')+`<div class="panel-body"><div class="box-top"><p class="eyebrow"><span></span> ВАША ПАРФЮМЕРНАЯ ПОДБОРКА</p><p>${st.promo.percent?`−${st.promo.percent}% на отливанты при выборе от ${st.promo.min_distinct} разных ароматов.${demo?' Пример акции в демо.':''}`:'Выберите несколько отливантов. Для каждого можно взять свой объём.'} Флаконы и позиции под заказ в условие не входят.</p><div class="box-slots">${slots}</div></div>${recs.length?`<div class="box-subhead"><h3>Начните с этих</h3><button class="text-btn" type="button" data-action="browse-box">Все ароматы ${ic('arrow')}</button></div><div class="mini-list">${recs.map(p=>{const v=p.offers.find(o=>o.available);return `<div class="mini-row">${miniArt(p)}<div class="mini-info"><div class="product-brand">${e(p.brand)}</div><button class="mini-name" type="button" data-action="detail" data-id="${p.id}">${e(p.name)}</button><small>${v.ml} мл · ${money(v.price)}</small></div><button class="add-btn" type="button" data-action="add" data-id="${p.id}" data-ml="${v.ml}" aria-label="В аромабокс: ${e(p.name)}, ${v.ml} мл">${ic('plus')}</button></div>`;}).join('')}</div>`:`<div class="box-subhead"><p class="panel-intro">Выберите другие варианты в каталоге.</p><button class="text-btn" type="button" data-action="browse-box">Все ароматы ${ic('arrow')}</button></div>`}${st.cart.length?summary(q):''}</div><div class="panel-foot"><button class="btn btn-primary btn-full" type="button" data-action="${st.cart.length?'cart':'browse-box'}">${st.cart.length?'К корзине · '+money(q.total):'Выбрать отливанты'} ${ic('arrow')}</button></div>`;
  }
  function renderDetail(){
    const p=st.map.get(st.detail);
    if(!p) return head('Аромат')+`<div class="panel-body">${empty('Аромат недоступен','Попробуйте найти другой вариант.')}</div>`;
    const v=pref(p);
    return head('Об аромате',labels[p.kind])+`<div class="panel-body"><div class="detail-art tone-${e(p.tone)}">${art(p,'eager')}${visualFav(p)}</div><div class="product-brand">${e(p.brand)}</div><h3 class="detail-name">${e(p.name)}</h3><p class="panel-intro">${e(p.description)}</p><div class="notes">${p.notes.map(n=>`<span class="note-pill">${e(n)}</span>`).join('')}</div><p class="detail-size-title">${ic('drop')} Выберите объём</p>${variants(p,v?.ml,true)}<p class="detail-sub">${detailFormat(p,v?.ml)}</p></div><div class="panel-foot"><div class="detail-cta"><span class="money">${amount(v)}</span><button class="btn btn-primary" type="button" data-action="add" data-id="${p.id}" data-ml="${v?.ml??0}" ${!v?.available?'disabled':''}>${ic('bag')} В корзину</button></div>${st.cart.length?'<div class="panel-actions-row"><button class="text-btn" type="button" data-action="cart">Перейти в корзину →</button></div>':''}</div>`;
  }
  function renderFav(){
    const all=st.products.filter(p=>st.fav.has(p.id));
    return head('Избранное','ВАШИ СОХРАНЕНИЯ')+`<div class="panel-body">${all.length?`<div class="mini-list">${all.map(p=>`<div class="mini-row">${miniArt(p)}<div class="mini-info"><div class="product-brand">${e(p.brand)}</div><button class="mini-name" type="button" data-action="detail" data-id="${p.id}">${e(p.name)}</button><small>${labels[p.kind]} · от ${amount(pref(p))}</small></div><button class="icon-btn" type="button" data-action="fav-toggle" data-id="${p.id}" aria-label="Убрать ${e(p.name)} из избранного">${ic('x')}</button></div>`).join('')}</div>`:empty('Здесь будут любимые','Нажмите на сердечко рядом с ароматом, чтобы сохранить его.',`<button class="btn btn-outline" type="button" data-action="browse">Смотреть каталог ${ic('arrow')}</button>`,'heart')}</div>`;
  }
  function renderFilters(){
    const brands=[...new Set(st.products.map(p=>p.brand))].sort((a,b)=>a.localeCompare(b,'ru'));
    const sizes=[...new Set(st.products.flatMap(p=>p.offers.map(o=>o.ml)))].sort((a,b)=>a-b);
    return head('Фильтры','КАТАЛОГ')+`<div class="panel-body"><form id="filter-form"><label class="field"><span class="panel-label">Бренд</span><select name="brand"><option value="">Все бренды</option>${brands.map(b=>`<option value="${e(b)}" ${b===st.brand?'selected':''}>${e(b)}</option>`).join('')}</select></label><label class="field"><span class="panel-label">Объём</span><select name="volume"><option value="0">Любой объём</option>${sizes.map(n=>`<option ${st.ml===n?'selected':''} value="${n}">${n} мл</option>`).join('')}</select></label><label class="check-field"><input type="checkbox" name="available" ${st.available?'checked':''}> Только доступные сейчас (без позиций под заказ)</label><div class="filter-buttons"><button type="button" class="btn btn-outline" data-action="reset-filter">Сбросить</button><button type="submit" class="btn btn-primary">Применить ${ic('arrow')}</button></div></form></div>`;
  }
  function renderCheckout(){
    const state=st.checkout;
    const h=head('Оформление','БЕЗ ОНЛАЙН-ОПЛАТЫ');
    if(!demo&&!hasTelegram()&&!canWeb()){
      const link=body.dataset.bot;
      return h+`<div class="panel-body">${empty('Оформление в Telegram','Откройте каталог из бота. Перед отправкой проверьте состав в Telegram.',link?`<a class="btn btn-primary" href="${e(link)}">Открыть в Telegram ${ic('up-right')}</a>`:'' ,'chat')}</div>`;
    }
    if(!state?.quote)return h+`<div class="panel-body">${state?.error?`<p class="inline-error" role="alert">${e(state.error)}</p><button class="btn btn-outline" type="button" data-action="cart">Проверить корзину</button>`:'<p class="panel-intro" role="status">Проверяем остатки и цены…</p>'}</div>`;
    const q=state.quote;
    return h+`<div class="panel-body"><p class="panel-intro">${demo?'Отправьте тестовую заявку и проверьте, как она выглядит у менеджера.':'Проверьте позиции и сумму. Менеджер уточнит наличие, доставку и оплату.'}</p><div class="order-card"><ul>${q.lines.map(l=>`<li>${e(l.name)} — ${l.ml} мл × ${l.qty}${l.kind==='preorder'?' · под заказ':''}</li>`).join('')}</ul></div>${summary(q)}<form id="checkout-form"><div class="checkout-note">${ic(demo?'shield':'clock')} <span>${demo?'Демо не запрашивает контакты и ничего не отправляет продавцу.':'Заявка не бронирует остаток до подтверждения менеджером. Цена позиции под заказ может измениться.'}</span></div>${!demo?`${!hasTelegram()?`<label class="field"><span class="panel-label">Телефон или @имя в Telegram</span><input name="contact" type="text" value="${e(state.contact??'')}" autocomplete="off" required maxlength="40" placeholder="+7 … или @username"></label>`:''}<label class="check-field"><input type="checkbox" name="consent" ${state.consent?'checked':''} required><span>Я согласен на обработку данных для ответа на заявку. <a href="${e(body.dataset.privacy)}" target="_blank" rel="noopener noreferrer">Политика</a></span></label>`:''}${state.error?`<p class="inline-error" role="alert">${e(state.error)}</p>`:''}</form></div><div class="panel-foot"><button class="btn btn-primary btn-full" type="submit" form="checkout-form" ${state.sending?'disabled':''}>${state.sending?'Отправляем…':demo?'Отправить тестовую заявку':'Отправить заявку'} ${ic('arrow')}</button><div class="panel-actions-row"><button class="text-btn" type="button" data-action="cart" ${state.sending?'disabled':''}>← Назад в корзину</button></div></div>`;
  }
  function renderReceipt(){
    const r=st.latest;
    return head('Заявка','ГОТОВО')+`<div class="panel-body"><div class="receipt"><span class="receipt-mark">${ic('check')}</span><h3>${demo?'Тестовая заявка принята':'Заявка принята'}</h3><p>${demo?'Она сохранена в этом демо. Продавец не получит уведомление.':'Менеджер проверит наличие. Отправка заявки не означает оплату или бронь.'}</p><div class="receipt-id">${e(r.code)}</div>${summary(r)}</div></div><div class="panel-foot"><button class="btn btn-primary btn-full" type="button" data-action="orders">Мои заявки ${ic('arrow')}</button><div class="panel-actions-row">${demo?`<a class="text-link" href="./admin.html">Открыть кабинет менеджера ${ic('up-right')}</a>`:`<button class="text-btn" type="button" data-action="browse">Продолжить покупки</button>`}</div></div>`;
  }
  function renderHistory(){
    return head('Мои заявки','ИСТОРИЯ')+`<div class="panel-body">${st.historyError?`<p class="inline-error" role="alert">${e(st.historyError)}</p>`:!st.history?'<p class="panel-intro" role="status">Проверяем статусы…</p>':!st.history.length?empty('Заявок пока нет','После оформления здесь появится номер и статус.',`<button class="btn btn-outline" type="button" data-action="browse">В каталог ${ic('arrow')}</button>`,'list'):`<div class="order-list">${st.history.map(o=>`<article class="order-card"><header><div><strong>${e(o.code)}</strong><time datetime="${dateISO(o.created)}">${date(o.created)}</time></div>${badge(o.status)}</header><ul>${o.lines.map(l=>`<li>${e(l.name)} — ${l.ml} мл × ${l.qty}</li>`).join('')}</ul><b class="money">${money(o.total)}</b></article>`).join('')}</div>`}<div class="panel-actions-row"><button class="text-btn" type="button" data-action="orders">${ic('refresh')} Обновить статусы</button></div></div>`;
  }
  function renderPanel(keep=false){
    if(!st.dialog)return;
    const f=document.activeElement;
    const action=panel.contains(f)?f.dataset?.action:null;
    const id=f?.dataset?.id, ml=f?.dataset?.ml, delta=f?.dataset?.delta;
    const scroll=keep?dg.scrollTop:0;
    const render={cart:renderCart,box:renderBox,product:renderDetail,favorites:renderFav,filters:renderFilters,checkout:renderCheckout,receipt:renderReceipt,orders:renderHistory}[st.dialog];
    panel.innerHTML=render()+`<div id="panel-toast" class="toast" role="status" aria-live="polite" hidden></div>`;
    dg.scrollTop=scroll;
    if(keep&&action){
      const next=[...panel.querySelectorAll('button[data-action]')].find(b=>b.dataset.action===action&&b.dataset.id===id&&(action==='add'||b.dataset.ml===ml)&&b.dataset.delta===delta&&!b.disabled);
      (next||panel.querySelector('[data-action="close"]'))?.focus({preventScroll:true});
    }
  }
  function show(kind){
    if(!dg.open)returnFocus=document.activeElement;
    st.dialog=kind;renderPanel();
    if(!dg.open){if(typeof dg.showModal==='function')dg.showModal();else dg.setAttribute('open','');}
    panel.querySelector('[data-action="close"]')?.focus({preventScroll:true});
    if(hasTelegram())getTg().BackButton?.show();
  }
  function canClose(){return !(st.dialog==='checkout'&&st.checkout?.sending);}
  function onClosed(){st.dialog=null;if(hasTelegram())getTg().BackButton?.hide();if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});returnFocus=null;}
  function close(){if(dg.open&&canClose()){if(typeof dg.close==='function')dg.close();else{dg.removeAttribute('open');onClosed();}}}
  dg.addEventListener('close',onClosed);
  dg.addEventListener('cancel',event=>{if(!canClose())event.preventDefault();});
  dg.addEventListener('click',event=>{if(event.target===dg)close();});
  async function history(){
    st.history=null;st.historyError='';show('orders');
    try{st.history=(await api('/api/orders')).orders;}catch(err){st.historyError=err.message;}
    if(st.dialog==='orders')renderPanel(true);
  }
  async function checkout(){
    const state={sending:false,quote:null,error:'',lines:st.cart.map(l=>({...l}))};
    st.checkout=state;show('checkout');track('checkout_open');
    if(!demo&&!hasTelegram()&&!canWeb())return;
    try{state.quote=await api('/api/quote',{method:'POST',data:{lines:state.lines}});}
    catch(err){state.error=err.message;if(err.status===409)void load(true);}
    if(st.dialog==='checkout'&&st.checkout===state)renderPanel(true);
  }
  async function submitOrder(form){
    const state=st.checkout;
    if(!state?.quote||state.sending)return;
    const fields=new FormData(form);
    state.contact=fields.get('contact')?.toString()||'';state.consent=fields.get('consent')==='on';state.error='';state.sending=true;
    const qid=state.quote.quote_id;
    const old=storage.get('pending');const rid=old?.quote===qid&&/^[a-f0-9]{48}$/.test(old.rid??'')?old.rid:key();
    storage.set('pending',{quote:qid,rid});renderPanel(true);
    try{
      const result=await api('/api/orders',{method:'POST',data:{lines:state.lines,quote_id:qid,request_id:rid,source,...(!demo?{contact:state.contact,consent:state.consent}:{})}});
      st.latest=result.order;st.cart=[];st.boxMode=false;storage.drop('pending');storeCart();show('receipt');
    }catch(err){
      state.error=err.message;
      if(err.info?.quote){state.quote=err.info.quote;storage.drop('pending');}
      else if(err.status===409){state.quote=null;void load(true);}
    }finally{state.sending=false;if(st.dialog==='checkout'&&st.checkout===state)renderPanel(true);}
  }
  document.addEventListener('click',ev=>{
    const b=ev.target.closest('[data-action],[data-family]');if(!b||b.disabled)return;
    const d=b.dataset;
    if(d.family){st.family=d.family;renderGrid();track('filter_used');return;}
    if(st.dialog==='checkout'&&st.checkout?.sending)return;
    const p=st.map.get(d.id);
    switch(d.action){
      case 'box': st.boxMode=true;renderPrompt();show('box');track('box_open');break;
      case 'cart':show('cart');break;
      case 'favorites':show('favorites');break;
      case 'detail':if(p){st.detail=p.id;show('product');}break;
      case 'variant':if(p){st.chosen.set(p.id,+d.ml);updateCard(p);if(st.dialog==='product')renderPanel(true);}break;
      case 'fav-toggle':if(p)favorite(p);break;
      case 'add':if(p)add(p,+d.ml);break;
      case 'qty':changeQty(d.id,+d.ml,+d.delta);break;
      case 'browse':close();scrollCatalog();break;
      case 'browse-box':st.boxMode=true;renderPrompt();close();scrollCatalog();break;
      case 'hide-box':st.boxMode=false;renderPrompt();break;
      case 'close':close();break;
      case 'filters':show('filters');break;
      case 'reset-filter':st.brand='';st.ml=0;st.available=false;renderGrid();renderPanel();break;
      case 'reset':reset();break;
      case 'checkout':void checkout();break;
      case 'orders':void history();break;
      case 'reload-catalog':void load();break;
    }
  });
  document.addEventListener('submit',ev=>{
    if(ev.target.id==='filter-form'){
      ev.preventDefault();const f=new FormData(ev.target);st.brand=f.get('brand');if(st.ml!==+f.get('volume'))st.chosen.clear();st.ml=+f.get('volume');st.available=f.get('available')==='on';close();renderGrid();track('filter_used');
    }
    if(ev.target.id==='checkout-form'){ev.preventDefault();void submitOrder(ev.target);}
  });
  $('#search').addEventListener('input',ev=>{
    st.query=ev.target.value.slice(0,90);renderGrid();clearTimeout(searchTrack);if(st.query.trim())searchTrack=setTimeout(()=>track('search_used'),550);
  });
  $('#sort').addEventListener('change',ev=>{st.sort=ev.target.value;renderGrid();});
  document.addEventListener('keydown',ev=>{if(ev.key==='/'&&!dg.open&&!ev.target.closest?.('input,textarea,[contenteditable]')){ev.preventDefault();$('#search').focus();}});
  const tg=getTg();
  if(hasTelegram()){
    try{tg.ready();tg.expand();tg.setHeaderColor?.('#f8f4ee');tg.setBackgroundColor?.('#f8f4ee');tg.BackButton?.onClick(close);}catch{}
  }
  counts();track('catalog_view');
  void load().then(()=>{const telegramStart=tg?.initDataUnsafe?.start_param; const sku=query.get('p') || (typeof telegramStart==='string'&&telegramStart.startsWith('p_')?telegramStart.slice(2):''); if(st.map.has(sku)){st.detail=sku;show('product');}else if(query.get('view')==='box'||telegramStart==='box'){st.boxMode=true;renderPrompt();show('box');track('box_open');}else if(location.hash==='#catalog')scrollCatalog();});
  window.addEventListener('pageshow',ev=>{if(ev.persisted)void load(true);});
})();
