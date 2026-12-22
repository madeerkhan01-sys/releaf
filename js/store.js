/* ReLeaf shared data: used by both the shop (index.html) and the dashboard (admin.html).
   Everything is kept in this browser's localStorage under the key below. */
const RL = (() => {
  const KEY = 'releaf.v1';
  const CART = 'releaf.cart.v1';

  const products = [
    { id: 'small-steps', name: 'Small Steps notepad', type: 'Notepads', price: 250, cost: 130, stock: 24, img: 'img/notepads.jpg', pos: '36% 52%', zoom: 1.75, live: true,
      blurb: 'Lilac pages under a hand-lettered cover, bound along the top edge with jute.', options: ['Lilac', 'Blush', 'Sky'] },
    { id: 'good-things', name: 'Good Things notepad', type: 'Notepads', price: 250, cost: 130, stock: 18, img: 'img/notepads.jpg', pos: '78% 88%', zoom: 1.75, live: true,
      blurb: 'A kraft cover that softens with use, over a block of tinted handmade sheets.', options: ['Lilac', 'Blush', 'Sky'] },
    { id: 'round-pad', name: 'Pressed Leaf round notepad', type: 'Notepads', price: 250, cost: 130, stock: 12, img: 'img/round.jpg', pos: '40% 60%', zoom: 1, live: true,
      blurb: 'Round sheets with clover pressed into the pulp, tied in a jute bow.', options: ['Sky', 'Stone'] },
    { id: 'jute-notebook', name: 'Jute-Bound notebook', type: 'Notebooks', price: 300, cost: null, stock: 15, img: 'img/notebook.jpg', pos: '12% 60%', zoom: 1.2, live: true,
      blurb: 'A small notebook with a thicker cover, natural edges and a hand-sewn jute spine.', options: ['Lilac', 'Blush', 'Sky'] },
    { id: 'envelopes', name: 'Wildflower envelopes, pack of 5', type: 'Envelopes', price: 300, cost: 100, stock: 20, img: 'img/envelopes.jpg', pos: '30% 40%', zoom: 1, live: true,
      blurb: 'Five folded envelopes in mixed colours, each from a single handmade sheet.', options: ['Mixed colours', 'All lilac', 'All blush'] },
    { id: 'bookmark', name: 'Wildflower bookmark', type: 'Bookmarks', price: 100, cost: 30, stock: 40, img: 'img/bookmarks.jpg', pos: '50% 50%', zoom: 1.15, live: true,
      blurb: 'Cut from our thickest sheet, drawn with a wildflower and finished with a tassel.', options: ['Blush butterfly', 'Sage, Smile more', 'Stone, Be happy'] },
    { id: 'reader-pair', name: 'Notepad and bookmark pair', type: 'Gift sets', price: 330, cost: 160, stock: 10, img: 'img/collection.jpg', pos: '56% 24%', zoom: 1.9, live: true,
      blurb: 'One notepad and one bookmark, tied together with jute. Rs. 20 less than buying them apart.', options: ['Lilac', 'Blush', 'Sky'] },
    { id: 'gift-box', name: 'ReLeaf gift box', type: 'Gift sets', price: 900, cost: null, stock: 8, img: 'img/box.jpg', pos: '50% 75%', zoom: 1, live: true,
      blurb: 'A notebook, a notepad, a bookmark and five envelopes in our kraft drawer box.', options: ['Mixed colours', 'Lilac', 'Blush'] }
  ];

  const iso = d => { const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
  const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };

  /* Sample records so the dashboard has something to show. They carry sample: true
     and can be cleared from Settings. */
  function samples() {
    const row = (n, ago, customer, city, kind, status, items) => ({
      id: 'RL-' + n, date: daysAgo(ago), customer, phone: '', email: '', address: '', city, kind, status, note: '', payment: 'Cash on delivery', sample: true,
      items: items.map(([id, qty]) => { const p = products.find(x => x.id === id); return { id, name: p.name, price: p.price, cost: p.cost, qty, option: p.options[0], personal: '' }; })
    });
    return {
      orders: [
        row(1018, 0, 'Sample student A', 'Islamabad', 'Student', 'New', [['small-steps', 1], ['bookmark', 2]]),
        row(1017, 1, 'Sample IT firm', 'Islamabad', 'Company', 'New', [['gift-box', 6]]),
        row(1016, 2, 'Sample student B', 'Rawalpindi', 'Student', 'Making', [['jute-notebook', 2]]),
        row(1015, 3, 'Sample student C', 'Islamabad', 'Student', 'Making', [['round-pad', 1], ['envelopes', 1]]),
        row(1014, 5, 'Sample bookshop', 'Rawalpindi', 'Shop', 'Sent', [['bookmark', 20], ['small-steps', 8]]),
        row(1013, 7, 'Sample student D', 'Islamabad', 'Student', 'Delivered', [['reader-pair', 2]]),
        row(1012, 9, 'Sample NGO', 'Islamabad', 'Company', 'Delivered', [['good-things', 12], ['envelopes', 6]]),
        row(1011, 11, 'Sample student E', 'Islamabad', 'Student', 'Delivered', [['bookmark', 3]]),
        row(1010, 13, 'Sample student F', 'Rawalpindi', 'Student', 'Cancelled', [['jute-notebook', 1]]),
        row(1009, 16, 'Sample IT firm', 'Islamabad', 'Company', 'Delivered', [['gift-box', 4], ['bookmark', 10]]),
        row(1008, 20, 'Sample student G', 'Islamabad', 'Student', 'Delivered', [['envelopes', 2]]),
        row(1007, 24, 'Sample bookshop', 'Rawalpindi', 'Shop', 'Delivered', [['round-pad', 6], ['bookmark', 12]])
      ],
      enquiries: [
        { id: 'E-3', date: daysAgo(1), company: 'Sample software house', person: 'HR officer', contact: '', qty: 40, message: 'Logo on the notepad covers for a year-end event.', status: 'Open', sample: true },
        { id: 'E-2', date: daysAgo(6), company: 'Sample NGO', person: 'Admin officer', contact: '', qty: 25, message: 'Gift boxes for workshop speakers.', status: 'Quoted', sample: true },
        { id: 'E-1', date: daysAgo(17), company: 'Sample IT firm', person: 'HR officer', contact: '', qty: 10, message: 'Repeat of our first order.', status: 'Won', sample: true }
      ],
      paper: [
        { id: 'P-4', date: daysAgo(2), source: 'Sample campus printing shop', kg: 14, sample: true },
        { id: 'P-3', date: daysAgo(9), source: 'Sample office, Blue Area', kg: 22, sample: true },
        { id: 'P-2', date: daysAgo(16), source: 'Sample department office', kg: 9, sample: true },
        { id: 'P-1', date: daysAgo(23), source: 'Sample school', kg: 17, sample: true }
      ]
    };
  }

  const clone = o => JSON.parse(JSON.stringify(o));
  const fresh = () => ({ products: clone(products), ...samples(), settings: { whatsapp: (window.RELEAF_CONFIG || {}).whatsapp || '' } });
  let mem = null, memCart = [];

  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) {}
    if (!mem) mem = fresh();
    return clone(mem);
  }
  function save(d) {
    mem = clone(d);
    try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; }
  }
  function update(fn) { const d = load(); fn(d); return save(d); }
  const cart = () => { try { const c = localStorage.getItem(CART); if (c) return JSON.parse(c); } catch (e) {} return clone(memCart); };
  const saveCart = c => { memCart = clone(c); try { localStorage.setItem(CART, JSON.stringify(c)); } catch (e) {} };

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rs = n => 'Rs. ' + Math.round(n).toLocaleString('en-PK');
  const total = o => o.items.reduce((s, i) => s + i.price * i.qty, 0);
  const nextId = (rows, prefix, start) => prefix + (rows.reduce((m, r) => Math.max(m, parseInt(String(r.id).split('-')[1], 10) || 0), start) + 1);
  /* A product photo cropped to the item itself. */
  const photo = (p, alt = p.name) => `<img src="${esc(p.img)}" alt="${esc(alt)}" loading="lazy" style="object-position:${esc(p.pos || '50% 50%')};transform-origin:${esc(p.pos || '50% 50%')};--z:${Number(p.zoom) || 1}">`;

  return { KEY, load, save, update, fresh, cart, saveCart, esc, rs, total, nextId, photo, iso, daysAgo };
})();
