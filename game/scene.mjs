import { distance } from './collision.mjs';
import { drawFarmer, drawTurkey } from './characters.mjs';
import { paintFarm } from './farm-art.mjs';
import { hazardPhase, SWEEP } from './hazards.mjs';
import { gate, HEIGHT, knives, ovens, seals, WIDTH } from './level.mjs';
import { caption, CREAM, GOLD, INK, line, oval, sequence, shape, sign, tile } from './ink.mjs';

function fan(ctx, x, y, radius, lo, hi, color, edge, dashed = false) {
  ctx.beginPath(); ctx.moveTo(x,y); ctx.arc(x,y,radius,lo,hi); ctx.closePath();
  ctx.fillStyle=color; ctx.fill();
  ctx.strokeStyle=edge; ctx.lineWidth=2;
  if (dashed) ctx.setLineDash([6,6]);
  ctx.stroke();
  if (dashed) ctx.setLineDash([]);
}

function warningTag(ctx, label, x, y, danger, font) {
  sign(ctx,label,x,y,font,{
    fill:danger?'#6d2935':'#26212d',
    edge:danger?'#ffc399':'#c29269',
    color:danger?'#fff0c4':'#ffe7bd',
    min:font*4.2,
  });
}

function drawOvenHeat(ctx, oven, run, time, reduced, labels) {
  const { x, vent: y, radius } = oven;
  const phase = hazardPhase(oven, run, 'heat');
  const hot = phase.state === 'strike';
  const warm = phase.state === 'warn';
  if (warm || hot) {
    oval(ctx,x,y,radius,radius, hot ? '#eb593064' : '#f9ad3927');
    ctx.setLineDash(warm ? [7,7] : []);
    oval(ctx,x,y,radius,radius,'#0000',hot?'#ffe49c':'#ffc88a',hot?3:2);
    ctx.setLineDash([]);
    if (warm) {
      ctx.beginPath(); ctx.arc(x,y,radius-4,-Math.PI/2,-Math.PI/2+Math.PI*2*phase.progress);
      ctx.lineWidth=3; ctx.strokeStyle='#ffdf98'; ctx.stroke();
    }
    for (let i=0;i<(hot?9:4);i++) {
      const xx=x-47+i*(hot?11:31);
      const lift=reduced?0:Math.sin(time*8+i*2.8)*6;
      const yy=y+8+(i%2)*10-lift;
      if (hot) shape(ctx,[[xx-6,yy+10],[xx-3,yy-5],[xx+1,yy],[xx+4,yy-19],[xx+10,yy+9]],i%2?'#ffe292':'#ffae5c');
      else line(ctx,[[xx,yy],[xx+4,yy-7],[xx+1,yy-14]],'#ffcc878e',2.2);
    }
  } else {
    for (let i=0;i<3;i++) {
      const xx=x-13+i*13, yy=y-7+(reduced?0:Math.sin(time*3+i)*3);
      line(ctx,[[xx,yy],[xx+4,yy-6],[xx+1,yy-12]],'#ffca9262',2);
    }
  }
  if (warm || hot) labels.push([hot?'HOT!':'HEAT',x,y+43,true]);
}

function blade(ctx, length) {
  tile(ctx,-18,-7,39,14,4,'#633f45',INK,2.8);
  for (const x of [-10,4,14]) oval(ctx,x,0,2,2,'#e8ad72');
  shape(ctx,[[17,-11],[length-9,-12],[length,-7],[length-2,5],[length-19,12],[18,13]],
    '#bbc9c6',INK,3);
  shape(ctx,[[23,6],[length-2,1],[length-2,6],[length-19,12],[20,13]],'#f8eacf');
  line(ctx,[[25,-8],[length-11,-9]],'#f7f0d8',2);
  oval(ctx,0,0,8,8,'#d8995d',INK,2.4);
  oval(ctx,0,0,2.8,2.8,'#673d45');
}

function drawCarvingArm(ctx, knife, run, labels) {
  const { x,y,radius,angle }=knife;
  const phase=hazardPhase(knife,run,'knife');
  let heading=angle-SWEEP;
  const warn=phase.state==='warn', strike=phase.state==='strike';
  if (warn || strike) {
    fan(ctx,x,y,radius,angle-SWEEP,angle+SWEEP,strike?'#d6664b22':'#ffbd5b2c',warn?'#f8bc7e':'#ee976e',warn);
  }
  if (strike) {
    heading+=2*SWEEP*phase.progress;
    fan(ctx,x,y,radius,heading-.34,heading+.34,'#f973486e','#ffe4a5');
  } else if (phase.state==='cool') heading+=2*SWEEP*(1-phase.progress);
  else if (warn) heading-=.12*Math.sin(phase.progress*Math.PI);
  oval(ctx,x,y+7,23,13,'#3821327f');
  oval(ctx,x,y+4,20,11,'#765046','#492f37',2.5);
  line(ctx,[[x,y+3],[x,y-10]],'#5b3a40',9);
  ctx.save(); ctx.translate(x,y); ctx.rotate(heading);
  blade(ctx,radius-3); ctx.restore();
  labels.push([strike?'SWEEP!':warn?'SWEEP':'KNIFE',x,y+32,warn||strike]);
}

function drawGate(ctx, run, font) {
  const {x,y}=gate;
  const open=run.count===3;
  const a=open?'#78d5b0':'#e6b571';
  const glow=ctx.createRadialGradient(x,y,0,x,y,76);
  glow.addColorStop(0,open?'#9df5b489':'#f3a95a40'); glow.addColorStop(1,'#ffe09300');
  oval(ctx,x,y,76,76,glow);
  oval(ctx,x,y+11,51,24,'#3228319c');
  tile(ctx,x-47,y-50,94,61,9,'#44333a',INK,3);
  tile(ctx,x-40,y-43,80,53,5,open?'#3e6859':'#392b36');
  for (const side of [-1,1]) {
    const px=x+side*(open?39:19);
    tile(ctx,px-17,y-38,34,44,3,open?'#77644e':'#8e5b45','#49343a',2);
    line(ctx,[[px-13,y-32],[px+13,y+1]],'#c08a5c',3);
    line(ctx,[[px+13,y-32],[px-13,y+1]],'#4e393d',2);
  }
  for (const dx of [-48,48]) {
    tile(ctx,x+dx-6,y-59,12,73,3,'#98664e',INK,2);
    oval(ctx,x+dx,y-58,8,6,a,'#633f3e',1.8);
  }
  sign(ctx,open?'GATE OPEN':'EXIT GATE',Math.min(x,WIDTH-font*5.1),y-51,font,{edge:a,color:open?'#bcf1c5':'#ffe2a9',min:86});
  for(let i=0;i<3;i++) {
    const px=x+(i-1)*15;
    shape(ctx,[[px,y-15],[px+5,y-10],[px,y-5],[px-5,y-10]],
      run.collected&(1<<i)?'#ffe09a':'#4b3943','#e8b879',1.1);
  }
}

function drawSeal(ctx, seal, time, reduced, font) {
  const lift=reduced?0:Math.sin(time*3+seal.x)*3;
  const {x,y}=seal;
  oval(ctx,x,y+8,19,7,'#32203595');
  oval(ctx,x,y-11+lift,28,28,'#ffcd7140');
  const cy=y-14+lift;
  shape(ctx,[[x,cy-18],[x+16,cy-9],[x+14,cy+10],[x,cy+18],[x-14,cy+10],[x-16,cy-9]],
    '#f2af5d','#462838',3.5);
  shape(ctx,[[x,cy-13],[x+11,cy-6],[x+10,cy+7],[x,cy+13],[x-10,cy+7],[x-11,cy-6]],
    '#ffd589','#a96951',1.2);
  line(ctx,[[x,cy+6],[x,cy-7],[x+5,cy-2],[x-5,cy-1],[x,cy+3]],'#87464a',2);
  sign(ctx,seal.name.toUpperCase(),x,y+25,font,{min:62});
}

const leafRand=sequence(772);
const leaves=Array.from({length:23},()=>[leafRand()*WIDTH,leafRand()*HEIGHT,leafRand()*16+6,leafRand()*6]);

function glints(ctx,t) {
  for (const [x0,y0,s,dir] of leaves) {
    const x = (x0+t*s)%WIDTH, y=(y0+t*(s*.65))%HEIGHT;
    if(y < 96 || y > 641) continue;
    oval(ctx,x,y,3.3,1.65,'#f4b87580',undefined,0,dir+t*.7);
  }
}

function poster(ctx, time, reduced) {
  const veil=ctx.createLinearGradient(0,0,WIDTH,0);
  veil.addColorStop(0,'#201826e6'); veil.addColorStop(.44,'#201826b8'); veil.addColorStop(1,'#4e263735');
  ctx.fillStyle=veil; ctx.fillRect(0,0,WIDTH,HEIGHT);
  const halo=ctx.createRadialGradient(928,395,12,928,395,232);
  halo.addColorStop(0,'#efa75b77');halo.addColorStop(1,'#efa75b00');
  oval(ctx,928,395,232,232,halo);
  ctx.save(); ctx.translate(925,421);
  ctx.beginPath(); ctx.arc(0,0,180,0,Math.PI*2); ctx.strokeStyle='#ffcf805f'; ctx.lineWidth=1.5; ctx.stroke();
  ctx.beginPath(); ctx.arc(0,0,192,0,Math.PI*2); ctx.strokeStyle='#ffe6a934'; ctx.stroke();
  for (let i=0;i<40;i++) {
    const a=i*Math.PI/20, r=i%5?181:180, h=i%5?6:12;
    line(ctx,[[Math.cos(a)*r,Math.sin(a)*r],[Math.cos(a)*(r+h),Math.sin(a)*(r+h)]],'#ffcf8066',1);
  }
  ctx.restore();
  drawTurkey(ctx,{x:951,y:531,vx:12,vy:0,face:1},time*.42,3.05,reduced);
  line(ctx,[[820,571],[1041,571]],'#ffd48890',1.5);
  caption(ctx,'THE BIRD IS NOT ON THE MENU',931,592,14,CREAM);
}

export function makeScene(canvas) {
  const ctx=canvas.getContext('2d',{ alpha:false });
  const backing=document.createElement('canvas');
  backing.width=WIDTH; backing.height=HEIGHT;
  paintFarm(backing.getContext('2d'));
  return (run, titleTime, reduced, target, viewWidth) => {
    const sx=canvas.width/WIDTH, sy=canvas.height/HEIGHT;
    ctx.setTransform(sx,0,0,sy,0,0);
    ctx.drawImage(backing,0,0);
    const t=run.mode==='title'?titleTime:run.elapsed;
    const font=Math.min(24,Math.max(14,12*WIDTH/viewWidth));
    const labels=[];
    for (const oven of ovens) drawOvenHeat(ctx,oven,run,t,reduced,labels);
    for (const knife of knives) drawCarvingArm(ctx,knife,run,labels);
    drawGate(ctx,run,font);
    seals.forEach((s,i)=>{ if (!(run.collected&(1<<i))) drawSeal(ctx,s,t,reduced,font); });
    sign(ctx,'CAST-IRON KITCHEN',153,645,font,{edge:'#9c735d',color:GOLD});
    sign(ctx,'CIDER ORCHARD',1132,645,font,{edge:'#9c735d',color:GOLD});
    if (!reduced) glints(ctx,t);
    for (const [label,x,y,danger] of labels) warningTag(ctx,label,x,y,danger,font);
    if (run.mode === 'title') {
      poster(ctx,t,reduced);
      return;
    }
    if (target) {
      oval(ctx,target.x,target.y,11,11,'#ffefb522','#ffedbb',1.8);
      line(ctx,[[target.x-5,target.y],[target.x+5,target.y]],'#ffedbb',1.8);
      line(ctx,[[target.x,target.y-5],[target.x,target.y+5]],'#ffedbb',1.8);
    }
    const p=run.turkey, f=run.farmer;
    if (run.burst && !reduced) {
      for(let i=1;i<=6;i++) {
        oval(ctx,p.x-run.burstX*i*9,p.y-run.burstY*i*9-8,13-i,3.5,'#ffda8b55',undefined,0,Math.atan2(run.burstY,run.burstX));
      }
    }
    const turkey=()=>drawTurkey(ctx,p,t,1,reduced,run.immunity>0);
    const farmer=()=>drawFarmer(ctx,f,t,reduced,distance(p,f)<191&&run.elapsed>.7);
    if(p.y>f.y){farmer();turkey();}else{turkey();farmer();}
  };
}
