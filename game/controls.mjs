import { HEIGHT, WIDTH } from './level.mjs';

const movement = {
  ArrowUp:[0,-1], KeyW:[0,-1], ArrowLeft:[-1,0], KeyA:[-1,0],
  ArrowDown:[0,1], KeyS:[0,1], ArrowRight:[1,0], KeyD:[1,0],
};

export function bindControls(canvas, isRunning, onPause) {
  const down = new Set();
  let target = null, dash = false, drag = null;
  const clear = () => { down.clear(); target=null; dash=false; drag=null; };
  const place = event => {
    const box = canvas.getBoundingClientRect();
    target = { x:(event.clientX-box.left)*WIDTH/box.width, y:(event.clientY-box.top)*HEIGHT/box.height };
  };
  window.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if ((event.code==='Escape' || event.code==='KeyP') && !event.repeat) {
      event.preventDefault(); onPause(); return;
    }
    if (!isRunning()) return;
    if (Object.hasOwn(movement,event.code)) {
      event.preventDefault();
      target=null; down.add(event.code);
    } else if (event.code==='Space' && !(event.target instanceof HTMLButtonElement)) {
      event.preventDefault();
      if (!event.repeat) dash=true;
    }
  });
  window.addEventListener('keyup', event => down.delete(event.code));
  window.addEventListener('blur', clear);
  canvas.addEventListener('contextmenu', event => { if (isRunning()) event.preventDefault(); });
  canvas.addEventListener('pointerdown', event => {
    if (!isRunning() || (event.button!==0 && event.button!==2)) return;
    event.preventDefault(); canvas.focus({ preventScroll:true });
    place(event);
    if (event.button===2) { dash=true; return; }
    drag=event.pointerId; canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (isRunning() && drag===event.pointerId) place(event);
  });
  canvas.addEventListener('lostpointercapture', event => {
    if (drag===event.pointerId) drag=null;
  });
  return {
    clear,
    aim: () => target,
    sample(turkey) {
      let x=0,y=0;
      for (const code of down) { x+=movement[code][0]; y+=movement[code][1]; }
      if (target && Math.hypot(turkey.x-target.x,turkey.y-target.y)<=5) target=null;
      const input={x:Math.sign(x),y:Math.sign(y),target,dash};
      dash=false;
      return input;
    },
  };
}
