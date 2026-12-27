const localKey = 'red-lantern-v1';
const collections = ['menuItems', 'stock', 'orders', 'stockMovements'];
let data = { menuItems: {}, stock: {}, orders: {}, stockMovements: {} };
let db, fs, auth, session;
function localData() {
  return (
    JSON.parse(localStorage.getItem(localKey)) || {
      menuItems: menuSeed,
      stock: stockSeed,
      orders: {},
      stockMovements: {},
    }
  );
}
async function connect() {
  if (!firebaseConfig) {
    data = localData();
    window.addEventListener('storage', () => {
      data = localData();
      render();
    });
    return render();
  }
  const url = 'https://www.gstatic.com/firebasejs/11.10.0/';
  const { initializeApp } = await import(url + 'firebase-app.js');
  fs = await import(url + 'firebase-firestore.js');
  auth = await import(url + 'firebase-auth.js');
  const app = initializeApp(firebaseConfig);
  db = fs.getFirestore(app);
  session = auth.getAuth(app);
  auth.onAuthStateChanged(session, (user) => {
    if (!user) return login();
    const ready = new Set();
    for (const key of collections) {
      fs.onSnapshot(
        fs.collection(db, key),
        (snap) => {
          data[key] = Object.fromEntries(snap.docs.map((doc) => [doc.id, doc.data()]));
          ready.add(key);
          if (ready.size === collections.length) render();
        },
        (error) => notify(error.message, true),
      );
    }
  });
}
async function transact(work) {
  if (db)
    return fs.runTransaction(db, async (tx) =>
      work({
        get: async (key, id) => (await tx.get(fs.doc(db, key, id))).data(),
        set: (key, id, value) => tx.set(fs.doc(db, key, id), value),
      }),
    );
  const commit = async () => {
    const draft = structuredClone(localData());
    await work({ get: (key, id) => draft[key][id], set: (key, id, v) => (draft[key][id] = v) });
    localStorage.setItem(localKey, JSON.stringify(draft));
    data = draft;
  };
  if (navigator.locks) return navigator.locks.request(localKey, commit);
  return commit();
}
function loadData() {
  return transact(async (tx) => {
    const missing = [];
    for (const [key, seed] of [
      ['stock', stockSeed],
      ['menuItems', menuSeed],
    ]) {
      for (const [id, value] of Object.entries(seed)) {
        if (!(await tx.get(key, id))) missing.push([key, id, value]);
      }
    }
    for (const entry of missing) tx.set(...entry);
  });
}
function newId() {
  // randomUUID is unavailable over HTTP on a LAN address.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}
function createOrder(cart) {
  const items = Object.entries(cart).map(([id, quantity]) => {
    const { name, price, recipe } = data.menuItems[id];
    return { id, name, price, recipe, quantity };
  });
  if (!items.length) throw Error('Choose a dish first.');
  const id = newId();
  return transact((tx) =>
    tx.set('orders', id, { items, status: 'New', createdAt: Date.now(), completedAt: null }),
  );
}
function changeStock(tx, id, item, change, reason) {
  tx.set('stock', id, { ...item, quantity: item.quantity + change });
  tx.set('stockMovements', newId(), {
    ingredient: id,
    change,
    reason,
    createdAt: Date.now(),
  });
}
function deliver(id, amount) {
  if (!Number.isSafeInteger(amount) || amount < 1) throw Error('Enter a positive whole quantity.');
  return transact(async (tx) => changeStock(tx, id, await tx.get('stock', id), amount, 'Delivery'));
}
function advance(id, expected) {
  return transact(async (tx) => {
    const order = await tx.get('orders', id);
    if (order.status !== expected || expected === 'Ready') throw Error('Order already updated.');
    if (expected === 'Preparing') {
      tx.set('orders', id, { ...order, status: 'Ready', completedAt: Date.now() });
      return;
    }
    const needed = {};
    for (const item of order.items) {
      for (const [key, qty] of Object.entries(item.recipe))
        needed[key] = (needed[key] || 0) + qty * item.quantity;
    }
    const changes = [];
    for (const [key, qty] of Object.entries(needed)) {
      const item = await tx.get('stock', key);
      if (!item || item.quantity < qty)
        throw Error(
          `Not enough ${item?.name || key}. Need ${qty}, available ${item?.quantity || 0} ${item?.unit || ''}.`,
        );
      changes.push([key, item, -qty]);
    }
    for (const change of changes) changeStock(tx, ...change, `Order ${id}`);
    tx.set('orders', id, { ...order, status: 'Preparing' });
  });
}
