/* Tasty Bites - shared script */
(function () {
  'use strict';
  var WA = '27712345678';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; };
  var store = {
    get: function (k, f) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? f : v; } catch (e) { return f; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  function wa(text) { window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(text), '_blank', 'noopener'); }
  function starsHtml(n) { return '<i class="fa-solid fa-star"></i>'.repeat(n) + '<i class="fa-regular fa-star"></i>'.repeat(5 - n); }
  function money(n) { return 'R' + n.toFixed(2); }

  /* ---------- Header ---------- */
  var header = $('.site-header');
  var toggle = $('.nav-toggle');
  var nav = $('.main-nav');
  var toTop = $('.to-top');
  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 40);
    if (toTop) toTop.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      header.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', open);
      toggle.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
      document.body.style.overflow = open ? 'hidden' : '';
    });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () {
      nav.classList.remove('open'); header.classList.remove('menu-open'); document.body.style.overflow = '';
      toggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
    }); });
  }
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12 });
    reveals.forEach(function (r) { io.observe(r); });
  } else reveals.forEach(function (r) { r.classList.add('in'); });

  /* ---------- Reservation forms (book a table -> WhatsApp) ---------- */
  function fillTimes(sel) {
    if (!sel || sel.options.length > 1) return;
    for (var h = 9; h < 18; h++) ['00', '30'].forEach(function (m) {
      var v = (h < 10 ? '0' : '') + h + ':' + m, o = document.createElement('option'); o.value = o.textContent = v; sel.appendChild(o);
    });
  }
  var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  var todayStr = today.toISOString().slice(0, 10);
  $$('input[type=date]').forEach(function (d) { d.min = todayStr; });
  $$('select[data-times]').forEach(fillTimes);

  function isWeekend(str) { var d = new Date(str + 'T12:00:00').getDay(); return d === 0 || d === 6; }
  function niceDate(str) { return new Date(str + 'T12:00:00').toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }

  // quick bar on the home page just scrolls to the full form with values copied across
  var quick = $('#quickBook');
  if (quick) quick.addEventListener('submit', function (e) {
    e.preventDefault();
    var full = $('#reserveForm');
    ['date', 'time', 'guests'].forEach(function (k) {
      var from = $('[name=' + k + ']', quick), to = full && $('[name=' + k + ']', full);
      if (from && to && from.value) to.value = from.value;
    });
    var target = $('#reserve'); if (target) target.scrollIntoView({ behavior: 'smooth' });
    var nm = full && $('[name=name]', full); if (nm) setTimeout(function () { nm.focus({ preventScroll: true }); }, 600);
  });

  var reserve = $('#reserveForm');
  if (reserve) reserve.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = reserve.elements, err = $('.form-error', reserve);
    err.textContent = '';
    if (!f.date.value) { err.textContent = 'Please choose a date.'; return; }
    if (isWeekend(f.date.value)) { err.textContent = 'We are open Monday to Friday. Please pick a weekday, or message us about weekends.'; return; }
    if (!f.time.value) { err.textContent = 'Please choose a time.'; return; }
    wa('TABLE BOOKING REQUEST\n\nName: ' + f.name.value.trim() + '\nPhone: ' + f.phone.value.trim() +
      '\nDate: ' + niceDate(f.date.value) + '\nTime: ' + f.time.value + '\nGuests: ' + f.guests.value +
      (f.notes.value.trim() ? '\nNotes: ' + f.notes.value.trim() : ''));
    err.style.color = '#397500'; err.textContent = 'Thanks! WhatsApp has opened with your request. Send it and we will confirm.';
  });

  var ev = $('#eventForm');
  if (ev) ev.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = ev.elements;
    wa('EVENT / CATERING ENQUIRY\n\nName: ' + f.name.value.trim() + '\nPhone: ' + f.phone.value.trim() +
      '\nEvent type: ' + f.type.value + '\nDate: ' + (f.date.value ? niceDate(f.date.value) : 'Not decided') +
      '\nGuests: ' + f.guests.value + (f.notes.value.trim() ? '\nDetails: ' + f.notes.value.trim() : ''));
  });

  var contact = $('#contactForm');
  if (contact) contact.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = contact.elements;
    wa('MESSAGE FROM WEBSITE\n\nName: ' + f.name.value.trim() + '\nEmail: ' + f.email.value.trim() + '\n\n' + f.message.value.trim());
    $('#result').textContent = 'Thank you for contacting us! WhatsApp has opened with your message.';
    contact.reset();
  });

  /* ---------- Gallery lightbox ---------- */
  var lb = $('.lightbox');
  if (lb) {
    var lbImg = $('img', lb);
    $$('.gallery button').forEach(function (b) { b.addEventListener('click', function () {
      lbImg.src = b.dataset.full; lbImg.alt = b.dataset.alt || ''; lb.classList.add('open');
    }); });
    lb.addEventListener('click', function () { lb.classList.remove('open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.classList.remove('open'); });
  }

  /* ---------- Reviews (saved in this browser) ---------- */
  var rf = $('#reviewForm');
  if (rf) {
    var stars = $$('.star-rating i'), selected = 0;
    var labels = { 1: 'Poor', 2: 'Fair', 3: 'Good', 4: 'Very good', 5: 'Excellent' };
    var rtext = $('#ratingText'), box = $('#reviewsContainer');
    function paint(n, hover) { stars.forEach(function (s) {
      var on = +s.dataset.value <= n;
      s.className = (on ? 'fa-solid' : 'fa-regular') + ' fa-star' + (on ? (hover ? ' hover' : ' active') : '');
    }); }
    stars.forEach(function (s) {
      s.setAttribute('tabindex', '0'); s.setAttribute('role', 'button'); s.setAttribute('aria-label', s.dataset.value + ' star');
      s.addEventListener('click', function () { selected = +s.dataset.value; paint(selected); rtext.textContent = labels[selected]; rtext.style.color = ''; });
      s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); s.click(); } });
      s.addEventListener('mouseenter', function () { paint(+s.dataset.value, true); });
      s.addEventListener('mouseleave', function () { paint(selected); });
    });
    $('#reviewText').addEventListener('input', function () { $('#charCount').textContent = this.value.length; });
    function render() {
      var list = store.get('reviews', []);
      var avg = list.length ? list.reduce(function (a, r) { return a + r.rating; }, 0) / list.length : 0;
      $('.average-score').textContent = avg.toFixed(1);
      $('.review-count').textContent = '(' + list.length + ' review' + (list.length === 1 ? '' : 's') + ')';
      var full = Math.round(avg);
      $('.stars-display span').innerHTML = starsHtml(full);
      box.innerHTML = list.length ? list.map(function (r) {
        return '<div class="review-card"><div class="review-header"><h4>' + esc(r.name) + '</h4><span class="review-stars">' +
          starsHtml(r.rating) + '</span></div><p class="review-text">' + esc(r.text) +
          '</p><small class="review-meta">' + esc(r.date) + '</small></div>';
      }).join('') : '<div class="empty-reviews"><i class="fa-regular fa-comment-dots"></i><p>No reviews yet. Be the first to share your experience!</p></div>';
    }
    rf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!selected) { rtext.textContent = 'Please select a rating'; rtext.style.color = '#c0392b'; return; }
      var list = store.get('reviews', []);
      list.unshift({ name: $('#customerName').value.trim(), rating: selected, text: $('#reviewText').value.trim(),
        date: new Date().toLocaleDateString('en-ZA', { year: 'numeric', month: 'long', day: 'numeric' }) });
      store.set('reviews', list);
      rf.reset(); selected = 0; paint(0); rtext.textContent = 'Select a rating'; $('#charCount').textContent = '0';
      render();
      var ok = $('#successMessage'); ok.classList.add('show'); setTimeout(function () { ok.classList.remove('show'); }, 3500);
    });
    render();
  }

  /* ---------- Menu + cart ---------- */
  var grid = $('#menuItemsGrid');
  if (!grid) return;
  var menu = {
    burgers: [
      ['Classic Beef Burger', 'Grilled beef patty with lettuce, tomato, and special sauce', 85, 'burger.jpg'],
      ['Cheese Burger', 'Classic beef with melted cheddar cheese', 95, 'burger.jpg'],
      ['Bacon Burger', 'Beef patty topped with crispy bacon and BBQ sauce', 105, 'BaconBurger.jpg'],
      ['Chicken Burger', 'Grilled chicken breast with mayo and fresh veggies', 90, 'ChickenBurger.jpg'],
      ['Veggie Burger', 'Plant-based patty with avocado and roasted peppers', 80, 'veggieBurger.jpg']],
    pizzas: [
      ['Margherita Pizza', 'Classic tomato, mozzarella, and fresh basil', 120, 'MargheritaPizza.jpg'],
      ['Pepperoni Pizza', 'Loaded with pepperoni and extra cheese', 140, 'pizza.jpg'],
      ['BBQ Chicken Pizza', 'Grilled chicken, BBQ sauce, and red onions', 150, 'bbq_chicken.jpg'],
      ['Veggie Supreme', 'Bell peppers, mushrooms, olives, and spinach', 130, 'pngtree-veggie.jpg']],
    chicken: [
      ['Grilled Chicken & Chips', 'Juicy grilled chicken with golden fries', 99, 'Grilled-Chicken-Chips.jpg'],
      ['Fried Chicken (6 pcs)', 'Crispy fried chicken with dipping sauce', 110, 'FriedChicken.jpg'],
      ['Chicken Wings (10 pcs)', 'Spicy or mild wings with blue cheese dip', 95, 'Wings.jpg'],
      ['Chicken Wrap', 'Grilled chicken, lettuce, and garlic sauce in a tortilla', 75, 'chicken.jpg']],
    pies: [
      ['Steak & Ale Pie', 'Tender beef in rich ale gravy', 65, 'pie.jpg'],
      ['Chicken & Mushroom Pie', 'Creamy chicken with mushrooms', 60, 'Chicken-and-Mushroom-Pie.jpg'],
      ['Lamb & Rosemary Pie', 'Slow-cooked lamb with fresh rosemary', 70, 'Lamb-and-rosemary-pie.jpg'],
      ['Vegetable Pie', 'Seasonal vegetables in a savory sauce', 55, 'Vegetable-Pie.jpg']],
    drinks: [
      ['Coca-Cola', 'Classic cola (can)', 25, 'cocal-can.jpg'],
      ['Sprite', 'Lemon-lime soda (can)', 25, 'Sprite(can).jpg'],
      ['Fruit Juice', 'Fresh orange or apple juice', 35, 'Natural_Juice-Can.jpg'],
      ['Milkshake', 'Chocolate, vanilla, or strawberry', 45, 'milkshake.jpg'],
      ['Coffee', 'Freshly brewed hot coffee', 30, 'coffee.jpg']]
  };
  var cans = ['cocal-can.jpg', 'Sprite(can).jpg', 'Natural_Juice-Can.jpg'];
  var titles = { all: 'All Menu Items', burgers: 'Burgers', pizzas: 'Pizzas', chicken: 'Chicken', pies: 'Pies', drinks: 'Drinks' };
  var items = [];
  Object.keys(menu).forEach(function (c) { menu[c].forEach(function (m) { items.push({ id: items.length, cat: c, name: m[0], desc: m[1], price: m[2], img: m[3], fit: cans.indexOf(m[3]) > -1 }); }); });

  var cat = 'all', cart = store.get('cart', []).filter(function (c) { return items.some(function (i) { return i.id === c.id; }); });
  var search = $('#searchInput'), title = $('#categoryTitle');

  function renderMenu() {
    var q = search.value.trim().toLowerCase();
    var list = items.filter(function (i) { return (cat === 'all' || i.cat === cat) && (!q || (i.name + ' ' + i.desc).toLowerCase().indexOf(q) > -1); });
    title.textContent = titles[cat];
    grid.innerHTML = list.length ? list.map(function (i) {
      return '<article class="menu-item-card"><img class="item-image' + (i.fit ? ' contain' : '') + '" src="' + i.img + '" alt="' + esc(i.name) + '" loading="lazy">' +
        '<div class="body"><div class="item-head"><h3 class="item-name">' + esc(i.name) + '</h3><span class="item-price">R' + i.price + '</span></div>' +
        '<p class="item-desc">' + esc(i.desc) + '</p><div class="item-actions"><button class="btn btn-sm btn-add" data-add="' + i.id + '"><i class="fa-solid fa-plus"></i> Add</button>' +
        '<button class="btn-details" data-info="' + i.id + '" aria-label="Details for ' + esc(i.name) + '"><i class="fa-regular fa-eye"></i></button></div></div></article>';
    }).join('') : '<div class="empty-menu"><i class="fa-regular fa-face-frown"></i><p>No items found. Try a different search.</p></div>';
  }
  $$('.category-card').forEach(function (c) { c.addEventListener('click', function () {
    $$('.category-card').forEach(function (x) { x.classList.remove('active'); }); c.classList.add('active');
    cat = c.dataset.category; search.placeholder = cat === 'all' ? 'Search the menu...' : 'Search ' + titles[cat].toLowerCase() + '...'; renderMenu();
  }); });
  search.addEventListener('input', renderMenu);

  var drawer = $('.drawer'), overlay = $('.drawer-overlay'), fab = $('.cart-fab');
  function openDrawer(o) { drawer.classList.toggle('open', o); overlay.classList.toggle('open', o); }
  fab.addEventListener('click', function () { openDrawer(true); });
  overlay.addEventListener('click', function () { openDrawer(false); });
  $('.drawer-head button').addEventListener('click', function () { openDrawer(false); });
  function total() { return cart.reduce(function (a, c) { var i = items[c.id]; return a + i.price * c.qty; }, 0); }
  function renderCart() {
    store.set('cart', cart);
    var n = cart.reduce(function (a, c) { return a + c.qty; }, 0);
    $('.cart-count').textContent = n; fab.classList.toggle('show', n > 0);
    $('#orderItems').innerHTML = cart.length ? cart.map(function (c) {
      var i = items[c.id];
      return '<div class="order-item"><span class="nm">' + esc(i.name) + '</span><span class="qty"><button data-dec="' + c.id + '" aria-label="Less">&minus;</button><span>' + c.qty +
        '</span><button data-inc="' + c.id + '" aria-label="More">+</button></span><span><strong>' + money(i.price * c.qty) +
        '</strong> <button class="remove-item" data-rm="' + c.id + '" aria-label="Remove">&times;</button></span></div>';
    }).join('') : '<p class="empty-order">No items added yet</p>';
    $('#orderTotal').textContent = total().toFixed(2);
  }
  function change(id, d) {
    var c = cart.filter(function (x) { return x.id === id; })[0];
    if (!c && d > 0) cart.push({ id: id, qty: 1 }); else if (c) { c.qty += d; if (c.qty <= 0) cart = cart.filter(function (x) { return x !== c; }); }
    renderCart();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add],[data-inc],[data-dec],[data-rm],[data-info]'); if (!b) return;
    if (b.dataset.add != null) { change(+b.dataset.add, 1); fab.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }], 300); }
    else if (b.dataset.inc != null) change(+b.dataset.inc, 1);
    else if (b.dataset.dec != null) change(+b.dataset.dec, -1);
    else if (b.dataset.rm != null) { cart = cart.filter(function (x) { return x.id !== +b.dataset.rm; }); renderCart(); }
    else if (b.dataset.info != null) {
      var i = items[+b.dataset.info], m = $('.modal');
      $('img', m).src = i.img; $('img', m).alt = i.name; $('h3', m).textContent = i.name; $('.price', m).textContent = 'R' + i.price; $('.d', m).textContent = i.desc;
      $('.btn', m).onclick = function () { change(i.id, 1); m.classList.remove('open'); };
      m.classList.add('open');
    }
  });
  $('.modal').addEventListener('click', function (e) { if (e.target === this || e.target.closest('.close')) this.classList.remove('open'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { $('.modal').classList.remove('open'); openDrawer(false); } });

  var mode = $('#deliveryOption'), addr = $('#address');
  mode.addEventListener('change', function () { addr.style.display = mode.value === 'delivery' ? '' : 'none'; });
  $('#clearBtn').addEventListener('click', function () { if (cart.length && confirm('Clear your whole order?')) { cart = []; renderCart(); } });
  $('#sendOrder').addEventListener('click', function () {
    var name = $('#name').value.trim(), phone = $('#phone').value.trim(), a = addr.value.trim();
    if (!cart.length) return alert('Please add items to your order first.');
    if (!name) { $('#name').focus(); return alert('Please enter your full name.'); }
    if (phone.replace(/\D/g, '').length < 10) { $('#phone').focus(); return alert('Please enter a valid phone number (minimum 10 digits).'); }
    if (mode.value === 'delivery' && !a) { addr.focus(); return alert('Please enter your delivery address.'); }
    var lines = cart.map(function (c) { var i = items[c.id]; return i.name + ' x' + c.qty + ' - ' + money(i.price * c.qty); }).join('\n');
    wa('NEW ORDER\n\nName: ' + name + '\nPhone: ' + phone + '\n' + (mode.value === 'delivery' ? 'Delivery address: ' + a : 'Collection') + '\n\nItems:\n' + lines + '\n\nTotal: ' + money(total()));
  });
  renderMenu(); renderCart();
})();
