export function setupControls(domElement, getCamMode, onLook) {
  const joyZone = document.getElementById('joystick-zone');
  const joyKnob = document.getElementById('joystick-knob');
  const state = { moveX: 0, moveY: 0 };
  let joyId = null;

  const handleJoystick = (touch) => {
    const rect = joyZone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width / 2 - 20;
    let dx = touch.clientX - cx;
    let dy = touch.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    state.moveX = dx / maxR;
    state.moveY = dy / maxR;
  };

  joyZone.addEventListener('touchstart', (e) => {
    e.preventDefault();
    joyId = e.changedTouches[0].identifier;
    handleJoystick(e.changedTouches[0]);
  }, { passive: false });

  joyZone.addEventListener('touchmove', (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === joyId) handleJoystick(t);
    }
  }, { passive: false });

  const endJoystick = (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === joyId) {
        joyId = null;
        state.moveX = 0;
        state.moveY = 0;
        joyKnob.style.transform = 'translate(0px, 0px)';
      }
    }
  };
  joyZone.addEventListener('touchend', endJoystick);
  joyZone.addEventListener('touchcancel', endJoystick);

  let lookId = null;
  let lastTouch = { x: 0, y: 0 };

  domElement.addEventListener('touchstart', (e) => {
    if (getCamMode() === 'Orbital') return;
    lookId = e.changedTouches[0].identifier;
    lastTouch = { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
  });

  domElement.addEventListener('touchmove', (e) => {
    if (getCamMode() === 'Orbital') return;
    for (const t of e.changedTouches) {
      if (t.identifier === lookId) {
        onLook((t.clientX - lastTouch.x) * 0.0065, (t.clientY - lastTouch.y) * 0.005);
        lastTouch = { x: t.clientX, y: t.clientY };
      }
    }
  });

  // Mouse drag to look (for laptops)
  let dragging = false;
  domElement.addEventListener('mousedown', () => { dragging = true; });
  window.addEventListener('mouseup', () => { dragging = false; });
  window.addEventListener('mousemove', (e) => {
    if (dragging && getCamMode() !== 'Orbital') onLook(e.movementX * 0.0065, e.movementY * 0.005);
  });

  const keys = {};
  window.addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  return {
    getMove() {
      let x = state.moveX;
      let y = state.moveY;
      if (keys['w'] || keys['arrowup']) y = -1;
      if (keys['s'] || keys['arrowdown']) y = 1;
      if (keys['a'] || keys['arrowleft']) x = -1;
      if (keys['d'] || keys['arrowright']) x = 1;
      return { x, y };
    }
  };
}
