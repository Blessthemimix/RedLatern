const $ = (selector) => document.querySelector(selector);
const themeButton = $('#theme');
function updateThemeButton() {
  const dark = document.documentElement.dataset.theme === 'dark';
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
}
updateThemeButton();
themeButton.addEventListener('click', () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  updateThemeButton();
  localStorage.setItem('red-lantern-theme', root.dataset.theme);
});
const modal = $('dialog');
let page = 'Menu',
  category = 'All',
  query = '',
  cart = {},
  busy = false,
  timer;
const money = (n) => '$' + n.toFixed(2);
const time = (n) =>
  new Date(n).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
const low = () => Object.entries(data.stock).filter(([, s]) => s.quantity < s.minLevel);
const icons = {
  Menu: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  Kitchen: 'M2 18h20M4 16a8 8 0 0 1 16 0M12 8V5M10 5h4M5 21h14',
  Stock: 'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5M12 12v10M8 4l9 5',
  Reports: 'M4 3v18h17M9 16v-5m5 5V5m5 11V8',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  load: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  ticket: 'M5 3h14v18l-4-2-3 2-3-2-4 2zM9 8h6m-6 4h6',
};
const icon = (name) =>
  `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[name]}"/></svg>`;
function notify(text, error = false) {
  const toast = $('#toast');
  toast.textContent = text;
  toast.className = error ? 'error' : '';
  toast.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (toast.hidden = true), error ? 9000 : 3200);
}
function login() {
  $('main').innerHTML =
    `<form id="login" class="panel"><h1>Staff sign in</h1><input type="email" name="email" placeholder="Email" required><input type="password" name="password" placeholder="Password" required><button class="primary">Sign in</button></form>`;
}
function render() {
  const active = Object.values(data.orders).filter((o) => o.status !== 'Ready').length;
  $('nav').innerHTML = ['Menu', 'Kitchen', 'Stock', 'Reports']
    .map(
      (p) =>
        `<button data-page="${p}" class="${p === page ? 'active' : ''}">${icon(p)}${p}${p === 'Kitchen' && active ? ` <b>${active}</b>` : ''}</button>`,
    )
    .join('');
  $('#tools').innerHTML =
    `${db ? '<button id="logout">Sign out</button>' : '<span>Local demo</span>'}<button id="load" class="outline">${icon('load')} Load data</button>`;
  $('#warning').innerHTML = low().length
    ? `<button data-page="Stock">Low stock: ${low()
        .map(([, s]) => s.name)
        .join(', ')} →</button>`
    : '';
  const focused = document.activeElement.id === 'search';
  const cursor = focused ? $('#search').selectionStart : 0;
  $('main').innerHTML = { Menu: menu, Kitchen: kitchen, Stock: stock, Reports: reports }[page]();
  if ($('#search')) {
    $('#search').value = query;
    if (focused) {
      $('#search').focus();
      $('#search').setSelectionRange(cursor, cursor);
    }
  }
}
function menu() {
  const categories = [
    'All',
    ...new Set(
      Object.values(data.menuItems)
        .sort((a, b) => a.number - b.number)
        .map((d) => d.category),
    ),
  ];
  return `<div class="layout"><section><div class="row"><h1>Our menu</h1><label>${icon('search')}<input type="search" id="search" placeholder="Search dishes" aria-label="Search dishes"></label></div>
    <p class="intro">${restaurant}</p><div class="filters">${categories.map((c) => `<button data-category="${c}" class="${category === c ? 'selected' : ''}">${c}</button>`).join('')}</div>
    <div id="grid">${cards()}</div></section><aside class="panel">${ticket()}</aside></div>`;
}
function cards() {
  if (!Object.keys(data.menuItems).length) return '<p>Click Load data to set up the menu and stock.</p>';
  return (
    Object.entries(data.menuItems)
      .sort(([, a], [, b]) => a.number - b.number)
      .filter(
        ([, d]) =>
          (category === 'All' || category === d.category) &&
          `${d.name} ${d.zh}`.toLowerCase().includes(query.trim().toLowerCase()),
      )
      .map(
        ([id, d]) => `
    <article><button class="art" data-recipe="${id}" aria-label="View ${d.name} recipe"><span lang="zh">${d.zh}</span><small>红<br>灯</small><img src="${d.photoPath}" alt="" loading="lazy" onerror="this.remove()"></button>
    <div class="body"><div class="meta">${d.category}<span>${icon('clock')} ${d.prepTime} min</span></div>
    <button class="title" data-recipe="${id}">${d.name}</button><p>${d.description}</p>
    <div class="row"><strong>${money(d.price)}</strong><button class="add" data-plus="${id}" aria-label="Add ${d.name}">+</button></div></div></article>`,
      )
      .join('') || '<p>No matching dishes.</p>'
  );
}
function ticket() {
  const rows = Object.entries(cart);
  let total = 0;
  const lines = rows
    .map(([id, q]) => {
      const d = data.menuItems[id];
      total += d.price * q;
      return `<div class="line"><div class="row"><b>${d.name}</b>${money(d.price * q)}</div><div class="step"><button data-minus="${id}" aria-label="Remove one ${d.name}">−</button>${q}<button data-plus="${id}" aria-label="Add one ${d.name}">+</button></div></div>`;
    })
    .join('');
  return `${rows.length ? `<button id="jump">View order · ${money(total)}</button>` : ''}<div class="row"><h2>Current order</h2><button id="clear" ${rows.length ? '' : 'disabled'}>Clear</button></div>
    ${lines || `<div class="empty">${icon('ticket')}<b>Your order is empty</b><p>Tap + on a dish to add it here.</p></div>`}
    <div class="row total">Total <strong>${money(total)}</strong></div><button id="send" class="primary" ${rows.length ? '' : 'disabled'}>Send to kitchen →</button>`;
}
function recipe(id) {
  const d = data.menuItems[id];
  modal.innerHTML = `<div class="row"><h2>${d.name}</h2><button data-close>✕</button></div><p>${d.description}</p><h3>Recipe · 1 portion · ${d.prepTime} min</h3>${Object.entries(
    d.recipe,
  )
    .map(
      ([key, q]) =>
        `<div class="row line">${data.stock[key]?.name || key}<b>${q} ${data.stock[key]?.unit || ''}</b></div>`,
    )
    .join('')}<button class="primary" data-plus="${id}">Add to order · ${money(d.price)}</button>`;
  modal.showModal();
}
function kitchen() {
  const orders = Object.entries(data.orders).sort(([, a], [, b]) => b.createdAt - a.createdAt);
  return `<h1>Kitchen</h1><div class="columns">${['New', 'Preparing', 'Ready']
    .map((status) => {
      const list = orders.filter(([, o]) => o.status === status);
      return `<section><h2>${status} · ${list.length}</h2>${list.map(([id, o]) => `<div class="panel"><b>#${id.slice(0, 6).toUpperCase()}</b><p>Received ${time(o.createdAt)}</p>${o.items.map((i) => `<div class="line">${i.quantity} × ${i.name}</div>`).join('')}${o.completedAt ? `<p>Completed ${time(o.completedAt)}</p>` : `<button class="primary" data-advance="${id}" data-status="${status}">${status === 'New' ? 'Start preparing' : 'Mark ready'}</button>`}</div>`).join('') || '<p>No orders</p>'}</section>`;
    })
    .join('')}</div>`;
}
function stock() {
  const list = Object.entries(data.stock).sort(([, a], [, b]) => a.name.localeCompare(b.name));
  return `<h1>Stock</h1><div class="panel scroll"><table><thead><tr><th>Ingredient</th><th>On hand</th><th>Minimum</th><th>Storage</th><th>Delivery</th></tr></thead><tbody>${list.map(([id, s]) => `<tr class="${s.quantity < s.minLevel ? 'low' : ''}"><td>${s.name}</td><td>${s.quantity} ${s.unit}</td><td>${s.minLevel} ${s.unit}</td><td>${s.storageArea}</td><td><button class="outline" data-deliver="${id}">+ Receive</button></td></tr>`).join('')}</tbody></table></div>
  <h2>Recent movements</h2><div class="panel">${
    Object.values(data.stockMovements)
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 30)
      .map(
        (m) =>
          `<div class="line row"><span>${time(m.createdAt)} · ${m.reason.slice(0, 12)}</span>${data.stock[m.ingredient]?.name}<b>${m.change > 0 ? '+' : ''}${m.change} ${data.stock[m.ingredient]?.unit}</b></div>`,
      )
      .join('') || 'No changes yet'
  }</div>`;
}
function reports() {
  const orders = Object.values(data.orders).filter((o) => o.status === 'Ready');
  const counts = {};
  for (const order of orders)
    for (const item of order.items) counts[item.name] = (counts[item.name] || 0) + item.quantity;
  return `<h1>Reports</h1><div class="columns"><section class="panel"><h2>Completed orders</h2><h1>${orders.length}</h1></section><section class="panel"><h2>Most prepared</h2>${
    Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, q]) => `<div class="line row">${name}<b>${q}</b></div>`)
      .join('') || '<p>No completed orders yet.</p>'
  }</section><section class="panel"><h2>Low stock</h2>${
    low()
      .map(([, s]) => `<div class="line row">${s.name}<b>${s.quantity} ${s.unit}</b></div>`)
      .join('') || '<p>No ingredients below minimum.</p>'
  }</section></div>`;
}
async function run(action) {
  if (busy) return;
  busy = true;
  document.body.classList.add('busy');
  try {
    await action();
    if (!$('#login')) render();
  } catch (error) {
    notify(error.message, true);
  } finally {
    busy = false;
    document.body.classList.remove('busy');
  }
}
document.addEventListener('input', (e) => {
  if (e.target.id === 'search') {
    query = e.target.value;
    $('#grid').innerHTML = cards();
  }
});
document.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn || busy) return;
  const a = btn.dataset;
  if (btn.id === 'jump') $('aside').scrollIntoView({ behavior: 'smooth' });
  if (a.page) {
    page = a.page;
    render();
    window.scrollTo(0, 0);
  }
  if (a.category) {
    category = a.category;
    render();
  }
  if (a.recipe) recipe(a.recipe);
  if ('close' in a) modal.close();
  if (a.plus || a.minus || btn.id === 'clear') {
    if (a.plus) cart[a.plus] = (cart[a.plus] || 0) + 1;
    if (a.minus && !--cart[a.minus]) delete cart[a.minus];
    if (btn.id === 'clear') cart = {};
    modal.close();
    $('aside').innerHTML = ticket();
    if (a.plus && innerWidth <= 850) notify('Added to order');
  }
  if (btn.id === 'load')
    run(async () => {
      await loadData();
      notify('Menu and stock loaded');
    });
  if (btn.id === 'logout')
    run(async () => {
      await auth.signOut(session);
      location.reload();
    });
  if (btn.id === 'send')
    run(async () => {
      await createOrder(cart);
      cart = {};
      page = 'Kitchen';
      window.scrollTo(0, 0);
      notify('Order sent');
    });
  if (a.advance) run(() => advance(a.advance, a.status));
  if (a.deliver) {
    const s = data.stock[a.deliver];
    modal.innerHTML = `<form id="delivery" data-key="${a.deliver}"><div class="row"><h2>${s.name}</h2><button type="button" data-close>✕</button></div><p>Delivery quantity (${s.unit})</p><input type="number" min="1" step="1" required name="amount" autofocus><button class="primary">Receive delivery</button></form>`;
    modal.showModal();
  }
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  if (form.id === 'login')
    run(async () => {
      await auth.signInWithEmailAndPassword(session, form.email.value, form.password.value);
    });
  if (form.id === 'delivery') {
    modal.close();
    run(async () => {
      await deliver(form.dataset.key, Number(form.amount.value));
      notify('Delivery received');
    });
  }
});
connect().catch((error) => notify(error.message, true));
