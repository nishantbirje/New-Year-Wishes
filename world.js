import { makePerson } from './party.js';
import { partyAudio } from './audio.js';

export function createWorld(scene) {
  const THREE = window.THREE;

  const skyMoods = [
    { name: 'Midnight', bg: 0x060918, fog: 0x060918, hemiSky: 0x3b82f6, hemiGround: 0x1e1b4b, accent: 0xf472b6 },
    { name: 'Sunset',   bg: 0x1e1024, fog: 0x2a142d, hemiSky: 0xf97316, hemiGround: 0x3b0764, accent: 0xfacc15 },
    { name: 'Aurora',   bg: 0x04171a, fog: 0x052024, hemiSky: 0x10b981, hemiGround: 0x0f172a, accent: 0x34d399 }
  ];

  const hemiLight = new THREE.HemisphereLight(skyMoods[0].hemiSky, skyMoods[0].hemiGround, 1.1);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xffe4e6, 0.8);
  dirLight.position.set(12, 24, 15);
  scene.add(dirLight);

  const neonLight = new THREE.PointLight(0xf472b6, 3, 20);
  neonLight.position.set(0, 3.5, -8.5);
  scene.add(neonLight);

  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(900 * 3);
  for (let i = 0; i < starPos.length; i += 3) {
    starPos[i] = (Math.random() - 0.5) * 180;
    starPos[i + 1] = Math.random() * 80 + 10;
    starPos[i + 2] = (Math.random() - 0.5) * 180;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.35, transparent: true, opacity: 0.85 })));

  const ROOF_W = 20, ROOF_D = 20;
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(ROOF_W, 0.6, ROOF_D),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.2 })
  );
  floor.position.y = -0.3;
  scene.add(floor);

  const grid = new THREE.GridHelper(ROOF_W, 20, 0x334155, 0x1e293b);
  grid.position.y = 0.01;
  scene.add(grid);

  const railMat = new THREE.MeshPhysicalMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.25, roughness: 0.1 });
  const postMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.2 });

  [
    [ROOF_W, 0.08, 0, -ROOF_D / 2],
    [ROOF_W, 0.08, 0, ROOF_D / 2],
    [0.08, ROOF_D, -ROOF_W / 2, 0],
    [0.08, ROOF_D, ROOF_W / 2, 0]
  ].forEach(([w, d, x, z]) => {
    const glass = new THREE.Mesh(new THREE.BoxGeometry(w, 1.1, d), railMat);
    glass.position.set(x, 0.55, z);
    scene.add(glass);
  });

  const bulbGeo = new THREE.SphereGeometry(0.11, 8, 8);
  const bulbColors = [0xfde047, 0xf472b6, 0x38bdf8, 0xa78bfa];
  [[-9.5, -9.5], [9.5, -9.5], [-9.5, 9.5], [9.5, 9.5]].forEach(([cx, cz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.2), postMat);
    pole.position.set(cx, 2.1, cz);
    scene.add(pole);
  });

  const addStringLights = (p1, p2) => {
    for (let i = 1; i < 14; i++) {
      const t = i / 14;
      const bulb = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: bulbColors[i % bulbColors.length] }));
      bulb.position.set(
        p1[0] + (p2[0] - p1[0]) * t,
        4.1 - Math.sin(t * Math.PI) * 0.55,
        p1[1] + (p2[1] - p1[1]) * t
      );
      scene.add(bulb);
    }
  };
  addStringLights([-9.5, -9.5], [9.5, -9.5]);
  addStringLights([-9.5, 9.5], [9.5, 9.5]);
  addStringLights([-9.5, -9.5], [-9.5, 9.5]);
  addStringLights([9.5, -9.5], [9.5, 9.5]);

  const signCanvas = document.createElement('canvas');
  signCanvas.width = 1024; signCanvas.height = 320;
  const c = signCanvas.getContext('2d');
  const signTex = new THREE.CanvasTexture(signCanvas);
  const drawSign = (name) => {
    c.fillStyle = '#090d16'; c.fillRect(0, 0, 1024, 320);
    c.strokeStyle = '#f472b6'; c.lineWidth = 14; c.strokeRect(14, 14, 996, 292);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 96px sans-serif';
    c.fillStyle = '#fdf2f8'; c.fillText('HAPPY NEW YEAR', 512, 105, 940);
    c.fillStyle = '#fde047'; c.fillText(name ? `✨ ${name} ✨` : '✨ 2027 ✨', 512, 228, 940);
    signTex.needsUpdate = true;
  };
  drawSign((new URLSearchParams(location.search).get('to') || '').slice(0, 25));
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(10, 3.1, 0.2), new THREE.MeshBasicMaterial({ map: signTex }));
  signBoard.position.set(0, 3.9, -9.6);
  scene.add(signBoard);

  const sofa = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 1.1), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 }));
  sofa.position.set(-5.5, 0.28, -4.5);
  scene.add(sofa);

  const table = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.45, 16), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6 }));
  table.position.set(-5.5, 0.22, -2.8);
  scene.add(table);

  const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); scene.add(o); return o; };
  const std = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
  const windows = ['#111a2e', '#1c1917', '#172033'].map((wall) => {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256;
    const g = cv.getContext('2d'); g.fillStyle = wall; g.fillRect(0, 0, 128, 256);
    for (let x = 8; x < 120; x += 20) for (let y = 8; y < 248; y += 18) {
      g.fillStyle = Math.random() < 0.38 ? ['#fde68a', '#fef3c7', '#bae6fd'][(x + y) % 3] : '#060a14';
      g.fillRect(x, y, 11, 11);
    }
    return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) });
  });
  const roofMat = std(0x1f2937);
  for (let i = 0; i < 70; i++) {
    const a = (i / 70) * Math.PI * 2, r = 27 + (i % 4) * 10 + Math.random() * 5;
    const w = 4 + Math.random() * 3, h = 16 + Math.random() * 24 + (i % 4) * 4, s = windows[i % 3];
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    box(w, h, w, [s, s, roofMat, roofMat, s, s], x, h / 2 - 24, z);
    box(w * 0.5, 1.2, w * 0.5, roofMat, x, h - 23.4, z);
    if (i % 3 === 0) { box(0.12, 3, 0.12, roofMat, x, h - 21.5, z); box(0.35, 0.35, 0.35, new THREE.MeshBasicMaterial({ color: 0xef4444 }), x, h - 20, z); }
  }
  const s = windows[0];
  box(20.4, 30, 20.4, [s, s, roofMat, roofMat, s, s], 0, -15.7, 0);
  [-10.1, 10.1].forEach((v) => { box(20.6, 0.45, 0.35, std(0x7c2d12), 0, 0.2, v); box(0.35, 0.45, 20.6, std(0x7c2d12), v, 0.2, 0); });
  box(2.4, 2.6, 2.4, std(0x57534e), 8, 1.3, 7.8); box(0.9, 1.8, 0.05, std(0x292524), 8, 0.9, 6.57);
  [-7.5, -5.8].forEach((x) => box(1.3, 0.8, 0.9, std(0x9ca3af), x, 0.4, 8.6));
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.8, 20), std(0x111111)); tank.position.set(8, 3.5, 7.8); scene.add(tank);

  const player = makePerson(0x2563eb);
  player.position.set(0, 0, 4);
  player.rotation.y = Math.PI;
  scene.add(player);

  // name tag floating above your character
  const tagCanvas = document.createElement('canvas');
  tagCanvas.width = 512; tagCanvas.height = 128;
  const tc = tagCanvas.getContext('2d');
  const tagTex = new THREE.CanvasTexture(tagCanvas);
  const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex, depthTest: false }));
  tag.scale.set(2.4, 0.6, 1); tag.position.y = 2.7;
  player.add(tag);
  const drawTag = (name) => {
    tag.visible = !!name;
    tc.clearRect(0, 0, 512, 128);
    tc.fillStyle = '#db2777'; tc.fillRect(0, 8, 512, 112);
    tc.strokeStyle = '#fde047'; tc.lineWidth = 8; tc.strokeRect(4, 12, 504, 104);
    tc.fillStyle = '#fff'; tc.font = 'bold 68px sans-serif';
    tc.textAlign = 'center'; tc.textBaseline = 'middle'; tc.fillText(name, 256, 66, 480);
    tagTex.needsUpdate = true;
  };
  drawTag((new URLSearchParams(location.search).get('to') || '').slice(0, 25));

  const lanterns = [];
  const spawnLantern = (x = (Math.random() - 0.5) * 10, z = (Math.random() - 0.5) * 10) => {
    const group = new THREE.Group();
    const shell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.22, 0.55, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfb923c, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    group.add(shell, core);
    group.position.set(x, 1.2, z);
    scene.add(group);
    lanterns.push({ mesh: group, speed: 0.025 + Math.random() * 0.02, sway: Math.random() * 6 });
  };
  for (let i = 0; i < 6; i++) spawnLantern();

  const fireworks = [];
  const launchFirework = () => {
    const count = 90;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = [];
    const origin = new THREE.Vector3((Math.random() - 0.5) * 28, 12 + Math.random() * 12, -14 - Math.random() * 16);
    const palette = [0xfde047, 0xf472b6, 0x38bdf8, 0x4ade80, 0xc084fc];
    const color = palette[Math.floor(Math.random() * palette.length)];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = origin.x;
      positions[i * 3 + 1] = origin.y;
      positions[i * 3 + 2] = origin.z;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 0.12 + Math.random() * 0.22;
      velocities.push(new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.cos(phi) * speed,
        Math.sin(phi) * Math.sin(theta) * speed
      ));
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const points = new THREE.Points(geo, new THREE.PointsMaterial({ color, size: 0.42, transparent: true, opacity: 1 }));
    scene.add(points);
    fireworks.push({ points, velocities, life: 1.0 });
    partyAudio.playFireworkPop();
  };

  return { drawTag, drawSign, skyMoods, hemiLight, neonLight, player, lanterns, spawnLantern, fireworks, launchFirework };
}
