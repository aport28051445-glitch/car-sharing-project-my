const $ = s => document.querySelector(s);
const esc = s => s.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const num = n => Math.round(n).toLocaleString('ru-RU');
const fmt = n => num(n) + ' ₸';
const mln = n => (n / 1e6).toFixed(1).replace('.', ',') + ' млн ₸';
let tt;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); }
const VIEW = { '#sell': 'sell', '#service': 'service', '#parts': 'parts', '#quiz': 'match', '#calc': 'calc' };
function jump(id) {
  if (id === '#catalog') { const h = mode === 'rent' ? 'rent' : 'buy'; if (location.hash !== '#' + h) location.hash = h; else $('#catalog').scrollIntoView(); return; }
  if (VIEW[id]) location.hash = VIEW[id];
}

/* Car drawing: body shape + gradients for volume, arches and rims */
const BODY = {
  sedan: ["M8 82V64Q8 57 16 55L64 47L96 24Q102 18 112 18H190Q200 18 208 26L232 47L280 53Q292 55 292 65V82Z", "M76 47L102 28H146V47ZM154 28H190Q196 28 201 33L218 47H154Z"],
  suv:   ["M8 82V60Q8 52 18 50L40 46L62 20Q66 14 76 14H236Q246 14 250 22L270 48L282 52Q292 55 292 65V82Z", "M70 46L84 24H142V46ZM150 24H232L250 46H150Z"],
  sport: ["M6 82V68Q6 60 16 58L84 48L130 26Q138 22 150 22H182Q192 22 200 28L228 48L284 56Q294 58 294 68V82Z", "M112 46L138 30H176Q182 30 187 34L206 46Z"],
  hatch: ["M8 82V60Q8 52 16 48L40 24Q46 18 56 18H176Q190 18 198 26L226 46L278 52Q292 55 292 65V82Z", "M30 44L46 26H112V44ZM120 26H176Q184 26 190 31L210 44H120Z"],
  pickup: ["M8 82V50H100V28Q100 20 110 20H186Q196 20 204 28L224 46L278 52Q292 55 292 66V82Z", "M110 28H152V45H110ZM158 28H190Q195 28 199 32L214 45H158Z"]
};
function wheel(x) {
  let sp = '';
  for (let k = 0; k < 5; k++) { const a = k * 1.2566, c = Math.cos(a), d = Math.sin(a); sp += `M${(x + 3 * c).toFixed(1)} ${(84 + 3 * d).toFixed(1)}L${(x + 12.5 * c).toFixed(1)} ${(84 + 12.5 * d).toFixed(1)}`; }
  return `<circle cx="${x}" cy="84" r="26" fill="#05070a"/><circle cx="${x}" cy="84" r="21" fill="#0b0c0e"/><path d="M${x - 20} 84A20 20 0 0 1 ${x} 64" stroke="#fff" stroke-opacity=".14" stroke-width="2" fill="none"/><circle cx="${x}" cy="84" r="16" fill="none" stroke="#25282d" stroke-width="1.6"/><circle cx="${x}" cy="84" r="14" fill="url(#rim)"/><circle cx="${x}" cy="84" r="10.5" fill="#2b3037"/><path d="M${x + 3} 73A11 11 0 0 1 ${x + 10} 80" stroke="#d1202e" stroke-width="3.4" fill="none"/><path d="${sp}" stroke="#dfe4ea" stroke-width="3.4" stroke-linecap="round"/><path d="${sp}" stroke="#7c8490" stroke-width=".9"/><circle cx="${x}" cy="84" r="3.3" fill="#9aa1ac" stroke="#1a1c20" stroke-width=".8"/>`;
}
/* Per-body details: door lines, mirror, lamps */
const DET = {
  sedan:  { belt: 48, door: [80, 150, 222], mir: [214, 44], lamp: [266, 54], tail: 58, x: '' },
  suv:    { belt: 48, door: [78, 148, 230], mir: [236, 44], lamp: [266, 52], tail: 56, x: '<path d="M78 16H236" stroke="#0d0f12" stroke-width="2.4"/>' },
  sport:  { belt: 50, door: [106, 204], mir: [196, 46], lamp: [268, 58], tail: 62, x: '' },
  hatch:  { belt: 46, door: [60, 118, 206], mir: [200, 42], lamp: [266, 52], tail: 52, x: '' },
  pickup: { belt: 46, door: [106, 158, 224], mir: [214, 42], lamp: [266, 54], tail: 54, x: '<path d="M10 50H100V57H10Z" fill="#07090c" opacity=".6"/>' }
};
let cid = 0;
function carSVG(t, color) {
  const [b, w] = BODY[t], o = DET[t], n = ++cid, bl = o.belt, [lx, ly] = o.lamp, [mx, my] = o.mir;
  const doors = o.door.map(x => `M${x} ${bl}V80`).join('');
  const hand = o.door.slice(1).map(x => `<rect x="${x - 15}" y="${bl + 5}" width="10" height="2.6" rx="1.3" fill="#000" opacity=".4"/>`).join('');
  return `<svg viewBox="0 0 300 112" aria-hidden="true"><ellipse cx="150" cy="104" rx="146" ry="7" fill="url(#gnd)"/><ellipse cx="72" cy="106" rx="30" ry="3.5" fill="#000" opacity=".55"/><ellipse cx="228" cy="106" rx="30" ry="3.5" fill="#000" opacity=".55"/>
<clipPath id="k${n}"><path d="${b}"/></clipPath><path d="${b}" fill="${color}"/>
<g clip-path="url(#k${n})"><path d="${b}" fill="url(#shine)"/><path d="${b}" fill="url(#sheen)"/><rect x="0" y="72" width="300" height="12" fill="#000" opacity=".38"/><rect x="0" y="${bl + 1}" width="300" height="1.6" fill="#fff" opacity=".35"/><path d="${doors}" stroke="#000" stroke-opacity=".38" stroke-width="1" fill="none"/>${hand}${o.x}</g>
<path d="${w}" fill="url(#glass)"/><path d="${w}" fill="url(#sheen)" opacity=".8"/>
<path transform="translate(${mx} ${my})" d="M0 0H9Q11 0 10 4L1 5Z" fill="${color}" stroke="#000" stroke-opacity=".5"/>
<path transform="translate(${lx} ${ly})" d="M0 0L20 2Q24 3 23 7L3 6Z" fill="url(#lamp)" stroke="#2a2f36" stroke-width=".6"/><rect x="276" y="${ly + 11}" width="16" height="9" rx="2" fill="#07090c"/><path d="M279 ${ly + 14}H290M279 ${ly + 17}H290" stroke="#fff" stroke-opacity=".18"/><path d="M8 ${o.tail}H17V${o.tail + 6}H8Z" fill="url(#tail)"/>${wheel(72)}${wheel(228)}</svg>`;
}
$('#stage').insertAdjacentHTML('afterbegin', '<img class="stage-photo" src="/images/cars/sport.png" alt="Красное спортивное купе на горной дороге">');
$('#stage').onclick = () => { const d = $('#stage').classList.toggle('dim'); toast(d ? 'Фары выключены' : 'Фары включены'); };
$('.hero').addEventListener('pointermove', e => { $('#stage').style.transform = `translateX(${(e.clientX / innerWidth - .5) * 24}px)`; });

/* Data */
const cars = [
  ['Toyota Camry 70', 'sedan', 'Седан', 2021, 48000, 13900000, 38000, '#AEB6C2', 'бензин'],
  ['Hyundai Tucson', 'suv', 'SUV', 2022, 31000, 14600000, 42000, '#3C5A8A', 'бензин'],
  ['Tesla Model 3', 'sedan', 'Электро', 2022, 27000, 16800000, 55000, '#E8EAEE', 'электро'],
  ['BMW M4', 'sport', 'Спорт', 2020, 39000, 31500000, 120000, '#D8442A', 'бензин'],
  ['Kia Sportage', 'suv', 'SUV', 2023, 12000, 15200000, 40000, '#2B2F36', 'бензин'],
  ['Lexus RX 350', 'suv', 'SUV', 2020, 58000, 24900000, 70000, '#7A2432', 'бензин'],
  ['BYD Han', 'sedan', 'Электро', 2023, 9000, 19400000, 60000, '#1E8C7A', 'электро'],
  ['Porsche 911', 'sport', 'Спорт', 2019, 33000, 58000000, 220000, '#8E98A8', 'бензин'],
  ['Mercedes-Benz C 200', 'sedan', 'Седан', 2021, 36000, 22500000, 65000, '#B8BDC6', 'бензин'],
  ['Audi A6', 'sedan', 'Седан', 2022, 24000, 27800000, 80000, '#7E8794', 'бензин'],
  ['Volkswagen Golf 8', 'hatch', 'Хэтчбек', 2021, 29000, 11800000, 32000, '#2E5E9E', 'бензин'],
  ['Skoda Octavia', 'hatch', 'Хэтчбек', 2022, 21000, 11200000, 30000, '#C9CDD3', 'бензин'],
  ['Kia Rio', 'hatch', 'Хэтчбек', 2022, 25000, 7900000, 22000, '#D94A2B', 'бензин'],
  ['Mazda CX-5', 'suv', 'SUV', 2021, 44000, 13500000, 40000, '#A32A2E', 'бензин'],
  ['Nissan X-Trail', 'suv', 'SUV', 2022, 28000, 14100000, 41000, '#E6E8EB', 'бензин'],
  ['Toyota Land Cruiser Prado', 'suv', 'SUV', 2021, 52000, 32900000, 85000, '#4A5A47', 'бензин'],
  ['Volvo XC60', 'suv', 'SUV', 2022, 22000, 25600000, 70000, '#3A4F6B', 'бензин'],
  ['Hyundai Ioniq 5', 'suv', 'Электро', 2023, 11000, 21900000, 62000, '#B8C0CC', 'электро'],
  ['Ford F-150', 'pickup', 'Пикап', 2021, 47000, 26500000, 75000, '#A8322D', 'бензин'],
  ['Mitsubishi L200', 'pickup', 'Пикап', 2022, 33000, 15900000, 45000, '#D5D8DC', 'бензин'],
  ['Ford Mustang GT', 'sport', 'Спорт', 2020, 41000, 27500000, 95000, '#2457C5', 'бензин']
].map((a, id) => ({ id, name: a[0], t: a[1], cat: a[2], year: a[3], km: a[4], price: a[5], rent: a[6], color: a[7], fuel: a[8], img: `/images/cars/${a[2] === 'Электро' ? 'electric' : a[1]}.png` }));
const brands = [...new Set(cars.map(c => c.name.split(' ')[0]))];
const DEF = { brand: '', cat: 'Все', fuel: 'Любое', max: 60 };
const F = { ...DEF };
let mode = 'buy';
const favs = new Set(), cart = [];
const monthly = p => { const r = .18 / 12; return p * .8 * r / (1 - Math.pow(1 + r, -36)); };
const list = () => cars.filter(c => c.name.toLowerCase().includes(($('#cq').value || '').trim().toLowerCase()) && (!F.brand || c.name.startsWith(F.brand)) && (F.cat === 'Все' || c.cat === F.cat) && (F.fuel === 'Любое' || c.fuel === F.fuel) && c.price <= F.max * 1e6);

/* Catalog, Encar-style rows */
function row(c) {
  const fav = favs.has(c.id), buy = mode === 'buy';
  return `<article class="rw" data-id="${c.id}"><div class="pic">${c.img ? `<img src="${c.img}" alt="${esc(c.name)}">` : carSVG(c.t, c.color)}</div>
  <div><h3>${esc(c.name)}</h3><p class="meta">${c.year} год, ${num(c.km)} км, ${c.fuel}</p>
  <span class="tag">Диагностика пройдена</span>${c.km < 35000 ? '<span class="tag">Небольшой пробег</span>' : ''}${c.year >= 2023 ? '<span class="tag">Свежий год</span>' : ''}</div>
  <div class="pr"><div><b>${buy ? fmt(c.price) : fmt(c.rent) + ' / сут.'}</b>${buy ? `<small style="display:block">от ${fmt(monthly(c.price))} в месяц</small>` : ''}</div>
  <div class="acts"><button class="hb" data-fav="${c.id}" aria-pressed="${fav}" aria-label="В избранное">${fav ? '♥' : '♡'}</button><button class="btn k" data-act="${c.id}">${buy ? 'Оставить заявку' : 'Забронировать'}</button></div></div></article>`;
}
function renderCars() {
  let l = list(); const s = $('#sort').value;
  if (s) l = [...l].sort({ asc: (a, b) => a.price - b.price, desc: (a, b) => b.price - a.price, km: (a, b) => a.km - b.km, year: (a, b) => b.year - a.year }[s]);
  $('#grid').innerHTML = l.length ? l.map(row).join('') : '<p class="lead" style="padding-top:24px">По этим условиям ничего нет. Ослабьте фильтры или нажмите «Сбросить».</p>';
  $('#found').textContent = 'Найдено: ' + l.length;
  $('#tagBrand').innerHTML = F.brand ? `<button class="tag" data-clear="1">Марка: ${esc(F.brand)} ×</button>` : '';
  document.querySelectorAll('.tb').forEach(b => b.setAttribute('aria-selected', b.dataset.mode === mode));
  $('#fc').textContent = favs.size; renderFavs();
  const g = $('#go'); if (g && (tab === 'buy' || tab === 'rent')) g.textContent = `Показать ${l.length} авто`;
  rentOptions();
}
function syncSide() {
  document.querySelector(`[name=cat][value="${F.cat}"]`).checked = true;
  document.querySelector(`[name=fuel][value="${F.fuel}"]`).checked = true;
  $('#fm').value = F.max; $('#fmv').textContent = F.max >= 60 ? 'любая' : 'до ' + F.max + ' млн ₸';
}
$('#side').addEventListener('input', () => {
  F.cat = document.querySelector('[name=cat]:checked').value; F.fuel = document.querySelector('[name=fuel]:checked').value; F.max = +$('#fm').value;
  syncSide(); renderCars();
});
$('#reset').onclick = () => { Object.assign(F, DEF); syncSide(); renderCars(); };
$('#sort').onchange = renderCars;

document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) return;
  if (t.dataset.mode) location.hash = t.dataset.mode;
  if (t.dataset.brand) { F.brand = t.dataset.brand; syncSide(); renderCars(); jump('#catalog'); }
  if (t.dataset.clear) { F.brand = ''; renderCars(); }
  if (t.dataset.fav) { const id = +t.dataset.fav; favs.has(id) ? favs.delete(id) : favs.add(id); renderCars(); }
  if (t.dataset.act) {
    const c = cars[+t.dataset.act]; addOrder((mode === 'buy' ? 'Заявка на покупку: ' : 'Бронь аренды: ') + c.name);
    toast(mode === 'buy' ? `Заявка на ${c.name} принята. Менеджер позвонит сегодня.` : `${c.name} забронирован. Стоимость в калькуляторе ниже.`);
    if (mode === 'rent') { $('#rc').value = c.id; calc(); }
  }
});
$('#favBtn').onclick = () => go('favs');
$('#theme').onclick = () => { const r = document.documentElement, dark = (r.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark'; r.dataset.theme = dark ? 'light' : 'dark'; };
$('#brands').innerHTML = brands.map(b => `<button data-brand="${b}">${b}</button>`).join('');

/* Search panel: live count like Encar */
const bodies = ['Любой', 'Седан', 'SUV', 'Электро', 'Спорт', 'Хэтчбек', 'Пикап'];
const SV = [['Диагностика', 8000], ['Замена масла', 14000], ['Тормоза', 32000], ['Шиномонтаж', 12000], ['Кондиционер', 18000], ['Кузов и покраска', 90000]];
const PC = ['Все', 'Масла и фильтры', 'Тормоза', 'Подвеска', 'Шины', 'Электрика', 'Кузов и оптика', 'Двигатель'];
const brandOpts = ['Все марки', ...brands];
const TABS = {
  buy:   ['Купить', [['Марка', brandOpts], ['Кузов', bodies], ['Цена', ['любая', 'до 15 млн ₸', 'до 25 млн ₸']]]],
  rent:  ['Аренда', [['Марка', brandOpts], ['Кузов', bodies], ['Срок', ['1–3 дня', 'неделя', 'месяц']]]],
  sell:  ['Продать', [['Состояние', ['Отличное', 'Хорошее', 'Требует ремонта']], ['Срочность', ['Не спешу', 'За неделю', 'Сегодня']]]],
  svc:   ['Сервис', [['Что сделать', SV.map(s => s[0])], ['Когда', ['Сегодня', 'Завтра', 'На выходных']]]],
  parts: ['Запчасти', [['Категория', PC], ['Получение', ['Доставка завтра', 'Самовывоз']]]]
};
let tab = 'buy';
function renderTabs() {
  $('#tabs').innerHTML = Object.entries(TABS).map(([k, v]) => `<button role="tab" data-tab="${k}" aria-selected="${k === tab}">${v[0]}</button>`).join('');
  $('#form').innerHTML = TABS[tab][1].map((f, i) => `<label>${f[0]}<select id="f${i}">${f[1].map(v => `<option>${v}</option>`).join('')}</select></label>`).join('') + '<button class="btn" id="go">Продолжить</button>';
  const go = { buy: 'Найти авто', rent: 'Показать свободные', sell: 'Оценить за минуту', svc: 'Записаться', parts: 'Найти запчасти' }[tab]; $('#go').textContent = go;
  if (tab === 'buy' || tab === 'rent') { $('#f0').value = F.brand || 'Все марки'; $('#f1').value = F.cat === 'Все' ? 'Любой' : F.cat; renderCars(); }
  $('#go').onclick = () => {
    const v = $('#f0').value;
    if (tab === 'buy' || tab === 'rent') { if (tab === 'rent') { $('#rd').value = { '1–3 дня': 3, 'неделя': 7, 'месяц': 30 }[$('#f2').value]; calc(); } jump('#catalog'); }
    if (tab === 'sell') jump('#sell');
    if (tab === 'svc') { svcSel.add(SV.findIndex(s => s[0] === v)); renderSvc(); jump('#service'); }
    if (tab === 'parts') { pcat = v; renderParts(); jump('#parts'); }
  };
}
$('#tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) location.hash = { buy: 'buy', rent: 'rent', sell: 'sell', svc: 'service', parts: 'parts' }[b.dataset.tab]; };
$('#form').addEventListener('input', () => {
  if (tab !== 'buy' && tab !== 'rent') return;
  mode = tab; F.brand = $('#f0').value === 'Все марки' ? '' : $('#f0').value; F.cat = $('#f1').value === 'Любой' ? 'Все' : $('#f1').value;
  if (tab === 'buy') F.max = { 'любая': 60, 'до 15 млн ₸': 15, 'до 25 млн ₸': 25 }[$('#f2').value];
  syncSide(); renderCars();
});

/* Quiz */
const Q = [['Для чего вам машина?', ['Город и работа', 'Семья и поездки', 'Драйв']], ['Какой бюджет?', ['до 15 млн ₸', 'до 25 млн ₸', 'без ограничений']], ['Какой двигатель?', ['Электро', 'Бензин', 'Не важно']]];
let ans = [];
function renderQuiz() {
  const box = $('#quizBox');
  if (ans.length < 3) {
    const [q, o] = Q[ans.length];
    box.innerHTML = `<div class="prog"><i style="width:${ans.length / 3 * 100}%"></i></div><h3>${q}</h3><div class="opts">${o.map((x, i) => `<button class="opt" data-q="${i}">${x}</button>`).join('')}</div>`;
    return;
  }
  const use = [['Седан', 'Электро', 'Хэтчбек'], ['SUV', 'Пикап'], ['Спорт']][ans[0]], max = [15e6, 25e6, 1e12][ans[1]], f = ans[2];
  const best = cars.filter(c => c.price <= max).map(c => ({ c, s: (use.includes(c.cat) ? 2 : 0) + (f === 0 ? (c.cat === 'Электро' ? 2 : -2) : f === 1 ? (c.cat === 'Электро' ? -1 : 1) : 0) }))
    .sort((a, b) => b.s - a.s || a.c.price - b.c.price)[0].c;
  box.innerHTML = `<div class="prog"><i style="width:100%"></i></div><h3>Вам подойдёт ${esc(best.name)}</h3><div class="qres">${row(best)}</div><div class="opts"><button class="opt" id="redo">Пройти заново</button></div>`;
}
$('#quizBox').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.q) { ans.push(+b.dataset.q); renderQuiz(); }
  if (b.id === 'redo') { ans = []; renderQuiz(); }
});

/* Calculators */
function rentOptions() {
  const rc = $('#rc'), v = rc.value;
  rc.innerHTML = cars.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  if (v) rc.value = v;
  calc();
}
function calc() {
  const price = +$('#cp').value * 1e6, d = +$('#cd').value, n = +$('#cn').value, r = .18 / 12;
  const loan = price * (1 - d / 100), m = loan * r / (1 - Math.pow(1 + r, -n));
  $('#cpv').textContent = mln(price); $('#cdv').textContent = d + '%';
  $('#cm').textContent = fmt(m) + ' в месяц'; $('#co').textContent = 'Переплата за весь срок: ' + fmt(m * n - loan);
  const c = cars[+$('#rc').value] || cars[0], days = +$('#rd').value, disc = days >= 14 ? .15 : days >= 7 ? .1 : 0;
  $('#rdv').textContent = days; $('#rt').textContent = fmt(c.rent * days * (1 - disc) + ($('#ri').checked ? 3000 * days : 0));
  $('#ro').textContent = disc ? `Скидка за срок: ${disc * 100}%` : 'От 7 дней скидка 10%, от 14 дней 15%';
}
$('#calc').addEventListener('input', calc);

/* Service */
const svcSel = new Set();
function renderSvc() {
  $('#svc').innerHTML = SV.map((s, i) => `<button class="item" data-svc="${i}" aria-pressed="${svcSel.has(i)}"><span>${s[0]}</span><span class="pp">${fmt(s[1])}<i></i></span></button>`).join('');
  $('#st').textContent = 'от ' + fmt([...svcSel].reduce((a, i) => a + SV[i][1], 0));
}
$('#svc').onclick = e => { const b = e.target.closest('[data-svc]'); if (!b) return; const i = +b.dataset.svc; svcSel.has(i) ? svcSel.delete(i) : svcSel.add(i); renderSvc(); };
$('#sd').min = new Date().toISOString().slice(0, 10);
$('#book').onclick = () => {
  if (!svcSel.size) return toast('Выберите хотя бы одну работу');
  if (!$('#sd').value) return toast('Выберите дату визита');
  addOrder('Запись в сервис: ' + [...svcSel].map(i => SV[i][0]).join(', '));
  toast('Записали на ' + $('#sd').value.split('-').reverse().join('.') + '. Мастер позвонит и подтвердит время.');
};

/* Parts */
const PARTS = [
  ['Масла и фильтры', 'Моторное масло 5W-30, 4 л', 'Camry, Tucson, Sportage', 14500], ['Масла и фильтры', 'Масляный фильтр', 'Camry, RX 350', 3200],
  ['Тормоза', 'Передние колодки', 'Tucson, Sportage', 16800], ['Тормоза', 'Тормозные диски, пара', 'Camry, RX 350', 42000],
  ['Подвеска', 'Амортизатор передний', 'Tucson', 28000], ['Шины', 'Зимняя шина R18, 1 шт.', 'Любая марка', 46000],
  ['Электрика', 'Аккумулятор 70 Ач', 'Camry, Tucson, Sportage', 52000], ['Электрика', 'Комплект свечей', 'BMW, Porsche', 22000],
  ['Масла и фильтры', 'Воздушный фильтр', 'Golf, Octavia, Mazda CX-5', 4800], ['Масла и фильтры', 'Салонный фильтр', 'Mercedes C, Audi A6, Volvo XC60', 5600], ['Масла и фильтры', 'Топливный фильтр', 'Land Cruiser Prado, F-150', 9200],
  ['Тормоза', 'Тормозная жидкость DOT4', 'Любая марка', 3500], ['Тормоза', 'Колодки задние', 'Camry, Mazda CX-5, X-Trail', 14200], ['Тормоза', 'Колодки передние премиум', 'Mercedes C, Audi A6', 28500],
  ['Подвеска', 'Стойка стабилизатора', 'Golf, Octavia, Kia Rio', 6100], ['Подвеска', 'Пружина передняя', 'X-Trail, Mazda CX-5', 17800], ['Подвеска', 'Шаровая опора', 'Land Cruiser Prado, L200', 12400],
  ['Шины', 'Летняя шина R17, 1 шт.', 'Любая марка', 38000], ['Шины', 'Всесезонная шина R16, 1 шт.', 'Golf, Octavia, Kia Rio', 29000], ['Шины', 'Комплект дисков R18', 'Tucson, Sportage', 190000],
  ['Электрика', 'Лампы H7, пара', 'Любая марка', 6500], ['Электрика', 'Генератор', 'Camry, Land Cruiser Prado', 98000], ['Электрика', 'Зарядный кабель Type 2', 'Tesla, BYD, Ioniq 5', 74000],
  ['Кузов и оптика', 'Фара передняя', 'Camry', 85000], ['Кузов и оптика', 'Зеркало боковое', 'Golf, Octavia', 24000], ['Кузов и оптика', 'Бампер передний', 'Kia Rio', 52000], ['Кузов и оптика', 'Дворники, комплект', 'Любая марка', 7200],
  ['Двигатель', 'Ремень ГРМ, комплект', 'Golf, Octavia', 46000], ['Двигатель', 'Свечи зажигания, 4 шт.', 'Mazda CX-5, X-Trail', 15500], ['Двигатель', 'Радиатор', 'Camry, Lexus RX 350', 78000], ['Двигатель', 'Помпа', 'Mercedes C, Audi A6', 41000]
];
let pcat = 'Все';
function renderParts() {
  const q = $('#pq').value.trim().toLowerCase();
  $('#pchips').innerHTML = PC.map(k => `<button data-pc="${k}" aria-pressed="${k === pcat}">${k}</button>`).join('');
  const l = PARTS.map((p, i) => ({ p, i })).filter(({ p }) => (pcat === 'Все' || p[0] === pcat) && (p[1] + ' ' + p[2]).toLowerCase().includes(q));
  $('#plist').innerHTML = l.length ? l.map(({ p, i }) => `<div class="item"><div>${p[1]}<small>Подходит: ${p[2]}</small></div><div class="pp">${fmt(p[3])}<button class="btn k" data-part="${i}">В корзину</button></div></div>`).join('')
    : '<p class="lead" style="padding-top:20px">Ничего не нашли. Попробуйте название модели или другую категорию.</p>';
}
$('#parts').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.pc) { pcat = b.dataset.pc; renderParts(); }
  if (b.dataset.part) { cart.push(PARTS[+b.dataset.part]); $('#cc').textContent = cart.length; toast('Добавлено: ' + PARTS[+b.dataset.part][1]); }
});
$('#pq').oninput = renderParts;
$('#cartBtn').onclick = () => openCart();

/* Sell: estimate and publish to catalog */
for (let y = 2026; y >= 2008; y--) $('#sy').insertAdjacentHTML('beforeend', `<option>${y}</option>`);
$('#sy').value = 2019;
const estimate = () => 15e6 * Math.pow(.88, 2026 - +$('#sy').value) * (1 - Math.min(+$('#sk').value || 0, 300000) / 600000) * [1, .92, .75][$('#sc').selectedIndex];
function showEstimate() { const v = estimate(); $('#se').textContent = (v * .95 / 1e6).toFixed(1).replace('.', ',') + '–' + mln(v * 1.05); }
$('#sell').addEventListener('input', showEstimate);
$('#pub').onclick = () => {
  const name = $('#sn').value.trim();
  if (!name) return toast('Укажите марку и модель');
  const price = Math.round(estimate() / 1e4) * 1e4, colors = ['#C26B2E', '#4B7F52', '#6A4C93', '#2E86AB'];
  cars.unshift({ id: 0, name: name + ' (ваше объявление)', t: 'sedan', cat: 'Седан', year: +$('#sy').value, km: +$('#sk').value || 0, price, rent: Math.round(price * .0027 / 1000) * 1000, color: colors[Math.floor(Math.random() * 4)], fuel: 'бензин', own: true, img: photo }); photo = ''; $('#sprev').hidden = true; $('#sf').value = '';
  cars.forEach((c, i) => c.id = i); favs.clear();
  Object.assign(F, DEF); mode = 'buy'; syncSide(); renderCars(); jump('#catalog'); addOrder('Объявление опубликовано: ' + name); toast('Объявление опубликовано в каталоге');
};

addEventListener('scroll', () => { $('#bar').style.width = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) * 100 + '%'; }, { passive: true });

/* Accounts and separate pages */
let user = null;
let token = localStorage.getItem('tyaga-token') || '';
try { user = JSON.parse(localStorage.getItem('tyaga-user')); } catch (e) {}
if (!user || !user.name) user = null;
const PUBLIC = ['home', 'signup'], APP = ['buy', 'rent', 'match', 'calc', 'service', 'parts', 'sell', 'favs', 'profile'];
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
function route() {
  let h = location.hash.slice(1) || 'home';
  const anchor = h === 'features' || h === 'how';
  if (anchor || ![...PUBLIC, ...APP].includes(h)) h = 'home';
  if (APP.includes(h) && !user) { h = 'signup'; toast('Сначала создайте аккаунт или войдите'); }
  if (h === 'signup' && user) h = 'buy';
  document.querySelectorAll('.view').forEach(v => v.hidden = !v.dataset.v.split(' ').includes(h));
  const photoForPage = { signup:'sedan', buy:'sedan', rent:'suv', match:'sport', calc:'electric', service:'suv', parts:'hatch', sell:'pickup', favs:'sport', profile:'sedan' };
  const activeView = [...document.querySelectorAll('.view')].find(v => v.dataset.v.split(' ').includes(h));
  if (h !== 'home' && activeView && photoForPage[h]) {
    let banner = activeView.querySelector('.page-car-photo');
    if (!banner) { banner = document.createElement('div'); banner.className = 'page-car-photo'; activeView.prepend(banner); }
    banner.style.backgroundImage = `linear-gradient(90deg,rgba(10,12,16,.82),rgba(10,12,16,.12)),url('/images/cars/${photoForPage[h]}.png')`;
    banner.setAttribute('role','img'); banner.setAttribute('aria-label','Фотография автомобиля');
  }
  $('#navPub').hidden = $('#toolsPub').hidden = !!user;
  $('#navApp').hidden = $('#toolsApp').hidden = !user;
  document.querySelectorAll('#navApp a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + h ? 'page' : 'false'));
  document.querySelectorAll('.cta-main').forEach(a => { a.textContent = user ? 'Открыть каталог' : 'Создать аккаунт'; a.setAttribute('href', user ? '#buy' : '#signup'); });
  if (h === 'buy' || h === 'rent') { mode = h; tab = h; renderTabs(); }
  if (h === 'favs') renderFavs();
  if (h === 'profile') renderProfile();
  if (anchor) document.getElementById(location.hash.slice(1)).scrollIntoView(); else scrollTo(0, 0);
}
function renderFavs() {
  $('#favList').innerHTML = favs.size ? '<div style="border-top:1px solid var(--line)">' + [...favs].map(i => row(cars[i])).join('') + '</div>'
    : '<p class="lead">Пока пусто. Откройте каталог и нажмите ♡ на понравившейся машине.</p><a class="btn" href="#buy" style="display:inline-block;text-decoration:none">Открыть каталог</a>';
}
async function renderProfile() {
  if (!user) return;
  $('#pname').textContent = user.name; $('#pmail').textContent = user.email;
  try {
    const response=await fetch('/api/orders',{headers:{Authorization:`Bearer ${token}`}});
    if(response.ok){const result=await response.json();orders.splice(0,orders.length,...result.items.map(o=>({x:o.description,t:new Date(o.created_at).toLocaleString('ru-RU')})));}
  } catch (error) { console.info('История пока недоступна.'); }
  $('#phist').innerHTML = orders.length ? orders.map(o => `<div class="item"><span>${esc(o.x)}</span><small>${o.t}</small></div>`).join('') : '<p class="lead" style="margin:0">Заявок пока нет. Они появятся здесь после первой заявки, записи или заказа.</p>';
  $('#pstat').innerHTML = [['В избранном', favs.size], ['В корзине запчастей', cart.length], ['Ваших объявлений', cars.filter(c => c.own).length]].map(([k, v]) => `<div class="item"><span>${k}</span><b>${v}</b></div>`).join('');
  if (user.role === 'admin') $('#pstat').insertAdjacentHTML('beforeend', '<div class="item"><a href="/admin.html">Открыть панель администратора</a></div>');
}
let authMode = 'up';
function setAuth(m) {
  authMode = m;
  document.querySelectorAll('[data-auth]').forEach(b => b.setAttribute('aria-selected', b.dataset.auth === m));
  $('#nameRow').hidden = $('#agreeRow').hidden = m === 'in';
  $('#asubmit').textContent = m === 'up' ? 'Создать аккаунт' : 'Войти'; $('#aerr').textContent = '';
}
$('#authTabs').onclick = e => { const b = e.target.closest('[data-auth]'); if (b) setAuth(b.dataset.auth); };
$('#authForm').addEventListener('submit', async e => {
  e.preventDefault();
  const n = $('#an').value.trim(), m = $('#ae').value.trim(), p = $('#ap').value;
  let err = '';
  if (authMode === 'up' && n.length < 2) err = 'Введите имя, не короче двух букв';
  else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) err = 'Проверьте почту, она должна выглядеть как name@mail.com';
  else if (p.length < 6) err = 'Пароль должен быть не короче 6 символов';
  else if (authMode === 'up' && !$('#ag').checked) err = 'Подтвердите согласие с условиями';
  $('#aerr').textContent = err; if (err) return;
  try {
    const response = await fetch(`/api/auth/${authMode === 'up' ? 'register' : 'login'}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(authMode === 'up' ? { name: n, email: m, password: p } : { email: m, password: p }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Не удалось войти');
    user = result.user; token = result.token;
    localStorage.setItem('tyaga-token', token); localStorage.setItem('tyaga-user', JSON.stringify(user));
  } catch (error) { $('#aerr').textContent = error.message.includes('Failed to fetch') ? 'Сервер недоступен. Запустите приложение через Docker Compose.' : error.message; return; }
  $('#ap').value = ''; go('buy'); toast('Добро пожаловать, ' + user.name);
});
$('#signinBtn').onclick = () => { setAuth('in'); go('signup'); };
$('#signupBtn').onclick = () => { setAuth('up'); go('signup'); };
$('#meBtn').onclick = () => go('profile');
$('#logout').onclick = () => { user = null; token = ''; try { localStorage.removeItem('tyaga-user'); localStorage.removeItem('tyaga-token'); } catch (x) {} toast('Вы вышли из аккаунта'); go('home'); };

renderTabs(); renderCars(); renderQuiz(); renderSvc(); renderParts(); showEstimate();
/* History of requests, own photos, car card and cart */
const orders = [];
async function addOrder(x) {
  orders.unshift({ x, t: new Date().toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }) });
  if (!token) return;
  const type = x.startsWith('Заявка на покупку') ? 'purchase' : x.startsWith('Бронь аренды') ? 'rent' : x.startsWith('Запись в сервис') ? 'service' : x.startsWith('Объявление') ? 'sale' : x.startsWith('Тест-драйв') ? 'test-drive' : 'parts';
  try { const response = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ type, description: x }) }); if (!response.ok) { const result = await response.json(); throw new Error(result.error || 'Ошибка'); } }
  catch (error) { toast('Заявку не удалось сохранить: ' + error.message); }
}
let photo = '';
$('#sf').onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    const im = new Image();
    im.onload = () => { const k = Math.min(1, 800 / im.width), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); photo = c.toDataURL('image/jpeg', .8); $('#sprev').src = photo; $('#sprev').hidden = false; };
    im.onerror = () => toast('Не удалось открыть файл. Выберите фото JPG или PNG.');
    im.src = r.result;
  };
  r.readAsDataURL(f);
};
$('#cq').oninput = renderCars;
const dlg = $('#dlg');
const show = () => { if (!dlg.open) dlg.showModal(); };
dlg.addEventListener('click', e => {
  const rm = e.target.closest('[data-rm]');
  if (rm) { cart.splice(+rm.dataset.rm, 1); $('#cc').textContent = cart.length; openCart(); return; }
  if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
});
function openCar(id) {
  const c = cars[id];
  const pic = c.img ? `<img src="${c.img}" alt="${esc(c.name)}" style="display:block;width:100%;aspect-ratio:16/9;object-fit:cover">` : `<div class="pic">${carSVG(c.t, c.color)}</div>`;
  const specs = [['Год', c.year], ['Пробег', num(c.km) + ' км'], ['Кузов', c.cat], ['Топливо', c.fuel], ['Цена', fmt(c.price)], ['Платёж', fmt(monthly(c.price)) + '/мес.'], ['Аренда', fmt(c.rent) + '/сут.'], ['Проверка', '120 пунктов']];
  $('#dbody').innerHTML = `${pic}<div class="dbody"><h3 style="margin:0;font:600 26px Inter,sans-serif">${esc(c.name)}</h3><div class="specs">${specs.map(s => `<div><span>${s[0]}</span><b>${s[1]}</b></div>`).join('')}</div><div class="f"><label>Дата тест-драйва<input type="date" id="td" min="${new Date().toISOString().slice(0, 10)}"></label><button class="btn" id="tdGo">Записаться на тест-драйв</button></div></div>`;
  $('#tdGo').onclick = () => { if (!$('#td').value) return toast('Выберите дату тест-драйва'); addOrder('Тест-драйв: ' + c.name + ', ' + $('#td').value.split('-').reverse().join('.')); dlg.close(); toast('Записали на тест-драйв'); };
  show();
}
document.addEventListener('click', e => { if (e.target.closest('button,a,input,select,label')) return; const r = e.target.closest('.rw'); if (r) openCar(+r.dataset.id); });
function openCart() {
  const sum = cart.reduce((a, p) => a + p[3], 0);
  const items = cart.map((p, i) => `<div class="item"><span>${p[1]}</span><span class="pp">${fmt(p[3])}<button class="btn k" data-rm="${i}">Убрать</button></span></div>`).join('');
  $('#dbody').innerHTML = `<div class="dbody"><h3 style="margin:0;font:600 26px Inter,sans-serif">Корзина</h3>${cart.length ? items + `<div class="out">${fmt(sum)}</div><div><button class="btn" id="co2">Оформить заказ</button></div>` : '<p class="lead" style="margin:0">Корзина пуста. Добавьте детали в разделе «Запчасти».</p>'}</div>`;
  if (cart.length) $('#co2').onclick = () => { addOrder('Заказ запчастей на ' + fmt(sum) + ', ' + cart.length + ' шт.'); cart.length = 0; $('#cc').textContent = 0; dlg.close(); toast('Заказ оформлен. Курьер позвонит заранее.'); };
  show();
}

async function loadCatalogFromApi() {
  try {
    const response = await fetch('/api/cars?limit=50&sort=newest');
    if (!response.ok) return;
    const result = await response.json();
    if (!Array.isArray(result.items) || !result.items.length) return;
    const types = { 'Седан':'sedan', 'Электро':'sedan', 'SUV':'suv', 'Спорт':'sport', 'Хэтчбек':'hatch', 'Пикап':'pickup' };
    const colors = ['#AEB6C2','#3C5A8A','#E8EAEE','#2B2F36','#7A2432'];
    cars.splice(0, cars.length, ...result.items.map((c,i)=>({ id:c.id, name:c.name, t:types[c.category]||'sedan', cat:c.category, year:c.year, km:c.mileage, price:Number(c.price), rent:Number(c.rent_price), color:colors[i%colors.length], fuel:c.fuel, img:`/images/cars/${c.category==='Электро'?'electric':(types[c.category]||'sedan')}.png` })));
    syncSide(); renderCars();
  } catch (error) { console.info('API каталога пока недоступен; используется демонстрационный список.'); }
}
setAuth('up'); route(); addEventListener('hashchange', route); loadCatalogFromApi();
