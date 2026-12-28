const T = window.THREE;
const mat = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.55 });
const glow = (c) => new T.MeshBasicMaterial({ color: c });
const add = (p, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
const ball = (r) => new T.SphereGeometry(r, 14, 12);
const tube = (a, b, h) => new T.CylinderGeometry(a, b, h, 12);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function makePerson(shirt = pick([0x7f1d1d, 0x4c1d95, 0x065f46, 0x9d174d, 0x92400e, 0x1e3a8a]), santa = false) {
  const g = new T.Group(), skin = mat(pick([0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524]));
  const top = mat(shirt), pants = mat(santa ? 0xb91c1c : pick([0x111827, 0x1e3a5f, 0x3f3f46])), shoe = mat(0x0a0a0a);
  const hair = mat(santa ? 0xf8fafc : pick([0x0c0a09, 0x291709, 0x4a2c16]));
  const limb = (x, y, len, r, m1, m2, end) => {
    const j = new T.Group(); j.position.set(x, y, 0); g.add(j);
    add(j, ball(r), m1); add(j, tube(r, r * 0.8, len), m1, 0, -len / 2);
    j.lower = new T.Group(); j.lower.position.y = -len; j.add(j.lower);
    add(j.lower, ball(r * 0.8), m2); add(j.lower, tube(r * 0.8, r * 0.55, len), m2, 0, -len / 2);
    add(j.lower, ball(r * 0.75), end, 0, -len, end === shoe ? 0.05 : 0).scale.z = end === shoe ? 1.8 : 1;
    return j;
  };
  g.legs = [-0.11, 0.11].map((x) => limb(x, 0.82, 0.39, 0.1, pants, pants, shoe));
  add(g, tube(0.19, 0.17, 0.16), pants, 0, 0.87).scale.z = 0.7;
  add(g, tube(0.26, 0.18, 0.54), top, 0, 1.2).scale.z = 0.65;
  add(g, ball(0.26), top, 0, 1.45).scale.set(1, 0.45, 0.65);
  g.arms = [-0.29, 0.29].map((x) => limb(x, 1.43, 0.29, 0.072, top, santa ? top : skin, skin));
  add(g, tube(0.065, 0.075, 0.13), skin, 0, 1.57);
  add(g, ball(0.16), skin, 0, 1.74).scale.set(0.95, 1.15, 0.95);
  [-1, 1].forEach((d) => {
    add(g, ball(0.024), glow(0xffffff), d * 0.055, 1.765, 0.14);
    add(g, ball(0.012), glow(0x1c1917), d * 0.055, 1.765, 0.163);
    add(g, new T.BoxGeometry(0.06, 0.012, 0.02), hair, d * 0.057, 1.805, 0.148);
    add(g, ball(0.03), skin, d * 0.155, 1.74, 0);
  });
  add(g, new T.ConeGeometry(0.022, 0.07, 8), skin, 0, 1.725, 0.165);
  add(g, new T.BoxGeometry(0.07, 0.016, 0.02), mat(0x9f1239), 0, 1.665, 0.142);
  add(g, ball(0.17), hair, 0, 1.8, -0.035);
  if (santa || Math.random() < 0.5) {
    add(g, new T.ConeGeometry(0.11, 0.28, 14), mat(santa ? 0xdc2626 : pick([0xfacc15, 0xf472b6, 0x38bdf8])), 0, 2.07, -0.03);
    add(g, ball(0.04), mat(0xffffff), 0, 2.22, -0.03);
  } else if (Math.random() < 0.5) add(g, ball(0.17), hair, 0, 1.67, -0.08).scale.y = 1.3;
  if (santa) { add(g, ball(0.13), hair, 0, 1.62, 0.1); add(g, tube(0.22, 0.22, 0.08), shoe, 0, 1.0).scale.z = 0.75; }
  return g;
}

export function pose(p, t, mode) {
  const s = Math.sin(t * 7), walk = mode === 'walk', dance = mode === 'dance';
  [p.legs, p.arms].forEach((set, k) => set.forEach((j, i) => {
    const d = i ? 1 : -1, arm = k === 1;
    j.rotation.x = walk ? d * s * (arm ? -0.5 : 0.55) : 0;
    j.rotation.z = arm ? d * (dance ? 2.1 + Math.sin(t * 6 + i * 2) * 0.5 : 0.1) : 0;
    j.lower.rotation.x = arm ? (walk ? -0.4 : -0.2) : (walk ? Math.max(0, -d * s) * 0.8 : 0);
  }));
  p.position.y = dance ? Math.abs(Math.sin(t * 5)) * 0.12 : 0;
}

export function createParty(scene) {
  // dance floor
  const tiles = [], colors = [0xdb2777, 0x7c3aed, 0x0284c7, 0xca8a04];
  for (let x = 0; x < 6; x++) for (let z = 0; z < 5; z++)
    tiles.push(add(scene, new T.BoxGeometry(1.15, 0.03, 1.15), glow(colors[(x + z) % 4]), -3 + x * 1.2, 0.02, -4.5 + z * 1.2));
  // DJ booth and speakers
  add(scene, new T.BoxGeometry(2.8, 1.1, 0.8), mat(0x312e81), 0, 0.55, -7.6);
  [-0.6, 0.6].forEach((x) => add(scene, tube(0.35, 0.35, 0.06), glow(0x111827), x, 1.14, -7.6));
  [-2.4, 2.4].forEach((x) => {
    add(scene, new T.BoxGeometry(0.9, 1.9, 0.8), mat(0x111827), x, 0.95, -7.8);
    add(scene, tube(0.3, 0.3, 0.05), glow(0x64748b), x, 1.2, -7.38).rotation.x = Math.PI / 2;
  });
  const dj = makePerson(0xfacc15); dj.position.set(0, 0, -8.4); scene.add(dj);
  // crowd
  const crowd = [[-2.5,-3.5],[-1,-2],[1,-3.8],[2.6,-2.2],[0.2,-0.8],[-2.8,-0.6],[2.2,-5],[-1.4,-5],[5,1],[6,2],[-6,3],[-5,4]].map(([x, z], i) => {
    const p = makePerson(); p.position.set(x, 0, z); p.rotation.y = i * 1.7; scene.add(p); return p;
  });
  // christmas tree
  [0, 1, 2].forEach((i) => add(scene, new T.ConeGeometry(1.4 - i * 0.35, 1.3, 16), mat(0x166534), 7, 1 + i * 0.75, -6));
  for (let i = 0; i < 30; i++) {
    const h = Math.random() * 2.4, r = 1.3 - h * 0.45, a = i * 2.4;
    add(scene, ball(0.08), glow(pick(colors)), 7 + Math.cos(a) * r, 0.6 + h, -6 + Math.sin(a) * r);
  }
  add(scene, ball(0.2), glow(0xfde047), 7, 3.25, -6);
  [[-7, -7], [-8, 1], [8, 3], [6, 7], [-6, 7]].forEach(([x, z]) => add(scene, new T.BoxGeometry(0.7, 0.7, 0.7), mat(pick(colors)), x, 0.35, z));
  // balloons
  const balloons = [];
  [[-8.6,-8.6],[8.6,-8.6],[-8.6,8.6],[8.6,8.6],[-8.6,0],[8.6,0]].forEach(([x, z]) => {
    for (let i = 0; i < 3; i++) {
      const b = add(scene, ball(0.33), mat(pick(colors)), x + (i - 1) * 0.4, 2.2 + (i % 2) * 0.45, z);
      b.scale.y = 1.25; b.base = b.position.y; balloons.push(b);
    }
  });
  const disco = add(scene, new T.IcosahedronGeometry(0.6, 1), new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.7, roughness: 0.2, flatShading: true }), 0, 5, -2);
  const spot = new T.PointLight(0xff00aa, 2, 14); spot.position.set(0, 4, -2); scene.add(spot);
  add(scene, ball(2.2), new T.MeshBasicMaterial({ color: 0xfef9c3, fog: false }), -30, 36, -60);

  const points = (n, size, color, fill) => {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set(fill(), i * 3);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3));
    const p = new T.Points(g, new T.PointsMaterial({ color, size })); scene.add(p); return p;
  };
  const rnd = (w) => (Math.random() - 0.5) * w;
  const snow = points(1200, 0.09, 0xffffff, () => [rnd(36), Math.random() * 18, rnd(36)]);
  const bits = colors.map((c) => points(90, 0.13, c, () => [0, -20, 0]));
  let confettiTime = 0;
  const confetti = (x, z) => {
    confettiTime = 4;
    bits.forEach((b) => {
      const a = b.geometry.attributes.position.array;
      for (let i = 0; i < a.length; i += 3) a.set([x + rnd(5), 3 + Math.random() * 3, z + rnd(5)], i);
    });
  };
  const fall = (p, v, t, wrap) => {
    const a = p.geometry.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) {
      a[i] += Math.sin(t + i) * 0.004; a[i + 1] -= v;
      if (wrap && a[i + 1] < 0) a[i + 1] = 18;
    }
    p.geometry.attributes.position.needsUpdate = true;
  };

  const santa = makePerson(0xdc2626, true); santa.scale.setScalar(1.15); scene.add(santa);

  const sleigh = new T.Group(); scene.add(sleigh);
  add(sleigh, new T.BoxGeometry(1.4, 0.5, 2.2), mat(0x991b1b));
  [-0.7, 0.7].forEach((x) => add(sleigh, new T.BoxGeometry(0.08, 0.08, 2.8), mat(0xfacc15), x, -0.45, 0));
  const rider = makePerson(0xdc2626, true); rider.position.set(0, -0.45, -0.2); sleigh.add(rider);
  [[-0.6, 3], [0.6, 3], [-0.6, 5], [0.6, 5]].forEach(([x, z]) => {
    add(sleigh, ball(0.35), mat(0x78350f), x, 0, z).scale.z = 1.7;
    add(sleigh, ball(0.22), mat(0x92400e), x, 0.45, z + 0.6);
    add(sleigh, ball(0.07), glow(0xef4444), x, 0.45, z + 0.82);
    [-0.2, 0.2].forEach((d) => add(sleigh, tube(0.07, 0.05, 0.6), mat(0x451a03), x + d, -0.45, z));
  });

  const update = (t, dt) => {
    const b = t * 0.16;
    sleigh.position.set(Math.cos(b) * 21, 11 + Math.sin(t) * 0.6, Math.sin(b) * 21);
    sleigh.rotation.y = -b;
    crowd.forEach((p, i) => pose(p, t + i * 0.4, 'dance'));
    pose(dj, t, 'dance');
    const a = t * 0.2;
    pose(santa, t, 'walk');
    santa.position.set(Math.cos(a) * 7.2, 0, Math.sin(a) * 6.2);
    santa.rotation.y = Math.atan2(-Math.sin(a) * 7.2, Math.cos(a) * 6.2);
    disco.rotation.y = t;
    spot.color.setHSL((t * 0.15) % 1, 1, 0.55);
    tiles.forEach((m, i) => m.material.color.setHex(colors[(i + Math.floor(t * 2)) % 4]));
    balloons.forEach((b, i) => { b.position.y = b.base + Math.sin(t + i) * 0.12; });
    if (snow.visible) fall(snow, dt * 1.4, t, true);
    if (confettiTime > 0) { confettiTime -= dt; bits.forEach((b) => fall(b, dt * 1.6, t)); }
    bits.forEach((b) => { b.visible = confettiTime > 0; });
  };
  return { update, confetti, snow, santa, sleigh, people: [...crowd, dj, santa] };
}
