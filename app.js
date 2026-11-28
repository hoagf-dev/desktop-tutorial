/* ====== Tiệm Bánh Ngọt - dùng chung cho mọi trang (HTML + CSS + JS, lưu dữ liệu bằng localStorage) ====== */
const DB = {
  get(k, d) { try { const v = localStorage.getItem('cs_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) {
    try { localStorage.setItem('cs_' + k, JSON.stringify(v)); return true; }
    catch (e) { toast('Bộ nhớ trình duyệt đã đầy, hãy dùng ảnh nhỏ hơn.'); return false; }
  }
};

const DEFAULT_SETTINGS = {
  shopName: 'Tiệm Bánh Ngọt',
  phone: '0900 000 000',
  address: 'Số 1, Đường Ngọt Ngào, Hà Nội',
  bank: 'Vietcombank',
  bankNumber: '0000000000',
  bankHolder: 'NGUYEN VAN A',
  shipFee: 15000,
  freeShipFrom: 500000
};

(function seed() {
  if (!DB.get('products')) {
    DB.set('products', [{
      id: 'p1', name: 'Bánh kem dâu tươi', category: 'Bánh kem', price: 350000,
      desc: 'Cốt bánh bông lan mềm mịn, kem tươi béo nhẹ và dâu tây tươi phủ trên mặt. Size 18cm, phù hợp 4–6 người.',
      color: '#ff8fb1', img: '', hot: true, isNew: true, available: true
    }]);
  }
  const st = DB.get('settings');
  if (!st) DB.set('settings', DEFAULT_SETTINGS);
  else if (st.shopName === 'Tiệm Bánh Ngọt Mây') { st.shopName = DEFAULT_SETTINGS.shopName; DB.set('settings', st); } // đổi tên cũ
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); // xin trình duyệt không tự xoá dữ liệu
  if (!DB.get('users')) {
    DB.set('users', [{ id: 'u_admin', role: 'admin', name: 'Chủ tiệm', username: 'admin', phone: '', password: 'admin123' }]);
  }
  if (!DB.get('orders')) DB.set('orders', []);
})();

const getSettings = () => Object.assign({}, DEFAULT_SETTINGS, DB.get('settings', {}));
const getProducts = () => DB.get('products', []);
const getUsers = () => DB.get('users', []);
const getOrders = () => DB.get('orders', []);

/* ---------- tiện ích ---------- */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function toast(msg) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------- ảnh bánh mặc định (SVG) ---------- */
function cakeSVG(c) {
  c = c || '#ff8fb1';
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="100" cy="178" rx="84" ry="10" fill="rgba(90,50,30,.15)"/>
  <ellipse cx="100" cy="170" rx="88" ry="12" fill="#fff"/>
  <rect x="30" y="112" width="140" height="58" rx="12" fill="#f4c98a"/>
  <rect x="30" y="138" width="140" height="9" fill="#fff6ea"/>
  <path d="M28 116 C28 92 50 84 70 84 H130 C150 84 172 92 172 116 V122 q-10 14 -20 0 q-10 20 -22 0 q-10 14 -20 0 q-10 20 -22 0 q-10 14 -20 0 q-10 14 -20 0 q-10 20 -20 0 Z" fill="${c}"/>
  <path d="M50 96 q20 -10 40 -6" stroke="#fff" stroke-opacity=".5" stroke-width="5" fill="none" stroke-linecap="round"/>
  <g fill="#e63950"><path d="M60 84 q-12 -2 -10 -14 q10 -6 20 0 q2 12 -10 14z"/><path d="M100 82 q-12 -2 -10 -14 q10 -6 20 0 q2 12 -10 14z"/><path d="M140 84 q-12 -2 -10 -14 q10 -6 20 0 q2 12 -10 14z"/></g>
  <g fill="#fff" fill-opacity=".8"><circle cx="58" cy="74" r="1.3"/><circle cx="62" cy="78" r="1.3"/><circle cx="98" cy="72" r="1.3"/><circle cx="102" cy="76" r="1.3"/><circle cx="138" cy="74" r="1.3"/><circle cx="142" cy="78" r="1.3"/></g>
  <g fill="#3fae6a"><path d="M55 66 q5 -6 10 0 q-5 2 -10 0z"/><path d="M95 64 q5 -6 10 0 q-5 2 -10 0z"/><path d="M135 66 q5 -6 10 0 q-5 2 -10 0z"/></g>
  <rect x="97" y="46" width="6" height="22" rx="3" fill="#7cc4ff"/><path d="M100 34 q6 8 0 12 q-6 -4 0 -12z" fill="#ffb02e"/>
  </svg>`;
}
const productImg = p => p.img ? `<img src="${esc(p.img)}" alt="${esc(p.name)}" onerror="this.outerHTML=cakeSVG('${esc(p.color)}')">` : cakeSVG(p.color);

/* ---------- phiên đăng nhập ---------- */
const getUser = () => { const id = DB.get('session'); return id ? getUsers().find(u => u.id === id) || null : null; };
function logout() { localStorage.removeItem('cs_session'); location.href = 'index.html'; }

/* ---------- giỏ hàng ---------- */
const getCart = () => DB.get('cart', []);
const setCart = c => DB.set('cart', c);
const cartCount = () => getCart().reduce((s, i) => s + i.qty, 0);
function addToCart(id, qty) {
  qty = Math.max(1, parseInt(qty) || 1);
  const p = getProducts().find(x => x.id === id);
  if (!p || p.available === false) return toast('Sản phẩm tạm hết hàng');
  const cart = getCart(); const it = cart.find(i => i.id === id);
  if (it) it.qty = Math.min(99, it.qty + qty); else cart.push({ id, qty });
  setCart(cart); updateBadge();
  toast(`Đã thêm ${qty} "${p.name}" vào giỏ 🛒`);
}
function updateBadge() {
  const b = document.getElementById('cartBadge'); if (!b) return;
  const n = cartCount(); b.textContent = n; b.style.display = n ? 'grid' : 'none';
}

/* ---------- header / footer ---------- */
function renderChrome(active) {
  const s = getSettings(), u = getUser();
  const nav = (href, key, label) => `<a href="${href}" class="${active === key ? 'active' : ''}">${label}</a>`;
  let right;
  if (u) {
    right = `<span class="hello">Chào, ${esc(u.name.split(' ').slice(-1)[0])} 🍰</span>` +
      (u.role === 'admin' ? nav('admin.html', 'admin', '⚙️ Quản trị') : nav('orders.html', 'orders', '📦 Đơn của tôi')) +
      `<button class="lnk" onclick="logout()">Đăng xuất</button>`;
  } else right = `<a href="login.html" class="btn-login">Đăng nhập</a>`;
  document.getElementById('hdr').innerHTML = `
  <div class="topbar">🎂 Bánh làm tươi mỗi ngày · Đặt bánh kem trước 1 ngày · Hotline ${esc(s.phone)}</div>
  <div class="nav"><div class="container">
    <a class="logo" href="index.html"><span class="ic">🧁</span>${esc(s.shopName)}</a>
    <div class="links">
      ${nav('index.html', 'home', 'Trang chủ')}
      ${nav('index.html#products', 'products', 'Sản phẩm')}
      <a href="cart.html" class="${active === 'cart' ? 'active' : ''}">🛒 Giỏ hàng<span class="badge" id="cartBadge" style="display:none">0</span></a>
      ${right}
    </div>
  </div></div>`;
  const f = document.getElementById('ftr');
  if (f) f.innerHTML = `<footer><div class="container">
    <div class="cols">
      <div><div class="logo" style="color:#ffc2d8">🧁 ${esc(s.shopName)}</div><p style="margin-top:8px">Mỗi chiếc bánh là một lời chúc ngọt ngào. Làm từ nguyên liệu tươi, giao tận nơi.</p></div>
      <div><h4>Liên hệ</h4><p>📞 ${esc(s.phone)}</p><p>📍 ${esc(s.address)}</p></div>
      <div><h4>Thanh toán</h4><p>💵 Tiền mặt khi nhận hàng</p><p>🏦 Chuyển khoản ngân hàng</p></div>
    </div>
    <div class="copy">© ${new Date().getFullYear()} ${esc(s.shopName)} — Made with 💖</div>
  </div></footer>`;
  updateBadge();
}

/* ---------- hiệu ứng chuyển trang (kem phủ) ---------- */
(function () {
  const ov = document.createElement('div'); ov.id = 'pt'; ov.innerHTML = '<span>🧁</span>';
  const mount = () => {
    document.body.appendChild(ov);
    let flag = false; try { flag = sessionStorage.getItem('cs_pt') === '1'; sessionStorage.removeItem('cs_pt'); } catch (e) {}
    if (flag) { // đến từ chuyển trang: bắt đầu ở trạng thái phủ kín rồi kéo xuống
      ov.classList.add('noanim', 'cover'); void ov.offsetWidth; ov.classList.remove('noanim');
      requestAnimationFrame(() => requestAnimationFrame(() => { ov.classList.remove('cover'); ov.classList.add('leave'); }));
      setTimeout(() => { ov.classList.add('noanim'); ov.classList.remove('leave'); void ov.offsetWidth; ov.classList.remove('noanim'); }, 700);
    }
  };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  window.navTo = function (url) {
    ov.classList.remove('leave'); ov.classList.add('cover');
    try { sessionStorage.setItem('cs_pt', '1'); } catch (e) {}
    setTimeout(() => { location.href = url; }, 480);
  };
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    if (a.protocol !== location.protocol || !/\.html$/i.test(a.pathname)) return;
    if (a.pathname === location.pathname && a.hash) return;
    e.preventDefault(); navTo(a.href);
  });
  window.addEventListener('pageshow', e => { if (e.persisted) { ov.className = ''; } });
})();

/* pháo giấy mừng đặt hàng */
function confetti() {
  const em = ['🍓', '🧁', '🎂', '🍰', '🍬', '✨', '🎉', '🍩'];
  for (let i = 0; i < 28; i++) {
    const s = document.createElement('span'); s.className = 'confetti'; s.textContent = em[i % em.length];
    s.style.left = Math.random() * 100 + 'vw'; s.style.animationDuration = 2.2 + Math.random() * 2 + 's'; s.style.animationDelay = Math.random() * .6 + 's';
    document.body.appendChild(s); setTimeout(() => s.remove(), 5200);
  }
}
