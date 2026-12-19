
const MENU = [{"id": "eggplant", "cat": "starters", "catLabel": "Закуски", "name": "Запеченный баклажан, зелень, пармезан", "price": 600, "weight": "220 г", "badge": "Хит шефа", "tags": ["hit", "wine"], "img": "/images/hedo/img-06.webp", "desc": "Томлёный на открытом огне баклажан с ароматными азиатскими травами, выдержанным пармезаном и тёплым ремесленным тартином.", "pair": "Идеально к сухим рислингам и авторскому миксу с юдзу"}, {"id": "kimchi_pine", "cat": "starters", "catLabel": "Закуски", "name": "Ананас кимчи", "price": 450, "weight": "160 г", "badge": "Пикантное", "tags": ["spicy", "wine"], "img": "/images/hedo/img-07.webp", "desc": "Спелый ананас ферментации кимчи с балансом тропической сладости, кунжутного масла и мягкой корейской остринки.", "pair": "Освежает рецепторы перед блюдами с робата-гриля"}, {"id": "shrimp_pop", "cat": "starters", "catLabel": "Закуски", "name": "Попкорн из креветок, соус васаби", "price": 700, "weight": "190 г", "badge": "Хит шефа", "tags": ["hit", "wine"], "img": "/images/hedo/img-08.webp", "desc": "Хрустящие тигровые креветки в воздушной темпуре под бархатистым кремом васаби со сгущённым лаймом.", "pair": "Прекрасная пара к игристому Crémant или саке Junmai"}, {"id": "cucumbers", "cat": "starters", "catLabel": "Закуски", "name": "Битые огурцы по-азиатски", "price": 350, "weight": "170 г", "badge": "Классика", "tags": ["spicy"], "img": "/images/hedo/img-09.webp", "desc": "Хрустящие огурцы в маринаде из рисового уксуса, тёмного кунжутного масла, кинзы, чеснока и хлопьев чили.", "pair": "Лёгкий старт к любому сету на компанию"}, {"id": "tartare", "cat": "starters", "catLabel": "Закуски", "name": "Тартар из мраморной говядины", "price": 950, "weight": "180 г", "badge": "Выбор гостей", "tags": ["hit", "wine"], "img": "/images/hedo/img-10.webp", "desc": "Рубленая вырезка мраморной говядины с трюфельно-кунжутной эмульсией, каперсами и хрустящей бриошью.", "pair": "Рекомендуем с выдержанным Пино Нуар или дымным негрони"}, {"id": "katsu_beef", "cat": "starters", "catLabel": "Закуски", "name": "Кацу-сандо, рваная говядина", "price": 950, "weight": "240 г", "badge": "Япония", "tags": ["hit"], "img": "/images/hedo/img-11.webp", "desc": "Поджаренный молочный тост хоккайдо с томлёной 12 часов говядиной, соусом тонкацу и маринованной капустой.", "pair": "Сытный гастрономический хит в токийском стиле"}, {"id": "open_salmon", "cat": "rolls", "catLabel": "Роллы", "name": "Открытый ролл с лососем", "price": 600, "weight": "165 г", "badge": "Хит шефа", "tags": ["hit", "wine"], "img": "/images/hedo/img-12.webp", "desc": "Авторская подача хенд-ролла на тёплом рисе банзай с заправкой комбу-юдзу, охлаждённым лососем и сливочным кремом.", "pair": "Подаётся сразу из-под ножа для сохранения хруста нори"}, {"id": "open_crab", "cat": "rolls", "catLabel": "Роллы", "name": "Открытый ролл с камчатским крабом", "price": 850, "weight": "170 г", "badge": "Премиум", "tags": ["hit", "wine"], "img": "/images/hedo/img-13.webp", "desc": "Сочные фаланги камчатского краба, спелое авокадо, рис с нотками мирина и икра тобико на листе хрустящего нори.", "pair": "Идеально к шампанскому и белым минеральным винам"}, {"id": "roll_truffle", "cat": "rolls", "catLabel": "Роллы", "name": "Ролл креветка, угорь, трюфельный унаги", "price": 1150, "weight": "235 г", "badge": "Авторский", "tags": ["hit", "wine"], "img": "/images/hedo/img-14.webp", "desc": "Тигровая креветка темпура внутри, карамелизированный угорь сверху под бархатным соусом унаги с чёрным трюфелем.", "pair": "Один из самых заказываемых авторских роллов гастробара"}, {"id": "roll_phila", "cat": "rolls", "catLabel": "Роллы", "name": "Филадельфия с лососем и авокадо", "price": 1100, "weight": "245 г", "badge": "Классика", "tags": ["hit"], "img": "/images/hedo/img-15.webp", "desc": "Щедрый срез фарерского лосося, бархатистый сливочный сыр и спелое авокадо в элегантном исполнении шефа.", "pair": "Безупречный баланс нежной текстуры и чистого вкуса"}, {"id": "avo_shrimp", "cat": "salads", "catLabel": "Салаты и Поке", "name": "Авокадо, руккола, тигровые креветки", "price": 800, "weight": "210 г", "badge": "Лёгкое", "tags": ["wine"], "img": "/images/hedo/img-16.webp", "desc": "Обжаренные тигровые креветки со спелым хасс-авокадо, дикой рукколой и цитрусовым дрессингом юдзу-маракуйя.", "pair": "Совиньон Блан или безалкогольный моктейль с лемонграссом"}, {"id": "poke_salmon", "cat": "salads", "catLabel": "Салаты и Поке", "name": "Поке-боул с лососем и эдамаме", "price": 1300, "weight": "290 г", "badge": "Хит дня", "tags": ["hit"], "img": "/images/hedo/img-17.webp", "desc": "Охлаждённый лосось, рис с водорослями комбу, бобы эдамаме, авокадо, чука, манго и орехово-кунжутный соус.", "pair": "Сбалансированное блюдо на каждый день"}, {"id": "roastbeef_sal", "cat": "salads", "catLabel": "Салаты и Поке", "name": "Ростбиф, печёные овощи, микс салатов", "price": 1350, "weight": "240 г", "badge": "Сытное", "tags": ["wine"], "img": "/images/hedo/img-18.webp", "desc": "Розовый ростбиф су-вид с запечёнными на гриле овощами, молодыми листьями салата и горчично-понзу заправкой.", "pair": "Отлично сочетается с бокалом Мальбека"}, {"id": "tomyum", "cat": "soups", "catLabel": "Супы и Лапша", "name": "Том-Ям с морепродуктами", "price": 950, "weight": "380 г", "badge": "Острое", "tags": ["hit", "spicy"], "img": "/images/hedo/img-19.webp", "desc": "Насыщенный бульон на кокосовом молоке с лемонграссом, галангалом, тигровыми креветками, кальмаром и паровым рисом.", "pair": "Классика Паназии с правильной тайской кислинкой"}, {"id": "ramen", "cat": "soups", "catLabel": "Супы и Лапша", "name": "Рамен с томлёной говядиной", "price": 950, "weight": "420 г", "badge": "Согревающее", "tags": ["hit", "spicy"], "img": "/images/hedo/img-20.webp", "desc": "Густой пряный бульон многочасовой варки, пшеничная лапша, мраморная говядина, маринованное яйцо аджитама и нори.", "pair": "Насыщенный умами-вкус в каждой ложке"}, {"id": "udon", "cat": "soups", "catLabel": "Супы и Лапша", "name": "Удон, цыплёнок, пак-чой, желток", "price": 1300, "weight": "310 г", "badge": "Шеф рекомендует", "tags": ["hit"], "img": "/images/hedo/img-21.webp", "desc": "Обжаренная на сильном огне лапша удон с сочным бедром цыплёнка, хрустящим пак-чоем и кремовым су-вид желтком.", "pair": "Подаётся с кунжутом кимчи и зелёным луком"}, {"id": "black_cod", "cat": "robata", "catLabel": "Робата и Горячее", "name": "Угольная рыба в мисо-глазури", "price": 1500, "weight": "190 г", "badge": "Робата-гриль", "tags": ["hit", "wine"], "img": "/images/hedo/img-22.webp", "desc": "Нежнейшее филе чёрной трески, маринованное 24 часа в сладком белом мисо и запечённое до карамельной корочки на робата-гриле.", "pair": "Гастрономическая визитная карточка гастробара"}, {"id": "filet_kimchi", "cat": "robata", "catLabel": "Робата и Горячее", "name": "Филе-миньон, глазированная морковь, масло кимчи", "price": 1950, "weight": "240 г", "badge": "Робата-гриль", "tags": ["hit", "spicy", "wine"], "img": "/images/hedo/img-23.webp", "desc": "Премиальный стейк филе-миньон прожарки medium rare с робата-гриля, подаётся с молодой морковью в мирине и ароматным маслом кимчи.", "pair": "Флагманское блюдо шефа"}, {"id": "wagyu_burger", "cat": "robata", "catLabel": "Робата и Горячее", "name": "Бургер из мраморной говядины с трюфелем", "price": 1500, "weight": "330 г", "badge": "Хит шефа", "tags": ["hit"], "img": "/images/hedo/img-24.webp", "desc": "Сочная котлета из рубленой мраморной говядины на японском гриле, выдержанный чеддер, карамельный лук и трюфельный айоли.", "pair": "Идеально как в зале, так и в вечерней доставке"}, {"id": "cheeks", "cat": "robata", "catLabel": "Робата и Горячее", "name": "Томлёные говяжьи щёчки, картофельный крем", "price": 1200, "weight": "290 г", "badge": "Нежное", "tags": ["wine"], "img": "/images/hedo/img-25.webp", "desc": "Щёчки медленного томления в демигласе с бадьяном и азиатским перцем на воздушном трюфельно-сливочном пюре.", "pair": "Тающая текстура и глубокий винный соус"}, {"id": "nut_cloud", "cat": "desserts", "catLabel": "Десерты и Бар", "name": "Авторский десерт «Ореховое облако»", "price": 750, "weight": "140 г", "badge": "Signature", "tags": ["hit", "wine"], "img": "/images/hedo/img-26.webp", "desc": "Воздушный пралине-мусс из лесного ореха и фундука с хрустящим крамблом и тёплым карамельным акцентом.", "pair": "К эспрессо или дижестивному коктейлю в Лаунж-зале"}, {"id": "cheesecake", "cat": "desserts", "catLabel": "Десерты и Бар", "name": "Чизкейк, клубника, голубика, имбирный мусс", "price": 500, "weight": "155 г", "badge": "Лёгкий десерт", "tags": ["hit"], "img": "/images/hedo/img-27.webp", "desc": "Шёлковый сливочный чизкейк со свежими ягодами и освежающим облаком мусса из молодого имбиря и лайма.", "pair": "Тонкое азиатское послевкусие без лишней сладости"}, {"id": "eclair", "cat": "desserts", "catLabel": "Десерты и Бар", "name": "Эклер тёмный шоколад, малина и фисташка", "price": 750, "weight": "135 г", "badge": "К коктейлям", "tags": ["wine"], "img": "/images/hedo/img-28.webp", "desc": "Заварной эклер с бельгийским ганашем 70%, ярким малиновым конфи и дробленой иранской фисташкой.", "pair": "Превосходен с ягодными сауэрами из барной карты"}, {"id": "ceremony_drink", "cat": "desserts", "catLabel": "Десерты и Бар", "name": "Безалкогольный моктейль «Сакура & Юдзу»", "price": 590, "weight": "220 мл", "badge": "Бар", "tags": ["hit", "wine"], "img": "/images/hedo/img-29.webp", "desc": "Ботанический микс из коллекции азиатской нумерологии: сок японского юдзу, кордиал цветущей вишни и холодный жасминовый улун.", "pair": "Доступен как в зале ресторана, так и к заказу с собой"}];

const state = {
  cat: "all",
  tag: null,
  query: "",
  cart: {},
  guests: 2,
  zone: "Основной зал",
  time: "19:30",
  deliveryMode: "delivery"
};

function fmtRub(n) {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₽";
}

function renderMenu() {
  const grid = document.getElementById("menuGrid");
  const q = state.query.trim().toLowerCase();
  const filtered = MENU.filter(item => {
    if (state.cat !== "all" && item.cat !== state.cat) return false;
    if (state.tag && (!item.tags || !item.tags.includes(state.tag))) return false;
    if (q) {
      const hay = (item.name + " " + item.desc + " " + item.catLabel).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (!filtered.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;padding:36px 16px;text-align:center;background:var(--card);border-radius:16px;border:1px solid var(--emerald-line);color:var(--muted)">
      По вашему запросу блюд не найдено. <button type="button" onclick="resetFilters()" style="margin-left:8px;background:none;border:none;color:var(--gold-bright);text-decoration:underline;cursor:pointer">Сбросить фильтры</button>
    </div>`;
    return;
  }

  grid.innerHTML = filtered.map(item => {
    const qty = state.cart[item.id] || 0;
    const actionHtml = qty > 0
      ? `<div class="qty-stepper" onclick="event.stopPropagation()">
           <button type="button" onclick="updateQty('${item.id}', -1)" aria-label="Уменьшить">−</button>
           <span>${qty}</span>
           <button type="button" onclick="updateQty('${item.id}', 1)" aria-label="Добавить">+</button>
         </div>`
      : `<button type="button" class="btn-add-dish" onclick="event.stopPropagation();updateQty('${item.id}', 1)">+ Заказ</button>`;

    return `
      <article class="dish-card" onclick="openDishModal('${item.id}')">
        <div class="dish-media">
          <img src="${item.img}" alt="${item.name}" loading="lazy">
          <span class="dish-badge">${item.badge}</span>
          <span class="dish-weight-pill">${item.weight}</span>
        </div>
        <div class="dish-body">
          <h3 class="dish-title">${item.name}</h3>
          <div class="dish-footer">
            <span class="dish-price">${fmtRub(item.price)}</span>
            ${actionHtml}
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function resetFilters() {
  state.cat = "all";
  state.tag = null;
  state.query = "";
  document.getElementById("menuSearch").value = "";
  document.querySelectorAll(".cat-tab").forEach(b => b.classList.toggle("active", b.dataset.cat === "all"));
  document.querySelectorAll(".f-chip").forEach(b => b.classList.remove("active"));
  renderMenu();
}

function updateQty(id, delta) {
  const next = (state.cart[id] || 0) + delta;
  if (next <= 0) delete state.cart[id];
  else state.cart[id] = next;
  renderMenu();
  syncCartUI();
}

function getCartStats() {
  let count = 0, sum = 0;
  for (const [id, qty] of Object.entries(state.cart)) {
    const item = MENU.find(x => x.id === id);
    if (item) {
      count += qty;
      sum += item.price * qty;
    }
  }
  return { count, sum };
}

function syncCartUI() {
  const { count, sum } = getCartStats();
  document.getElementById("headerCartCount").textContent = count;
  document.getElementById("headerCartTotal").textContent = count > 0 ? fmtRub(sum) : "Доставка";

  const bar = document.getElementById("floatingCartBar");
  if (count > 0) {
    bar.classList.add("visible");
    const word = count === 1 ? "блюдо" : (count < 5 ? "блюда" : "блюд");
    document.getElementById("floatingCartSummary").textContent = `${count} ${word} · ${fmtRub(sum)}`;
  } else {
    bar.classList.remove("visible");
  }
}

function openDishModal(id) {
  const item = MENU.find(x => x.id === id);
  if (!item) return;
  const qty = state.cart[id] || 0;
  const body = document.getElementById("dishModalBody");
  body.innerHTML = `
    <button type="button" class="modal-close" onclick="closeModal('dishModal')" aria-label="Закрыть">✕</button>
    <div style="border-radius:16px;overflow:hidden;aspect-ratio:1/1;max-height:300px;width:100%;background:#0e1511;margin-bottom:14px">
      <img src="${item.img}" alt="${item.name}" style="width:100%;height:100%;object-fit:cover;display:block">
    </div>
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
      <span class="pill-tag">${item.badge}</span>
      <span style="font-size:12.5px;color:var(--muted)">${item.catLabel} · ${item.weight}</span>
    </div>
    <h3 style="font-family:Georgia,serif;font-weight:400;font-size:23px;color:var(--sage-light);line-height:1.22">${item.name}</h3>
    <p style="font-size:14px;color:var(--text);opacity:0.9;margin-top:10px">${item.desc}</p>
    <div style="margin-top:12px;padding:10px 12px;border-radius:11px;background:rgba(207,168,110,0.1);border:1px solid rgba(207,168,110,0.28);font-size:12.5px;color:var(--gold-bright)">
      ✦ <strong>Гастропара:</strong> ${item.pair}
    </div>
    <div style="margin-top:18px;display:grid;grid-template-columns:1fr 1fr;gap:10px">
      <button type="button" class="btn-primary" onclick="updateQty('${item.id}', 1);closeModal('dishModal')">
        + В заказ · ${fmtRub(item.price)}
      </button>
      <button type="button" class="btn-secondary" onclick="closeModal('dishModal');openBookingModal('Основной зал')">
        Бронь стола
      </button>
    </div>
    ${qty > 0 ? `<div style="margin-top:8px;text-align:center;font-size:12px;color:var(--muted)">Уже в вашем заказе: ${qty} шт.</div>` : ""}
  `;
  document.getElementById("dishModal").classList.add("open");
}

function openBookingModal(zoneName) {
  if (zoneName) {
    state.zone = zoneName;
    document.querySelectorAll("#zonePills .zone-pill").forEach(btn => {
      btn.classList.toggle("active", zoneName.toLowerCase().includes(btn.dataset.zone.toLowerCase().slice(0, 8)));
    });
  }
  document.getElementById("bookingFormView").style.display = "block";
  document.getElementById("bookingSuccessView").style.display = "none";
  document.getElementById("bookingModal").classList.add("open");
}

function changeGuests(delta) {
  state.guests = Math.min(20, Math.max(1, state.guests + delta));
  const g = state.guests;
  const suffix = g === 1 ? "гость" : (g < 5 ? "гостя" : "гостей");
  document.getElementById("bkGuestsLabel").textContent = `${g} ${suffix}${g >= 8 ? " 🎁" : ""}`;
}

function submitBooking(e) {
  e.preventDefault();
  const name = document.getElementById("bkName").value.trim();
  const date = document.getElementById("bkDate").value;
  const bonus = state.guests >= 8 ? " Включён комплимент от шефа для компании от 8 гостей!" : "";
  document.getElementById("bookingFormView").style.display = "none";
  document.getElementById("bookingSuccessView").style.display = "grid";
  document.getElementById("bookingSuccessSummary").textContent =
    `${name}, ждём вас (${state.guests} перс.) ${date} в ${state.time} · Зона: ${state.zone}.${bonus}`;
}

function setDeliveryMode(mode) {
  state.deliveryMode = mode;
  document.querySelectorAll("#deliveryModePills .zone-pill").forEach(b => {
    b.classList.toggle("active", b.dataset.dmode === mode);
  });
  document.getElementById("addressFieldWrap").style.display = mode === "pickup" ? "none" : "block";
  renderCartModalContent();
}

function openCartModal() {
  document.getElementById("cartMainView").style.display = "block";
  document.getElementById("cartSuccessView").style.display = "none";
  renderCartModalContent();
  document.getElementById("cartModal").classList.add("open");
}

function renderCartModalContent() {
  const box = document.getElementById("cartItemsContainer");
  const form = document.getElementById("cartCheckoutForm");
  const entries = Object.entries(state.cart);
  if (!entries.length) {
    box.innerHTML = `<div style="padding:26px 12px;text-align:center;color:var(--muted);font-size:14px">
      Корзина пока пуста. Добавьте любимые роллы, закуски или блюда с робата-гриля из меню.
      <div style="margin-top:14px"><button type="button" class="btn-secondary" onclick="closeModal('cartModal')">Перейти к меню</button></div>
    </div>`;
    form.style.display = "none";
    return;
  }

  form.style.display = "grid";
  let sum = 0;
  box.innerHTML = entries.map(([id, qty]) => {
    const item = MENU.find(x => x.id === id);
    if (!item) return "";
    sum += item.price * qty;
    return `
      <div class="cart-item-row">
        <img src="${item.img}" alt="${item.name}">
        <div style="flex:1;min-width:0">
          <div style="font-size:13.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${item.name}</div>
          <div style="font-size:12.5px;color:var(--muted)">${fmtRub(item.price)} × ${qty}</div>
        </div>
        <div class="qty-stepper">
          <button type="button" onclick="updateQty('${item.id}', -1);renderCartModalContent()">−</button>
          <span>${qty}</span>
          <button type="button" onclick="updateQty('${item.id}', 1);renderCartModalContent()">+</button>
        </div>
      </div>
    `;
  }).join("");

  const finalSum = state.deliveryMode === "pickup" ? Math.round(sum * 0.9) : sum;
  document.getElementById("cartTotalLabel").textContent =
    state.deliveryMode === "pickup" ? "Итого со скидкой −10% за самовывоз:" : "Итого к оплате:";
  document.getElementById("cartFinalSum").textContent = fmtRub(finalSum);
}

function submitOrder(e) {
  e.preventDefault();
  const name = document.getElementById("ordName").value.trim();
  const { sum } = getCartStats();
  const finalSum = state.deliveryMode === "pickup" ? Math.round(sum * 0.9) : sum;
  state.cart = {};
  renderMenu();
  syncCartUI();
  document.getElementById("cartMainView").style.display = "none";
  document.getElementById("cartSuccessView").style.display = "grid";
  document.getElementById("cartSuccessText").textContent =
    `${name}, сумма заказа ${fmtRub(finalSum)}. Администратор гастробара уже набирает вам для подтверждения времени подачи!`;
}

function openMobileNav() {
  document.getElementById("mobileNavModal").classList.add("open");
}

function closeModal(id) {
  document.getElementById(id).classList.remove("open");
}

document.addEventListener("DOMContentLoaded", () => {
  const today = new Date().toISOString().split("T")[0];
  const dateInput = document.getElementById("bkDate");
  dateInput.value = today;
  dateInput.min = today;

  document.querySelectorAll(".cat-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      state.cat = btn.dataset.cat;
      document.querySelectorAll(".cat-tab").forEach(b => b.classList.toggle("active", b === btn));
      renderMenu();
    });
  });

  document.querySelectorAll(".f-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      const t = chip.dataset.tag;
      state.tag = state.tag === t ? null : t;
      document.querySelectorAll(".f-chip").forEach(c => c.classList.toggle("active", c.dataset.tag === state.tag));
      renderMenu();
    });
  });

  document.getElementById("menuSearch").addEventListener("input", e => {
    state.query = e.target.value;
    renderMenu();
  });

  document.querySelectorAll("#zonePills .zone-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      state.zone = btn.dataset.zone;
      document.querySelectorAll("#zonePills .zone-pill").forEach(b => b.classList.toggle("active", b === btn));
    });
  });

  document.querySelectorAll("#timePills .time-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      state.time = btn.dataset.time;
      document.querySelectorAll("#timePills .time-pill").forEach(b => b.classList.toggle("active", b === btn));
    });
  });

  renderMenu();
  syncCartUI();
});
