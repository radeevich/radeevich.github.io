// TechnoPerry Client-Side Mock API for GitHub Pages & Static Previews
(function() {
  'use strict';

  const PRODUCTS_SEED = [
  {
    "id": "site-33186",
    "title": "Смартфон iPhone Duo 256 Gb eSim Star White",
    "model": "iPhone Duo",
    "memory": "256 GB",
    "color": "Белый",
    "price": 200990,
    "card": 209030,
    "stock": 3,
    "updated": 1796407960,
    "source": "https://technoperry.com/catalog/produktsiya-apple/apple-iphone/iphone-duo/smartfon-iphone-duo-256-gb-esim-star-white/",
    "image": "assets/33186.webp"
  },
  {
    "id": "site-33146",
    "title": "Смартфон iPhone 18 Pro Max 256 Gb Burgundy",
    "model": "iPhone 18 Pro Max",
    "memory": "256 GB",
    "color": "Бордовый",
    "price": 132990,
    "card": 138310,
    "stock": 3,
    "updated": 1796407960,
    "source": "https://technoperry.com/catalog/produktsiya-apple/apple-iphone/iphone-18-pro-max/smartfon-iphone-18-pro-max-256-gb-burgundy/",
    "image": "assets/33146.webp"
  },
  {
    "id": "site-33119",
    "title": "Смартфон iPhone 18 Pro 512 Gb Glacier",
    "model": "iPhone 18 Pro",
    "memory": "512 GB",
    "color": "Glacier",
    "price": 146990,
    "card": 152870,
    "stock": 3,
    "updated": 1796407960,
    "source": "https://technoperry.com/catalog/produktsiya-apple/apple-iphone/iphone-18-pro/smartfon-iphone-18-pro-512-gb-glacier/",
    "image": "assets/33119.webp"
  },
  {
    "id": "site-32139",
    "title": "Смартфон Samsung Galaxy S26 Ultra 12 Gb/512 Gb Фиолетовый",
    "model": "Samsung Galaxy S26 Ultra",
    "memory": "512 GB",
    "color": "Фиолетовый",
    "price": 100990,
    "card": 105030,
    "stock": 3,
    "updated": 1796407960,
    "source": "https://technoperry.com/catalog/produktsiya-samsung/telefony-samsung/samsung-galaxy-s26-ultra/smartfon-samsung-galaxy-s26-ultra-12-gb-512-gb-fioletovyy/",
    "image": "assets/32139.webp"
  },
  {
    "id": "site-32833",
    "title": "Смартфон Samsung Galaxy Z Fold 8  12 Gb/256 Gb Графитовый",
    "model": "Samsung Galaxy Z Fold 8",
    "memory": "256 GB",
    "color": "Графитовый",
    "price": 116990,
    "card": 121670,
    "stock": 3,
    "updated": 1796407960,
    "source": "https://technoperry.com/catalog/smartfony-samsung-z-fold-8/samsung-galaxy-z-fold-82/smartfon-samsung-galaxy-z-fold-8-12-gb-256-gb-grafitovyy/",
    "image": "assets/32833.webp"
  },
  {
    "id": "site-1787",
    "title": "Смартфон Samsung Galaxy S25 Ultra 512 Gb Black",
    "model": "Samsung Galaxy S25 Ultra",
    "memory": "512 GB",
    "color": "Черный",
    "price": 79990,
    "card": 83190,
    "stock": 3,
    "updated": 1796407960,
    "source": "https://technoperry.com/catalog/produktsiya-samsung/telefony-samsung/samsung-galaxy-s25-ultra/smartfon-samsung-galaxy-s25-ultra-512-gb-black/",
    "image": "assets/1787.webp"
  },
  {
    "id": "site-32167",
    "title": "Наушники Samsung Galaxy Buds 4 Pro Black",
    "model": "Samsung Galaxy Buds 4 Pro",
    "memory": "Не указано",
    "color": "Черный",
    "price": 13990,
    "card": 14550,
    "stock": 3,
    "updated": 1796407960,
    "source": "https://technoperry.com/catalog/produktsiya-samsung/naushniki-samsung/samsung-galaxy-buds-4-pro/naushniki-samsung-galaxy-buds-4-pro-black/",
    "image": "assets/32167.webp"
  },
  {
    "id": "site-5554",
    "title": "Смартфон Z Fold 7 256 Gb Blue Shadow",
    "model": "Samsung Galaxy Z Fold 7",
    "memory": "256 GB",
    "color": "Синий",
    "price": 115990,
    "card": 120630,
    "stock": 3,
    "updated": 1796407960,
    "source": "https://technoperry.com/catalog/produktsiya-samsung/telefony-samsung/samsung-galaxy-z-fold-7/smartfon-z-fold-7-256-gb-blue-shadow/",
    "image": "assets/5554.webp"
  },
  {
    "id": "site-6018",
    "title": "Наушники Apple AirPods Pro 3",
    "model": "Apple AirPods Pro 3",
    "memory": "Не указано",
    "color": "Не указан",
    "price": 19990,
    "card": 20790,
    "stock": 3,
    "updated": 1796407960,
    "source": "https://technoperry.com/catalog/produktsiya-apple/naushniki-apple/apple-airpods-pro-3/naushniki-apple-airpods-pro-3/",
    "image": "assets/6018.webp"
  },
  {
    "id": "site-5994",
    "title": "Смартфон iPhone 17 Pro 256 Gb Deep Blue",
    "model": "iPhone 17 Pro",
    "memory": "256 GB",
    "color": "Синий",
    "price": 105990,
    "card": 110230,
    "stock": 3,
    "updated": 1796407960,
    "source": "https://technoperry.com/catalog/produktsiya-apple/apple-iphone/iphone-17-pro/smartfon-iphone-17-pro-256-gb-deep-blue/",
    "image": "assets/5994.webp"
  },
  {
    "id": "site-1788",
    "title": "Смартфон Samsung Galaxy S25 Ultra 512 Gb Blue",
    "model": "Samsung Galaxy S25 Ultra",
    "memory": "512 GB",
    "color": "Синий",
    "price": 79990,
    "card": 83190,
    "stock": 3,
    "updated": 1796407960,
    "source": "https://technoperry.com/catalog/produktsiya-samsung/telefony-samsung/samsung-galaxy-s25-ultra/smartfon-samsung-galaxy-s25-ultra-512-gb-blue/",
    "image": "assets/1788.webp"
  },
  {
    "id": "site-6006",
    "title": "Смартфон iPhone 17 Pro Max 512 Gb Deep Blue",
    "model": "iPhone 17 Pro Max",
    "memory": "512 GB",
    "color": "Синий",
    "price": 137990,
    "card": 143510,
    "stock": 3,
    "updated": 1796407960,
    "source": "https://technoperry.com/catalog/produktsiya-apple/apple-iphone/iphone-17-pro-max/smartfon-iphone-17-pro-max-512-gb-deep-blue/",
    "image": "assets/6006.webp"
  },
  {
    "id": "site-32145",
    "title": "Смартфон Samsung Galaxy S26 Ultra 16 Gb/1 Tb Белый",
    "model": "Samsung Galaxy S26 Ultra",
    "memory": "1 TB",
    "color": "Белый",
    "price": 127490,
    "card": 132590,
    "stock": 3,
    "updated": 1796407960,
    "source": "https://technoperry.com/catalog/produktsiya-samsung/telefony-samsung/samsung-galaxy-s26-ultra/smartfon-samsung-galaxy-s26-ultra-16-gb-1-tb-belyy/",
    "image": "assets/32145.webp"
  },
  {
    "id": "site-32160",
    "title": "Смартфон Samsung Galaxy S26 12 Gb/256 Gb Черный",
    "model": "Samsung Galaxy S26",
    "memory": "256 GB",
    "color": "Черный",
    "price": 64990,
    "card": 67590,
    "stock": 3,
    "updated": 1796407960,
    "source": "https://technoperry.com/catalog/produktsiya-samsung/telefony-samsung/galaxy-s26/smartfon-samsung-galaxy-s26-12-gb-256-gb-chernyy/",
    "image": "assets/32160.webp"
  },
  {
    "id": "site-5997",
    "title": "Смартфон iPhone 17 Pro 512 Gb Deep Blue",
    "model": "iPhone 17 Pro",
    "memory": "512 GB",
    "color": "Синий",
    "price": 128990,
    "card": 134150,
    "stock": 3,
    "updated": 1796407960,
    "source": "https://technoperry.com/catalog/produktsiya-apple/apple-iphone/iphone-17-pro/smartfon-iphone-17-pro-512-gb-deep-blue/",
    "image": "assets/5997.webp"
  }
];

  const STORAGE_KEY = 'tp_demo_state_v1';

  function getState() {
    let state = null;
    try {
      state = JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch (e) {}
    if (!state || !Array.isArray(state.products) || state.products.length === 0) {
      state = {
        products: JSON.parse(JSON.stringify(PRODUCTS_SEED)),
        orders: []
      };
      saveState(state);
    }
    const now = Math.floor(Date.now() / 1000);
    let changed = false;
    state.orders.forEach(o => {
      if (o.status === 'new' && o.expires <= now) {
        o.status = 'expired';
        changed = true;
      }
    });
    if (changed) saveState(state);
    return state;
  }

  function saveState(s) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    } catch (e) {}
  }

  function computeAvailableProducts(state) {
    const now = Math.floor(Date.now() / 1000);
    return state.products.map(p => {
      const held = state.orders.reduce((sum, o) => {
        if (o.product === p.id && (o.status === 'confirmed' || (o.status === 'new' && o.expires > now))) {
          return sum + (o.quantity || 1);
        }
        return sum;
      }, 0);
      return {
        ...p,
        total_stock: p.stock,
        available: Math.max(0, p.stock - held)
      };
    });
  }

  const origFetch = window.fetch;

  window.fetch = async function(url, options = {}) {
    const strUrl = String(url);
    if (!strUrl.includes('/api/')) {
      return origFetch.apply(this, arguments);
    }

    const method = (options.method || 'GET').toUpperCase();
    let auth = '';
    const headers = options.headers || {};
    if (typeof Headers !== 'undefined' && headers instanceof Headers) {
      auth = headers.get('Authorization') || '';
    } else if (typeof headers === 'object') {
      auth = headers['Authorization'] || headers['authorization'] || '';
    }

    const state = getState();
    const now = Math.floor(Date.now() / 1000);

    const makeRes = (status, data) => {
      return new Response(JSON.stringify(data), {
        status: status,
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
      });
    };

    // 1. GET /api/products
    if (strUrl.includes('/api/products') && method === 'GET') {
      const prods = computeAvailableProducts(state);
      return makeRes(200, { products: prods });
    }

    // 2. POST /api/orders
    if (strUrl.includes('/api/orders') && method === 'POST') {
      let body = {};
      try {
        body = JSON.parse(options.body);
      } catch (e) {
        return makeRes(400, { error: 'Некорректный запрос' });
      }

      const { product: prodId, quantity, delivery, contact, expected_price, idempotency } = body;

      const existing = state.orders.find(o => o.idem === idempotency);
      if (existing) {
        return makeRes(200, { ...existing, replayed: true });
      }

      const p = state.products.find(x => x.id === prodId);
      if (!p) return makeRes(404, { error: 'Товар не найден' });

      if (p.price !== expected_price) {
        return makeRes(409, { error: 'Цена изменилась в демо-панели, обновите страницу' });
      }

      const prodsWithAvail = computeAvailableProducts(state);
      const currP = prodsWithAvail.find(x => x.id === prodId);
      if (!currP || currP.available < quantity) {
        return makeRes(409, { error: 'В демо нет доступного остатка на выбранное количество' });
      }

      const orderId = 'TP-' + Math.floor(1000 + Math.random() * 9000);
      const newOrder = {
        id: orderId,
        product: p.id,
        title: p.title,
        quantity: Number(quantity),
        price: p.price,
        contact: contact || '@demo_test',
        delivery: delivery || 'pickup',
        status: 'new',
        created: now,
        expires: now + 30 * 60,
        idem: idempotency || orderId
      };

      state.orders.unshift(newOrder);
      saveState(state);
      return makeRes(200, newOrder);
    }

    // 3. GET /api/admin
    if (strUrl.includes('/api/admin') && !strUrl.includes('/api/admin/') && method === 'GET') {
      if (!auth.includes('demo-only')) {
        return makeRes(401, { error: 'Неверный тестовый ключ (используйте demo-only)' });
      }
      const prods = computeAvailableProducts(state);
      return makeRes(200, {
        orders: state.orders,
        products: prods
      });
    }

    // 4. POST /api/admin/status
    if (strUrl.includes('/api/admin/status') && method === 'POST') {
      if (!auth.includes('demo-only')) {
        return makeRes(401, { error: 'Неверный тестовый ключ' });
      }
      let body = {};
      try { body = JSON.parse(options.body); } catch(e){}
      const order = state.orders.find(o => o.id === body.id);
      if (!order) return makeRes(404, { error: 'Заявка не найдена' });

      order.status = body.status;
      if (body.status === 'completed') {
        const prod = state.products.find(p => p.id === order.product);
        if (prod) {
          prod.stock = Math.max(0, prod.stock - order.quantity);
        }
      }
      saveState(state);
      return makeRes(200, { ok: true, order });
    }

    // 5. POST /api/admin/product
    if (strUrl.includes('/api/admin/product') && method === 'POST') {
      if (!auth.includes('demo-only')) {
        return makeRes(401, { error: 'Неверный тестовый ключ' });
      }
      let body = {};
      try { body = JSON.parse(options.body); } catch(e){}
      const prod = state.products.find(p => p.id === body.id);
      if (!prod) return makeRes(404, { error: 'Товар не найден' });

      prod.stock = Number(body.stock);
      prod.price = Number(body.price);
      prod.updated = now;
      saveState(state);
      return makeRes(200, { ok: true, product: prod });
    }

    return origFetch.apply(this, arguments);
  };
})();
