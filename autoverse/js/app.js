/* AUTOVERSE – pages, router, filters, compare, EMI and forms. Data comes from js/data.js */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ls = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const car = id => CARS.find(c => c.id == id);
const uniq = k => [...new Set(CARS.map(c => c[k]))];
const FUELS = [...new Set(CARS.flatMap(c => c.fuel))];
const FEATURED = [1, 4, 17, 14, 23, 19];
const HERO = [1, 4, 17, 14, 23];

let CMP = ls.get("av_cmp", []).filter(car);
let F = { q: "", brand: "", body: "", fuel: "", max: 150, sort: "" };
let slide = 0, timer = null;

function toast(m) {
  const t = $("#toast"); t.textContent = m; t.classList.add("on");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2600);
}
const img = (c, cls) => `<img ${cls ? `class="${cls}"` : ""} src="${c.image}" alt="${c.brand} ${c.name}" loading="lazy">`;
const priceHTML = c => `<div class="pr">${c.price}<span>Ex-showroom, approximate</span></div>`;
const fuelText = c => c.fuel.join(" / ");
const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");

function card(c) {
  const on = CMP.includes(c.id);
  return `<article class="cd"><a class="im" href="#car-${c.id}">${img(c)}</a><div class="cb">
    <small>${c.brand}</small><h3><a href="#car-${c.id}">${c.name}</a></h3>
    <div class="ks"><span>${c.body}</span><span>${fuelText(c)}</span><span>${c.seating} seats</span></div>
    ${priceHTML(c)}
    <div class="row"><a class="btn s" href="#car-${c.id}">View details</a>
    <button class="btn s o" data-cmp="${c.id}">${on ? "✓ Added" : "Compare"}</button></div></div></article>`;
}
const opts = (arr, sel) => `<option value="">All</option>${arr.map(x => `<option ${sel == x ? "selected" : ""}>${x}</option>`).join("")}`;

/* ---------- EMI calculator ---------- */
function emiHTML(amount) {
  return `<div class="emi" id="emi"><div><h3 style="margin-bottom:14px">EMI calculator</h3>
  <div class="f"><label>Car price (₹)</label><input id="ep" type="number" min="100000" step="10000" value="${Math.round(amount)}"></div>
  <div class="f"><label>Down payment: <span id="dpv">20</span>%</label><input id="ed" type="range" min="0" max="80" step="5" value="20"></div>
  <div class="f"><label>Interest rate: <span id="irv">9</span>% p.a.</label><input id="er" type="range" min="6" max="16" step="0.25" value="9"></div>
  <div class="f"><label>Tenure: <span id="tnv">5</span> years</label><input id="et" type="range" min="1" max="7" step="1" value="5"></div></div>
  <div class="out"><p>Estimated monthly EMI</p><b id="eo">–</b><p>Loan amount: <span id="el">–</span></p><p>Total interest: <span id="ei">–</span></p>
  <p style="margin-top:12px;font-size:12px">For illustration only. Actual rates depend on the lender.</p></div></div>`;
}
function emiCalc() {
  const p = +$("#ep").value || 0, d = +$("#ed").value, r = +$("#er").value, t = +$("#et").value;
  const L = p * (1 - d / 100), i = r / 1200, n = t * 12;
  const e = i ? L * i * Math.pow(1 + i, n) / (Math.pow(1 + i, n) - 1) : L / n;
  $("#dpv").textContent = d; $("#irv").textContent = r; $("#tnv").textContent = t;
  $("#eo").textContent = L > 0 ? inr(e) : "–"; $("#el").textContent = inr(L);
  $("#ei").textContent = L > 0 ? inr(e * n - L) : "–";
}

/* ---------- Pages ---------- */
const P = {};
P.home = () => {
  const c = car(HERO[slide]);
  return `<section class="hero"><div class="w"><div><small>${c.brand} · ${c.body}</small><h1>${c.brand} ${c.name}</h1>
    <p>${c.description}</p><div class="row"><a class="btn" href="#car-${c.id}">View details</a>
    <a class="btn o" style="background:transparent;color:#fff;border-color:#777" href="#contact-${c.id}">Book a test drive</a></div>
    <div class="dots">${HERO.map((x, i) => `<button data-sl="${i}" class="${i == slide ? "on" : ""}" aria-label="Slide ${i + 1}"></button>`).join("")}</div></div>
    <div class="hi">${img(c)}</div></div></section>
  <div class="w"><form class="fb" id="fq"><div><label>Brand</label><select id="qm">${opts(uniq("brand"), "")}</select></div>
  <div><label>Body type</label><select id="qb">${opts(uniq("body"), "")}</select></div>
  <div><label>Fuel</label><select id="qf">${opts(FUELS, "")}</select></div>
  <div><label>Max price</label><select id="qp"><option value="150">Any</option><option value="10">Up to ₹10 lakh</option><option value="20">Up to ₹20 lakh</option><option value="50">Up to ₹50 lakh</option><option value="100">Up to ₹1 crore</option></select></div>
  <button class="btn" type="submit">Search cars</button></form></div>
  <section class="sec"><div class="w"><h2 class="h2">Browse by brand</h2><p class="sub">Six leading brands under one roof.</p>
  <div class="bands">${uniq("brand").map(b => `<button data-brand="${b}">${b}</button>`).join("")}</div>
  <h2 class="h2">Featured cars</h2><p class="sub">Popular picks from our collection of ${CARS.length} cars.</p>
  <div class="grid">${FEATURED.map(id => card(car(id))).join("")}</div>
  <p style="margin-top:24px"><a class="btn o" href="#cars">See all ${CARS.length} cars</a></p></div></section>
  <section class="sec soft"><div class="w"><h2 class="h2">Why buy from AUTOVERSE</h2><p class="sub">We keep car buying simple, honest and unhurried.</p>
  <div class="g3"><div class="ft"><i>₹</i><b>Clear pricing</b><p>See the price range before you decide, with no hidden charges.</p></div>
  <div class="ft"><i>🔑</i><b>Test drive at your pace</b><p>Drive at the showroom or book a slot near home.</p></div>
  <div class="ft"><i>🏦</i><b>Finance support</b><p>We compare offers from several lenders and help with paperwork.</p></div>
  <div class="ft"><i>🛠</i><b>Service &amp; warranty</b><p>Trained technicians, genuine parts and service reminders.</p></div></div></div></section>
  <section class="sec"><div class="w"><h2 class="h2">Plan your finance</h2><p class="sub">Move the sliders to see your monthly EMI.</p>${emiHTML(1000000)}</div></section>
  <section class="sec soft"><div class="w"><h2 class="h2">What customers say</h2><p class="sub">Sample reviews for demonstration.</p><div class="g3">
  ${[["Helpful team and a smooth test drive. Delivery was on the promised date.", "Karthik R.", "Chennai"], ["They explained every variant without pressure. Finance was sorted in two days.", "Meena S.", "Coimbatore"], ["Transparent pricing and quick paperwork. Would recommend.", "Arun P.", "Madurai"]].map(r => `<div class="rv"><p>“${r[0]}”</p><b>${r[1]}</b><span>${r[2]}</span></div>`).join("")}</div></div></section>`;
};

function listCars() {
  let a = CARS.filter(c =>
    (!F.q || (c.brand + " " + c.name).toLowerCase().includes(F.q.toLowerCase())) &&
    (!F.brand || c.brand == F.brand) && (!F.body || c.body == F.body) &&
    (!F.fuel || c.fuel.includes(F.fuel)) && c.min <= F.max);
  if (F.sort == "pl") a.sort((x, y) => x.min - y.min);
  if (F.sort == "ph") a.sort((x, y) => y.min - x.min);
  if (F.sort == "az") a.sort((x, y) => (x.brand + x.name).localeCompare(y.brand + y.name));
  return a.length ? `<p style="color:var(--mu);margin-bottom:14px">${a.length} car(s) found</p><div class="grid">${a.map(card).join("")}</div>`
    : `<div class="emp">No cars match these filters. <button class="btn s o" data-reset="1">Clear filters</button></div>`;
}
P.cars = () => `<div class="w"><div class="crumb"><a href="#home">Home</a> / Cars</div>
  <h1 class="h2" style="font-size:34px">All cars</h1><p class="sub" style="margin-bottom:20px">Search and filter our ${CARS.length} cars.</p>
  <div class="ex"><aside class="fs">
  <div class="f"><label>Search</label><input id="fqq" placeholder="Car name…" value="${F.q}"></div>
  <div class="f"><label>Brand</label><select id="fbr">${opts(uniq("brand"), F.brand)}</select></div>
  <div class="f"><label>Body type</label><select id="fbd">${opts(uniq("body"), F.body)}</select></div>
  <div class="f"><label>Fuel</label><select id="ffu">${opts(FUELS, F.fuel)}</select></div>
  <div class="f"><label>Starting price up to: <span id="fmv">${F.max >= 150 ? "Any" : "₹" + F.max + " lakh"}</span></label><input id="fmx" type="range" min="5" max="150" step="5" value="${F.max}"></div>
  <div class="f"><label>Sort by</label><select id="fso"><option value="">Featured</option><option value="pl" ${F.sort == "pl" ? "selected" : ""}>Price: low to high</option><option value="ph" ${F.sort == "ph" ? "selected" : ""}>Price: high to low</option><option value="az" ${F.sort == "az" ? "selected" : ""}>Name A–Z</option></select></div>
  <button class="btn s o" data-reset="1">Clear filters</button></aside><div id="list">${listCars()}</div></div></div><div style="height:60px"></div>`;

P.car = id => {
  const c = car(id);
  if (!c) return `<div class="w emp"><h2>Car not found</h2><p><a class="btn" href="#cars">Back to all cars</a></p></div>`;
  const on = CMP.includes(c.id);
  const spec = [["Brand", c.brand], ["Body type", c.body], ["Price (approx.)", c.price], ["Engine", c.engine], c.capacity ? ["Engine capacity / power", c.capacity] : null,
    ["Fuel", fuelText(c)], ["Transmission", c.transmission], ["Seating", c.seating]].filter(Boolean);
  return `<div class="w"><div class="crumb"><a href="#home">Home</a> / <a href="#cars">Cars</a> / ${c.name}</div>
  <div class="dt"><div><div class="big" data-lb="${c.id}">${img(c)}</div><p style="font-size:13px;color:var(--mu);margin-top:8px">Click the photo to enlarge.</p></div>
  <div><small class="eyebrow">${c.brand} · ${c.body}</small><h1 style="font-size:34px;margin:6px 0 10px">${c.name}</h1>${priceHTML(c)}
  <p style="color:var(--mu);margin:14px 0 18px">${c.description}</p>
  <div class="row"><a class="btn" href="#contact-${c.id}">Book a test drive</a><button class="btn o" data-cmp="${c.id}">${on ? "✓ Added to compare" : "Add to compare"}</button><a class="btn o" href="#showroom-${c.id}">View in showroom</a></div></div></div>
  <div class="dt" style="margin-top:44px"><div><h2 class="h2" style="font-size:24px">Specifications</h2><div class="tw"><table>${spec.map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join("")}</table></div>
  <p style="font-size:13px;color:var(--mu);margin-top:10px">Prices and specifications are approximate and vary by variant and city. Please confirm with the dealer.</p></div>
  <div><h2 class="h2" style="font-size:24px">Key features</h2><ul class="ck">${c.features.map(x => `<li>${x}</li>`).join("")}</ul></div></div>
  <h2 class="h2" style="font-size:24px;margin-top:44px">Finance</h2>${emiHTML(c.min * 100000)}</div><div style="height:64px"></div>`;
};

P.showroom = id => {
  const c = car(id) || CARS[0];
  return `<div class="w"><div class="crumb"><a href="#home">Home</a> / Showroom</div><h1 class="h2" style="font-size:34px">Our showroom</h1>
  <p class="sub">Pick a brand and a car, then click the photo to zoom in on the details.</p>
  <div class="bands" id="sb">${uniq("brand").map(b => `<button data-sbrand="${b}" class="${b == c.brand ? "on" : ""}">${b}</button>`).join("")}</div>
  <div class="tabs" id="tb">${CARS.filter(x => x.brand == c.brand).map(x => `<button data-sh="${x.id}" class="${x.id == c.id ? "on" : ""}">${x.name}</button>`).join("")}</div>
  <div class="zm" id="zm"><img id="zi" src="${c.image}" alt="${c.brand} ${c.name}"></div>
  <div class="row" style="margin-top:16px;align-items:center"><div id="sn" style="flex:1"><b>${c.brand} ${c.name}</b><div style="color:var(--mu);font-size:14px">${c.price}</div></div>
  <a class="btn" id="sd" href="#car-${c.id}">Full details</a><button class="btn o" id="sf">Full screen</button></div>
  <div id="showroom-root"></div></div><div style="height:64px"></div>`;
};

P.compare = () => {
  const L = CMP.map(car), best = L.length > 1 ? Math.min(...L.map(c => c.min)) : null;
  const row = (t, f, hl) => `<tr><th>${t}</th>${L.map(c => `<td class="${hl && c.min == best ? "bt" : ""}">${f(c)}</td>`).join("")}</tr>`;
  return `<div class="w"><div class="crumb"><a href="#home">Home</a> / Compare</div><h1 class="h2" style="font-size:34px">Compare cars</h1>
  <p class="sub">Choose up to three cars. The lowest starting price is highlighted.</p>
  ${L.length ? `<div class="tw"><table><tr><th></th>${L.map(c => `<td style="min-width:210px"><div style="width:190px;aspect-ratio:3/2;border-radius:8px;overflow:hidden;margin-bottom:8px">${img(c)}</div><b>${c.brand} ${c.name}</b><br><button class="btn s o" style="margin-top:8px" data-cmp="${c.id}" data-rm="1">Remove</button></td>`).join("")}</tr>
  ${row("Price", c => c.price, true)}${row("Body type", c => c.body)}${row("Fuel", c => fuelText(c))}${row("Engine", c => c.engine)}${row("Transmission", c => c.transmission)}${row("Seating", c => c.seating)}${row("Key features", c => c.features.join(", "))}</table></div>` : `<div class="emp">No cars selected yet.</div>`}
  ${L.length < 3 ? `<h3 style="margin:30px 0 12px">Add a car</h3><div class="tabs">${CARS.filter(c => !CMP.includes(c.id)).map(c => `<button data-cmp="${c.id}" data-rm="1">+ ${c.brand} ${c.name}</button>`).join("")}</div>` : ""}</div><div style="height:64px"></div>`;
};

P.about = () => `<div class="w"><div class="crumb"><a href="#home">Home</a> / About</div><h1 class="h2" style="font-size:34px">About AUTOVERSE Motors</h1>
  <p class="sub">A friendly, multi-brand showroom focused on honest advice and a hassle-free buying experience.</p>
  <div class="g3" style="margin-bottom:44px">${[["Our story", "AUTOVERSE started with a simple idea: buying a car should feel exciting, not stressful. We bring several popular brands under one roof so you can compare them side by side."], ["Our promise", "Clear pricing, straight answers and no pressure. Our advisers help you choose the car that fits your budget and your life."], ["After-sales care", "From insurance and registration to servicing and genuine accessories, we stay with you long after delivery."]].map(a => `<div class="rv"><h3 style="margin-bottom:8px">${a[0]}</h3><p style="color:var(--mu);margin:0">${a[1]}</p></div>`).join("")}</div>
  <div class="g3" style="text-align:center;margin-bottom:60px">${[[CARS.length, "Cars on display"], [uniq("brand").length, "Leading brands"], ["6", "Days a week open"], ["24h", "Enquiry response"]].map(a => `<div><b style="font-size:38px;color:var(--ac)">${a[0]}</b><div style="color:var(--mu)">${a[1]}</div></div>`).join("")}</div></div>`;

P.contact = id => {
  const c = car(id);
  return `<div class="w"><div class="crumb"><a href="#home">Home</a> / Contact</div><h1 class="h2" style="font-size:34px">Book a test drive or send an enquiry</h1>
  <p class="sub">Fill in the form and our team will call you back.</p><div class="dt"><form id="cf" novalidate class="rv">
  <div class="f"><label>Full name</label><input name="name"><div class="er"></div></div>
  <div class="f"><label>Email</label><input name="email" type="email"><div class="er"></div></div>
  <div class="f"><label>Phone</label><input name="phone" type="tel"><div class="er"></div></div>
  <div class="f"><label>Car</label><select name="car">${CARS.map(x => `<option value="${x.brand} ${x.name}" ${c && c.id == x.id ? "selected" : ""}>${x.brand} ${x.name}</option>`).join("")}</select><div class="er"></div></div>
  <div class="f"><label>I would like to</label><select name="kind"><option>Book a test drive</option><option>Get a price quote</option><option>Know about finance</option></select><div class="er"></div></div>
  <div class="f"><label>Message</label><textarea name="message" rows="4"></textarea><div class="er"></div></div>
  <button class="btn" type="submit">Send request</button></form>
  <div><h2 class="h2" style="font-size:24px">Showroom details</h2><ul class="ck"><li>12 Velocity Avenue, Chennai, Tamil Nadu</li><li>+91 90000 00000</li><li>hello@autoverse.example</li><li>Monday to Saturday, 9:30 am – 7:00 pm</li></ul>
  <p style="color:var(--mu);margin-top:14px;font-size:14px">Demo contact details. Replace with your real address and phone number.</p></div></div></div><div style="height:64px"></div>`;
};

/* ---------- Router ---------- */
let showroomOn = false;
function route() {
  const h = location.hash.slice(1) || "home", m = h.match(/^(car|contact|showroom)-(\d+)$/);
  if (showroomOn) { stopShowroom(); showroomOn = false; }
  let html;
  try { html = m ? P[m[1]](m[2]) : (P[h] && h != "car" ? P[h]() : P.home()); }
  catch (e) { console.error(e); html = '<div class="w emp"><h2>Something went wrong</h2><a class="btn" href="#home">Go home</a></div>'; }
  $("#app").innerHTML = html; scrollTo(0, 0); $("#nav").classList.remove("open");
  const base = m ? ({ car: "cars", contact: "contact", showroom: "showroom" })[m[1]] : h;
  $$("#nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") == "#" + base));
  clearInterval(timer);
  if (h == "home") timer = setInterval(() => { if ((location.hash || "#home") != "#home") return; slide = (slide + 1) % HERO.length; swapHero(); }, 6000);
  if ($("#emi")) emiCalc();
  if (base == "showroom" && $("#showroom-root")) { startShowroom($("#showroom-root")); showroomOn = true; }
}
function swapHero() { const w = document.createElement("div"); w.innerHTML = P.home(); const h = $(".hero"); if (h) h.replaceWith(w.querySelector(".hero")); }
const cn = () => { $("#cn").textContent = CMP.length ? `(${CMP.length})` : ""; };
function toggle(id, rm) {
  const i = CMP.indexOf(id);
  if (i > -1) { CMP.splice(i, 1); toast("Removed from compare"); }
  else if (CMP.length >= 3) { toast("You can compare up to three cars"); return; }
  else { CMP.push(id); toast("Added to compare"); }
  ls.set("av_cmp", CMP); cn();
  if (rm && location.hash == "#compare") return route();
  $$(`[data-cmp="${id}"]`).forEach(b => { const big = !!b.closest(".dt"); b.textContent = CMP.includes(id) ? (big ? "✓ Added to compare" : "✓ Added") : (big ? "Add to compare" : "Compare"); });
}
function showSh(c) {
  $("#zi").src = c.image; $("#zi").alt = c.brand + " " + c.name;
  $("#sn").innerHTML = `<b>${c.brand} ${c.name}</b><div style="color:var(--mu);font-size:14px">${c.price}</div>`; $("#sd").href = "#car-" + c.id;
  $("#tb").innerHTML = CARS.filter(x => x.brand == c.brand).map(x => `<button data-sh="${x.id}" class="${x.id == c.id ? "on" : ""}">${x.name}</button>`).join("");
  $$("#sb button").forEach(b => b.classList.toggle("on", b.dataset.sbrand == c.brand)); $("#zm").classList.remove("on");
}

/* ---------- Events ---------- */
document.addEventListener("click", e => {
  const t = e.target.closest("button,div[data-lb]"); if (!t) return; const d = t.dataset;
  if (t.id == "mb") $("#nav").classList.toggle("open");
  if (d.cmp) toggle(+d.cmp, d.rm);
  if (d.sl !== undefined) { slide = +d.sl; swapHero(); }
  if (d.reset) { F = { q: "", brand: "", body: "", fuel: "", max: 150, sort: "" }; route(); }
  if (d.brand) { F = { q: "", brand: d.brand, body: "", fuel: "", max: 150, sort: "" }; location.hash = "#cars"; }
  if (d.lb) { const c = car(d.lb), l = document.createElement("div"); l.className = "lb"; l.innerHTML = `<img src="${c.image}" alt="${c.name}">`; l.onclick = () => l.remove(); document.body.appendChild(l); }
  if (d.sbrand) showSh(CARS.find(x => x.brand == d.sbrand));
  if (d.sh) showSh(car(d.sh));
  if (t.id == "sf") { const z = $("#zm"); document.fullscreenElement ? document.exitFullscreen() : (z.requestFullscreen ? z.requestFullscreen() : toast("Full screen is not supported here")); }
});
document.addEventListener("click", e => { const z = e.target.closest("#zm"); if (z) z.classList.toggle("on"); });
document.addEventListener("mousemove", e => {
  const z = e.target.closest("#zm.on"); if (!z) return; const b = z.getBoundingClientRect();
  $("#zi", z).style.transformOrigin = ((e.clientX - b.left) / b.width * 100) + "% " + ((e.clientY - b.top) / b.height * 100) + "%";
});
document.addEventListener("input", e => {
  const i = e.target.id;
  if (["ep", "ed", "er", "et"].includes(i)) emiCalc();
  if (["fqq", "fbr", "fbd", "ffu", "fmx", "fso"].includes(i)) {
    F = { q: $("#fqq").value, brand: $("#fbr").value, body: $("#fbd").value, fuel: $("#ffu").value, max: +$("#fmx").value, sort: $("#fso").value };
    $("#fmv").textContent = F.max >= 150 ? "Any" : "₹" + F.max + " lakh"; $("#list").innerHTML = listCars();
  }
});
document.addEventListener("submit", e => {
  e.preventDefault(); const f = e.target;
  if (f.id == "fq") { F = { q: "", brand: $("#qm").value, body: $("#qb").value, fuel: $("#qf").value, max: +$("#qp").value, sort: "" }; location.hash = "#cars"; }
  if (f.id == "cf") {
    const v = n => f[n].value.trim(), er = $$(".er", f);
    const ck = [[v("name").length > 1, "Please enter your name"], [/^\S+@\S+\.\S+$/.test(v("email")), "Enter a valid email address"],
      [/^[+\d][\d\s()-]{7,}$/.test(v("phone")), "Enter a valid phone number"], [1, ""], [1, ""], [v("message").length == 0 || v("message").length > 4, "Message is too short"]];
    let ok = true; ck.forEach((c, i) => { er[i].textContent = c[0] ? "" : c[1]; if (!c[0]) ok = false; });
    if (!ok) return;
    const a = ls.get("av_enq", []); a.push({ name: v("name"), email: v("email"), phone: v("phone"), car: v("car"), kind: v("kind"), message: v("message"), at: new Date().toISOString() });
    ls.set("av_enq", a); f.reset(); toast("Thank you! Our team will contact you shortly.");
  }
});
addEventListener("hashchange", route);
cn(); route();
