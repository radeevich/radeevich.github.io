'use strict';
(() => {
  const ns = 'rp3:';
  const memory = new Map();
  const storage = {
    get(key, fallback = null) {
      try { const text = localStorage.getItem(ns + key); return text === null ? (memory.get(key) ?? fallback) : JSON.parse(text); }
      catch { return memory.get(key) ?? fallback; }
    },
    set(key, value) { memory.set(key, value); try { localStorage.setItem(ns + key, JSON.stringify(value)); } catch {} },
    drop(key) { memory.delete(key); try { localStorage.removeItem(ns + key); } catch {} },
  };
  const key = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), n => n.toString(16).padStart(2,'0')).join('');
  let session = storage.get('session');
  if (typeof session !== 'string' || !/^[a-f0-9]{48}$/.test(session)) { session = key(); storage.set('session', session); }
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ic = (name, cls='') => `<svg class="icon ${cls}" aria-hidden="true" viewBox="0 0 24 24"><use href="#i-${name}"/></svg>`;
  const roubles = new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
  const money = n => `${roubles.format((Number(n)||0)/100)} ₽`;
  const date = s => new Intl.DateTimeFormat('ru-RU',{dateStyle:'short',timeStyle:'short'}).format(new Date(s*1000));
  const dateISO = s => new Date(s*1000).toISOString();
  const states = {new:'Новая',confirmed:'Подтверждена',completed:'Выполнена',cancelled:'Отменена'};
  const labels = {decant:'Отливант',bottle:'Остаток во флаконе',preorder:'Под заказ'};
  const badge = s => `<span class="status-badge status-${e(s)}">${e(states[s] ?? s)}</span>`;
  const demo = document.body.dataset.mode==='demo';
  const query = new URLSearchParams(location.search);
  const source = /^[a-zA-Z0-9_-]{1,32}$/.test(query.get('src')??'') ? query.get('src') : (location.pathname==='/site'?'site':'direct');
  const getTg = () => window.Telegram?.WebApp;
  const hasTelegram = () => Boolean(getTg()?.initData);
  async function api(path, {method='GET', data, admin, deadline=11000}={}) {
    const headers={'X-Client-Session':session,Accept:'application/json'};
    if (!demo && path.startsWith('/api/orders') && hasTelegram()) headers['X-Telegram-Init']=getTg().initData;
    if (admin) headers['X-Admin-Key']=admin;
    if (data!==undefined) headers['Content-Type']='application/json';
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(), deadline);
    try {
      const res=await fetch(path,{method,headers,body:data===undefined?undefined:JSON.stringify(data),signal:controller.signal,cache:'no-store'});
      if (res.status===204) return null;
      const parsed=await res.json().catch(()=>null);
      if (!res.ok || !parsed) {
        const err=new Error(parsed?.message || 'Сервис не ответил. Попробуйте ещё раз.');
        err.info=parsed;err.status=res.status;throw err;
      }
      return parsed;
    } catch (err) {
      if (err.name==='AbortError' || err instanceof TypeError) throw new Error('Нет ответа от сервиса. Проверьте связь и попробуйте снова.');
      throw err;
    } finally { clearTimeout(timer); }
  }
  function track(event) { void api('/api/events',{method:'POST',data:{event,source},deadline:3500}).catch(()=>{}); }
  let toastTimer;
  function toast(message) {
    let node=document.querySelector('dialog[open] #panel-toast') || document.querySelector('#toast');
    if (!node) return;
    clearTimeout(toastTimer);
    document.querySelectorAll('.toast').forEach(t=>{if(t!==node)t.hidden=true;});
    node.textContent=message;node.hidden=false;
    toastTimer=setTimeout(()=>{node.hidden=true;},2600);
  }
  window.RP={e,ic,money,date,dateISO,states,labels,badge,demo,api,track,toast,storage,key,query,source,getTg,hasTelegram};
})();
