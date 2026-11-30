/*
 * AUTOVERSE 360° car viewer  (file: js/showroom360.js)
 * ---------------------------------------------------------------------------
 * Adds a "360° view" section to the Showroom page (#showroom and #showroom-<id>)
 * for ALL 30 cars. It does not change app.js, data.js, showroom.js or style.css:
 *   - it waits until the Showroom page puts #showroom-root on the screen,
 *   - it inserts its own section just above that box,
 *   - it follows the car chosen with the brand/car buttons (reads the "Full details" link),
 *   - it reads the car's name, price, colour and details from CARS in data.js.
 *
 * TWO VIEWS
 *   1. "3D model 360°"  - a 3D car built by this file for every car (body type, size and
 *      paint colour of that car). Drag to turn it all the way round, scroll/pinch to zoom.
 *      Buttons: auto-rotate, open doors, headlights, drive (wheels spin), camera views,
 *      paint colours, wheel finishes, cinematic tour, full screen.
 *   2. "Photo 360°"     - optional. If you ever shoot a car from all sides (24-36 photos), save them as
 *      images/360/car-01/01.jpg, 02.jpg ... (car-<id with 2 digits>) and this view spins the REAL photos.
 *      Without those frames it shows the normal car photo and a hint.
 *
 * Needs only three.min.js (already loaded by index.html). Works by double-click, no server.
 * The sizes in SPEC are approximate (metres); the 3D cars are built to body type, not scanned.
 */
(function () {
  "use strict";
  if (window.AV360) return;
  const $ = (s, r) => (r || document).querySelector(s);
  const pad = n => String(n).padStart(2, "0");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

  /* id : [body type, length, width, height] in metres (approximate) */
  const SPEC = {
    1: ["suv", 3.99, 1.81, 1.62], 2: ["suv", 3.83, 1.74, 1.62], 3: ["hatch", 3.99, 1.76, 1.53],
    4: ["suv", 4.60, 1.92, 1.72], 5: ["suv", 4.67, 1.92, 1.78], 6: ["suv", 4.30, 1.79, 1.63],
    7: ["suv", 3.99, 1.77, 1.62], 8: ["suv", 3.80, 1.71, 1.63], 9: ["hatch", 3.99, 1.78, 1.50],
    10: ["sedan", 4.54, 1.76, 1.48], 11: ["sedan", 4.53, 1.80, 1.42], 12: ["suv", 4.60, 1.84, 1.64],
    13: ["sedan", 4.82, 1.83, 1.46], 14: ["suv", 4.94, 2.00, 1.75], 15: ["suv", 5.15, 2.00, 1.83],
    16: ["boxy", 4.66, 1.92, 1.85], 17: ["boxy", 3.99, 1.82, 1.85], 18: ["suv", 4.70, 1.89, 1.75],
    19: ["suv", 3.99, 1.82, 1.65], 20: ["boxy", 3.99, 1.74, 1.88], 21: ["suv", 4.48, 1.85, 1.60],
    22: ["suv", 4.68, 1.89, 1.66], 23: ["suv", 5.06, 1.97, 1.74], 24: ["suv", 4.99, 1.99, 1.71],
    25: ["sedan", 4.76, 1.84, 1.43], 26: ["suv", 4.37, 1.80, 1.65], 27: ["suv", 3.99, 1.79, 1.64],
    28: ["mpv", 4.54, 1.80, 1.70], 29: ["boxy", 3.99, 1.80, 1.68], 30: ["mpv", 4.54, 1.80, 1.70]
  };
  /* hf: windscreen base from front, rb: rear-glass base from front, kf/kr: windscreen/rear slope,
     bf: belt-line height / roof height, hd: bonnet drop below belt, wb: wheelbase / length */
  const TY = {
    hatch: { hf: .30, rb: .94, kf: .85, kr: .62, bf: .66, hd: .10, wb: .65 },
    suv:   { hf: .27, rb: .95, kf: .62, kr: .30, bf: .62, hd: .07, wb: .63 },
    sedan: { hf: .31, rb: .74, kf: .95, kr: 1.1, bf: .66, hd: .10, wb: .62 },
    mpv:   { hf: .25, rb: .96, kf: .55, kr: .22, bf: .60, hd: .06, wb: .64 },
    boxy:  { hf: .22, rb: .97, kf: .22, kr: .08, bf: .60, hd: .03, wb: .60 }
  };
  const PAINTS = ["#c62828", "#1e3a8a", "#111111", "#f2f2f2", "#9aa0a6", "#f2c400", "#2e7d32", "#E4500F"];
  const WHEELS = { Silver: 0xcfd3d8, Black: 0x1b1c1e, Gold: 0xc9a24b };

  /* ---------- styles (kept inside this file so style.css stays untouched) ---------- */
  const CSS = `
#v360{margin-top:34px}
#v360 .v3t{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 14px}
#v360 .v3t button,#v360 .chip{border:1px solid #c9ccd0;background:#fff;color:#111;border-radius:999px;padding:8px 16px;cursor:pointer;font:500 14px inherit}
#v360 .v3t button.on,#v360 .chip.on{background:#111;color:#fff;border-color:#111}
#v360 .v3g{display:grid;grid-template-columns:1fr 320px;gap:18px;align-items:start}
#v360 .v3w{position:relative;height:min(70vh,620px);border-radius:12px;overflow:hidden;background:#08080a;border:1px solid #232323}
#v360 .v3w canvas{width:100%;height:100%;display:block;cursor:grab;touch-action:none}
#v360 .v3w canvas:active{cursor:grabbing}
#v360 .v3o{position:absolute;left:12px;right:12px;bottom:12px;display:flex;gap:8px;flex-wrap:wrap;z-index:3}
#v360 .v3o button{background:rgba(0,0,0,.66);color:#fff;border:1px solid #555;padding:8px 14px;border-radius:999px;font:600 13px inherit;cursor:pointer}
#v360 .v3o button:hover,#v360 .v3o button.on{border-color:var(--ac);color:#ffb08a}
#v360 .v3h{position:absolute;right:12px;top:12px;background:rgba(0,0,0,.6);border:1px solid #333;border-radius:10px;padding:6px 12px;font-size:12px;color:#c9cbce;z-index:3;pointer-events:none}
#v360 .v3p{position:absolute;inset:0;display:none;background:#08080a;place-items:center;text-align:center;color:#c9cbce;padding:16px}
#v360 .v3p img{max-width:100%;max-height:100%;object-fit:contain;user-select:none;-webkit-user-drag:none;cursor:ew-resize;touch-action:none}
#v360 .v3p p{font-size:13px;margin-top:10px;max-width:520px}
#v360 .v3s{border:1px solid var(--ln);border-radius:12px;padding:18px;background:#fff;max-height:min(70vh,620px);overflow:auto}
#v360 .v3s h3{font-size:20px;margin-bottom:2px}#v360 .v3s h4{font-size:12px;color:var(--mu);text-transform:uppercase;letter-spacing:.06em;margin:14px 0 8px}
#v360 .v3s .pr{margin-bottom:8px}#v360 .v3s td,#v360 .v3s th{padding:6px 0;font-size:13px;border-bottom:1px solid var(--ln)}
#v360 .sw{display:flex;gap:8px;flex-wrap:wrap}#v360 .sw button{width:30px;height:30px;border-radius:50%;border:2px solid #ccc;cursor:pointer}
#v360 .sw button.on{border-color:#111;box-shadow:0 0 0 2px #fff,0 0 0 4px var(--ac)}
#v360 .chip{padding:6px 12px;font-size:13px;margin:0 6px 6px 0}
#v360 .note{color:var(--mu);font-size:12px;margin-top:12px}
@media(max-width:900px){#v360 .v3g{grid-template-columns:1fr}#v360 .v3w{height:58vh}#v360 .v3s{max-height:none}}
`;

  /* ---------- build one car ---------- */
  function buildCar(c, hex) {
    const sp = SPEC[c.id] || ["suv", 4.3, 1.8, 1.62], type = sp[0], L = sp[1], W = sp[2], H = sp[3], P = TY[type];
    const R = H < 1.55 ? .32 : H < 1.72 ? .34 : .37, cl = R * .62, bs = .04, bt = .05;
    const belt = H * P.bf, Hh = belt - P.hd, Ht = belt - (type === "sedan" ? .03 : .06);
    const zF = L / 2 - bs, zR = -L / 2 + bs;
    const zw0 = L / 2 - P.hf * L, zbr = L / 2 - P.rb * L;
    const zrf = zw0 - (H - belt) * P.kf, zrr = zbr + (H - belt) * P.kr;
    const axF = P.wb * L / 2 + .01 * L, axR = -P.wb * L / 2 + .01 * L, Ra = R + .09;
    const Wc = W * .9, g = new THREE.Group(), out = { doors: [], wheels: [], lights: [], tails: [] };
    /* width of the body at length position z and height y: narrower at the nose, slightly at the tail */
    const fw = (z) => {
      const zt = .12 * L;
      if (z > zt) return 1 - .12 * sm((z - zt) / (L / 2 - zt));
      if (z < -.38 * L) return 1 - .04 * sm((-.38 * L - z) / (.12 * L));
      return 1;
    };
    const M = {
      paint: new THREE.MeshPhysicalMaterial({ color: hex, metalness: .55, roughness: .32, clearcoat: 1, clearcoatRoughness: .06 }),
      glass: new THREE.MeshPhysicalMaterial({ color: 0x0d1620, metalness: .2, roughness: .05, transparent: true, opacity: .55, depthWrite: false, side: THREE.DoubleSide }),
      dark: new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: .6, metalness: .2 }),
      chrome: new THREE.MeshStandardMaterial({ color: 0xd9dce0, roughness: .18, metalness: 1 }),
      rubber: new THREE.MeshStandardMaterial({ color: 0x0f0f10, roughness: .9 }),
      rimDark: new THREE.MeshStandardMaterial({ color: 0x17181a, roughness: .5, metalness: .6 }),
      rim: new THREE.MeshStandardMaterial({ color: WHEELS.Silver, roughness: .22, metalness: 1 }),
      seat: new THREE.MeshStandardMaterial({ color: 0x24252a, roughness: .8 }),
      plate: new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: .6 }),
      head: new THREE.MeshStandardMaterial({ color: 0xeeeeee, emissive: 0xffffee, emissiveIntensity: .15, roughness: .2 }),
      tail: new THREE.MeshStandardMaterial({ color: 0x661111, emissive: 0xff1111, emissiveIntensity: .3, roughness: .3 })
    };
    out.mats = M;
    const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
    const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    /* extrude a side profile (shape x = length, shape y = height) across the car's width */
    const slab = (shape, w, bev, size, seg) => {
      const o = bev ? { depth: w - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: size, bevelSegments: seg || 3, curveSegments: 8 } : { depth: w, bevelEnabled: false, curveSegments: 8 };
      const gg = new THREE.ExtrudeGeometry(shape, o); gg.translate(0, 0, -(o.depth) / 2); gg.rotateY(-Math.PI / 2); return gg;
    };
    const squeeze = gg => { const p = gg.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * fw(p.getZ(i))); p.needsUpdate = true; gg.computeVertexNormals(); };
    const bar = (z1, y1, z2, y2, x) => {
      const dz = z2 - z1, dy = y2 - y1, m = new THREE.Mesh(box(.05, Math.hypot(dz, dy), .06), M.paint);
      m.position.set(x, (y1 + y2) / 2, (z1 + z2) / 2); m.rotation.x = Math.atan2(dz, dy); g.add(m);
    };

    /* 1. lower body with real wheel-arch cut-outs */
    const s = new THREE.Shape(); s.moveTo(zR, cl);
    const arch = a => {
      const sn = (cl - R) / Ra, a0 = Math.PI - Math.asin(sn), a1 = Math.asin(sn);
      for (let i = 0; i <= 14; i++) { const t = a0 + (a1 - a0) * i / 14; s.lineTo(a + Ra * Math.cos(t), R + Ra * Math.sin(t)); }
    };
    arch(axR); arch(axF);
    s.lineTo(zF, cl); s.lineTo(zF, cl + .14); s.lineTo(zF, Hh * .74); s.lineTo(zF - .1, Hh);
    s.lineTo(zw0 + .35, Hh + .02); s.lineTo(zw0, belt); s.lineTo(zbr, belt);
    if (type === "sedan") { s.lineTo(zbr - .28, Ht); s.lineTo(zR + .1, Ht); s.lineTo(zR, Ht - .1); }
    else { s.lineTo(zR + .05, belt - .02); s.lineTo(zR, belt - .1); }
    s.lineTo(zR, cl + .14);
    const body = slab(s, W, bt, bs, 4); squeeze(body); add(body, M.paint, 0, 0, 0);

    /* 2. glass house, roof, pillars */
    const gs = new THREE.Shape(); gs.moveTo(zw0, belt - .01); gs.lineTo(zrf, H - .05); gs.lineTo(zrr, H - .05); gs.lineTo(zbr, belt - .01);
    add(slab(gs, Wc, 0), M.glass, 0, 0, 0).renderOrder = 2;
    const rs = new THREE.Shape(); rs.moveTo(zrr - .04, H - .055); rs.lineTo(zrf + .04, H - .055); rs.lineTo(zrf + .04, H); rs.lineTo(zrr - .04, H);
    add(slab(rs, Wc * .96, .015, .015, 2), M.paint, 0, 0, 0);
    const topY = z => {
      const t1 = H - .05;
      if (z >= zrf) return belt + (t1 - belt) * clamp((zw0 - z) / (zw0 - zrf), 0, 1);
      if (z >= zrr) return t1;
      return belt + (t1 - belt) * clamp((z - zbr) / (zrr - zbr), 0, 1);
    };
    const zmid = (zw0 + zbr) / 2 - (zw0 - zbr) * .06;
    [-1, 1].forEach(sd => {
      const x = sd * Wc / 2;
      bar(zw0, belt, zrf, H - .03, x); bar(zbr, belt, zrr, H - .03, x); bar(zmid, belt, zmid, topY(zmid), x);
      if (type === "suv" || type === "mpv" || (type === "boxy" && c.id !== 17)) add(box(.045, .035, zrf - zrr - .05), M.dark, sd * (Wc / 2 - .06), H + .03, (zrf + zrr) / 2);
      /* wing mirror and handles are added to the doors below */
    });
    if (type === "hatch") add(box(Wc * .9, .035, .2), M.paint, 0, H - .02, zrr - .08);

    /* 3. interior seen through the glass */
    const cab = zw0 - zbr, rows = [.30, .60];
    if (/[67]/.test(String(c.seating)) && L > 4.3) rows.push(.84);
    rows.forEach((f, i) => {
      const z = zw0 - f * cab;
      if (i === 0) [-1, 1].forEach(sd => { add(box(.46, .5, .1), M.seat, sd * .36, belt - .02, z); add(box(.2, .17, .09), M.seat, sd * .36, belt + .2, z); });
      else { add(box(Wc * .72, .45, .1), M.seat, 0, belt - .05, z); [-.3, 0, .3].forEach(x => add(box(.17, .14, .08), M.seat, x, belt + .17, z)); }
    });
    add(box(Wc * .86, .12, .35), M.seat, 0, belt + .02, zw0 - .2);
    const sw = new THREE.Mesh(new THREE.TorusGeometry(.16, .016, 8, 20), M.seat); sw.position.set(-.36, belt + .1, zw0 - .55); sw.rotation.x = 1.1; g.add(sw);

    /* 4. doors that really open (lower panel + window, hinge at the front edge) */
    const zA = axF - Ra - .03, zB = axR + Ra + .03, yb = cl + .14, count = c.id === 17 ? 1 : 2;
    [-1, 1].forEach(sd => {
      const xo = sd * (W / 2 * fw(zA) + .01);
      for (let i = 0; i < count; i++) {
        const za = zA + (zB - zA) * i / count, zb = zA + (zB - zA) * (i + 1) / count, len = za - zb;
        add(box(.01, belt - yb + .0, len + .02), M.dark, xo - sd * .008, (yb + belt) / 2 - .01, (za + zb) / 2);   /* door opening, visible when door opens */
        const grp = new THREE.Group(); grp.position.set(xo, 0, za); g.add(grp);
        const pan = new THREE.Mesh(box(.025, belt - .02 - yb, len - .012), M.paint); pan.position.set(0, (yb + belt - .02) / 2, -len / 2); grp.add(pan);
        const h = new THREE.Mesh(box(.03, .025, .14), M.chrome); h.position.set(sd * .014, belt - .1, -len * .8); grp.add(h);
        const za2 = Math.min(za, zw0), zb2 = Math.max(zb, zbr);
        if (za2 > zb2 + .1) {
          const gp = new THREE.Shape(), pts = [[zb2, belt]];
          [zbr, zrr, zrf, zw0].forEach(z => { if (z > zb2 + .01 && z < za2 - .01) pts.push([z, topY(z)]); });
          pts.splice(1, 0); const top = [[zb2, topY(zb2)]].concat(pts.slice(1)).concat([[za2, topY(za2)]]);
          gp.moveTo(zb2 - za, belt + .005); gp.lineTo(za2 - za, belt + .005); top.slice().reverse().forEach(p => gp.lineTo(p[0] - za, p[1] - .005));
          const gg = new THREE.ShapeGeometry(gp); gg.rotateY(-Math.PI / 2);
          const gm = new THREE.Mesh(gg, M.glass); gm.position.x = sd * .016; gm.renderOrder = 3; grp.add(gm);
        }
        if (i === 0) { const mr = new THREE.Mesh(box(.12, .09, .17), M.paint); mr.position.set(sd * .08, belt + .08, -.3); grp.add(mr); }
        out.doors.push({ g: grp, side: sd, max: i === 0 ? .85 : .75, a: 0, t: 0 });
      }
    });

    /* 5. wheels, arch liners */
    const tw = .22, rimOf = () => {
      const w = new THREE.Group(), tyre = new THREE.Mesh(new THREE.CylinderGeometry(R, R, tw, 32), M.rubber); tyre.rotation.z = Math.PI / 2; w.add(tyre);
      const face = new THREE.Mesh(new THREE.CylinderGeometry(R * .7, R * .7, tw + .01, 28), M.rimDark); face.rotation.z = Math.PI / 2; w.add(face);
      [-1, 1].forEach(sx => {
        const lip = new THREE.Mesh(new THREE.TorusGeometry(R * .7, .022, 8, 32), M.rim); lip.rotation.y = Math.PI / 2; lip.position.x = sx * (tw / 2 + .004); w.add(lip);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .03, 16), M.rim); hub.rotation.z = Math.PI / 2; hub.position.x = sx * (tw / 2 + .006); w.add(hub);
        const sg = box(.02, .05, R * .62); sg.translate(0, 0, R * .31);
        for (let k = 0; k < 5; k++) { const sp2 = new THREE.Mesh(sg, M.rim); sp2.rotation.x = k * 2 * Math.PI / 5; sp2.position.x = sx * (tw / 2 + .004); w.add(sp2); }
      });
      return w;
    };
    [[axF, 1], [axR, 0]].forEach(([ax]) => {
      add(box(W * .8 * fw(ax) - 2 * (tw + .06), R + Ra - cl, Ra * 2), M.dark, 0, (cl + R + Ra) / 2, ax);
      [-1, 1].forEach(sd => { const w = rimOf(); w.position.set(sd * (W / 2 * fw(ax) - tw / 2 - .01), R, ax); g.add(w); out.wheels.push(w); });
    });

    /* 6. front and rear details */
    const fx = fw(L / 2), gy = (cl + .1 + Hh * .74) / 2 + .05, fz = L / 2;
    add(box(W * .5 * fx, .07, .03), M.dark, 0, cl + .2, fz - .005);   /* lower air intake */
    const b = c.brand;
    if (b === "BMW") [-1, 1].forEach(sd => { add(box(.23, .2, .02), M.chrome, sd * .12, gy, fz + .005); add(box(.2, .17, .03), M.dark, sd * .12, gy, fz + .01); });
    else if (b === "Audi") { add(box(W * .38 * fx, .26, .02), M.chrome, 0, gy, fz + .005); add(box(W * .35 * fx, .23, .03), M.dark, 0, gy, fz + .01); }
    else if (b === "Kia") { add(box(W * .36 * fx, .12, .02), M.chrome, 0, gy + .02, fz + .005); add(box(W * .34 * fx, .1, .03), M.dark, 0, gy + .02, fz + .01); }
    else if (b === "Hyundai") { add(box(W * .5 * fx, .2, .02), M.chrome, 0, gy, fz + .005); add(box(W * .48 * fx, .18, .03), M.dark, 0, gy, fz + .01); }
    else if (b === "Mahindra") for (let i = -3; i <= 3; i++) add(box(.05, .2, .03), i % 2 ? M.dark : M.chrome, i * .078, gy, fz + .01);
    else { add(box(W * .42 * fx, .1, .02), M.chrome, 0, gy, fz + .005); add(box(W * .4 * fx, .08, .03), M.dark, 0, gy, fz + .01); }
    [-1, 1].forEach(sd => {
      add(box(.34, .08, .05), M.head, sd * W * .34 * fx, Hh * .78, fz - .005);
      add(box(.36, .09, .05), M.tail, sd * W * .34, belt - .17, -L / 2 + .005);
    });
    add(box(.5, .12, .02), M.plate, 0, cl + .3, -L / 2 - .005);
    add(box(W * .7, .08, .05), M.dark, 0, cl + .07, -L / 2 + .02);
    if (c.id === 17) { const sp3 = new THREE.Mesh(new THREE.CylinderGeometry(.37, .37, .24, 24), M.rubber); sp3.rotation.x = Math.PI / 2; sp3.position.set(0, belt * .82, -L / 2 - .13); g.add(sp3); }
    out.lights = [M.head]; out.tails = [M.tail];
    out.group = g; out.L = L; out.W = W; out.H = H; out.type = type;
    return out;
  }

  /* ---------- viewer ---------- */
  let S = null;
  const car = id => CARS.find(x => x.id == id) || CARS[0];
  const curId = () => { const a = $("#sd"), m = a && /car-(\d+)/.exec(a.getAttribute("href") || ""); return m ? +m[1] : 1; };

  function css() { if ($("#v360-css")) return; const st = document.createElement("style"); st.id = "v360-css"; st.textContent = CSS; document.head.appendChild(st); }

  function mount(host) {
    if (!window.THREE || typeof CARS === "undefined") return;
    css();
    const sec = document.createElement("section"); sec.id = "v360";
    sec.innerHTML = `<span class="eyebrow">360° showroom</span><h2 class="h2" id="v3n">360° view</h2>
<p class="sub">Drag to turn the car all the way round. Scroll or pinch to zoom. Pick another car above to see it here.</p>
<div class="v3t"><button data-act="tab3" class="on">3D model 360°</button><button data-act="tabp">Photo 360°</button></div>
<div class="v3g"><div class="v3w" id="v3w"><div class="v3h" id="v3h">Drag to rotate · scroll to zoom</div>
<div class="v3p" id="v3p"></div>
<div class="v3o"><button data-act="auto" class="on">⟳ Auto-rotate</button><button data-act="doors">Open doors</button><button data-act="lights">Lights</button><button data-act="drive">Drive</button><button data-act="tour">▶ Tour</button>
<button data-v="0.8,1.25">3/4</button><button data-v="0,1.4">Front</button><button data-v="1.571,1.45">Side</button><button data-v="3.1416,1.4">Rear</button><button data-v="0.8,0.12">Top</button><button data-act="reset">Reset</button><button data-act="full">Full screen</button></div></div>
<aside class="v3s"><h3 id="v3t"></h3><div class="pr" id="v3pr"></div><table id="v3tb"></table>
<h4>Paint colour</h4><div class="sw" id="v3sw"></div><h4>Wheel finish</h4><div id="v3wf"></div>
<p class="note">The 3D car is built for this model's body type, size and colour. It is a showroom visualisation, not a laser scan; colours and details vary by variant.</p></aside></div>`;
    host.parentNode.insertBefore(sec, host);
    const wrap = $("#v3w", sec);
    const r = new THREE.WebGLRenderer({ antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; wrap.insertBefore(r.domElement, wrap.firstChild);
    const sc = new THREE.Scene(); sc.background = new THREE.Color(0x08080a);
    const cam = new THREE.PerspectiveCamera(35, 1.6, .1, 120);
    const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.BoxGeometry(30, 14, 30), new THREE.MeshBasicMaterial({ color: 0x1a1a1a, side: THREE.BackSide })));
    [[0, 6.8, 0, 14, .2, 3, 6], [-8, 4, 0, .2, 3, 12, 4], [8, 4, 0, .2, 3, 12, 4], [0, 3, -14, 16, .4, .4, 5], [0, 3, 14, 16, .4, .4, 5]].forEach(a => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(a[3], a[4], a[5]), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(a[6]) })); m.position.set(a[0], a[1], a[2]); es.add(m);
    });
    sc.environment = new THREE.PMREMGenerator(r).fromScene(es, .02).texture;
    sc.add(new THREE.HemisphereLight(0xffffff, 0x222222, .45));
    const key = new THREE.DirectionalLight(0xffffff, 1.0); key.position.set(4, 8, 5); sc.add(key);
    const rim = new THREE.PointLight(0xff6a2c, .8, 30); rim.position.set(-6, 3, -5); sc.add(rim);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: .6, metalness: .2 })); floor.rotation.x = -Math.PI / 2; sc.add(floor);
    const ringM = new THREE.MeshBasicMaterial({ color: 0xE4500F, side: THREE.DoubleSide }), ring = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.24, 90), ringM); ring.rotation.x = -Math.PI / 2; ring.position.y = .004; sc.add(ring);
    const cv = document.createElement("canvas"); cv.width = cv.height = 128; const cx = cv.getContext("2d"), gr = cx.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, "rgba(0,0,0,.85)"); gr.addColorStop(1, "rgba(0,0,0,0)"); cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = .008; sc.add(blob);

    S = { sec, wrap, r, sc, cam, ring, blob, V: { th: .8, ph: 1.25, rd: 8, tth: .8, tph: 1.25, trd: 8, auto: true, drag: false }, car: null, id: 0, hex: "#000", drive: false, lightsOn: false, doorsOn: false, tour: null, tab: "3d", frames: null, ptr: new Map() };
    bind(sec, wrap); setCar(curId());
    S.ro = new ResizeObserver(resize); S.ro.observe(wrap); resize();
    S.poll = setInterval(() => { const id = curId(); if (S && id !== S.id) setCar(id); if (S && !document.body.contains(S.sec)) dispose(); }, 350);
    (function loop() { if (!S) return; S.raf = requestAnimationFrame(loop); tick(); })();
  }

  function setCar(id) {
    const c = car(id); S.id = c.id; S.hex = c.color;
    if (S.car) { S.sc.remove(S.car.group); S.car.group.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    S.car = buildCar(c, c.color); S.sc.add(S.car.group);
    const L = S.car.L, V = S.V; V.trd = V.rd = L * 1.3 + 1.6; V.min = L * .7; V.max = L * 3.2;
    S.ring.scale.setScalar(L / 3.6); S.blob.scale.set(L * 1.35, S.car.W * 1.9, 1);
    S.car.mats.rim.color.setHex(WHEELS.Silver);
    S.doorsOn = false; S.lightsOn = false; S.drive = false; syncBtns();
    $("#v3n").textContent = c.brand + " " + c.name + " – 360° view"; $("#v3t").textContent = c.brand + " " + c.name;
    $("#v3pr").innerHTML = c.price + "<span>Ex-showroom, approximate</span>";
    const row = (a, b) => b ? `<tr><th style="text-align:left;color:var(--mu);font-weight:500;width:38%">${a}</th><td>${b}</td></tr>` : "";
    $("#v3tb").innerHTML = row("Body", c.body) + row("Engine", c.engine) + row("Fuel", [].concat(c.fuel || []).join(" / ")) + row("Gearbox", c.transmission) + row("Seating", c.seating) +
      row("Size (approx.)", `${S.car.L.toFixed(2)} × ${S.car.W.toFixed(2)} × ${S.car.H.toFixed(2)} m`) + row("Features", [].concat(c.features || []).join(", "));
    $("#v3sw").innerHTML = [c.color].concat(PAINTS).map((p, i) => `<button data-paint="${p}" style="background:${p}" title="${i ? p : "Standard colour"}" class="${i ? "" : "on"}"></button>`).join("");
    $("#v3wf").innerHTML = Object.keys(WHEELS).map((k, i) => `<button class="chip ${i ? "" : "on"}" data-wheel="${k}">${k}</button>`).join("");
    const v = S.V; v.tth = .8; v.tph = 1.25;
    if (S.tab === "photo") loadPhoto();
  }

  function view(th, ph) { const V = S.V; V.auto = false; S.tour = null; let d = th - (V.th % (2 * Math.PI)); d = ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; V.tth = V.th + d; V.tph = ph; syncBtns(); }
  function syncBtns() {
    if (!S) return; const on = (a, f) => { const b = $(`[data-act="${a}"]`, S.sec); if (b) b.classList.toggle("on", !!f); };
    on("auto", S.V.auto); on("doors", S.doorsOn); on("lights", S.lightsOn); on("drive", S.drive); on("tour", S.tour);
  }

  function bind(sec, wrap) {
    const cvs = S.r.domElement, V = S.V;
    cvs.addEventListener("pointerdown", e => { cvs.setPointerCapture(e.pointerId); S.ptr.set(e.pointerId, e); V.drag = true; if (S.tour) { S.tour = null; syncBtns(); } });
    cvs.addEventListener("pointermove", e => {
      const p = S.ptr.get(e.pointerId); if (!p) return;
      if (S.ptr.size === 2) {
        const o = [...S.ptr.values()].find(q => q.pointerId !== e.pointerId), d0 = Math.hypot(p.clientX - o.clientX, p.clientY - o.clientY), d1 = Math.hypot(e.clientX - o.clientX, e.clientY - o.clientY);
        V.trd = clamp(V.trd * d0 / Math.max(d1, 1), V.min, V.max);
      } else { V.tth -= (e.clientX - p.clientX) * .008; V.tph = clamp(V.tph - (e.clientY - p.clientY) * .006, .1, 1.5); }
      S.ptr.set(e.pointerId, e);
    });
    const up = e => { S.ptr.delete(e.pointerId); if (!S.ptr.size) V.drag = false; };
    cvs.addEventListener("pointerup", up); cvs.addEventListener("pointercancel", up);
    cvs.addEventListener("wheel", e => { e.preventDefault(); V.trd = clamp(V.trd * (1 + e.deltaY * .001), V.min, V.max); }, { passive: false });
    sec.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b || !S) return; const d = b.dataset;
      if (d.v) { const a = d.v.split(","); view(+a[0], +a[1]); }
      if (d.paint) { S.car.mats.paint.color.set(d.paint); $$$("#v3sw button").forEach(x => x.classList.toggle("on", x === b)); }
      if (d.wheel) { S.car.mats.rim.color.setHex(WHEELS[d.wheel]); $$$("#v3wf .chip").forEach(x => x.classList.toggle("on", x === b)); }
      switch (d.act) {
        case "auto": V.auto = !V.auto; break;
        case "doors": S.doorsOn = !S.doorsOn; break;
        case "lights": S.lightsOn = !S.lightsOn; break;
        case "drive": S.drive = !S.drive; break;
        case "reset": V.auto = true; V.tth = V.th + ((.8 - V.th) % (2 * Math.PI)); V.tph = 1.25; V.trd = S.car.L * 1.3 + 1.6; S.doorsOn = S.lightsOn = S.drive = false; S.tour = null; break;
        case "tour": S.tour = S.tour ? null : { t0: performance.now(), th0: V.th }; if (S.tour) { V.auto = false; S.lightsOn = true; } break;
        case "full": { const w = S.wrap; document.fullscreenElement ? document.exitFullscreen() : (w.requestFullscreen ? w.requestFullscreen() : 0); break; }
        case "tab3": tab("3d"); break;
        case "tabp": tab("photo"); break;
      }
      syncBtns();
    });
  }
  const $$$ = s => [...document.querySelectorAll(s)];

  function tab(t) {
    S.tab = t; const p = $("#v3p", S.sec); $$$("#v360 .v3t button").forEach((b, i) => b.classList.toggle("on", (i == 0) == (t == "3d")));
    S.r.domElement.style.visibility = t == "3d" ? "visible" : "hidden"; $(".v3o", S.sec).style.display = t == "3d" ? "flex" : "none"; p.style.display = t == "3d" ? "none" : "grid";
    if (t == "photo") loadPhoto();
  }
  async function loadPhoto() {
    const p = $("#v3p", S.sec), c = car(S.id), id = S.id; p.innerHTML = `<div><img src="${c.image}" alt="${c.name}"><p>Looking for 360° photo frames…</p></div>`;
    const fr = []; for (let i = 1; i <= 72; i++) {
      const im = await new Promise(ok => { const m = new Image(); m.onload = () => ok(m); m.onerror = () => ok(null); m.src = `images/360/car-${pad(id)}/${pad(i)}.jpg`; });
      if (!im) break; fr.push(im); if (!S || S.id !== id) return;
    }
    if (fr.length < 8) { $("p", p).textContent = `No 360° photo frames for this car yet. Add 24–36 photos taken all the way round the car as images/360/car-${pad(id)}/01.jpg, 02.jpg … and they will spin here. Use the "3D model 360°" tab for the full 360° view now.`; return; }
    p.innerHTML = `<div><img id="v3pi" src="${fr[0].src}" draggable="false"><p>Drag left or right to turn the real car (${fr.length} photos).</p></div>`;
    const im = $("#v3pi", p); let idx = 0, x0 = null, i0 = 0;
    im.onpointerdown = e => { im.setPointerCapture(e.pointerId); x0 = e.clientX; i0 = idx; };
    im.onpointermove = e => { if (x0 === null) return; idx = ((i0 + Math.round((e.clientX - x0) / (im.clientWidth / fr.length))) % fr.length + fr.length) % fr.length; im.src = fr[idx].src; };
    im.onpointerup = () => { x0 = null; };
  }

  function resize() { if (!S) return; const w = S.wrap.clientWidth, h = S.wrap.clientHeight; if (!w || !h) return; S.r.setSize(w, h, false); S.cam.aspect = w / h; S.cam.updateProjectionMatrix(); }

  function tick() {
    const V = S.V, C = S.car; if (!C || S.tab !== "3d") return;
    if (S.tour) {
      const p = (performance.now() - S.tour.t0) / 14000;
      if (p >= 1) { S.tour = null; V.auto = true; syncBtns(); }
      else { V.tth = V.th = S.tour.th0 + p * Math.PI * 2; V.tph = V.ph = 1.25 - .35 * Math.sin(p * Math.PI * 2) * .6; V.trd = V.rd = (C.L * 1.3 + 1.6) * (1 - .12 * Math.sin(p * Math.PI)); S.doorsOn = p > .3 && p < .62; }
    } else if (V.auto && !V.drag) V.tth += .006;
    V.th += (V.tth - V.th) * .14; V.ph += (V.tph - V.ph) * .14; V.rd += (V.trd - V.rd) * .14;
    C.doors.forEach(d => { d.t = S.doorsOn ? 1 : 0; d.a += (d.t - d.a) * .1; d.g.rotation.y = -d.side * d.a * d.max; });
    if (S.drive || S.tour) C.wheels.forEach(w => { w.rotation.x -= .09; });
    const hl = C.mats.head, tl = C.mats.tail; hl.emissiveIntensity += ((S.lightsOn ? 1.8 : .15) - hl.emissiveIntensity) * .15; tl.emissiveIntensity += ((S.lightsOn ? 1.5 : .3) - tl.emissiveIntensity) * .15;
    const ty = C.H * .42; S.cam.position.set(V.rd * Math.sin(V.ph) * Math.sin(V.th), ty + V.rd * Math.cos(V.ph), V.rd * Math.sin(V.ph) * Math.cos(V.th));
    S.cam.lookAt(0, ty, 0); S.r.render(S.sc, S.cam);
  }

  function dispose() {
    if (!S) return; const s = S; S = null; cancelAnimationFrame(s.raf); clearInterval(s.poll); s.ro && s.ro.disconnect();
    s.sc.traverse(o => { if (o.geometry) o.geometry.dispose(); }); s.r.dispose(); s.r.domElement.remove(); s.sec.remove();
  }

  /* ---------- attach to the Showroom page ---------- */
  function check() {
    const host = $("#showroom-root");
    if (S && !document.body.contains(S.sec)) dispose();
    if (host && !$("#v360")) { try { mount(host); } catch (e) { console.error("360 viewer:", e); } }
    else if (!host && S) dispose();
  }
  new MutationObserver(check).observe(document.body, { childList: true, subtree: true });
  window.AV360 = { check, SPEC };
  check();
})();
