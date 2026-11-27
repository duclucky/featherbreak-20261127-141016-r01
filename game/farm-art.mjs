import { HEIGHT, WIDTH, furniture } from './level.mjs';
import { caption, CREAM, GOLD, INK, line, oval, sequence, shape, tile } from './ink.mjs';

function dusk(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 220);
  for (const [p, c] of [[0, '#231c38'], [.45, '#594052'], [.8, '#be6d58'], [1, '#e49b60']]) sky.addColorStop(p, c);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  oval(ctx, 1028, 104, 74, 74, '#efaf6d24');
  oval(ctx, 1028, 104, 57, 57, '#efaf6d35');
  oval(ctx, 1028, 104, 44, 44, '#ffce85');
  const rand = sequence(55);
  for (let i = 0; i < 75; i++) {
    const x = rand() * WIDTH, y = 50 + rand() * 80;
    oval(ctx, x, y, .5 + rand(), .45 + rand(), '#ffdfab75');
  }
  for (let i = 0; i < 11; i++) {
    const x = rand() * WIDTH, y = 70 + rand() * 61;
    oval(ctx, x, y, 40 + rand() * 80, 2 + rand() * 3, '#e6ac8950');
  }
  shape(ctx, [[0,134],[106,112],[197,124],[312,104],[421,130],[557,113],[673,135],[776,113],[867,133],
    [984,129],[1101,114],[1202,115],[1280,134],[1280,196],[0,196]], '#58404c');
  shape(ctx, [[0,145],[99,136],[187,149],[295,134],[452,152],[534,135],[685,150],[750,128],[849,142],
    [961,151],[1130,129],[1280,139],[1280,199],[0,199]], '#3d303e');
  barn(ctx, 735, 93);
  for (const [x, y, k] of [[110,154,.83],[168,144,.66],[1115,148,1.1],[1190,150,.9],[1250,142,.8],[891,158,.5]]) {
    tree(ctx, x, y, k, '#73434c', true);
  }
  for (let x = 684; x < 1280; x += 23) {
    const h = 9 + rand() * 10;
    line(ctx, [[x,168],[x-2,168-h]], '#342637', 4);
  }
  line(ctx, [[686,164],[1280,162]], '#342637', 4);
}

function barn(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  shape(ctx, [[0,30],[45,4],[129,16],[160,46],[143,56],[8,48]], '#331f2d');
  shape(ctx, [[11,39],[47,20],[85,43],[85,78],[11,78]], '#a8584e', '#34232f', 2);
  shape(ctx, [[85,43],[151,48],[151,78],[85,78]], '#643948', '#34232f', 2);
  shape(ctx, [[2,35],[48,7],[95,39],[84,48],[47,24],[12,47]], '#4f2c3b', '#322331', 2);
  tile(ctx, 30, 49, 35, 29, 2, '#3a2a36', '#673942');
  tile(ctx, 106, 55, 18, 12, 2, '#ffcc7d', '#402d35');
  line(ctx, [[115,55],[115,67]], '#7c4142', 2);
  line(ctx, [[106,61],[124,61]], '#7c4142', 2);
  line(ctx, [[29,50],[65,77],[65,50],[29,77]], '#874949', 2);
  ctx.restore();
}

function tree(ctx, x, y, scale, tone, distant = false) {
  const rng = sequence(Math.floor(x * 10 + y));
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  if (!distant) oval(ctx, 12, 4, 57, 18, '#2a263385');
  shape(ctx, [[-10,7],[-4,-65],[-22,-85],[-18,-91],[1,-75],[13,-107],[18,-103],[11,-67],[10,8]], '#432b37');
  line(ctx, [[-6,4],[2,-57],[8,-74]], '#8c5050', 2);
  const colors = distant ? [tone, '#613a48', '#55374a'] : [tone, '#d48048', '#a34d43', '#f2a75f', '#8d4044'];
  for (let i = 0; i < 33; i++) {
    const a = rng() * Math.PI * 2, d = Math.sqrt(rng());
    const xx = Math.cos(a) * d * 65, yy = -91 + Math.sin(a) * d * 42;
    oval(ctx, xx, yy, 12 + rng() * 21, 10 + rng() * 13, colors[i % colors.length]);
  }
  if (!distant) for (let i = 0; i < 27; i++) {
    const a = rng() * 6.28, d = rng();
    oval(ctx, Math.cos(a) * d * 70, -97 + Math.sin(a) * d * 46, 2 + rng() * 3, 1.7, '#ffd48988', undefined, 0, a);
  }
  ctx.restore();
}

function apron(ctx, rand) {
  tile(ctx, 20, 157, 1240, 492, 26, '#1f1926', '#e1a165', 2);
  tile(ctx, 42, 173, 1196, 464, 17, '#241d29', '#513741', 2);
  const yard = ctx.createLinearGradient(740, 180, 1197, 625);
  yard.addColorStop(0, '#785847'); yard.addColorStop(.65, '#655044'); yard.addColorStop(1, '#4b443d');
  tile(ctx, 50, 178, 1180, 451, 15, yard);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(50, 178, 1180, 451, 15); ctx.clip();
  for (let row = 0; row < 13; row++) {
    for (let col = 0; col < 18; col++) {
      const x = 42 + col * 40 - row * 4, y = 174 + row * 35;
      if (x > 722 + (row % 3) * 8) continue;
      const base = (row + col) % 2 ? ['#8b514d','#915650','#85504c'] : ['#a45f54','#9c5c52','#a26157'];
      shape(ctx, [[x+1,y+1],[x+39,y+1],[x+35,y+34],[x-3,y+34]], base[Math.floor(rand() * 3)]);
      line(ctx, [[x+3,y+2],[x+38,y+2]], '#d9927137', 1.4);
    }
  }
  ctx.globalAlpha = .64;
  shape(ctx, [[735,178],[765,178],[744,629],[710,629]], '#5d413e');
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.moveTo(746,432); ctx.bezierCurveTo(865,462,986,364,1232,337);
  ctx.lineTo(1232,430); ctx.bezierCurveTo(1070,432,938,485,824,489); ctx.closePath();
  ctx.fillStyle = '#bb89626b'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(759,445); ctx.bezierCurveTo(880,468,983,400,1232,369);
  ctx.lineTo(1232,402); ctx.bezierCurveTo(1062,409,930,486,798,476); ctx.closePath();
  ctx.fillStyle = '#be916662'; ctx.fill();
  for (let i = 0; i < 2150; i++) {
    const x = 52 + rand() * 1176, y = 178 + rand() * 451;
    const length = rand() * (x > 740 ? 5 : 3) + .5;
    ctx.fillStyle = i % 3 ? '#f7ce9324' : '#241f2e36';
    ctx.fillRect(x, y, length, rand() < .1 ? 2 : 1);
  }
  for (let i = 0; i < 145; i++) {
    const x = 760 + rand() * 460, y = 176 + rand() * 453;
    if (y > 310 && y < 460) continue;
    line(ctx, [[x-3,y-3],[x,y],[x+1,y-5]], i % 2 ? '#c19a6b62' : '#3b373b90', 1.5);
  }
  ctx.restore();
}

function oven(ctx, x, y, w, h) {
  oval(ctx, x + w * .55, y + h + 17, 65, 29, '#38252c70');
  tile(ctx, x+2, y-32, w-4, h+48, 12, '#3b2931', INK, 4);
  tile(ctx, x+8, y-27, w-16, h+35, 9, '#a25442', '#e09a62', 2);
  shape(ctx, [[x+9,y-26],[x+27,y-43],[x+w-17,y-43],[x+w-7,y-25]], '#ce845b', '#442733', 3);
  tile(ctx, x+18, y-9, w-36, 38, 8, '#1c1c29', '#462b32', 3);
  const coal = ctx.createLinearGradient(0, y-9, 0, y+30);
  coal.addColorStop(0, '#3a232d'); coal.addColorStop(1, '#e46339');
  tile(ctx, x+22, y-5, w-44, 30, 6, coal);
  for (let i = 0; i < 3; i++) {
    const a = x + 30 + i * 19;
    shape(ctx, [[a-8,y+23],[a-3,y+12],[a+1,y+17],[a+4,y+4+i*2],[a+10,y+22]], i % 2 ? '#ffbe62' : '#f79250');
  }
  line(ctx, [[x+30,y-17],[x+w-30,y-17]], '#efb079', 4);
  for (const a of [x+11,x+w-11]) {
    tile(ctx, a-5, y+h+4, 10, 13, 2, '#362734');
    oval(ctx, a+1, y-17, 3, 3, '#ffe1a0');
  }
  tile(ctx, x+29, y+h-5, w-58, 17, 3, '#663638', '#351f2c', 1.5);
  caption(ctx, 'OVEN', x+w/2, y+h+3, 11, GOLD);
}

function barrel(ctx, x, y, tone = '#845141', scale = 1) {
  ctx.save(); ctx.translate(x,y); ctx.scale(scale,scale);
  oval(ctx, 3, 4, 23, 10, '#30243375');
  tile(ctx, -20, -27, 40, 30, 7, tone, '#382732', 2);
  oval(ctx, 0, -26, 20, 9, '#bc8059', '#452d37', 2);
  oval(ctx, 0, -26, 14, 5, '#935b48');
  line(ctx, [[-16,-17],[-17,-6],[-14,0]], '#d6976380', 2);
  for (const dy of [-14,-3]) line(ctx, [[-18,dy],[0,dy+3],[18,dy]], '#3b2d39', 3);
  ctx.restore();
}

function pumpkin(ctx, x, y, scale, tone = '#e0833f') {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  oval(ctx, 3, 2, 20, 8, '#2e263274');
  oval(ctx, 0, -8, 18, 13, '#a45035', '#42282e');
  oval(ctx, -6, -8, 9, 12, tone, '#a8533c', 1.4);
  oval(ctx, 6, -8, 9, 12, tone, '#a8533c', 1.4);
  oval(ctx, 0, -8, 6, 12, '#f0a14e', '#af633b', 1.1);
  line(ctx, [[0,-19],[1,-25],[4,-26]], '#646646', 3);
  ctx.restore();
}

function worktable(ctx, x, y, w, h) {
  oval(ctx, x+w*.53, y+h-1, w*.58, 35, '#381f2a60');
  for (const dx of [14,w-14]) tile(ctx, x+dx-6, y+h-17, 12, 22, 2, '#45313b', '#392532');
  tile(ctx, x, y-9, w, h+2, 9, '#613839', '#492c36', 3);
  tile(ctx, x, y-21, w, h+2, 8, '#c58761', '#452c35', 4);
  for (let i=0;i<5;i++) line(ctx, [[x+7,y-8+i*9],[x+w-7,y-8+i*9]], '#87543f68', 1.5);
  tile(ctx, x+48, y-8, 52, 31, 4, '#9b634d', '#6b443d', 2);
  oval(ctx,x+28,y+7,17,12,'#f0d2a8','#604045');
  oval(ctx,x+28,y+7,11,7,'#b38263');
  for (let i=0;i<3;i++) pumpkin(ctx,x+63+i*9,y+11,.37);
  oval(ctx,x+116,y+5,13,9,'#70554d','#553840');
  for (let i=0;i<4;i++) oval(ctx,x+109+i*4,y+4+(i%2)*3,3,2,'#b77b4c');
  tile(ctx,x+47,y+h-20,60,19,2,'#754340','#4b2e35');
  caption(ctx,'PREP TABLE',x+w/2,y+h-11,10,'#ffdab0');
}

function hay(ctx, x, y, w, h, rng) {
  oval(ctx, x+w*.54, y+h-1, w*.57, 26, '#30273365');
  tile(ctx, x, y, w, h, 9, '#a17242', '#514034', 3);
  tile(ctx, x, y-12, w, h-2, 8, '#be914f', '#6a4e39', 3);
  for (let i=0;i<115;i++) {
    const px=x+4+rng()*(w-16), py=y-8+rng()*(h+1);
    line(ctx, [[px,py],[px+1+rng()*11,py-2+rng()*3]], i%3 ? '#f8c36d77' : '#7151388d', 1);
  }
  for (const px of [x+w*.25,x+w*.72]) line(ctx, [[px,y-10],[px-2,y+h-2]], '#674336', 3);
}

function lantern(ctx,x,y) {
  const glow = ctx.createRadialGradient(x,y,3,x,y,57);
  glow.addColorStop(0,'#ffbc5960'); glow.addColorStop(1,'#ff9b4a00');
  oval(ctx,x,y,57,57,glow);
  line(ctx,[[x,y-7],[x,y-28],[x+10,y-36]],'#462f3b',4);
  tile(ctx,x-7,y-9,14,18,4,'#ffe095','#593a3b',3);
  line(ctx,[[x-9,y+8],[x+9,y+8]],'#633b3d',4);
}

function fence(ctx, y, from, to) {
  line(ctx,[[from,y-6],[to,y-6]],'#3a2b34',10);
  line(ctx,[[from,y-10],[to,y-10]],'#8f5d4d',4);
  for (let x=from+4; x<to; x+=36) {
    shape(ctx,[[x-5,y+4],[x-5,y-15],[x,y-21],[x+5,y-15],[x+5,y+4]],'#795141','#422d35',2);
  }
}

function farmhouseTrim(ctx) {
  tile(ctx,55,162,645,18,4,'#312635','#664c4a');
  // Glazed transom, copper rail, crockery and strings of drying corn.
  for (const x of [78,232,386,540]) {
    tile(ctx,x,129,123,33,4,'#442f42','#2f2437',3);
    tile(ctx,x+6,134,111,23,3,'#96584f','#d18b60');
    line(ctx,[[x+62,135],[x+62,156]],'#5c3744',4);
    line(ctx,[[x+8,147],[x+115,147]],'#5c3744',3);
  }
  for (let i=0;i<8;i++) {
    let x = 65 + i*91;
    line(ctx,[[x,114],[x+8,148]],'#583c48',2);
    oval(ctx,x+8,146,4,8,i%2 ? '#ca7546' : '#d29b58','#744e45',1, -.23);
  }
  line(ctx,[[59,173],[705,173]],'#b17a5e',3);
  for (const x of [65,698]) lantern(ctx,x,177);
}

function borderInvitations(ctx) {
  line(ctx,[[49,630],[1231,630]],'#291d2a',12);
  line(ctx,[[49,634],[1231,634]],'#8c604b',3);
  for (let x=62;x<1225;x+=29) oval(ctx,x,638,1.65,1.65,'#c9986d');
  const dark = ctx.createLinearGradient(0,637,0,720);
  dark.addColorStop(0,'#251a28'); dark.addColorStop(1,'#1a1623');
  ctx.fillStyle=dark; ctx.fillRect(0,647,WIDTH,73);
  line(ctx,[[21,650],[1259,650]],'#563b44',2);
}

export function paintFarm(ctx) {
  const rand=sequence(304);
  dusk(ctx);
  apron(ctx,rand);
  farmhouseTrim(ctx);
  fence(ctx,183,729,1225);
  for (const [x,y,k] of [[780,193,.55],[1091,192,.68],[1225,219,.59],[1183,617,.58],[1036,631,.56]]) tree(ctx,x,y,k,'#b96543');
  for (const f of furniture) {
    if (f.kind === 'oven') oven(ctx,f.x,f.y,f.w,f.h);
    if (f.kind === 'table') worktable(ctx,f.x,f.y,f.w,f.h);
    if (f.kind === 'hay') hay(ctx,f.x,f.y,f.w,f.h,rand);
    if (f.kind === 'crate') {
      tile(ctx,f.x,f.y-9,f.w,f.h+5,3,'#9d6752','#4b323b',3);
      line(ctx,[[f.x+4,f.y+24],[f.x+38,f.y-5]],'#553b3e',4);
      line(ctx,[[f.x+5,f.y+18],[f.x+37,f.y+18]],'#bd8e62',2);
    }
  }
  for (const [x,y,k] of [[84,597,.87],[110,616,.62],[572,622,.64],[740,613,.72],[1122,598,.92],[1152,601,.67],[1181,611,.75],[1050,218,.63]]) pumpkin(ctx,x,y,k);
  for (const [x,y,k] of [[107,192,.71],[196,616,.58],[226,619,.43],[796,233,.57],[1211,276,.73],[1210,298,.52]]) barrel(ctx,x,y,'#985e49',k);
  for (let i=0;i<32;i++) {
    const x=66+rand()*1150,y=190+rand()*423;
    oval(ctx,x,y,3+rand()*5,2,i%2 ? '#f7bc6660' : '#e38a6066',undefined,0,rand()*5);
  }
  borderInvitations(ctx);
}
