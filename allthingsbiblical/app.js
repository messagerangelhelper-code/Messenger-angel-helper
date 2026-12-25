/* All Things Biblical shop app.
   Until checkout is connected, items show "Coming soon".
   When the store server is ready, set API to its address: the app then loads
   your Printful products and prices from it and checkout opens. */
const API = "https://cashcow-reviews-api.onrender.com/api/atb";
const EMAIL = "messagerangelhelper@proton.me";

let CLOTHING = [
  { id: "tee", art: "Don't Deceive Yourself", sub: "T-SHIRT", name: "Truth T-Shirt", text: "Bold gold lettering on a deep purple tee.", sizes: ["S", "M", "L", "XL", "2XL", "3XL"] },
  { id: "hoodie", art: "Highway of Holiness", sub: "HOODIE · ISAIAH 35:8", name: "Holiness Hoodie", text: "A warm hoodie with Isaiah 35:8 on the sleeve.", cream: true, sizes: ["S", "M", "L", "XL", "2XL", "3XL"] },
  { id: "cap", art: "Walk With Christ", sub: "CAP", name: "Walk With Christ Cap", text: "Embroidered cap in purple and gold." },
  { id: "longsleeve", art: "Truth in Love", sub: "LONG SLEEVE", name: "Truth in Love Long Sleeve", text: "Soft long sleeve with gold lettering.", cream: true, sizes: ["S", "M", "L", "XL", "2XL", "3XL"] },
  { id: "mug", art: "The Love of Christ Constraineth Us", sub: "MUG · 2 COR 5:14", name: "Scripture Mug", text: "Start every morning with 2 Corinthians 5:14." },
  { id: "journal", art: "Be Ye Holy", sub: "JOURNAL · 1 PETER 1:16", name: "Prayer Journal", text: "For prayers, scriptures and answered prayers.", cream: true },
];
let TONES = [
  { id: "well-done", name: "Well Done, Good and Faithful Servant", text: "Spoken scripture · Matthew 25:21", price: 199, preview: "previews/well-done.mp3" },
  { id: "amazing-grace", name: "Amazing Grace", text: "Gentle piano · 30 sec" },
  { id: "highway", name: "Highway of Holiness", text: "Uplifting gospel · 30 sec" },
  { id: "walk", name: "Walk With Christ", text: "Soft worship · 30 sec" },
  { id: "hallelujah", name: "Hallelujah Alert", text: "Short choir chime · 5 sec" },
  { id: "scripture-text", name: "Scripture Text Tone", text: "Bell chime · 3 sec" },
];

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = (cents) => "$" + (cents / 100).toFixed(2);
const notify = (name) => `mailto:${EMAIL}?subject=${encodeURIComponent(name + " - tell me when it's ready")}`;

let cart = [];
try { cart = JSON.parse(localStorage.getItem("atb-cart") || "[]"); } catch (e) { cart = []; }
function saveCart() { try { localStorage.setItem("atb-cart", JSON.stringify(cart)); } catch (e) {} paintCart(); }

function show(tab) {
  document.querySelectorAll(".pane").forEach((p) => p.classList.toggle("on", p.id === "pane-" + tab));
  document.querySelectorAll(".tabs button[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
  window.scrollTo(0, 0);
}

function buyArea(item, kind) {
  if (!item.price) return `<span class="tag gold">Coming soon</span><div class="buttons"><a class="btn ghost" href="${notify(item.name)}">Tell me when it's ready</a></div>`;
  const sizes = item.sizes ? `<select class="size" id="size-${esc(item.id)}">${item.sizes.map((s) => `<option>${esc(s)}</option>`).join("")}</select>` : "";
  return `<div class="price">${item.sizes ? "From " : ""}${money(item.price)}</div>${sizes}<div class="buttons"><button class="btn purple" onclick="add('${kind}','${esc(item.id)}')">Add to cart</button></div>`;
}

function paintShop() {
  $("clothing").innerHTML = CLOTHING.map((c) => `<div class="card">
    ${c.image ? `<img src="${esc(c.image)}" alt="${esc(c.name)}" style="width:100%;border-radius:14px;aspect-ratio:1;object-fit:cover">`
              : `<div class="merch-art ${c.cream ? "cream" : ""}">${esc(c.art)}<small>${esc(c.sub)}</small></div>`}
    <h3>${esc(c.name)}</h3><p>${esc(c.text)}</p>${buyArea(c, "clothing")}</div>`).join("");
  $("tones").innerHTML = TONES.map((t) => `<div class="episode"><div class="num">🎵</div>
    <div style="flex:1"><h3>${esc(t.name)}</h3><p>${esc(t.text)} · iPhone &amp; Android</p>
    ${t.preview ? `<audio controls preload="none" src="${esc(t.preview)}" style="width:100%;margin-top:6px"></audio>` : ""}</div>
    <div style="text-align:right">${t.price ? `<div class="price">${money(t.price)}</div><button class="btn purple" style="padding:8px 12px" onclick="add('tone','${esc(t.id)}')">Add</button>`
      : `<span class="tag gold">Coming soon</span><br><a class="more" style="font:800 13px Arial;color:#512477" href="${notify(t.name + " ringtone")}">Notify me</a>`}</div></div>`).join("");
}

function add(kind, id) {
  const list = kind === "tone" ? TONES : CLOTHING;
  const item = list.find((x) => x.id === id);
  if (!item || !item.price) return;
  const sizeBox = $("size-" + id);
  const size = sizeBox ? sizeBox.value : "";
  const key = kind + ":" + id + ":" + size;
  const line = cart.find((l) => l.key === key);
  if (line) { if (kind !== "tone") line.qty += 1; }
  else cart.push({ key, kind, id, size, qty: 1 });
  saveCart();
}

function change(key, d) {
  const line = cart.find((l) => l.key === key);
  if (!line) return;
  line.qty += d;
  if (line.qty <= 0) cart = cart.filter((l) => l.key !== key);
  saveCart();
}

function lookup(l) { return (l.kind === "tone" ? TONES : CLOTHING).find((x) => x.id === l.id); }

function paintCart() {
  cart = cart.filter((l) => { const it = lookup(l); return it && it.price; });
  const n = cart.reduce((s, l) => s + l.qty, 0);
  $("count").textContent = n;
  if (!cart.length) {
    $("cartList").innerHTML = `<div class="empty">Your cart is empty.<br><br><button class="btn purple" onclick="show('shop')">Browse clothing</button></div>`;
    $("cartTotal").innerHTML = ""; $("checkoutBtn").style.display = "none"; $("checkoutNote").style.display = "none";
    return;
  }
  let total = 0;
  $("cartList").innerHTML = cart.map((l) => {
    const it = lookup(l); total += it.price * l.qty;
    return `<div class="cart-line"><div class="t"><h3>${esc(it.name)}</h3><p>${l.size ? "Size " + esc(l.size) + " · " : ""}${money(it.price)}</p></div>
      <div class="qty"><button onclick="change('${esc(l.key)}',-1)">−</button>${l.qty}${l.kind === "tone" ? "" : `<button onclick="change('${esc(l.key)}',1)">+</button>`}</div></div>`;
  }).join("");
  $("cartTotal").innerHTML = `<div class="total"><span>Subtotal</span><span>${money(total)}</span></div><p class="note">Shipping and tax are added at checkout.</p>`;
  $("checkoutBtn").style.display = ""; $("checkoutNote").style.display = "";
}

$("checkoutBtn").onclick = async () => {
  const btn = $("checkoutBtn");
  if (!API) { btn.textContent = "Checkout opens soon"; return; }
  btn.disabled = true; btn.textContent = "Opening secure checkout…";
  try {
    const r = await fetch(API + "/checkout", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: cart.map(({ kind, id, size, qty }) => ({ kind, id, size, qty })) }) });
    const data = await r.json();
    if (!r.ok || !data.url) throw new Error(data.detail || "Checkout isn't available right now.");
    location.href = data.url;
  } catch (e) { btn.disabled = false; btn.textContent = "CHECK OUT SECURELY"; alert(e.message); }
};

async function loadProducts() {
  if (!API) return;
  try {
    const r = await fetch(API + "/products");
    if (!r.ok) return;
    const data = await r.json();
    if (Array.isArray(data.clothing) && data.clothing.length) CLOTHING = data.clothing;
    if (Array.isArray(data.tones) && data.tones.length) TONES = data.tones;
    paintShop(); if (!paid) paintCart();
  } catch (e) {}
}

// "Add to phone" button where the browser offers it.
let installEvent = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvent = e; $("installBtn").style.display = "inline-block"; });
$("installBtn").onclick = async () => { if (!installEvent) return; installEvent.prompt(); installEvent = null; $("installBtn").style.display = "none"; };
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});

if (location.hash === "#tones") show("tones");
if (location.hash === "#cart") show("cart");
// Back from a paid checkout: send the order to the printer and say thank you.
const paid = new URLSearchParams(location.search).get("paid");
if (paid && API) {
  cart = []; saveCart(); show("cart");
  $("cartList").innerHTML = `<div class="empty"><div style="font-size:46px">🙏</div><b style="color:#251033;font-size:20px">Thank you! Your order is in.</b><br>
    Clothing is printed and shipped to you; ringtone downloads appear below and in your email.<br><br><a class="btn purple" href="../index.html">Back to Messager Angel Helper</a></div>`;
  fetch(API + "/confirm", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ session_id: paid }) })
    .then((r) => r.json()).then((d) => {
      if (!d.downloads || !d.downloads.length) return;
      $("cartList").innerHTML += `<div class="panel" style="margin-top:14px;text-align:center"><h3 style="color:#251033;margin:0 0 6px">🎵 Your ringtones</h3>
        <p class="note">We also emailed you these links.</p>` + d.downloads.map((x) => `<p style="margin:12px 0 4px"><b>${esc(x.name)}</b></p>
        <div class="buttons" style="justify-content:center;margin-top:6px"><a class="btn purple" href="${esc(x.iphone)}">iPhone download</a><a class="btn ghost" href="${esc(x.android)}">Android download</a></div>`).join("") + `</div>`;
    }).catch(() => {});
  history.replaceState(null, "", location.pathname + "#cart");
}

paintShop(); if (!paid) paintCart(); loadProducts();
