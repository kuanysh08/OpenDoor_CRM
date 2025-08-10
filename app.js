
const SCREENS = {};
const $ = (s,e=document)=>e.querySelector(s);
const $$ = (s,e=document)=>Array.from(e.querySelectorAll(s));
const money = n => new Intl.NumberFormat('ru-RU').format(n)+' ₸';

// Persistence
const db = {
  load(key, fallback){ try{ return JSON.parse(localStorage.getItem(key)) ?? fallback; }catch(e){ return fallback; } },
  save(key, val){ localStorage.setItem(key, JSON.stringify(val)); }
};

let deals = db.load('deals', [
  { id:'DL-001', client:'Айжан Н.', phone:'+7 777 000 11 22', amount:420000, stage:'КП/Накладная', source:'Instagram', mgr:'Даурен' },
  { id:'DL-002', client:'Талгат К.', phone:'+7 705 222 33 44', amount:980000, stage:'Оплата', source:'2ГИС', mgr:'Айнур' },
  { id:'DL-003', client:'Ирина П.', phone:'+7 747 555 77 88', amount:250000, stage:'Доставка', source:'Рекомендация', mgr:'Даурен' },
]);

let clients = db.load('clients', [
  { name:'Айжан Н.', phone:'+7 777 000 11 22', source:'Instagram' },
  { name:'Талгат К.', phone:'+7 705 222 33 44', source:'2ГИС' },
  { name:'Ирина П.', phone:'+7 747 555 77 88', source:'Рекомендация' },
]);

function saveAll(){ db.save('deals', deals); db.save('clients', clients); }

function stageBadge(stage){ return `<span class="badge">${stage}</span>`; }

SCREENS.pipeline = () => {
  const el = document.createElement('div');
  const info = document.createElement('div'); info.className='kb'; info.textContent='Воронка продаж: Лид → Контакт → Консультация → КП/Накладная → Оплата → Доставка → Установка'; el.appendChild(info);

  deals.forEach(d=>{
    const card = document.createElement('div'); card.className='card';
    card.innerHTML = `
      <div class="row" style="justify-content:space-between">
        <div><h3>${d.client}</h3><div class="kb">${d.phone} • Источник: ${d.source}</div></div>
        ${stageBadge(d.stage)}
      </div>
      <div class="row" style="margin-top:8px">
        <div class="stage">Сумма: ${money(d.amount)}</div>
        <span class="kb">ID: ${d.id}</span>
      </div>
      <div class="row" style="margin-top:8px">
        <button class="btn" data-open>Открыть</button>
        <button class="btn" data-next>Следующий этап</button>
      </div>`;
    card.querySelector('[data-open]').onclick = ()=> show('deal', d);
    card.querySelector('[data-next]').onclick = ()=>{
      const stages = ['Лид','Контакт','Консультация','КП/Накладная','Оплата','Доставка','Установка'];
      const idx = stages.indexOf(d.stage);
      d.stage = stages[Math.min(idx+1, stages.length-1)];
      saveAll(); show('pipeline');
    };
    el.appendChild(card);
  });
  return el;
};

SCREENS.deal = (deal = deals[0]) => {
  const el = document.createElement('div');
  el.innerHTML = `
    <div class="card">
      <div class="row" style="justify-content:space-between">
        <h3>${deal.client}</h3> ${stageBadge(deal.stage)}
      </div>
      <div class="kb">${deal.phone} • Источник: ${deal.source} • ID: ${deal.id}</div>
      <div class="row" style="margin-top:8px; gap:10px">
        <button class="btn primary" id="btnKP">📄 КП</button>
        <button class="btn" id="btnInvoice">📜 Счёт</button>
        <button class="btn" id="btnNakl">📝 Накладная</button>
      </div>
    </div>
    <div class="card">
      <h3>Товары</h3>
      <table class="table">
        <thead><tr><th>Название</th><th>Кол-во</th><th>Цена</th><th>Сумма</th></tr></thead>
        <tbody id="items">
          <tr><td>Дверь ARNAU Classic 80</td><td>2</td><td>75 000 ₸</td><td>150 000 ₸</td></tr>
          <tr><td>Ламинат Oak 33 класс</td><td>20 м²</td><td>6 500 ₸</td><td>130 000 ₸</td></tr>
        </tbody>
      </table>
      <div class="row" style="justify-content:flex-end; margin-top:8px;"><strong>Итого: ${money(deal.amount)}</strong></div>
      <div class="row" style="margin-top:8px; gap:10px">
        <button class="btn">📦 Резерв</button>
        <a class="btn" target="_blank" href="https://wa.me/?text=Здравствуйте!%20Ваше%20КП%20готово.">💬 WhatsApp</a>
      </div>
    </div>
    <div class="card">
      <h3>Задачи</h3>
      <div class="grid2">
        <div>
          <label class="kb">Тип</label>
          <select id="taskType" class="input"><option>Доставка</option><option>Установка</option></select>
        </div>
        <div>
          <label class="kb">Когда</label>
          <input id="taskWhen" type="datetime-local" class="input">
        </div>
      </div>
      <label class="kb">Комментарий</label>
      <textarea id="taskNote" rows="2" class="input" placeholder="Что сделать?"></textarea>
      <div class="row" style="margin-top:8px; gap:10px;">
        <button class="btn primary" id="createTask">Создать задачу и напомнить</button>
      </div>
    </div>
  `;
  el.querySelector('#btnKP').onclick = ()=> openDoc('kp', deal);
  el.querySelector('#btnInvoice').onclick = ()=> openDoc('invoice', deal);
  el.querySelector('#btnNakl').onclick = ()=> openDoc('nakl', deal);
  el.querySelector('#createTask').onclick = ()=>{
    alert('Задача создана. Напоминание отправьте через WhatsApp из карточки сделки.');
  };
  return el;
};

SCREENS.clients = () => {
  const el = document.createElement('div');
  const search = document.createElement('input'); search.className='input'; search.placeholder='Поиск клиента...'; el.appendChild(search);
  clients.forEach(c => {
    const card = document.createElement('div'); card.className='card';
    card.innerHTML = `<h3>${c.name}</h3><div class="kb">${c.phone} • Источник: ${c.source}</div>`;
    el.appendChild(card);
  });
  return el;
};

SCREENS.docs = () => {
  const el = document.createElement('div');
  [['Коммерческое предложение','docs/kp-template.html'],['Счёт','docs/invoice-template.html'],['Накладная','docs/nakladnaya-template.html']]
  .forEach(([t,href])=>{
    const a = document.createElement('a'); a.href=href; a.target='_blank'; a.className='card';
    a.innerHTML = `<h3>${t}</h3><div class="kb">Открыть шаблон</div>`;
    el.appendChild(a);
  });
  return el;
};

SCREENS.warehouse = () => {
  const el = document.createElement('div');
  const card = document.createElement('div'); card.className='card';
  card.innerHTML = `
    <h3>Склады</h3>
    <table class="table">
      <thead><tr><th>Склад</th><th>Адрес</th><th>Статус</th></tr></thead>
      <tbody>
        <tr><td>Главный</td><td>Тараз, Промзона 1</td><td>Доступен</td></tr>
        <tr><td>Склад №2</td><td>Алматы, ул. Жандосова 10</td><td>Доступен</td></tr>
        <tr><td>Склад №3</td><td>Шымкент, Индустр. 5</td><td>Доступен</td></tr>
      </tbody>
    </table>`;
  el.appendChild(card); return el;
};

SCREENS.tasks = () => {
  const el = document.createElement('div');
  const card = document.createElement('div'); card.className='card';
  card.innerHTML = `
    <h3>Задачи</h3>
    <table class="table">
      <thead><tr><th>Тип</th><th>Клиент</th><th>Когда</th><th>Статус</th></tr></thead>
      <tbody>
        <tr><td>Доставка</td><td>Айжан Н.</td><td>Завтра 14:00</td><td><span class="badge">Назначено</span></td></tr>
        <tr><td>Установка</td><td>Талгат К.</td><td>Пт 10:00</td><td><span class="badge">В работе</span></td></tr>
      </tbody>
    </table>`;
  el.appendChild(card); return el;
};

SCREENS.reports = () => {
  const el = document.createElement('div');
  el.innerHTML = `
    <div class="card">
      <h3>Конверсия по воронке</h3>
      <div class="kb">Лид → Контакт → Консультация → КП/Накладная → Оплата → Доставка → Установка</div>
      <div class="row" style="gap:8px; margin-top:8px">
        <span class="badge">Лид: 120</span>
        <span class="badge">Контакт: 85</span>
        <span class="badge">КП: 60</span>
        <span class="badge">Оплата: 35</span>
      </div>
    </div>
    <div class="card">
      <h3>Продажи и маржа</h3>
      <div class="kb">Июль</div>
      <div class="row" style="gap:12px; margin-top:8px">
        <div class="stage">Выручка: 12 450 000 ₸</div>
        <div class="stage">Маржа: 3 250 000 ₸</div>
      </div>
    </div>`;
  return el;
};

SCREENS.settings = () => {
  const el = document.createElement('div');
  el.innerHTML = `
    <div class="card">
      <h3>Сотрудники и роли</h3>
      <div class="kb">Владелец, Менеджер, Склад, Бухгалтер, Доставщик</div>
      <button class="btn">Управление доступами</button>
    </div>
    <div class="card">
      <h3>Шаблоны WhatsApp</h3>
      <label class="kb">Шаблон напоминания</label>
      <textarea class="input" rows="2">Здравствуйте! Напоминаем: доставка {{date}} в {{time}}. Адрес: {{address}}.</textarea>
    </div>`;
  return el;
};

function render(screen='pipeline', data=null){
  const root = document.getElementById('app'); root.innerHTML = ''; root.appendChild(SCREENS[screen](data));
}
function show(screen, data){ render(screen, data); }

// Routing
$$('.navbar button').forEach(btn=> btn.onclick = () => {
  $$('.navbar button').forEach(b=> b.classList.remove('active'));
  btn.classList.add('active'); show(btn.dataset.screen);
});

// Quick add deal
const sheet = $('#sheet');
$('#fab').onclick = $('#quickAdd').onclick = () => {
  sheet.classList.remove('hidden'); sheet.setAttribute('aria-hidden','false');
};
$('#saveDeal').onclick = () => {
  const id = 'DL-' + String(Date.now()).slice(-6);
  const d = {
    id,
    client: $('#newClient').value || 'Клиент',
    phone: $('#newPhone').value || '',
    amount: Number($('#newAmount').value || 0),
    stage: 'Лид',
    source: $('#newSource').value || 'Instagram',
    mgr: '—'
  };
  deals.unshift(d); saveAll();
  sheet.classList.add('hidden'); sheet.setAttribute('aria-hidden','true');
  show('pipeline');
};
sheet.addEventListener('click', (e)=>{ if(e.target.id==='sheet') { sheet.classList.add('hidden'); sheet.setAttribute('aria-hidden','true'); } });

// Docs
function openDoc(type, deal){
  const url = type==='kp' ? 'docs/kp-template.html' : type==='invoice' ? 'docs/invoice-template.html' : 'docs/nakladnaya-template.html';
  window.open(url, '_blank');
}

// Install hint for iOS
(function(){
  const hint = document.getElementById('installHint');
  const btn = document.getElementById('dismissInstall');
  if(hint && btn){
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    if(!isStandalone) hint.hidden = false;
    btn.onclick = ()=> hint.hidden = true;
  }
})();

// SW
if('serviceWorker' in navigator){
  window.addEventListener('load', ()=> navigator.serviceWorker.register('sw.js'));
}

render();
