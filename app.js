import { partyAudio } from './audio.js';
import { createWorld } from './world.js';
import { setupControls } from './controls.js';
import { createParty, pose } from './party.js';

const THREE = window.THREE;

const params = new URLSearchParams(window.location.search);
const friendName = (params.get('to') || params.get('name') || '').trim().replace(/[<>]/g, '');
if (friendName) {
  document.getElementById('greeting-title').textContent = `Happy New Year 2027, ${friendName}! ✨`;
  document.getElementById('greeting-msg').textContent = `Hey ${friendName}, walk around the rooftop, launch lanterns & enjoy the fireworks!`;
}

const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x060918, 0.014);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 250);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.setClearColor(0x060918);
container.appendChild(renderer.domElement);

const orbitControls = new THREE.OrbitControls(camera, renderer.domElement);
orbitControls.enableDamping = true;
orbitControls.maxPolarAngle = Math.PI / 2 - 0.05;
orbitControls.minDistance = 4;
orbitControls.maxDistance = 32;
orbitControls.enabled = false;

const world = createWorld(scene);
const party = createParty(scene);
const cameraModes = ['Auto Orbit', '1st Person', '3rd Person', 'Orbital', 'Santa Ride'];
let dancing = false;
const fwModes = ['Grand', 'Gentle', 'Off'];
let camIdx = 0, fwIdx = 0, skyIdx = 0;
let yaw = 0, pitch = 0.18;

const controls = setupControls(
  renderer.domElement,
  () => cameraModes[camIdx],
  (dyaw, dpitch) => {
    yaw -= dyaw;
    pitch = Math.max(-0.35, Math.min(0.65, pitch + dpitch));
  }
);

document.getElementById('menu-toggle').addEventListener('click', () => {
  document.getElementById('controls-panel').classList.toggle('hidden');
});

function setView(i) {
  camIdx = i;
  const mode = cameraModes[i];
  document.getElementById('lbl-camera').textContent = mode;
  orbitControls.enabled = mode === 'Orbital';
  world.player.visible = mode !== '1st Person';
  if (mode === 'Orbital') { camera.position.set(0, 10, 18); orbitControls.target.set(0, 1.5, 0); }
  document.querySelectorAll('#views button').forEach((b) => b.classList.toggle('active', +b.dataset.v === i));
}
document.getElementById('btn-camera').addEventListener('click', () => setView((camIdx + 1) % cameraModes.length));
document.querySelectorAll('#views button').forEach((b) => b.addEventListener('click', () => setView(+b.dataset.v)));

document.getElementById('btn-fireworks').addEventListener('click', () => {
  fwIdx = (fwIdx + 1) % fwModes.length;
  document.getElementById('lbl-fireworks').textContent = fwModes[fwIdx];
  if (fwModes[fwIdx] !== 'Off') world.launchFirework();
});

document.getElementById('btn-sky').addEventListener('click', () => {
  skyIdx = (skyIdx + 1) % world.skyMoods.length;
  const m = world.skyMoods[skyIdx];
  document.getElementById('lbl-sky').textContent = m.name;
  renderer.setClearColor(m.bg);
  scene.fog.color.setHex(m.fog);
  world.hemiLight.color.setHex(m.hemiSky);
  world.hemiLight.groundColor.setHex(m.hemiGround);
  world.neonLight.color.setHex(m.accent);
});

document.getElementById('btn-music').addEventListener('click', () => {
  document.getElementById('lbl-music').textContent = partyAudio.toggleMusic() ? 'On' : 'Off';
});

document.getElementById('btn-sfx').addEventListener('click', () => {
  const active = partyAudio.toggleSfx();
  document.getElementById('lbl-sfx').textContent = active ? 'On' : 'Off';
  if (active) world.launchFirework();
});

document.getElementById('btn-lantern').addEventListener('click', () => {
  world.spawnLantern(world.player.position.x, world.player.position.z - 0.8);
});

const modal = document.getElementById('share-modal');
document.getElementById('btn-share').addEventListener('click', () => modal.classList.add('open'));
document.getElementById('btn-close-modal').addEventListener('click', () => modal.classList.remove('open'));

const buildCustomUrl = () => {
  const nameVal = document.getElementById('friend-name-input').value.trim();
  const base = window.location.origin + window.location.pathname;
  return nameVal ? `${base}?to=${encodeURIComponent(nameVal)}` : base;
};

document.getElementById('btn-copy-link').addEventListener('click', () => {
  navigator.clipboard?.writeText(buildCustomUrl());
  document.getElementById('btn-copy-link').textContent = 'Copied! ✓';
  setTimeout(() => document.getElementById('btn-copy-link').textContent = 'Copy Link', 1800);
});

document.getElementById('btn-wa-send').addEventListener('click', () => {
  const nameVal = document.getElementById('friend-name-input').value.trim();
  const url = buildCustomUrl();
  const text = nameVal
    ? `Hey ${nameVal}! ✨ I made an interactive 3D New Year 2027 rooftop party wish for you — walk around & launch fireworks here: ${url}`
    : `Happy New Year 2027! ✨ Walk around my interactive 3D rooftop party wish here: ${url}`;
  window.open('https://' + 'wa.me/?text=' + encodeURIComponent(text), '_blank');
});

const on = (id, fn) => document.getElementById(id).addEventListener('click', fn);
const label = (id, v) => { document.getElementById(id).textContent = v ? 'On' : 'Off'; };
on('btn-snow', () => { party.snow.visible = !party.snow.visible; label('lbl-snow', party.snow.visible); });
on('btn-santa', () => { party.santa.visible = !party.santa.visible; label('lbl-santa', party.santa.visible); });
on('btn-dance', () => { dancing = !dancing; });
on('btn-confetti', () => party.confetti(world.player.position.x, world.player.position.z));
on('btn-burst', () => { for (let i = 0; i < 8; i++) setTimeout(world.launchFirework, i * 150); });
on('btn-enter', () => {
  document.getElementById('welcome').remove();
  if (!partyAudio.musicEnabled) partyAudio.toggleMusic();
  if (!partyAudio.sfxEnabled) partyAudio.toggleSfx();
  label('lbl-music', true); label('lbl-sfx', true);
  party.confetti(0, 2);
});
const tick = () => {
  const diff = new Date(2027, 0, 1) - Date.now(), s = Math.floor(Math.abs(diff) / 1000);
  const span = `${Math.floor(s / 86400)}d ${Math.floor(s / 3600) % 24}h ${Math.floor(s / 60) % 60}m ${s % 60}s`;
  document.getElementById('countdown').textContent = diff > 0 ? `⏳ ${span} left until 2027` : `🎉 ${span} since New Year 2027`;
};
tick(); setInterval(tick, 1000);

const toast = document.getElementById('toast');
let toastTimer;
const say = (msg) => { toast.textContent = msg; clearTimeout(toastTimer); toastTimer = setTimeout(() => { toast.textContent = ''; }, 2500); };
const wishes = ['Good health!', 'Big dreams come true!', 'More adventures together!', 'Lots of laughter!', 'Success in all you do!'];
const anyWish = () => wishes[Math.floor(Math.random() * wishes.length)];
on('btn-wish', () => { say(`🔮 Your 2027 fortune: ${anyWish()}`); world.spawnLantern(world.player.position.x, world.player.position.z - 1); });
let down;
renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
  const ray = new THREE.Raycaster();
  ray.setFromCamera({ x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2 }, camera);
  const hit = ray.intersectObjects(party.people, true)[0];
  if (hit) { say(`🥂 Cheers! ${anyWish()}`); party.confetti(hit.point.x, hit.point.z); }
  else world.launchFirework();
});

// Only the owner sees the share button: open the page with #owner at the end
const OWNER_3305b985163a4d47113f0aca67703a56e4824b80f77bb9929781557ef0e5f496 = '3305b985163a4d47113f0aca67703a56e4824b80f77bb9929781557ef0e5f496';
const shareBtn = document.getElementById('btn-share');
shareBtn.style.display = 'none';
async function checkOwner() {
  if (location.hash !== '#owner') return;
  const bytes = new TextEncoder().encode(prompt('Owner passcode') || '');
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (hex === OWNER_3305b985163a4d47113f0aca67703a56e4824b80f77bb9929781557ef0e5f496) shareBtn.style.display = '';
}
checkOwner();
window.addEventListener('hashchange', checkOwner);
document.getElementById('friend-name-input').addEventListener('input', (e) => world.drawSign(e.target.value.trim()));

const clock = new THREE.Clock();
let fwTimer = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();
  const { x: mx, y: my } = controls.getMove();

  if (Math.abs(mx) > 0.05 || Math.abs(my) > 0.05) {
    const speed = 5.2 * dt;
    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    world.player.position.addScaledVector(forward, -my * speed);
    world.player.position.addScaledVector(right, mx * speed);
    world.player.position.x = Math.max(-8.8, Math.min(8.8, world.player.position.x));
    world.player.position.z = Math.max(-8.8, Math.min(8.8, world.player.position.z));
    world.player.rotation.y = Math.atan2(mx, my) + yaw;
  }

  const t = clock.elapsedTime;
  party.update(t, dt);
  pose(world.player, t, Math.hypot(mx, my) > 0.05 ? 'walk' : dancing ? 'dance' : 'idle');
  const mode = cameraModes[camIdx];
  if (mode === 'Auto Orbit') {
    const r = camera.aspect < 1 ? 19 : 15;
    camera.position.set(Math.sin(t * 0.12) * r, 8, Math.cos(t * 0.12) * r);
    camera.lookAt(0, 1.5, -2);
  } else if (mode === 'Santa Ride') {
    const sp = party.sleigh.position, b = t * 0.16;
    camera.position.set(sp.x + Math.sin(b) * 9 - Math.cos(b) * 2, sp.y + 4, sp.z - Math.cos(b) * 9 - Math.sin(b) * 2);
    camera.lookAt(sp.x - Math.sin(b) * 2, sp.y - 0.5, sp.z + Math.cos(b) * 2);
  } else if (mode === '3rd Person') {
    const camOffset = new THREE.Vector3(Math.sin(yaw) * 5.2, 2.6 + pitch * 3, Math.cos(yaw) * 5.2);
    camera.position.lerp(world.player.position.clone().add(camOffset), 0.14);
    camera.lookAt(world.player.position.x, world.player.position.y + 1.4 + pitch * 2, world.player.position.z);
  } else if (mode === '1st Person') {
    camera.position.set(world.player.position.x, 1.65, world.player.position.z);
    camera.lookAt(world.player.position.x - Math.sin(yaw) * 10, 1.65 + pitch * 8, world.player.position.z - Math.cos(yaw) * 10);
  } else {
    orbitControls.update();
  }

  world.lanterns.forEach((l) => {
    l.mesh.position.y += l.speed;
    l.mesh.position.x += Math.sin(clock.elapsedTime + l.sway) * 0.006;
    if (l.mesh.position.y > 38) l.mesh.position.y = 1.2;
  });

  const fwState = fwModes[fwIdx];
  if (fwState !== 'Off') {
    fwTimer += dt;
    if (fwTimer >= (fwState === 'Grand' ? 0.75 : 2.4)) {
      fwTimer = 0;
      world.launchFirework();
    }
  }

  for (let i = world.fireworks.length - 1; i >= 0; i--) {
    const fw = world.fireworks[i];
    fw.life -= dt * 0.75;
    const posArr = fw.points.geometry.attributes.position.array;
    for (let j = 0; j < fw.velocities.length; j++) {
      fw.velocities[j].y -= 0.18 * dt;
      posArr[j * 3] += fw.velocities[j].x;
      posArr[j * 3 + 1] += fw.velocities[j].y;
      posArr[j * 3 + 2] += fw.velocities[j].z;
    }
    fw.points.geometry.attributes.position.needsUpdate = true;
    fw.points.material.opacity = Math.max(0, fw.life);
    if (fw.life <= 0) {
      scene.remove(fw.points);
      world.fireworks.splice(i, 1);
    }
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

world.launchFirework();
animate();
