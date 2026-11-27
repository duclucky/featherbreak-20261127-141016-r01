import { bindControls } from './controls.mjs';
import { HEIGHT, WIDTH } from './level.mjs';
import { command, freshRun, SCURRY_COOLDOWN, step } from './run-model.mjs';
import { makeScene } from './scene.mjs';
import { makeSound } from './sound.mjs';

const byId = id => document.getElementById(id);
const shell=byId('cabinet'), canvas=byId('field');
const el=Object.fromEntries([
  'hud','pause','mute','title','start','field-footer','title-footer','objective','signal','dash-fill','dash-status',
  'lives','seal-count','score','time','result','result-title','result-text','summary','end-seals','end-score',
  'end-time','resume','retry','menu','result-kicker',
].map(id=>[id,byId(id)]));
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const sound=makeSound();
const paint=makeScene(canvas);
let run=freshRun(), displayEvent=0, signalUntil=0, last=0, carry=0, menuTime=0, lastPaint=-1;
let viewWidth=WIDTH;
const fixed=1/120;
const controls=bindControls(canvas,()=>run.mode==='playing',()=>take('pause'));

function change(node,value) {
  if (node.textContent!==value) node.textContent=value;
}

function clock(seconds) {
  const s=Math.ceil(seconds);
  return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
}

function showResult() {
  const paused=run.mode==='paused', escaped=run.mode==='escaped';
  const reasons={
    farmer:'The farmer caught you. Save a Scurry for when he closes in.',
    knife:'A carving knife got the last feather. Wait for the warning to pass.',
    heat:'The oven took your last feather. Leave the hot ring before it fills.',
    bell:'The supper bell rang before you made it to the gate.',
  };
  change(el['result-title'],paused?'On the perch':escaped?'Escaped!':'Caught!');
  change(el['result-text'],paused?'Take a breath. The farmer can wait.':
    escaped?'Three seals, one open gate. Thanksgiving is going vegetarian.':reasons[run.ending]);
  change(el['end-seals'],run.count+' / 3');
  change(el['end-score'],String(run.score));
  change(el['end-time'],clock(run.remaining));
  el.summary.hidden=paused;
  el.resume.hidden=!paused;
  change(el.retry,paused?'Restart run':'Run again');
  el['result-kicker'].setAttribute('aria-hidden','true');
}

function showMode(focus=true) {
  const mode=run.mode, title=mode==='title', playing=mode==='playing', paused=mode==='paused';
  shell.dataset.mode=mode;
  el.title.hidden=!title;
  el['title-footer'].hidden=!title;
  el['field-footer'].hidden=!playing;
  el.hud.hidden=title;
  el.pause.hidden=!(playing||paused);
  change(el.pause,paused?'Resume':'Pause');
  el.result.hidden=title||playing;
  if (!el.result.hidden) showResult();
  if (focus) (title?el.start:playing?canvas:paused?el.resume:el.retry).focus({preventScroll:true});
  lastPaint=-1;
}

function take(action, focus=true) {
  const next=command(run,action);
  if (next===run) return;
  run=next; carry=0; controls.clear();
  if (action!=='pause') {
    signalUntil=0; displayEvent=0;
    change(el.signal,'');
    if (action!=='title') { sound.arm(); sound.play('start'); }
  }
  showMode(focus);
  showHud();
}

const feedback={
  seal:'Seal secured!', dash:'Scurry!', farmer:'The farmer got a feather!', heat:'Singed!',
  knife:'Clipped by a carving knife!', locked:'The gate needs all three seals.',
};

function digestEvent() {
  if(run.eventId===displayEvent) return;
  displayEvent=run.eventId;
  signalUntil=run.elapsed+1.8;
  el.signal.dataset.alert=String(['farmer','heat','knife','locked'].includes(run.event));
  const note=run.event==='seal'&&run.count===3?'Gate unlocked. Run east!':feedback[run.event];
  change(el.signal,note??'');
  sound.play(run.event);
}

let dashBucket=-1, urgent=false;
function showHud() {
  const count=run.count;
  change(el.lives,Array.from({length:3},(_,i)=>i<run.lives?'◆':'◇').join(' '));
  const livesLabel=run.lives+' '+(run.lives===1?'life':'lives');
  if (el.lives.getAttribute('aria-label')!==livesLabel) el.lives.setAttribute('aria-label',livesLabel);
  change(el['seal-count'],count+' / 3');
  change(el.score,String(run.score).padStart(4,'0'));
  change(el.time,clock(run.remaining));
  change(el.objective,count===3?'Gate open — run east!':count===0?'Find the three gate seals.':
    (3-count)+(count===2?' seal':' seals')+' left. Keep moving!');
  const low=run.remaining<=15;
  if (urgent!==low) { urgent=low; el.time.parentElement.classList.toggle('low',low); }
  const bucket=Math.round(24*(1-run.cooldown/SCURRY_COOLDOWN));
  if (dashBucket!==bucket) {
    dashBucket=bucket;
    el['dash-fill'].style.transform='scaleX('+bucket/24+')';
    change(el['dash-status'],run.cooldown<=0?'READY':'WAIT');
  } else if (run.cooldown===0) change(el['dash-status'],'READY');
  if (signalUntil<run.elapsed) change(el.signal,'');
}

function frame(now) {
  const delta=last?Math.min(.05,(now-last)/1000):0;
  last=now;
  if(run.mode==='playing') {
    carry+=delta;
    while(carry>=fixed&&run.mode==='playing') {
      run=step(run,controls.sample(run.turkey),fixed);
      digestEvent();
      carry-=fixed;
    }
    showHud();
    if(run.mode!=='playing'){
      controls.clear(); showMode();
    }
  } else if (run.mode==='title'&&!reduced.matches) menuTime+=delta;
  if(lastPaint<0||lastPaint!==run.elapsed||(run.mode==='title'&&!reduced.matches)){
    paint(run,menuTime,reduced.matches,controls.aim(),viewWidth);
    lastPaint=run.elapsed;
  }
  requestAnimationFrame(frame);
}

function resize() {
  const box=canvas.getBoundingClientRect();
  viewWidth=box.width||WIDTH;
  const ratio=Math.min(window.devicePixelRatio||1,1.5);
  const width=Math.max(1,Math.min(Math.round(box.width*ratio),1920));
  const height=Math.round(width*HEIGHT/WIDTH);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  lastPaint=-1;
}

canvas.tabIndex=-1;
el.start.addEventListener('click',()=>take('start'));
el.pause.addEventListener('click',()=>take('pause'));
el.resume.addEventListener('click',()=>take('pause'));
el.retry.addEventListener('click',()=>take('restart'));
el.menu.addEventListener('click',()=>take('title'));
el.mute.addEventListener('click',()=>{
  const muted=sound.toggle();
  el.mute.setAttribute('aria-pressed',String(muted));
  change(el.mute,muted?'Sound off':'Sound on');
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&run.mode==='playing') take('pause',false);
  last=0; carry=0;
});
window.addEventListener('blur',()=>{ if(run.mode==='playing') take('pause',false); });
new ResizeObserver(resize).observe(shell);
reduced.addEventListener('change',()=>{lastPaint=-1;});
showMode(false);
resize();
requestAnimationFrame(frame);
