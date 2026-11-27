/*
  Shortcuts used in the 3D scene
    P = the player (x, z, yaw = left/right turn, pitch = look up/down)
    INT = the four things you can use: three learning objects, then the great tree
    dn = learning objects finished   tdone = great tree finished
    C = the color palette   R0 = clearing radius
*/
/* world.js: The 3D forest: clearings, trees, learning objects, guide, movement. */
/* ---------- 3D forest ---------- */
// Small random number generator so each region always looks the same.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const KINDS = [
  "cone",
  "ball",
  "tall",
  "oct",
  "cube",
  "cone",
  "ball",
  "tall",
  "oct",
  "cube",
  "cone",
  "ball",
];
// Where the three learning objects and the great tree stand in a region.
const POS = (mi) => {
  const r = rng(1000 + mi * 77),
    j = (s) => (r() - 0.5) * s;
  return {
    o: [
      [-7 + j(2.4), 3 + j(2.4)],
      [7 + j(2.4), 2 + j(2.4)],
      [j(2.4), -2 + j(2.4)],
    ],
    t: [j(1.2), -10],
  };
};
const MC = {};
// Loads an optional clearing model from config.js.
function loadModel(mi, cb) {
  const d = CLEARING_MODELS[mi];
  if (!d) return;
  if (MC[mi]) {
    cb(MC[mi].clone());
    return;
  }
  try {
    const f = CLEARING_FORMAT,
      fin = (o) => {
        MC[mi] = o;
        cb(o.clone());
      };
    if (f == "glb" || f == "gltf")
      new THREE.GLTFLoader().parse(
        b64buf(d),
        "",
        (g) => fin(g.scene),
        () => {},
      );
    else if (f == "obj") fin(new THREE.OBJLoader().parse(atob(d.split(",")[1])));
    else if (f == "stl") {
      const m = new THREE.Mesh(
        new THREE.STLLoader().parse(b64buf(d)),
        new THREE.MeshLambertMaterial({ color: 0x70b59d, side: THREE.DoubleSide }),
      );
      m.rotation.x = STL_ROT_X;
      fin(m);
    }
  } catch (e) {
    console.warn("Model failed", e);
  }
}
function useScene(ref, deps, build) {
  useEffect(() => {
    const el = ref.current;
    let w = el.clientWidth,
      h = el.clientHeight;
    const r = new THREE.WebGLRenderer({ antialias: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.setSize(w, h);
    r.domElement.className = "w3";
    el.prepend(r.domElement);
    const sc = new THREE.Scene(),
      cam = new THREE.PerspectiveCamera(68, w / h, 0.1, 160);
    cam.rotation.order = "YXZ";
    sc.add(new THREE.AmbientLight(0xffffff, 0.85));
    const dl = new THREE.DirectionalLight(0xffffff, 0.7);
    dl.position.set(5, 12, 6);
    sc.add(dl);
    const tick = build(sc, cam, () => [el.clientWidth, el.clientHeight], r.domElement),
      ck = new THREE.Clock();
    let id;
    const ro = new ResizeObserver(() => {
      w = el.clientWidth;
      h = el.clientHeight;
      r.setSize(w, h);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    });
    ro.observe(el);
    const loop = () => {
      id = requestAnimationFrame(loop);
      tick(ck.getElapsedTime());
      r.render(sc, cam);
    };
    loop();
    return () => {
      cancelAnimationFrame(id);
      ro.disconnect();
      r.dispose();
      el.removeChild(r.domElement);
    };
  }, deps);
}
// Plants the ring of trees around the clearing.
function addForest(sc, mi, R0, C) {
  const r = rng(7000 + mi * 31),
    kind = KINDS[mi],
    N = 140,
    ch = { cone: 2, ball: 1.6, tall: 3, oct: 1.7, cube: 1.2 }[kind];
  const geo = {
    cone: () => new THREE.ConeGeometry(1.5, 4, 7),
    ball: () => new THREE.SphereGeometry(1.6, 8, 6),
    tall: () => new THREE.ConeGeometry(1.05, 6, 6),
    oct: () => new THREE.OctahedronGeometry(1.7),
    cube: () => new THREE.BoxGeometry(2.4, 2.4, 2.4),
  }[kind]();
  geo.translate(0, ch, 0);
  const tr = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.22, 0.3, 1, 6).translate(0, 0.5, 0),
      new THREE.MeshLambertMaterial({ color: C.trunk }),
      N,
    ),
    cA = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: C.ta }), N),
    cB = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: C.tb }), N),
    d = new THREE.Object3D();
  let ia = 0,
    ib = 0;
  for (let i = 0; i < N; i++) {
    const a = r() * TAU,
      rad = R0 + 1.4 + r() * (r() < 0.6 ? 9 : 20),
      s = 0.8 + r() * 1,
      x = Math.cos(a) * rad,
      z = Math.sin(a) * rad;
    d.position.set(x, 0, z);
    d.rotation.set(0, 0, 0);
    d.scale.set(s, 2.4 * s, s);
    d.updateMatrix();
    tr.setMatrixAt(i, d.matrix);
    d.position.y = 2.4 * s;
    d.rotation.y = r() * TAU;
    d.scale.set(s, s, s);
    d.updateMatrix();
    if (i % 2) cB.setMatrixAt(ib++, d.matrix);
    else cA.setMatrixAt(ia++, d.matrix);
  }
  cA.count = ia;
  cB.count = ib;
  sc.add(tr, cA, cB);
}
// Builds one learning object (rune stone, crystal, or book stand).
function objMesh(i, done, C) {
  const g = new THREE.Group(),
    L = (c) => new THREE.MeshLambertMaterial({ color: c }),
    B = (c) => new THREE.MeshBasicMaterial({ color: c }),
    gl = done ? C.sg : C.sn;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.05, 0.35, 10), L(C.dk));
  base.position.y = 0.17;
  g.add(base);
  if (i == 0) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2, 0.35), L(C.dk));
    s.position.y = 1.4;
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.6), B(gl));
    f.position.set(0, 1.4, 0.19);
    g.add(s, f);
  } else if (i == 1) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 0.8, 8), L(C.dk));
    p.position.y = 0.75;
    const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.7), B(gl));
    c.scale.y = 1.6;
    c.position.y = 2;
    g.add(p, c);
  } else {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.1, 0.22), L(C.dk));
    p.position.y = 0.85;
    const t = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 1), L(C.dk));
    t.position.y = 1.45;
    t.rotation.x = -0.5;
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), B(gl));
    f.position.set(0, 1.51, 0);
    f.rotation.x = -Math.PI / 2 - 0.5;
    g.add(p, t, f);
  }
  const fl = new THREE.Mesh(new THREE.OctahedronGeometry(0.22), B(C.sn));
  fl.position.y = 3.2;
  g.add(fl);
  g.userData.fl = fl;
  if (done) {
    const rg = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.05, 8, 32), B(C.sg));
    rg.rotation.x = Math.PI / 2;
    rg.position.y = 0.1;
    g.add(rg);
  }
  return g;
}
// Builds the great tree. Its glowing orbs light up as lessons are finished.
function treeMesh(dn, tdone, C) {
  const g = new THREE.Group(),
    L = (c) => new THREE.MeshLambertMaterial({ color: c }),
    B = (c) => new THREE.MeshBasicMaterial({ color: c });
  const tk = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, 6.5, 10), L(C.trunk));
  tk.position.y = 3.25;
  g.add(tk);
  [
    [0, 8.6, 0, 4.3, C.ta],
    [1.8, 10.4, 0.6, 3.1, C.tb],
    [-1.8, 9.8, -0.6, 3, C.tb],
    [0, 11.6, 0, 2.4, C.ta],
  ].forEach((p) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(p[3], 12, 9), L(p[4]));
    m.position.set(p[0], p[1], p[2]);
    m.scale.y = 0.8;
    g.add(m);
  });
  const orbs = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.5,
      o = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), B(i < dn ? C.sn : C.dim));
    o.position.set(Math.cos(a) * 4.7, 6.6 + i * 0.4, Math.sin(a) * 4.7);
    g.add(o);
    orbs.push(o);
  }
  if (tdone) {
    const r = rng(5);
    for (let i = 0; i < 24; i++) {
      const a = r() * TAU,
        e = r() * 1.2,
        b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), B(C.sn));
      b.position.set(
        Math.cos(a) * 3.8 * Math.cos(e * 0.5),
        8.6 + Math.sin(e) * 3,
        Math.sin(a) * 3.8 * Math.cos(e * 0.5),
      );
      g.add(b);
    }
  }
  if (dn == 3 && !tdone) {
    const rg = new THREE.Mesh(new THREE.TorusGeometry(3, 0.08, 8, 48), B(C.sn));
    rg.rotation.x = Math.PI / 2;
    rg.position.y = 0.1;
    g.add(rg);
    g.userData.ring = rg;
  }
  g.userData.orbs = orbs;
  return g;
}
// The whole 3D scene: builds it, moves the player, updates labels and minimap.
function Journey({ mi, dn, tdone, fx, theme, onNear, R, children }) {
  const ref = useRef();
  useScene(ref, [mi, dn.join(), tdone, theme, fx.lantern], (sc, cam, size, dom) => {
    const col = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    const bg = new THREE.Color(col("--bg")),
      dk = new THREE.Color("#29604B"),
      sg = new THREE.Color("#70B59D"),
      sn = new THREE.Color("#E2C794"),
      ink = new THREE.Color("#0B2027");
    const C = {
      dk,
      sg,
      sn,
      ta: dk.clone().lerp(sg, ((mi * 0.17) % 1) * 0.6),
      tb: dk.clone().lerp(sg, 0.4 + ((mi * 0.23) % 1) * 0.6),
      trunk: dk.clone().lerp(ink, 0.45),
      dim: bg.clone().lerp(sg, 0.5),
    };
    sc.background = bg;
    sc.fog = new THREE.Fog(bg, 6, fx.lantern ? 70 : 36);
    const R0 = 14;
    const out = new THREE.Mesh(
      new THREE.PlaneGeometry(320, 320),
      new THREE.MeshLambertMaterial({ color: bg.clone().lerp(dk, 0.3) }),
    );
    out.rotation.x = -Math.PI / 2;
    sc.add(out);
    const inn = new THREE.Mesh(
      new THREE.CircleGeometry(R0 + 1, 48),
      new THREE.MeshLambertMaterial({ color: bg.clone().lerp(sg, 0.55) }),
    );
    inn.rotation.x = -Math.PI / 2;
    inn.position.y = 0.02;
    sc.add(inn);
    const rg = new THREE.Mesh(
      new THREE.RingGeometry(R0 - 0.3, R0 + 0.1, 64),
      new THREE.MeshBasicMaterial({ color: sn, transparent: true, opacity: 0.7 }),
    );
    rg.rotation.x = -Math.PI / 2;
    rg.position.y = 0.04;
    sc.add(rg);
    addForest(sc, mi, R0, C);
    const pos = POS(mi),
      INT = [...pos.o, pos.t],
      fr = rng(300 + mi);
    const fg = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.13, 6, 5),
        new THREE.MeshBasicMaterial({ color: sn }),
        34,
      ),
      rk = new THREE.InstancedMesh(
        new THREE.DodecahedronGeometry(0.32),
        new THREE.MeshLambertMaterial({ color: sg }),
        16,
      ),
      dm = new THREE.Object3D();
    const scat = (m, n, y) => {
      for (let i = 0; i < n; i++) {
        let x,
          z,
          ok = false,
          t = 0;
        while (!ok && t++ < 30) {
          const a = fr() * TAU,
            rr = Math.sqrt(fr()) * (R0 - 1.2);
          x = Math.cos(a) * rr;
          z = Math.sin(a) * rr;
          ok = INT.every((p) => Math.hypot(p[0] - x, p[1] - z) > (p === INT[3] ? 5 : 2.2));
        }
        dm.position.set(x, y, z);
        dm.scale.setScalar(0.7 + fr() * 0.8);
        dm.updateMatrix();
        m.setMatrixAt(i, dm.matrix);
      }
    };
    scat(fg, 34, 0.15);
    scat(rk, 16, 0.15);
    sc.add(fg, rk);
    const objs = pos.o.map((p, i) => {
      const g = objMesh(i, dn.includes(i), C);
      g.position.set(p[0], 0, p[1]);
      g.rotation.y = Math.atan2(-p[0], -(p[1] - 11)) + Math.PI;
      sc.add(g);
      return g;
    });
    const tg = treeMesh(dn.length, tdone, C);
    tg.position.set(pos.t[0], 0, pos.t[1]);
    sc.add(tg);
    const G = new THREE.Group(),
      L = (c) => new THREE.MeshLambertMaterial({ color: c }),
      B = (c) => new THREE.MeshBasicMaterial({ color: c });
    G.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), L(sn)));
    [-0.1, 0.1].forEach((x) => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), B(ink));
      e.position.set(x, 0.06, -0.26);
      G.add(e);
    });
    const wL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.02, 0.3), L(sg)),
      wR = wL.clone();
    wL.position.x = -0.4;
    wR.position.x = 0.4;
    G.add(wL, wR);
    const hl = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.025, 6, 24), B(sn));
    hl.rotation.x = Math.PI / 2;
    hl.position.y = 0.5;
    G.add(hl);
    G.add(new THREE.PointLight(0xe2c794, 0.7, 9));
    const P = PL[mi] || (PL[mi] = { x: 0, z: 11, yaw: 0, pitch: 0 });
    G.position.set(P.x + 1.5, 2, P.z - 2);
    sc.add(G);
    loadModel(mi, (o) => {
      o.scale.setScalar(MODEL_SCALE);
      o.position.set(...MODEL_OFFSET);
      sc.add(o);
    });
    let dr = false,
      lx = 0,
      ly = 0;
    dom.addEventListener("pointerdown", (e) => {
      dr = true;
      lx = e.clientX;
      ly = e.clientY;
      try {
        dom.setPointerCapture(e.pointerId);
      } catch (x) {}
    });
    dom.addEventListener("pointerup", () => {
      dr = false;
    });
    dom.addEventListener("pointermove", (e) => {
      if (!dr || BLOCK.v || FOCUS.k >= 0) return;
      AUTO.v = false;
      P.yaw -= (e.clientX - lx) * 0.005;
      P.pitch = clamp(P.pitch - (e.clientY - ly) * 0.003, -0.5, 0.5);
      lx = e.clientX;
      ly = e.clientY;
    });
    const v3 = new THREE.Vector3(),
      circ = [...pos.o.map((p) => [p[0], p[1], 1]), [pos.t[0], pos.t[1], 1.9]];
    const mxc = R.mini.current,
      mx = mxc && mxc.getContext("2d"),
      ms = 64 / R0;
    let last = 0,
      ln0 = -2;
    const tgtId = () => {
      for (let i = 0; i < 3; i++) if (!dn.includes(i)) return i;
      return tdone ? -1 : 3;
    };
    const turn = (to, rate, dt) => {
      const d = ((((to - P.yaw) % TAU) + TAU + Math.PI) % TAU) - Math.PI;
      P.yaw += d * Math.min(1, dt * rate);
    };
    return (t) => {
      const dt = Math.min(t - last, 0.05);
      last = t;
      const sp = fx.boots ? 6.8 : 4.4,
        ti = tgtId(),
        tp = ti >= 0 ? INT[ti] : null,
        dx = tp ? tp[0] - P.x : 0,
        dz = tp ? tp[1] - P.z : -1,
        dist = Math.hypot(dx, dz),
        hd = Math.atan2(-dx, -dz);
      if (FOCUS.k >= 0) {
        const q = INT[FOCUS.k];
        turn(Math.atan2(-(q[0] - P.x), -(q[1] - P.z)), 3, dt);
        P.pitch *= 0.9;
      } else if (!BLOCK.v) {
        const tn = KEYS.tl - KEYS.tr,
          sd = KEYS.r - KEYS.l;
        let mv = KEYS.f - KEYS.b;
        if (tn || mv || sd) AUTO.v = false;
        if (AUTO.v && tp) {
          if (dist > (ti == 3 ? 4.2 : 2.8)) {
            turn(hd, 4, dt);
            mv = 1;
          } else AUTO.v = false;
        }
        P.yaw += tn * 1.9 * dt;
        if (mv || sd) {
          const fx0 = -Math.sin(P.yaw),
            fz0 = -Math.cos(P.yaw),
            rx = Math.cos(P.yaw),
            rz = -Math.sin(P.yaw);
          P.x += (fx0 * mv + rx * sd) * sp * dt;
          P.z += (fz0 * mv + rz * sd) * sp * dt;
        }
        circ.forEach((c) => {
          const ex = P.x - c[0],
            ez = P.z - c[1],
            dd = Math.hypot(ex, ez),
            mn = c[2] + 0.5;
          if (dd < mn && dd > 0) {
            P.x = c[0] + (ex / dd) * mn;
            P.z = c[1] + (ez / dd) * mn;
          }
        });
        const rr = Math.hypot(P.x, P.z);
        if (rr > R0 - 1.2) {
          P.x *= (R0 - 1.2) / rr;
          P.z *= (R0 - 1.2) / rr;
        }
      }
      cam.position.set(P.x, 1.65, P.z);
      cam.rotation.set(P.pitch, P.yaw, 0);
      objs.forEach((g, i) => {
        const f = g.userData.fl;
        if (!CALM) {
          f.rotation.y = t * 1.5;
          f.position.y = 3.2 + Math.sin(t * 2 + i) * 0.15;
        }
      });
      if (tg.userData.ring && !CALM) tg.userData.ring.scale.setScalar(1 + Math.sin(t * 3) * 0.05);
      tg.userData.orbs.forEach((o, i) => {
        if (!CALM) o.position.y = 6.6 + i * 0.4 + Math.sin(t * 1.6 + i * 2) * 0.2;
      });
      let want;
      if (AUTO.v && tp) {
        const ah = Math.max(0, Math.min(5, dist - 1.8));
        want = new THREE.Vector3(P.x + (dx / dist) * ah, 2.2, P.z + (dz / dist) * ah);
      } else {
        const fx0 = -Math.sin(P.yaw),
          fz0 = -Math.cos(P.yaw),
          rx = Math.cos(P.yaw),
          rz = -Math.sin(P.yaw);
        want = new THREE.Vector3(
          P.x + fx0 * 2.4 + rx * 1.5,
          2 + (CALM ? 0 : Math.sin(t * 2) * 0.2),
          P.z + fz0 * 2.4 + rz * 1.5,
        );
      }
      G.position.lerp(want, 0.05);
      G.rotation.y = AUTO.v && tp ? hd : P.yaw;
      hl.rotation.z = CALM ? 0 : t * 2;
      const fl = CALM ? 0 : Math.sin(t * 14) * 0.5;
      wL.rotation.z = fl;
      wR.rotation.z = -fl;
      let best = -1,
        bd = 1e9;
      INT.forEach((p, i) => {
        const d = Math.hypot(p[0] - P.x, p[1] - P.z),
          th = i == 3 ? 5.6 : 3.6;
        if (d < th && d < bd) {
          bd = d;
          best = i;
        }
      });
      if (best !== ln0) {
        ln0 = best;
        onNear(best);
      }
      const [w, h] = size();
      INT.forEach((p, i) => {
        const el = R.lbl.current[i];
        if (!el) return;
        v3.set(p[0], i == 3 ? 12.6 : 3.4, p[1]).project(cam);
        const dd = Math.hypot(p[0] - P.x, p[1] - P.z),
          ok = !BLOCK.v && v3.z < 1 && Math.abs(v3.x) < 1.1 && dd < (i == 3 ? 40 : 24);
        el.style.opacity = ok ? 1 : 0;
        el.style.left = (v3.x * 0.5 + 0.5) * w + "px";
        el.style.top = (-v3.y * 0.5 + 0.5) * h + "px";
      });
      const pn = PANEL.current;
      if (pn && FOCUS.k >= 0) {
        const q = INT[FOCUS.k];
        v3.set(q[0], 2.6, q[1]).project(cam);
        pn.style.setProperty("--px", clamp((v3.x * 0.5 + 0.5) * w + w * 0.26, 320, w - 320) + "px");
        pn.style.setProperty("--py", clamp((-v3.y * 0.5 + 0.5) * h, h * 0.42, h * 0.55) + "px");
      }
      const ar = R.arrow.current;
      if (ar && fx.compass) ar.style.transform = "rotate(" + -(hd - P.yaw) + "rad)";
      if (mx) {
        mx.clearRect(0, 0, 150, 150);
        mx.strokeStyle = "#70B59D";
        mx.lineWidth = 2;
        mx.beginPath();
        mx.arc(75, 75, R0 * ms, 0, TAU);
        mx.stroke();
        INT.forEach((p, i) => {
          const a = 75 + p[0] * ms,
            b = 75 + p[1] * ms;
          mx.fillStyle = (i == 3 ? tdone : dn.includes(i))
            ? "#70B59D"
            : i == ti
              ? "#E2C794"
              : "#29604B";
          if (i == 3) {
            mx.beginPath();
            mx.arc(a, b, 8, 0, TAU);
            mx.fill();
          } else mx.fillRect(a - 5, b - 5, 10, 10);
          if (i == ti) {
            mx.strokeStyle = "#F6F1D1";
            mx.lineWidth = 2;
            mx.strokeRect(a - 8, b - 8, 16, 16);
          }
        });
        mx.save();
        mx.translate(75 + P.x * ms, 75 + P.z * ms);
        mx.rotate(-P.yaw);
        mx.fillStyle = "#F6F1D1";
        mx.beginPath();
        mx.moveTo(0, -8);
        mx.lineTo(6, 6);
        mx.lineTo(-6, 6);
        mx.closePath();
        mx.fill();
        mx.restore();
      }
    };
  });
  return html`<div className=${"fs" + (CALM ? " calm" : "")} ref=${ref} role="application" aria-label="3D forest clearing. Walk with W A S D, look with arrow keys or by dragging, press E at glowing objects.">${children}</div>`;
}
// On-screen walking buttons for phones and tablets.
function Pad() {
  const hold = (k) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      KEYS[k] = 1;
      AUTO.v = false;
    },
    onPointerUp: () => (KEYS[k] = 0),
    onPointerLeave: () => (KEYS[k] = 0),
    onPointerCancel: () => (KEYS[k] = 0),
  });
  return html`<div className="pad">
      <button className="g" ...${hold("tl")}>Turn L</button>
      <button className="g" ...${hold("f")}>Forward</button>
      <button className="g" ...${hold("tr")}>Turn R</button>
      <button className="g" ...${hold("l")}>Left</button>
      <button className="g" ...${hold("b")}>Back</button>
      <button className="g" ...${hold("r")}>Right</button>
    </div>`;
}
