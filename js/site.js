(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], { esc, rs } = RL;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* ---- torn paper edges ---- */
  const jit = n => (Math.random() - .5) * n;
  function deckle(amp = 1.1, n = 26) { const p = []; const f = (x, y) => p.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`), a = () => Math.random() * amp;
    for (let i = 0; i <= n; i++) f(i / n * 100, a()); for (let i = 0; i <= n; i++) f(100 - a(), i / n * 100); for (let i = 0; i <= n; i++) f(100 - i / n * 100, 100 - a()); for (let i = 0; i <= n; i++) f(a(), 100 - i / n * 100); return p.join(','); }
  const side = Array.from({ length: 61 }, (_, i) => [3 + Math.sin(i / 7) * 1.4 + jit(1.5), i / 60 * 100]);
  $('.heropic').style.setProperty('--tear', side.map(([a, b]) => `${a.toFixed(2)}% ${b.toFixed(2)}%`).join(',') + ',100% 100%,100% 0%');
  $('.heropic').style.setProperty('--teartop', side.map(([a, b]) => `${b.toFixed(2)}% ${a.toFixed(2)}%`).join(',') + ',100% 100%,0% 100%');
  $('.gifting figure').style.setProperty('--deckle', deckle(.9, 34));
  for (const s of $$('.impact,.shop,.gifting,.care,footer')) { let d = 'M0 26'; for (let x = 0; x <= 1440; x += 9) d += `L${x} ${(9 + Math.sin(x / 83) * 4 + jit(7)).toFixed(1)}`;
    s.insertAdjacentHTML('afterbegin', `<svg class="torn" viewBox="0 0 1440 26" preserveAspectRatio="none" aria-hidden="true"><path fill="${getComputedStyle(s).backgroundColor === 'rgba(0, 0, 0, 0)' ? '#fbf8f1' : getComputedStyle(s).backgroundColor}" d="${d}L1440 26Z"/></svg>`); }

  /* ---- header ---- */
  const solid = () => $('#top').classList.toggle('solid', scrollY > 40); addEventListener('scroll', solid, { passive: true }); solid();
  const menu = open => { $('#nav').classList.toggle('open', open); $('#menu').setAttribute('aria-expanded', open); $('#top').classList.toggle('solid', open || scrollY > 40); };
  $('#menu').onclick = () => menu(!$('#nav').classList.contains('open')); $('#nav').onclick = () => menu(false);
  let tt; const T = $('#toast'), toast = m => { (document.querySelector('dialog[open]') || document.body).append(T); T.textContent = m; void T.offsetWidth; T.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => T.classList.remove('on'), 2600); };

  /* ---- paper calculator ---- */
  $('#pile').innerHTML = Array.from({ length: 20 }, (_, i) => `<i${i < 9 ? ' class="waste"' : ''}></i>`).join('');
  function calc() { const n = +$('#team').value, s = n * 10000; $('#teamout').textContent = n; $('#team').style.setProperty('--v', (n - 1) / 99 * 100 + '%');
    $('#sheets').textContent = s.toLocaleString('en'); $('#kg').textContent = (s * .005).toLocaleString('en') + ' kg'; $('#binned').textContent = Math.round(s * .45).toLocaleString('en');
    $$('#pile i').forEach((e, i) => e.style.height = 6 + n / 100 * 94 * (.9 + ((i * 37) % 11) / 100) + '%'); }
  $('#team').oninput = calc; calc();

  /* ---- shop ---- */
  let type = 'All'; const live = () => RL.load().products.filter(p => p.live), find = id => live().find(p => p.id === id);
  function chips() { const t = ['All', ...new Set(live().map(p => p.type))]; if (!t.includes(type)) type = 'All'; $('#chips').innerHTML = t.map(x => `<button type="button" aria-pressed="${x === type}" data-type="${esc(x)}">${esc(x)}</button>`).join(''); }
  function grid() { let l = live().filter(p => type === 'All' || p.type === type); const by = $('#sort').value; if (by !== 'featured') l.sort((a, b) => by === 'low' ? a.price - b.price : b.price - a.price);
    $('#grid').innerHTML = l.map((p, i) => `<article class="item${type === 'All' && by === 'featured' && l.length === 8 && [0, 5, 6, 7].includes(i) ? ' big' : ''}" style="--deckle:${deckle()}"><button class="shot" type="button" data-open="${esc(p.id)}" tabindex="-1" aria-hidden="true">${RL.photo(p, '')}</button><h3><button type="button" data-open="${esc(p.id)}">${esc(p.name)}</button></h3><p>${esc(p.blurb)}</p><div class="buy"><span class="price">${rs(p.price)}</span><button class="add" type="button" data-add="${esc(p.id)}" aria-label="Add ${esc(p.name)} to basket" ${p.stock > 0 ? '' : 'disabled'}>${p.stock > 0 ? 'Add to basket' : 'Sold out'}</button></div></article>`).join('') || '<p>Nothing here right now. Choose another type.</p>'; }
  $('#chips').onclick = e => { const b = e.target.closest('[data-type]'); if (b) { type = b.dataset.type; chips(); grid(); $(`#chips [aria-pressed=true]`).focus(); } };
  $('#sort').onchange = grid;
  $('#grid').onclick = e => { const o = e.target.closest('[data-open]'), a = e.target.closest('[data-add]'); if (o) show(o.dataset.open); if (a) { const p = find(a.dataset.add); if (p && add(p, p.options[0], '', 1)) fly(a.closest('.item').querySelector('img')); } };

  function fly(img) { if (calm || !img) return; const a = img.closest('.shot,.pic').getBoundingClientRect(), b = $('#cartbtn').getBoundingClientRect(), c = document.createElement('img'); c.src = img.src; c.className = 'fly'; c.alt = ''; c.style.objectPosition = img.style.objectPosition; c.style.left = a.left + a.width / 2 - 60 + 'px'; c.style.top = a.top + a.height / 2 - 60 + 'px'; document.body.append(c);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    c.animate([{ transform: 'none' }, { transform: `translate(${dx * .45}px,${dy * .6 - 70}px) scale(.7) rotate(-9deg)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(.12) rotate(12deg)`, opacity: .5 }], { duration: 750, easing: 'cubic-bezier(.4,0,.3,1)' }).onfinish = () => { c.remove(); $('#cartbtn').classList.remove('bump'); void $('#cartbtn').offsetWidth; $('#cartbtn').classList.add('bump'); }; }

  /* ---- product window ---- */
  const pd = $('#product');
  function show(id) { const p = find(id); if (!p) return; let q = 1;
    pd.innerHTML = `<button class="x" type="button" aria-label="Close">×</button><div class="pd"><div class="pic">${RL.photo(p)}</div><div class="info"><h2>${esc(p.name)}</h2><p>${esc(p.blurb)}</p><span class="price">${rs(p.price)}</span>
      <fieldset><legend>Colour or design</legend><div class="opts">${p.options.map((o, i) => `<label><input type="radio" name="opt" value="${esc(o)}" ${i ? '' : 'checked'}><span>${esc(o)}</span></label>`).join('')}</div></fieldset>
      <label class="field" for="personal">Personal message <small>(optional)</small><input id="personal" maxlength="60" placeholder="A name, date or short note"><small>We confirm the design and any extra cost with you first.</small></label>
      <div class="buy"><span class="qty"><button type="button" data-q="-1" aria-label="One fewer">−</button><b aria-live="polite">1</b><button type="button" data-q="1" aria-label="One more">+</button></span><button class="btn" id="pdadd" type="button" ${p.stock > 0 ? '' : 'disabled'}>${p.stock > 0 ? 'Add to basket' : 'Sold out'}</button></div></div></div>`;
    pd.querySelector('.x').onclick = () => pd.close();
    pd.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { q = Math.min(Math.max(1, q + +b.dataset.q), p.stock || 1); pd.querySelector('.qty b').textContent = q; });
    pd.querySelector('#pdadd').onclick = () => { if (add(p, pd.querySelector('[name=opt]:checked')?.value || '', $('#personal').value.trim(), q)) pd.close(); };
    pd.showModal(); }
  for (const d of [pd, $('#cart')]) d.addEventListener('click', e => { if (e.target === d) d.close(); });

  /* ---- basket ---- */
  const inCart = id => RL.cart().filter(l => l.id === id).reduce((s, l) => s + l.qty, 0);
  function add(p, option, personal, qty) { if (inCart(p.id) + qty > p.stock) { toast(`Only ${p.stock} of this are available`); return false; }
    const c = RL.cart(), l = c.find(x => x.id === p.id && x.option === option && x.personal === personal); if (l) l.qty += qty; else c.push({ id: p.id, option, personal, qty }); RL.saveCart(c); badge(); toast(`Added ${p.name}`); return true; }
  const lines = () => RL.cart().map((l, i) => ({ ...l, i, p: find(l.id) })).filter(l => l.p);
  const badge = () => { const n = lines().reduce((s, l) => s + l.qty, 0); $('#count').textContent = n; $('#cartbtn').setAttribute('aria-label', `Basket, ${n} item${n === 1 ? '' : 's'}`); };
  const bag = $('#cart'), sum = () => lines().reduce((s, l) => s + l.p.price * l.qty, 0);
  const shell = html => { bag.innerHTML = `<button class="x" type="button" aria-label="Close basket">×</button><div class="bag">${html}</div>`; bag.querySelector('.x').onclick = () => bag.close(); };
  function basket() { const L = lines();
    if (!L.length) { shell('<h2>Your basket is empty</h2><p>Add a notepad, a notebook or a bookmark to get started.</p><div class="buttons"><button class="btn" type="button" id="browse">Browse the shop</button></div>'); $('#browse').onclick = () => { bag.close(); location.hash = 'shop'; $('#shop').scrollIntoView(); }; return; }
    shell(`<h2>Your basket</h2>${L.map(l => `<div class="line"><span class="th">${RL.photo(l.p, '')}</span><div><strong>${esc(l.p.name)}</strong><small>${esc(l.option)}${l.personal ? '. Message: ' + esc(l.personal) : ''}</small><span class="qty"><button type="button" data-i="${l.i}" data-d="-1" aria-label="One fewer ${esc(l.p.name)}">−</button><b>${l.qty}</b><button type="button" data-i="${l.i}" data-d="1" aria-label="One more ${esc(l.p.name)}">+</button></span></div><div><b>${rs(l.p.price * l.qty)}</b><br><button class="rm" type="button" data-i="${l.i}" data-d="x" aria-label="Remove ${esc(l.p.name)}">Remove</button></div></div>`).join('')}
      <div class="sum"><div class="tot"><span>Total</span><span>${rs(sum())}</span></div><div><small>Delivery is confirmed with your order.</small></div><button class="btn" id="go" type="button">Check out</button></div>`);
    bag.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const c = RL.cart(), l = c[+b.dataset.i], d = b.dataset.d; if (d === 'x' || l.qty + +d < 1) c.splice(+b.dataset.i, 1); else if (+d > 0 && inCart(l.id) >= find(l.id).stock) return toast('No more of this available'); else l.qty += +d; RL.saveCart(c); badge(); basket(); });
    $('#go').onclick = checkout; }
  $('#cartbtn').onclick = () => { basket(); bag.showModal(); };

  const wa = text => { const n = String(RL.load().settings.whatsapp || (window.RELEAF_CONFIG || {}).whatsapp || '').replace(/\D/g, ''); return `https://wa.me/${n}?text=${encodeURIComponent(text)}`; };
  async function copy(text, btn) { try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; } catch (e) { toast('Copying was blocked by your browser'); } }

  function checkout() {
    shell(`<button class="back" type="button">Back to basket</button><h2>Your details</h2><form id="pay">
      <label for="c-name">Name<input id="c-name" required maxlength="60" autocomplete="name"></label>
      <label for="c-phone">Phone<input id="c-phone" type="tel" required maxlength="20" pattern="[0-9+\\s\\-]{7,20}" title="Digits, spaces, + or -" autocomplete="tel" placeholder="03xx xxxxxxx"></label>
      <label for="c-city">City<select id="c-city"><option>Islamabad</option><option>Rawalpindi</option></select></label>
      <label for="c-address">Delivery address<textarea id="c-address" rows="2" required maxlength="200" autocomplete="street-address"></textarea></label>
      <label for="c-pay">How you would like to pay<select id="c-pay"><option>Cash on delivery</option><option>Bank transfer</option></select></label>
      <label for="c-note">Note <small>(optional)</small><input id="c-note" maxlength="150"></label>
      <div class="sum"><div class="tot"><span>Total</span><span>${rs(sum())}</span></div><button class="btn" type="submit">Prepare order</button></div></form>`);
    bag.querySelector('.back').onclick = basket;
    $('#pay').onsubmit = e => { e.preventDefault(); const L = lines(), v = id => $('#c-' + id).value.trim(); let o; if (!L.length) return basket();
      RL.update(d => { o = { id: 'RL-' + String(Date.now()).slice(-6), date: RL.iso(new Date()), customer: v('name'), phone: v('phone'), address: v('address'), city: v('city'), payment: v('pay'), note: v('note'), kind: 'Website', status: 'New', items: L.map(l => ({ id: l.id, name: l.p.name, price: l.p.price, cost: l.p.cost, qty: l.qty, option: l.option, personal: l.personal })) }; d.orders.unshift(o); for (const l of L) { const p = d.products.find(x => x.id === l.id); if (p) p.stock = Math.max(0, p.stock - l.qty); } });
      const text = `ReLeaf order ${o.id}\n${o.items.map(i => `${i.qty} x ${i.name} (${i.option}${i.personal ? `, message: ${i.personal}` : ''}) ${rs(i.price * i.qty)}`).join('\n')}\nTotal: ${rs(RL.total(o))}\n\n${o.customer}, ${o.phone}\n${o.address}, ${o.city}\nPayment: ${o.payment}${o.note ? `\nNote: ${o.note}` : ''}`;
      RL.saveCart([]); badge(); grid();
      shell(`<h2>One last step: send us your order</h2><p>Order ${esc(o.id)} is ready, for ${rs(RL.total(o))}. Send it on WhatsApp and we will reply to confirm the total, delivery and payment.</p><div class="buttons"><a class="btn" href="${esc(wa(text))}" target="_blank" rel="noopener">Send on WhatsApp</a><button class="btn quiet" id="cp" type="button">Copy order details</button></div>`);
      $('#cp').onclick = ev => copy(text, ev.target); }; }

  /* ---- company enquiry ---- */
  $('#enquiry').onsubmit = e => { e.preventDefault(); const v = id => $('#eq-' + id).value.trim();
    RL.update(d => d.enquiries.unshift({ id: RL.nextId(d.enquiries, 'E-', 0), date: RL.iso(new Date()), company: v('company'), person: v('person'), contact: v('contact'), qty: +v('qty'), message: v('message'), status: 'Open' }));
    const text = `ReLeaf company gift enquiry\n${v('company')}, ${v('person')}\n${v('contact')}\nQuantity: ${v('qty')}\n${v('message')}`;
    $('#eq-done').innerHTML = `<p>Your enquiry is ready. Send it on WhatsApp and we will reply with a quote.</p><div class="row"><a class="btn" href="${esc(wa(text))}" target="_blank" rel="noopener">Send on WhatsApp</a><button class="btn" id="eqcp" type="button">Copy enquiry</button></div>`;
    $('#eqcp').onclick = ev => copy(text, ev.target); e.target.reset(); };

  addEventListener('storage', e => { if (e.key === RL.KEY) { chips(); grid(); badge(); } });
  chips(); grid(); badge();
})();
