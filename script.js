const SHOP = {
  name: "Iron Fuel Box",
  whatsapp: "918088759352",
  upiId: "adithyashe77y@okaxis"
};

const MAX_QTY = 5;
const COD_FEE = 20;

const COUPONS = {
  IRON10: { percent: 10 }
};

const PRODUCTS = [
  { id: 01, name: "WELLCORE CREATINE (122G)", category: "Creatine", image: "c01.png", mrp: 699, discount: 22, stock: 80,
    desc: "Micronised creatine monohydrate to support strength, power, and faster recovery.",
    highlights: ["3g micronised creatine per serving", "Watermelon Wave flavour", "122g pack (33 servings)"] },
  { id: 02, name: "WELLCORE CREATINE (122G)", category: "Creatine", image: "c02.png", mrp: 699, discount: 21, stock: 20,
    desc: "Micronised creatine monohydrate to support strength, power, and faster recovery.",
    highlights: ["3g micronised creatine per serving", "Kiwi Kick flavour", "122g pack (33 servings)"] },
  { id: 03, name: "WELLCORE CREATINE (122G)", category: "Creatine", image: "c03.png", mrp: 699, discount: 21.5, stock: 20,
    desc: "Micronised creatine monohydrate to support strength, power, and faster recovery.",
    highlights: ["3g micronised creatine per serving", "Fruit Fusion flavour", "122g pack (33 servings)"] },
  { id: 011, name: "NUTS'MOR PROTEIN OATS (YOGURT BERRY)", category: "OTS", image: "o01.png", mrp: 699, discount: 21.4, stock: 20,
    desc: "100% whole-grain rolled oats with 23g whey protein for a tasty, high-fiber breakfast.",
    highlights: ["23g protein per serving (goodness of whey)", "Yogurt Berry flavour, rich in fiber", "No artificial sweeteners or preservatives"] },
  { id: 012, name: "NUTS'MOR PROTEIN OATS (PINA COLADA)", category: "OTS", image: "o02.png", mrp: 699, discount: 21.8, stock: 35,
    desc: "100% whole-grain rolled oats with 23g whey protein for a tasty, high-fiber breakfast.",
    highlights: ["23g protein per serving (goodness of whey)", "Pina Colada flavour, rich in fiber", "No artificial sweeteners or preservatives"] }
];

PRODUCTS.forEach(p => {
  p.price = Math.round(p.mrp * (1 - p.discount / 100));
});

const CATEGORIES = ["All", "Protein", "Creatine", "OTS", "Others"];
let activeCategory = "All";
let cart = {};
let buyNowItem = null;
let detailId = null;
let detailQty = 1;
let appliedCoupon = null;
let historyPushed = false;

const $ = id => document.getElementById(id);
const fmt = n => "₹" + n.toLocaleString("en-IN");
const findProduct = id => PRODUCTS.find(x => x.id === id);
const inCart = id => (cart[id] || 0) > 0;
const maxFor = p => MAX_QTY;
const limitMsg = p => "Maximum " + MAX_QTY + " per item";

function textEl(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.textContent = text;
  return e;
}

function pushHistory() {
  if (!historyPushed) {
    history.pushState({ ifb: true }, "");
    historyPushed = true;
  }
}

function finishClose() {
  const open = $("detail").classList.contains("open") || $("panel").classList.contains("open");
  if (!open && historyPushed) {
    historyPushed = false;
    history.back();
  }
}

// Closes the top layer when the phone's back gesture or browser back button is used
window.addEventListener("popstate", () => {
  historyPushed = false;
  if ($("panel").classList.contains("open")) closePanel(true);
  if ($("detail").classList.contains("open")) closeDetail(true);
});

function makeMedia(p, cls) {
  const wrap = document.createElement("div");
  wrap.className = cls;
  if (p.image) {
    const img = document.createElement("img");
    img.src = p.image;
    img.alt = p.name;
    img.loading = "lazy";
    img.onerror = () => { img.remove(); wrap.textContent = p.emoji; };
    wrap.appendChild(img);
  } else {
    wrap.textContent = p.emoji;
  }
  return wrap;
}

function priceBlock(p) {
  const hasDiscount = p.discount > 0;
  const wrap = document.createElement("div");
  wrap.className = "price-block";

  const row = document.createElement("div");
  row.className = "price-row";
  if (hasDiscount) {
    row.appendChild(textEl("span", "off", "-" + p.discount + "%"));
  }
  row.appendChild(nowPrice(p.price));
  wrap.appendChild(row);

  if (hasDiscount) {
    const mrp = document.createElement("div");
    mrp.className = "mrp";
    mrp.append("M.R.P.: ");
    mrp.appendChild(textEl("span", "struck", "₹" + p.mrp.toLocaleString("en-IN") + ".00"));
    wrap.appendChild(mrp);
  }
  return wrap;
}

function nowPrice(amount) {
  const el = document.createElement("span");
  el.className = "now";
  el.append("₹" + amount.toLocaleString("en-IN"));
  const sup = document.createElement("sup");
  sup.textContent = ".00";
  el.appendChild(sup);
  return el;
}

function stockText(p) {
  if (p.stock === 0) return "Sold out";
  if (p.stock <= 5) return "Only " + p.stock + " left";
  return "In stock";
}

function cartButtonLabel(p) {
  if (p.stock === 0) return "Sold out";
  return inCart(p.id) ? "Remove from cart" : "Add to cart";
}

function renderTabs() {
  $("tabs").innerHTML = "";
  CATEGORIES.forEach(cat => {
    const b = document.createElement("button");
    b.className = "tab";
    b.textContent = cat;
    b.setAttribute("aria-pressed", String(cat === activeCategory));
    b.onclick = () => { activeCategory = cat; renderTabs(); renderGrid(); };
    $("tabs").appendChild(b);
  });
}

function renderGrid() {
  const list = PRODUCTS.filter(p => activeCategory === "All" || p.category === activeCategory);
  $("grid").innerHTML = "";
  if (!list.length) {
    $("grid").appendChild(textEl("div", "empty", "Product will comming soon"));
    return;
  }
  list.forEach(p => {
    const c = document.createElement("article");
    c.className = "card";
    const low = p.stock > 0 && p.stock <= 5;

    c.appendChild(textEl("div", "cat", p.category));
    c.appendChild(makeMedia(p, "art"));
    c.appendChild(textEl("h3", "", p.name));
    c.appendChild(textEl("p", "desc", p.desc));

    const foot = document.createElement("div");
    foot.className = "foot";
    const left = document.createElement("div");
    left.appendChild(priceBlock(p));
    left.appendChild(textEl("div", "stock" + (low ? " low" : ""), stockText(p)));
    foot.appendChild(left);
    c.appendChild(foot);

    const btn = textEl("button", "add" + (inCart(p.id) ? " in" : ""), cartButtonLabel(p));
    btn.disabled = p.stock === 0;
    btn.onclick = e => { e.stopPropagation(); toggleCart(p.id, 1); };
    c.appendChild(btn);

    c.onclick = () => openDetail(p.id);
    $("grid").appendChild(c);
  });
}

function toast(msg) {
  $("toast").textContent = msg;
  $("toast").classList.add("show");
  clearTimeout(window._t);
  window._t = setTimeout(() => $("toast").classList.remove("show"), 1600);
}

function openDetail(id) {
  const p = findProduct(id);
  detailId = id;
  detailQty = Math.min(cart[id] || 1, maxFor(p));

  $("detailCat").textContent = p.category;
  $("detailName").textContent = p.name;

  const dp = $("detailPrice");
  dp.innerHTML = "";
  dp.appendChild(priceBlock(p));

  $("detailDesc").textContent = p.desc;

  const media = $("detailMedia");
  media.innerHTML = "";
  media.appendChild(makeMedia(p, "detail-img"));

  const list = $("detailList");
  list.innerHTML = "";
  p.highlights.forEach(h => list.appendChild(textEl("li", "", h)));

  renderDetailState();
  $("detail").classList.add("open");
  pushHistory();
  $("detailBody").scrollTop = 0;
}

function renderDetailState() {
  if (!detailId) return;
  const p = findProduct(detailId);
  const low = p.stock > 0 && p.stock <= 5;
  $("qVal").textContent = detailQty;
  $("detailStock").textContent = stockText(p);
  $("detailStock").className = "detail-stock" + (low ? " low" : "");
  $("qMinus").disabled = detailQty <= 1;
  $("qPlus").disabled = detailQty >= maxFor(p);
  $("detailAdd").disabled = p.stock === 0;
  $("detailBuy").disabled = p.stock === 0;
  $("detailAdd").textContent = cartButtonLabel(p);
  $("detailAdd").classList.toggle("in", inCart(p.id));
}

function closeDetail(fromPop = false) {
  $("detail").classList.remove("open");
  detailId = null;
  if (!fromPop) finishClose();
}

function setDetailQty(n) {
  const p = findProduct(detailId);
  const max = maxFor(p);
  if (n > max) {
    toast(limitMsg(p));
    n = max;
  }
  detailQty = Math.max(1, Math.min(n, max));
  if (inCart(p.id)) {
    cart[p.id] = detailQty;
    updateCart();
  } else {
    renderDetailState();
  }
}

$("detailBack").onclick = () => closeDetail();
$("qMinus").onclick = () => setDetailQty(detailQty - 1);
$("qPlus").onclick = () => setDetailQty(detailQty + 1);
$("detailAdd").onclick = () => toggleCart(detailId, detailQty);
$("detailBuy").onclick = () => buyNow(detailId, detailQty);
$("detailCartBtn").onclick = () => { closeDetail(true); buyNowItem = null; showView("cart"); openPanel(); };

function toggleCart(id, qty = 1) {
  const p = findProduct(id);
  if (inCart(id)) {
    delete cart[id];
    if (detailId === id) detailQty = 1;
    updateCart();
    toast("Removed " + p.name);
    return;
  }
  if (qty > maxFor(p)) {
    toast(limitMsg(p));
    return;
  }
  cart[id] = qty;
  updateCart();
  toast("Added " + p.name + (qty > 1 ? " x" + qty : ""));
}

function changeQty(id, d) {
  const p = findProduct(id);
  const next = (cart[id] || 0) + d;
  if (next <= 0) {
    delete cart[id];
  } else if (next > maxFor(p)) {
    toast(limitMsg(p));
    return;
  } else {
    cart[id] = next;
  }
  if (detailId === id) detailQty = cart[id] || 1;
  updateCart();
}

function lines() {
  return Object.entries(cart).map(([id, qty]) => ({ p: findProduct(Number(id)), qty }));
}

function orderLines() {
  if (buyNowItem) return [{ p: findProduct(buyNowItem.id), qty: buyNowItem.qty }];
  return lines();
}

function selectedPayMethod() {
  const checked = document.querySelector('input[name="pay"]:checked');
  return checked ? checked.value : "cod";
}

function couponDiscount(subtotal) {
  if (!appliedCoupon) return 0;
  const c = COUPONS[appliedCoupon];
  return Math.round(subtotal * c.percent / 100);
}

function totals(list = lines(), payMethod = null) {
  const subtotal = list.reduce((s, l) => s + l.p.price * l.qty, 0);
  const discount = couponDiscount(subtotal);
  const afterDiscount = Math.max(0, subtotal - discount);
  const codFee = payMethod === "cod" && afterDiscount > 0 ? COD_FEE : 0;
  return { subtotal, discount, codFee, total: afterDiscount + codFee };
}

function updateCart() {
  const ls = lines();
  const t = totals(ls);
  const itemCount = ls.length;
  $("cartCount").textContent = itemCount;
  $("detailCartCount").textContent = itemCount;
  $("barCount").textContent = itemCount;
  $("barTotal").textContent = fmt(t.total);
  $("stickyBar").classList.toggle("show", itemCount > 0 && !$("panel").classList.contains("open"));

  $("items").innerHTML = "";
  if (!ls.length) {
    $("items").appendChild(textEl("div", "empty", "Your cart is empty"));
  }
  ls.forEach(({ p, qty }) => {
    const row = document.createElement("div");
    row.className = "line";

    const info = document.createElement("div");
    info.appendChild(textEl("div", "name", p.name));
    info.appendChild(textEl("div", "each", fmt(p.price) + " each"));

    const qtyBox = document.createElement("div");
    qtyBox.className = "qty";
    const minus = textEl("button", "", "−");
    const plus = textEl("button", "", "+");
    minus.onclick = () => changeQty(p.id, -1);
    plus.onclick = () => changeQty(p.id, 1);
    plus.disabled = qty >= maxFor(p);
    qtyBox.append(minus, textEl("span", "", String(qty)), plus);
    info.appendChild(qtyBox);

    if (qty >= maxFor(p)) {
      info.appendChild(textEl("div", "stock low", limitMsg(p)));
    }

    const remove = textEl("button", "remove", "Remove");
    remove.onclick = () => toggleCart(p.id);
    info.appendChild(remove);

    row.appendChild(info);
    row.appendChild(textEl("div", "price", fmt(p.price * qty)));
    $("items").appendChild(row);
  });

  $("subtotal").textContent = fmt(t.subtotal);
  $("total").textContent = fmt(t.total);
  $("toCheckout").disabled = ls.length === 0;

  renderGrid();
  if (detailId) renderDetailState();
}

function buyNow(id, qty) {
  const p = findProduct(id);
  if (qty > maxFor(p)) {
    toast(limitMsg(p));
    return;
  }
  buyNowItem = { id, qty };
  closeDetail(true);
  showView("checkout");
  openPanel();
}

function openPanel() {
  $("panel").classList.add("open");
  $("overlay").classList.add("open");
  $("stickyBar").classList.remove("show");
  pushHistory();
}

function closePanel(fromPop = false) {
  $("panel").classList.remove("open");
  $("overlay").classList.remove("open");
  buyNowItem = null;
  updateCart();
  if (!fromPop) finishClose();
}

function renderSummary() {
  const box = $("orderSummary");
  box.innerHTML = "";
  const items = orderLines();
  const t = totals(items, selectedPayMethod());

  items.forEach(({ p, qty }) => {
    const row = document.createElement("div");
    row.className = "item";
    row.appendChild(textEl("span", "", p.name + " x" + qty));
    row.appendChild(textEl("span", "", fmt(p.price * qty)));
    box.appendChild(row);
  });

  if (t.discount > 0) {
    const row = document.createElement("div");
    row.className = "item discount";
    row.appendChild(textEl("span", "", "Coupon " + appliedCoupon + " (" + COUPONS[appliedCoupon].percent + "% off)"));
    row.appendChild(textEl("span", "", "− " + fmt(t.discount)));
    box.appendChild(row);
  }

  if (t.codFee > 0) {
    const row = document.createElement("div");
    row.className = "item";
    row.appendChild(textEl("span", "", "Cash on delivery fee"));
    row.appendChild(textEl("span", "", "+ " + fmt(t.codFee)));
    box.appendChild(row);
  }

  const total = document.createElement("div");
  total.className = "total";
  total.appendChild(textEl("span", "", "Total"));
  total.appendChild(textEl("span", "", fmt(t.total)));
  box.appendChild(total);
}

function setCouponMsg(text, type, showRemove) {
  const box = $("couponMsg");
  box.innerHTML = "";
  box.className = "coupon-msg" + (type ? " " + type : "");
  if (text) box.appendChild(textEl("span", "", text));
  if (showRemove) {
    const r = textEl("button", "", "Remove");
    r.type = "button";
    r.onclick = removeCoupon;
    box.appendChild(r);
  }
}

function applyCoupon() {
  const code = $("couponInput").value.trim().toUpperCase();
  if (!code) {
    setCouponMsg("Enter a coupon code", "error", false);
    return;
  }
  if (!COUPONS[code]) {
    appliedCoupon = null;
    setCouponMsg("Invalid coupon code", "error", false);
    refreshTotals();
    return;
  }
  appliedCoupon = code;
  $("couponInput").value = code;
  setCouponMsg(COUPONS[code].percent + "% discount applied", "ok", true);
  refreshTotals();
}

function removeCoupon() {
  appliedCoupon = null;
  $("couponInput").value = "";
  setCouponMsg("", "", false);
  refreshTotals();
}

function refreshTotals() {
  updateCart();
  if (!$("checkoutView").hidden) renderSummary();
}

function showView(view) {
  if (view !== "checkout") buyNowItem = null;
  $("cartView").hidden = view !== "cart";
  $("totals").hidden = view !== "cart";
  $("checkoutView").hidden = view !== "checkout";
  $("doneView").hidden = view !== "done";
  $("panelTitle").textContent = view === "cart" ? "Cart" : view === "checkout" ? "Checkout" : "Thank you";
  if (view === "checkout") renderSummary();
}

$("cartBtn").onclick = () => { buyNowItem = null; showView("cart"); openPanel(); };
$("stickyBar").onclick = () => { buyNowItem = null; showView("cart"); openPanel(); };
$("closePanel").onclick = () => closePanel();
$("overlay").onclick = () => closePanel();
$("toCheckout").onclick = () => { buyNowItem = null; showView("checkout"); };
$("backToCart").onclick = () => { buyNowItem = null; showView("cart"); };
$("applyCoupon").onclick = applyCoupon;
$("couponInput").addEventListener("keydown", e => {
  if (e.key === "Enter") { e.preventDefault(); applyCoupon(); }
});
document.querySelectorAll('input[name="pay"]').forEach(radio => {
  radio.addEventListener("change", () => {
    if (!$("checkoutView").hidden) renderSummary();
  });
});

function validate(f) {
  if (!f.name.value.trim()) return "Please enter your name.";

  let phone = f.phone.value.replace(/\D/g, "");
  if (phone.length === 12 && phone.startsWith("91")) phone = phone.slice(2);
  if (!/^[6-9]\d{9}$/.test(phone)) return "Enter a valid 10-digit mobile number.";

  if (f.address.value.trim().length < 10) return "Please enter a full delivery address.";
  return "";
}

$("orderForm").onsubmit = e => {
  e.preventDefault();
  const f = e.target;
  const err = validate(f);
  $("formErr").textContent = err;
  if (err) return;

  const method = f.pay.value;
  const items = orderLines();
  const t = totals(items, method);
  const orderId = "IF" + Date.now().toString().slice(-6);
  const payLabel = method === "upi" ? "Instant UPI (" + SHOP.upiId + ")" : "Cash on delivery (+₹20)";
  const couponLine = t.discount > 0 ? `\nCoupon: ${appliedCoupon} (${COUPONS[appliedCoupon].percent}% off, -${fmt(t.discount)})` : "";
  const codLine = t.codFee > 0 ? `\nCOD Fee: +${fmt(t.codFee)}` : "";

  const itemsText = items.map(l => `- ${l.p.name} x${l.qty} = ${fmt(l.p.price * l.qty)}`).join("\n");
  const msg =
`New order ${orderId}
${itemsText}

Subtotal: ${fmt(t.subtotal)}${couponLine}${codLine}
Total: ${fmt(t.total)}
Payment: ${payLabel}
Cancellation: Allowed within 24 hours on WhatsApp.

Name: ${f.name.value.trim()}
Phone: ${f.phone.value.trim()}
Address: ${f.address.value.trim()}`;

  window.open(`https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank");

  const box = $("doneText");
  box.innerHTML = "";
  box.appendChild(textEl("p", "", `Order ${orderId} for ${fmt(t.total)} was sent to ${SHOP.name} on WhatsApp.`));
  if (method === "upi") {
    box.appendChild(textEl("p", "", "Pay instantly via UPI to " + SHOP.upiId + " and send the screenshot on WhatsApp to confirm."));
  }
  box.appendChild(textEl("p", "", "Orders can be cancelled within 24 hours by messaging us on WhatsApp."));

  if (buyNowItem) {
    buyNowItem = null;
  } else {
    cart = {};
  }
  appliedCoupon = null;
  f.reset();
  setCouponMsg("", "", false);
  updateCart();
  showView("done");
};

function enableSwipeBack(el, onBack) {
  let sx = 0, sy = 0, st = 0, active = false;

  el.addEventListener("touchstart", e => {
    if (e.target.closest("input, textarea, select")) { active = false; return; }
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
    st = Date.now();
    active = e.touches.length === 1;
  }, { passive: true });

  el.addEventListener("touchend", e => {
    if (!active) return;
    active = false;
    const t = e.changedTouches[0];
    const dx = t.clientX - sx;
    const dy = t.clientY - sy;
    // Must be a quick, mostly horizontal swipe to the right
    if (dx > 70 && dx > Math.abs(dy) * 1.5 && Date.now() - st < 700) onBack();
  }, { passive: true });
}

enableSwipeBack($("detail"), () => closeDetail());
enableSwipeBack($("panel"), () => {
  if (!$("checkoutView").hidden) {
    buyNowItem = null;
    showView("cart");
  } else {
    closePanel();
  }
});

renderTabs();
renderGrid();
updateCart();

const OFFERS = [
  {
    tag: "Free UPI payment",
    title: "Pay <span>Instantly</span>",
    text: "Pay by UPI with no extra fee. Cash on delivery adds ₹20.",
    cta: "Shop now"
  },
  {
    tag: "Coupon code",
    title: "Get <span>10% Off</span>",
    text: "Enter code IRON10 at checkout to save on your order.",
    cta: "Shop now"
  },
  {
    tag: "Creatine deal",
    title: "Up to <span>22% Off</span>",
    text: "WellCore Creatine, 122g with 33 servings. Watermelon, Kiwi and Fruit Fusion.",
    cta: "View creatine"
  },
  {
    tag: "Protein oats deal",
    title: "Up to <span>22% Off</span>",
    text: "Nuts'mor Protein Oats with 23g whey protein. Yogurt Berry and Pina Colada.",
    cta: "View oats"
  },
  {
    tag: "100% genuine",
    title: "Authentic <span>Only</span>",
    text: "Every item is sourced directly from trusted brands for quality you can trust.",
    cta: "Shop now"
  }
];

const AUTO_MS = 4000;
let offerIndex = 0;
let offerTimer = null;

function renderOffers() {
  const track = $("offersTrack");
  const dots = $("offersDots");
  track.innerHTML = "";
  dots.innerHTML = "";

  OFFERS.forEach((o, i) => {
    const slide = document.createElement("div");
    slide.className = "offer";

    const inner = document.createElement("div");
    inner.className = "offer-in";
    inner.appendChild(textEl("div", "tag", o.tag));

    const h = document.createElement("h3");
    h.innerHTML = o.title;
    inner.appendChild(h);

    inner.appendChild(textEl("p", "", o.text));

    const a = textEl("a", "offer-cta", o.cta);
    a.href = "#shop";
    inner.appendChild(a);

    slide.appendChild(inner);
    track.appendChild(slide);

    const dot = document.createElement("button");
    dot.setAttribute("aria-label", "Show offer " + (i + 1));
    dot.onclick = () => { goOffer(i); restartOfferTimer(); };
    dots.appendChild(dot);
  });
  goOffer(0);
}

function goOffer(i) {
  offerIndex = (i + OFFERS.length) % OFFERS.length;
  $("offersTrack").style.transform = "translateX(-" + offerIndex * 100 + "%)";
  [...$("offersDots").children].forEach((d, idx) =>
    d.classList.toggle("on", idx === offerIndex)
  );
}

function restartOfferTimer() {
  clearInterval(offerTimer);
  offerTimer = setInterval(() => goOffer(offerIndex + 1), AUTO_MS);
}

const offersEl = document.querySelector(".offers");
offersEl.addEventListener("mouseenter", () => clearInterval(offerTimer));
offersEl.addEventListener("mouseleave", restartOfferTimer);

let touchX = null;
offersEl.addEventListener("touchstart", e => {
  touchX = e.touches[0].clientX;
  clearInterval(offerTimer);
}, { passive: true });
offersEl.addEventListener("touchend", e => {
  if (touchX !== null) {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) goOffer(offerIndex + (dx < 0 ? 1 : -1));
  }
  touchX = null;
  restartOfferTimer();
});

renderOffers();
restartOfferTimer();