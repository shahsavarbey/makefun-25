export function createInput(canvas) {
  const mouse = { x: 0, y: 0, down: false };
  let clicksQueue = [];
  const keysSet = new Set();
  const keysJustDownSet = new Set();
  let spaceHeld = false;

  function updateCoords(clientX, clientY) {
    try {
      if (!canvas || typeof canvas.getBoundingClientRect !== 'function') {
        mouse.x = clientX;
        mouse.y = clientY;
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const scaleX = 1280 / (rect.width || 1);
      const scaleY = 720 / (rect.height || 1);
      mouse.x = (clientX - rect.left) * scaleX;
      mouse.y = (clientY - rect.top) * scaleY;
    } catch (e) {
      mouse.x = clientX;
      mouse.y = clientY;
    }
  }

  try {
    if (window && window.addEventListener) {
      window.addEventListener('keydown', (e) => {
        try {
          if (e.repeat) return;
          if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
          }
          if (e.key === ' ') {
            spaceHeld = true;
          }
          keysSet.add(e.key);
          keysJustDownSet.add(e.key);
        } catch (err) {}
      });

      window.addEventListener('keyup', (e) => {
        try {
          if (e.key === ' ') {
            spaceHeld = false;
          }
          keysSet.delete(e.key);
        } catch (err) {}
      });
    }

    if (canvas && typeof canvas.addEventListener === 'function') {
      canvas.addEventListener('mousemove', (e) => {
        try {
          updateCoords(e.clientX, e.clientY);
        } catch (err) {}
      });

      canvas.addEventListener('mousedown', (e) => {
        try {
          updateCoords(e.clientX, e.clientY);
          mouse.down = true;
          clicksQueue.push({ x: mouse.x, y: mouse.y });
        } catch (err) {}
      });

      canvas.addEventListener('mouseup', (e) => {
        try {
          updateCoords(e.clientX, e.clientY);
          mouse.down = false;
          clicksQueue.push({ x: mouse.x, y: mouse.y, up: true });
        } catch (err) {}
      });

      canvas.addEventListener('touchstart', (e) => {
        try {
          if (e.cancelable) e.preventDefault();
          if (e.touches && e.touches[0]) {
            updateCoords(e.touches[0].clientX, e.touches[0].clientY);
            mouse.down = true;
            clicksQueue.push({ x: mouse.x, y: mouse.y });
          }
        } catch (err) {}
      }, { passive: false });

      canvas.addEventListener('touchmove', (e) => {
        try {
          if (e.cancelable) e.preventDefault();
          if (e.touches && e.touches[0]) {
            updateCoords(e.touches[0].clientX, e.touches[0].clientY);
          }
        } catch (err) {}
      }, { passive: false });

      canvas.addEventListener('touchend', (e) => {
        try {
          if (e.cancelable) e.preventDefault();
          mouse.down = false;
          clicksQueue.push({ x: mouse.x, y: mouse.y, up: true });
        } catch (err) {}
      }, { passive: false });
    }
  } catch (e) {}

  return {
    mouse,
    poll() {
      try {
        const clicks = clicksQueue;
        clicksQueue = [];
        const keys = Array.from(keysJustDownSet);
        keysJustDownSet.clear();
        for (const k of keysSet) {
          if (!keys.includes(k)) {
            keys.push(k);
          }
        }
        return {
          clicks,
          keys,
          mouse: { x: mouse.x, y: mouse.y, down: mouse.down },
          spaceHeld
        };
      } catch (e) {
        return {
          clicks: [],
          keys: [],
          mouse: { x: mouse.x, y: mouse.y, down: mouse.down },
          spaceHeld: false
        };
      }
    }
  };
}
