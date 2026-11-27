import { CREAM, GOLD, INK, line, oval, shape, tile } from './ink.mjs';

function fanFeather(ctx, angle, reach, outer, middle) {
  ctx.save(); ctx.translate(-15,-21); ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0,5); ctx.bezierCurveTo(-8,-12,-15,-reach+14,-7,-reach+3);
  ctx.quadraticCurveTo(0,-reach-6,7,-reach+3);
  ctx.bezierCurveTo(15,-reach+14,8,-13,2,5); ctx.closePath();
  ctx.fillStyle=outer; ctx.fill(); ctx.strokeStyle=INK; ctx.lineWidth=2.7; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-8,-reach+16);
  ctx.quadraticCurveTo(0,-reach+12,8,-reach+16);
  ctx.lineTo(7,-reach+23); ctx.quadraticCurveTo(0,-reach+18,-7,-reach+23); ctx.closePath();
  ctx.fillStyle=GOLD; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-6,-reach+27); ctx.quadraticCurveTo(0,-reach+22,6,-reach+27);
  ctx.lineTo(4,-11); ctx.lineTo(0,0); ctx.lineTo(-3,-12); ctx.closePath();
  ctx.fillStyle=middle; ctx.fill();
  line(ctx,[[0,-reach+7],[0,-5]],'#ffc67870',1.2);
  ctx.restore();
}

export function drawTurkey(ctx, pose, time, scale = 1, reduced = false, immune = false) {
  const moving = Math.hypot(pose.vx, pose.vy) > 5;
  const swing = moving && !reduced ? Math.sin(time * 24) : 0;
  const bob = moving && !reduced ? Math.abs(swing)*3 : 0;
  ctx.save(); ctx.translate(pose.x,pose.y); ctx.scale(scale,scale);
  oval(ctx, -3, 3, 35, 10, '#24182880');
  if (immune) oval(ctx, 0, 2, 29, 12, '#fff2c741', '#fff0bacf', 2);
  ctx.scale(pose.face,1); ctx.translate(0,-bob);
  for (const [x, s] of [[-10,-1],[8,1]]) {
    const px=x+s*swing*7;
    line(ctx,[[x,-14],[px,-4],[px+2,0]],'#4e2930',5);
    line(ctx,[[x,-13],[px,-4],[px+2,0]],'#db884c',2.7);
    line(ctx,[[px-2,0],[px+9,0],[px+13,2]],'#f3ae5c',2.6);
  }
  for (const f of [
    [-1.1,34,'#6c3b50','#472a44'],[-.78,40,'#a9514c','#5b374a'],
    [-.44,45,'#c8624b','#733e51'],[-.08,48,'#d88454','#8d4b4c'],
    [.27,45,'#bb584d','#793d50'],[.59,39,'#9e4e4c','#613b4f']
  ]) fanFeather(ctx,f[0]+swing*.035,...f.slice(1));
  oval(ctx,-2,-23,27,20,'#6d3e53',INK,3.2,-.06);
  oval(ctx,0,-25,23,15,'#ad6452',undefined,0,-.08);
  oval(ctx,-8,-24,15,11,'#764656','#593245',1.4,-.28);
  for (let i=0;i<3;i++) line(ctx,[[-18+i*5,-20],[-13+i*5,-17],[-9+i*5,-20]],'#e39a6a99',1.5);
  ctx.beginPath(); ctx.moveTo(6,-31); ctx.bezierCurveTo(14,-35,10,-51,19,-55);
  ctx.bezierCurveTo(27,-60,35,-52,30,-45); ctx.bezierCurveTo(25,-39,29,-31,20,-22);
  ctx.quadraticCurveTo(11,-23,6,-31); ctx.closePath();
  ctx.fillStyle='#d79070'; ctx.fill(); ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.stroke();
  oval(ctx,22,-49,10,9,'#efb188');
  oval(ctx,26,-51,4.9,4.6,CREAM, '#6a414a',1);
  oval(ctx,27.7,-50.8,2.25,2.7,'#28202e');
  oval(ctx,28.3,-51.8,.8,.85,'#fff7e6');
  shape(ctx,[[29,-48],[42,-44],[30,-41]],'#ffbf63','#693d45',1.9);
  oval(ctx,27,-40,4.5,8,'#cb4949','#6c3441',1.6,.35);
  line(ctx,[[16,-54],[13,-59],[17,-58]],'#b76055',2.3);
  ctx.restore();
}

export function drawFarmer(ctx, pose, time, reduced, alert) {
  const moving=Math.hypot(pose.vx,pose.vy)>5;
  const swing=moving&&!reduced ? Math.sin(time*20) : 0;
  ctx.save(); ctx.translate(pose.x,pose.y);
  oval(ctx,1,5,29,11,'#281d2b87');
  ctx.scale(pose.face,1);
  ctx.translate(0,-Math.abs(swing)*3);
  for (const [x, sign] of [[-8,-1],[6,1]]) {
    const foot=x+sign*swing*11;
    line(ctx,[[x,-28],[foot,-9]],'#213038',10);
    tile(ctx,foot-5,-11,18,13,5,'#4c302e',INK,2.6);
    line(ctx,[[foot-3,-1],[foot+10,-1]],'#b8784d',1.2);
  }
  // Swinging rear arm, shirt, denim bib and hand-stitched pocket.
  line(ctx,[[-10,-46],[-20,-36],[-24-swing*6,-26]],'#2a2028',13);
  line(ctx,[[-10,-46],[-20,-36],[-24-swing*6,-26]],'#a95445',9);
  oval(ctx,-24-swing*6,-25,5,6,'#d89062',INK,1.7);
  shape(ctx,[[-15,-48],[-5,-56],[12,-54],[21,-45],[16,-22],[-14,-22],[-21,-39]],'#b7614c',INK,3);
  for (const y of [-43,-36,-29]) line(ctx,[[-15,y],[15,y+1]],'#e5a46d80',2);
  for (const x of [-12,-3,6,13]) line(ctx,[[x,-49],[x-2,-29]],'#632f458e',1.65);
  shape(ctx,[[-13,-37],[-7,-38],[-7,-50],[-2,-51],[1,-40],[9,-41],[11,-50],[15,-48],[16,-36],[18,-22],
    [4,-20],[-1,-25],[-7,-21],[-15,-23]],'#3b7175','#263741',2);
  oval(ctx,-5,-39,1.8,1.8,'#efc27a');
  oval(ctx,12,-40,1.8,1.8,'#efc27a');
  tile(ctx,0,-34,11,8,2,'#5e9490','#2e5159',1.4);
  line(ctx,[[4,-32],[8,-31]],'#c2c8a6',1);
  line(ctx,[[14,-45],[24+swing*4,-37],[31+swing*7,-44]],INK,12);
  line(ctx,[[14,-45],[24+swing*4,-37],[31+swing*7,-44]],'#c17051',8);
  oval(ctx,32+swing*7,-43,6,6,'#ecab75',INK,2);
  oval(ctx,4,-56,16,14,'#dc9367',INK,2.7,.4);
  oval(ctx,5,-58,13,10,'#edaf7c');
  oval(ctx,17,-56,6,4.8,'#f2b67a','#854d43',1.4);
  oval(ctx,-8,-56,4.5,5.5,'#d28a65','#854d43',1.3);
  line(ctx,[[9,-62],[15,-61]],'#56303c',2.5);
  oval(ctx,13,-58,1.8,2.1,'#2c2230');
  line(ctx,[[10,-51],[15,-53],[19,-49]],'#713b3b',4);
  tile(ctx,-11,-79,29,20,5,'#c08852','#563543',2.7);
  shape(ctx,[[-14,-75],[18,-75],[16,-68],[-13,-68]],'#e2ac68');
  tile(ctx,-13,-67,32,6,2,'#824748');
  oval(ctx,4,-63,28,6,'#be8655',INK,3,-.04);
  line(ctx,[[-17,-64],[18,-65]],'#edbb76',1.5);
  if (alert) {
    tile(ctx,-7,-105,19,21,5,'#ffe0a0','#622f3f',2);
    line(ctx,[[2,-100],[2,-93]],'#772e3f',2.7);
    oval(ctx,2,-89,1.5,1.5,'#772e3f');
  }
  ctx.restore();
}
