function shopRoster(s) {
  // 收尾时沿用打烊前最后一分钟的班次，避免整点全员同时消失。
  const shiftTime = s.ops?.phase === "open" && s.time >= s.ops.dayCloseAt ? s.ops.dayCloseAt - 1 : s.time;
  const { hours } = s2(s),
    today = Math.floor(shiftTime / 1440) % 7,
    minute = shiftTime % 1440;
  const slot = hours.findIndex((t, i) => minute >= t && minute < hours[i + 1]);
  const onDuty = shopShiftAt(s, [s.team.owner, ...s.team.members], shiftTime);
  // 店长常驻画面，产能只看实际排班。
  const workers = onDuty.some((w) => !w.id) ? onDuty : [s.team.owner, ...onDuty];
  return { today, slot, workers, onDuty };
}
function shopStands(shape, layout, flow, workers, s) {
  const result = [];
  const clear = ([x, y], gap) =>
    z5(shape.poly, x, y) &&
    !layout.pieces.some((p) => !mo.has(p.id) && $6(p, x, y, gap)) &&
    result.every((a) => Math.hypot(a.pt[0] - x, a.pt[1] - y) > Math.min(0.97, 0.22 + gap * 5));
  const open = flow.walkable,
    mid = [shape.w * 0.5, shape.h * 0.62];
  for (let worker of workers) {
    const prefer = !worker.id
      ? /counter/
      : worker.role < 2
        ? /gear:|prep|sink/
        : worker.role === 2
          ? /counter|pass/
          : /pass|counter/;
    // Leave the till free for a scheduled cashier while the owner inspects the floor.
    const onFloor =
      !worker.id &&
      workers.some(
        (w) => w.id && (w.role === 2 || (s ? frontDuties(s, w) : w.frontDuties || 0) & 1),
      );
    const spots = onFloor
      ? flow.stations.filter(a => !a.reason && a.stand && layout.pieces[a.index].id === "pass").map(a => a.stand)
      : flow.stations
          .filter((a) => a.stand && !a.reason && !a.seat && prefer.test(layout.pieces[a.index].id))
          .map((a) => a.stand);
    // 有排班收银员时优先站收银台，服务员优先守出餐台。
    const preferred = worker.role === 2 ? "counter" : "pass";
    if (!onFloor && worker.id && worker.role >= 2) {
      const priority = new Set(flow.stations.filter(a => layout.pieces[a.index]?.id === preferred).map(a => a.stand));
      spots.sort((a,b) => Number(priority.has(b))-Number(priority.has(a)));
    }
    let center = spots[0] || mid;
    let pt;
    for (let gap of [0.155, 0.075, 0]) {
      pt = spots.find((p) => clear(p, gap));
      if (!pt) {
        let best = Infinity;
        for (const p of open) {
          let d = (p[0] - center[0]) ** 2 + (p[1] - center[1]) ** 2;
          if (d < best && clear(p, gap)) {
            best = d;
            pt = p;
          }
        }
      }
      if (pt) break;
    }
    // Even a draft with a blocked entrance can be inspected by the owner.
    if (!pt)
      for (let j = 0; j < shape.h && !pt; j += 0.22)
        for (let i = 0; i < shape.w; i += 0.22)
          if (clear([i, j], 0.06)) {
            pt = [i, j];
            break;
          }
    if (pt) result.push({ pt, worker });
  }
  return result;
}
function shopChibi(g, x, y, size, worker, time) {
  const { dot, line, rect, poly, grad, ink } = shopArt(g);
  const face = worker.face || 0,
    manager = !worker.id,
    chef = !manager && worker.role < 2;
  const edge = "#673935",
    hair = ["#422d37", "#894631", "#533338", "#573f39", "#ad603c", "#422f3d"][face % 6],
    skin = "#ffdfbe";
  const apron = manager
      ? "#368775"
      : chef
        ? "#d9694c"
        : ["#5385aa", "#a75871", "#7b9360"][face % 3],
    light = shopTone(apron, 29);
  const wave = Math.sin(time * 0.0031 + face),
    blink = (time + face * 478) % 4150 < 179;
  g.save();
  g.lineCap = g.lineJoin = "round";
  g.translate(x, y);
  g.scale(size / 64, size / 64);
  dot(0, -1, 14, "#6e392932", 4.2);
  dot(0, -1, 10, "#53261925", 2.4);
  for (const k of [-1, 1]) {
    rect(k * 4.55 - 3.15, -12, 6.3, 9, "#474152", 1.9, edge, 0.88);
    dot(k * 5, -3.12, 4.7, "#8c513a", 3, edge, 1);
    line(
      [
        [k * 5 - 2.5, -1.65],
        [k * 5 + 2.8, -1.65],
      ],
      "#f6d5a6",
      1.12,
    );
    dot(k * 5 - 0.7, -4, 1.5, "#e7955d", 0.66);
  }
  g.translate(0, 0.82 * wave);
  rect(-9.2, -25, 18.4, 16.8, grad(-24, 17, "#fffdf3", "#f9d8af"), 5, edge, 1);
  for (const k of [-1, 1]) {
    const a = k * (11.26 + 0.63 * wave),
      b = -13 + (k > 0 ? 1.35 * wave : 0);
    line(
      [
        [k * 7.45, -21],
        [a, b],
      ],
      edge,
      7.64,
    );
    line(
      [
        [k * 7.45, -21],
        [a, b],
      ],
      "#fff6de",
      5.95,
    );
    dot(a, b, 3.16, skin, 3.28, edge, 0.79);
    dot(a - 0.88, b - 1.16, 1.28, "#fff4d6", 0.58);
    line(
      [
        [k * 5, -23],
        [k * 5, -17],
      ],
      apron,
      2.92,
    );
  }
  poly(
    [
      [-6.4, -19],
      [6.4, -19],
      [8.5, -7],
      [-8.5, -7],
    ],
    grad(-19, 12, light, apron),
    edge,
    0.91,
  );
  for (const k of [-1, 1]) dot(k * 4.7, -17.34, 0.94, "#ffe2a5");
  rect(-4.1, -14.5, 8.2, 5.2, light, 1.65, "#fff9c8", 0.64);
  dot(0, -12.1, 1.5, "#ffdc82");
  g.translate(Math.sin(face * 7 + time * 0.001) * 0.65, -0.12);
  const curl = (a, b, r) => {
    dot(a, b, r, grad(b - r, r * 2, shopTone(hair, 26), hair), r, edge, 1);
    dot(a - r * 0.34, b - r * 0.56, 0.32 * r, "#ffcb8d69", r * 0.126, null, 0, -0.43);
  };
  if (manager || face % 2) {
    for (const k of [-1, 1]) {
      curl(14 * k, -31, 5.93);
      dot(k * 14, -35, 2.47, apron, 1.74, edge, 0.65);
    }
  }
  dot(0, -39, 17.6, grad(-55, 31, shopTone(hair, 28), hair), 16.2, edge, 1.3);
  for (const k of [-1, 1]) {
    dot(k * 15.1, -33, 3.25, skin, 3.66, edge, 0.69);
    dot(k * 15.6, -33, 1.32, "#f8af8b");
  }
  dot(0.11, -34.83, 15.83, grad(-44, 23, "#ffbf91", "#fff1d8"), 13.8, edge, 0.93);
  for (const k of [-1, 1]) {
    const a = 0.5 + k * 6.38;
    dot(k * 10.3, -29.73, 3.32, "#ff8a808f", 1.89);
    for (let i = 0; i < 2; i++)
      line(
        [
          [k * 10.6 + i - 1, -29.2],
          [k * 10.6 + i - 0.42, -30.37],
        ],
        "#ffebc8",
        0.53,
      );
    if (blink)
      line(
        [
          [a - 2.24, -33.09],
          [a, -34.16],
          [a + 2.24, -33.09],
        ],
        edge,
        1.56,
      );
    else {
      dot(a, -33.35, 3.14, "#fffdf3", 3.91);
      dot(a - 0.04, -33.9, 2.71, grad(-37.5, 7.4, "#321e2c", "#955138"), 3.8, "#452634", 0.6);
      dot(a - 0.1, -34.6, 1.67, "#311e2f", 2.36);
      dot(a, -31.48, 1.38, "#fbb36c", 0.59);
      dot(a - 1, -35.31, 1.07, "#fffefb");
      dot(a + 1.34, -33.58, 0.53, "#fff9e0");
      line(
        [
          [a - k * 2.15, -36.07],
          [a, -37.29],
          [a + k * 2.15, -36.97],
          [a + k * 3.06, -37.51],
        ],
        "#432333",
        0.96,
      );
    }
    line(
      [
        [a - 1.83, -39.89],
        [a, -40.44],
        [a + 1.77, -39.92],
      ],
      hair,
      0.96,
    );
  }
  dot(0.65, -30.18, 0.81, "#efac88", 0.41);
  g.beginPath();
  g.moveTo(-1.52, -27.87);
  g.quadraticCurveTo(0.61, -27.08, 2.77, -27.92);
  g.bezierCurveTo(2.08, -24.81, -0.92, -24.86, -1.52, -27.87);
  ink("#eb806b", edge, 0.76);
  for (let k of [-1, 1]) {
    dot(k * 14.09, -40.75, 2.45, hair, 7.41, null, 0, -0.22 * k);
    dot(k * 14.31, -42.4, 0.62, shopTone(hair, 45), 3.05, null, 0, -0.26 * k);
  }
  for (let i = 0; i < 4; i++) {
    const a = i * 6.34 - 10,
      b = -46.78 - (i % 2) * 0.7;
    dot(a, b, 4.72, hair, 7.66, null, 0, i === 3 ? -0.61 : 0.56);
    dot(a - 1.6, b + 1.22, 1.27, shopTone(hair, 35), 0.68, null, 0, -0.45);
  }
  if (chef) {
    for (let i of [-1, 1, 0]) dot(9 * i, -54.6 - (i ? 0 : 3.18), 7.74, "#fff5dc", 7.14, edge, 0.87);
    rect(-12, -56.5, 24, 9, "#fff7eb", 2.9);
    rect(-13, -53.17, 26, 5.61, "#ffeece", 1.92, edge, 0.86);
    rect(-12, -50.3, 24, 1.66, apron, 1);
    for (let i of [-1, 0, 1]) dot(8 * i - 2, i ? -58 : -61, 2.74, "#fff", 1.43);
  } else if (manager) {
    g.save();
    g.translate(-1, -52);
    g.rotate(-0.12);
    dot(0, 0, 16, grad(-8, 14, "#7ec69a", "#297464"), 7.68, edge, 1);
    dot(-1, -7.62, 2.39, "#eca845", 1.47, edge, 0.6);
    rect(-13.15, 2.22, 26.3, 3.5, apron, 1.75, edge, 0.75);
    line(
      [
        [-11, 3.46],
        [10, 3.46],
      ],
      "#ffd885",
      0.98,
    );
    for (let j = 0; j < 5; j++)
      dot(8 + Math.sin(j * 1.2566) * 2.8, -1.1 + Math.cos(j * 1.2566) * 2.8, 2, "#fff5d5");
    dot(8, -1.1, 1.86, "#ffa941");
    g.restore();
  } else {
    dot(-1, -51, 14.73, light, 7.89, edge, 1);
    dot(5, -48.3, 12.28, "#f3ab48", 3.21, edge, 0.94);
    dot(-3, -53, 3.18, "#fff3bb");
    dot(-3, -53, 1.6, apron);
  }
  g.restore();
}
// 同店铺的正交相机。局部坐标为左右、前后、高度，头部、四肢和手持物跟随朝向。
// 头部跟随角色的朝向和步态。在相机平面上勾出发梢、脸颊和衣领的小轮廓。
function shopPortrait(g, cam, who, time, front, side, size, height, tilt) {
  const { dot, line, ink, grad } = shopArt(g);
  const worker = who.worker, chef = worker && worker.id && worker.role < 2, boss = worker && !worker.id, rider = who.kind === "rider";
  const face = (worker?.face ?? who.face ?? 0) % 16;
  const hair = ["#50333a","#834533","#423041","#683c32","#a35632","#392f40","#744538"][face%7];
  const skin = ["#ffdbb3","#f5bd99","#ffdab2","#ffdbbf"][face%4];
  const ivory = "#fff8de", rim = "#593237", shade = shopTone(hair,-22), glint = shopTone(hair,36);
  const turn = Math.abs(side), facing = t4(front,0,1);
  const cap = boss ? "#258678" : who.shirt;
  const style = face % 5;
  function curve(start, segments, fill, edge = rim, width = 1.05) {
    g.beginPath();
    g.moveTo(...start);
    for (const p of segments) {
      if (p.length === 2) g.lineTo(...p);
      else if (p.length === 4) g.quadraticCurveTo(...p);
      else g.bezierCurveTo(...p);
    }
    if (fill) g.closePath();
    ink(fill, edge, width);
  }
  const sheen = (color) => grad(-34,54,shopTone(color,34),shopTone(color,-19));
  g.save();
  g.translate(0,-height*cam.up*size);
  g.scale((side<0?-1:1)*size/100,size/100);
  g.rotate(tilt);
  // 双丸子、短发、马尾和小卷发在背面也保留各自的轮廓。
  const soft = !chef && !rider && !boss;
  const buns = soft && (style === 1 || style === 4);
  if (buns) for (const sign of [-1,1]) {
    const x = sign*26*front - 12*turn, y = style === 1 ? -21 : 7;
    dot(x,y,12,sheen(hair),13,shade,1.25);
    curve([x-8,y-3], [[x-3,y-12,x+5,y-8]], null, glint,1.6);
    dot(x+1,y+5,6,"#d96960",3);
  }
  if (soft && style===3) {
    const x = -28*turn, y = -9+3*front;
    curve([x-1,y], [[x-20,y-9,x-12,21,x-22,25],[x-6,31,x+7,11,x+6,y+4]],sheen(hair),shade);
  }
  const top = grad(-36,66,shopTone(hair,22),shade);
  curve([-32,1], [[-35,-21,-20,-34,0,-34],[22,-35,34,-20,33,1],[34,19,22,29,10,28],[-15,34,-32,24,-32,1]],top,shade,1.2);
  if (front > -0.32) {
    g.save();
    const opening = t4((front+0.32)/0.32,0,1);
    g.translate((1-opening)*23,0);
    g.scale(Math.max(opening,0.01),1);
    const cheek = 5*turn;
    g.translate(cheek,0);
    const blush = grad(-10,40,shopTone(skin,-16),"#fff0d5");
    curve([-27,4],[[-27,-19,20,-24,26,0],[28,15,26,22,16,27],[4,34,-16,31,-22,22],[-27,17,-28,9,-27,4]],blush,"#995b49",0.95);
    dot(-26+8*turn,12,5,skin,6.5,"#aa654f",0.8);
    dot(-26+8*turn,13,2.3,"#ed9d7d",3.5);
    if (turn < 0.35) {
      dot(26-8*turn,12,5,skin,6.5,"#aa654f",0.8);
      dot(26-8*turn,13,2.3,"#ed9d7d",3.5);
    }
    const cx = turn*14.5;
    const blink = (time+face*481)%4170 < 122;
    for (const k of [-1,1]) {
      const x = cx+k*(11.1-2.1*turn), y = 12.7 - k*turn*2.3;
      if (k===1 && front<0.36) continue;
      const bx = Math.max(-20, Math.min(20, x+2.4*k));
      dot(bx,y+6.3,4.8,"#f1877866",2.6);
      line([[bx-0.4*k,y+6.6],[bx-0.4*k+1,y+5.4]],"#ffead394",0.95);
      curve([x-3.5,y-7.2],[[x-0.3,y-9.7,x+3.2,y-8.2]],null,hair,1.15);
      if (blink) {
        curve([x-3.9,y],[[x,y+2.4,x+3.9,y]],null,rim,1.8);
      } else {
        dot(x,y,4.25,"#fffcf4",5.95,"#8a5145",0.55);
        dot(x+0.45,y,3.74,grad(y-4,9,"#251e2b","#864231"),5.35);
        dot(x+0.5,y-0.65,2.65,"#372433",3.95);
        curve([x-4.1,y-2],[[x-2.8,y-6.6,x+2.6,y-7.6,x+4.3,y-2.2]],null,"#492a2b",1.6);
        dot(x-0.85,y-2.7,1.37,"#fffef8",1.68);
        dot(x+2,y+2.24,0.76,"#ffd698",0.9);
      }
      if (style===2 && soft && facing>0.55) dot(x,y+0.3,7.2,"#bce9ff14",6.8,"#5b4144",1.05);
    }
    if (style===2 && soft && facing>0.55) line([[cx-3.6,12],[cx+3.6,12]],"#5b4144",1.1);
    dot(cx+1,16.3,1.13,"#df9877",0.77);
    if (who.meal || who.action === "cash") dot(cx+1,20.8,1.94,"#9e4a46",1.8);
    else curve([cx-2.15,20],[[cx+0.4,23.1,cx+3.55,19.6]],null,"#8b4040",1.28);
    // 发际线随转头偏移，侧脸保留可见的一只眼睛。
    g.translate(-cheek,0);
    const part = turn*14 + (style===0?-6:style===2?7:0);
    curve([-31,5], [[-35,-18,-18,-34,1,-33],[19,-33,35,-20,32,2],
      [29,0,27,7,27,10],[25,6,25,4,25,2],[22,5,part+8,1,part+4,-4],
      [part+6,0,part+8,1,part+9,2],[part-1,4,part-6,0,part-7,-4],
      [part-6,2,part-1,3,part,3],[part-9,6,part-15,1,part-16,-2],
      [-18+18*turn,5,-21+14*turn,14,-23+13*turn,15],[-26+13*turn,8,-26+12*turn,8,-28,6]],top,shade,0.94);
    curve([-29,2],[[-31,8,-25+12*turn,17,-21+13*turn,16],[-17+13*turn,14,-18+14*turn,6,-17+13*turn,-3],
      [-20+9*turn,-8,-28,-6,-29,2]],grad(-4,21,hair,shade),null);
    curve([-26,3],[[-25,10,-22+10*turn,14,-20+13*turn,14]],null,glint,0.85);
    g.restore();
  } else {
    for (let j=-2;j<=2;j++) {
      const u=j*9, h=27-Math.abs(j)*1.8;
      curve([u-6,h-7],[[u-4,h,u+3,h+2],[u+6,h-3,u+5,h-8]],shade,shade,0.5);
    }
  }
  if (soft) {
    curve([-24,-15],[[-15,-25,-1,-24,4,-21]],null,glint,2.1);
    curve([-18,-15],[[-15,-18,-12,-18]],null,"#fff3c355",2.6);
    curve([-8,-17],[[-3,-18,-2,-16]],null,"#fff3c344",1.75);
    if (style===0 || style===2) {
      curve([-4,-31],[[-11,-42,2,-43,6,-36],[0,-40,-2,-34,3,-31]],hair,shade);
    }
    if (style===3 && front<0) dot(-turn*23,1,12,sheen(hair),11,shade,1);
    if (buns || style===3) {
      const x = -22+turn*6, y = style===1?-17:-5;
      for (let k=0;k<5;k++) dot(x+3.62*Math.cos(k*1.257),y+3.62*Math.sin(k*1.257),2.75,"#ffdb9e",2.75,"#b26d45",0.45);
      dot(x,y,2.6,"#f7a144");
    }
  } else if (chef) {
    curve([-26,-2],[[-28,-12],[-44,-22,-28,-37,-16,-34],[-9,-46,9,-46,16,-34],[32,-37,41,-20,26,-12],[25,-2],[5,3,-13,3,-26,-2]],grad(-39,43,"#fffef2","#eddbbf"),"#ae8265");
    curve([-25,-8],[[-12,-4,11,-4,25,-8]],null,"#c49a77",1.2);
    for(const k of [-1,1]) curve([k*14,-10],[[k*16,-19,k*12,-23]],null,"#d9bfa2",1.6);
    dot(turn*16,-5,3,"#d77748");
  } else {
    const shell = rider ? "#fcb43e" : cap;
    curve([-33,-1],[[-36,-45,33,-49,33,-3],[20,4,-18,6,-33,-1]],sheen(shell),shopTone(shell,-40),1.3);
    curve([-20,-19],[[-14,-28,-6,-28]],null,"#fffce674",2.3);
    if (front>-0.22) {
      const x = turn*16;
      curve([x-25,-1],[[x+1,-6,x+25,-3,x+26,-1],[x+33,7,x-15,11,x-25,-1]],shopTone(shell,-12),shopTone(shell,-48),1);
      dot(x,-10,6.3,ivory,6.3,"#9d6543",0.84);
      curve([x-3,-10],[[x,-6,x+3,-10]],null,shell,1.8);
    }
    if (boss) dot(-4*turn,-34,3.7,shopTone(shell,-20),2.5);
  }
  g.restore();
}

function shopFigure(g, cam, person, time) {
  const {worker, seated, walking, action, carry, pt} = person;
  const owner = worker && !worker.id, chef = worker && worker.id && worker.role < 2, rider = person.kind === "rider";
  const sitting = seated || (person.sit || 0) > 0.35;
  const face = (worker?.face ?? person.face ?? 0) % 16;
  const skin = ["#ffdfbd","#f6c29d","#ffdbb1","#ffdfc7"][face % 4];
  const cloth = owner ? "#258678" : chef ? "#bf5342" : worker ? "#476fa0" : person.shirt;
  const ivory = "#fff6df";
  const n = time / 1000, motion = person.motion ?? (walking ? 1 : 0);
  const phase = person.gait || 0;
  const stride = Math.sin(phase) * motion;
  const bounce = motion*(0.016-0.016*Math.cos(phase*2)) + Math.sin(n * 3 + face) * 0.006;
  const stir = action ? Math.sin(n * 18) : seated && person.meal ? Math.sin(n * 5) : 0;
  const dir = person.yaw == null ? person.facing || [cam.s, cam.c] : [Math.cos(person.yaw), Math.sin(person.yaw)];
  const len = Math.hypot(...dir) || 1;
  const fx = dir[0] / len, fy = dir[1] / len;
  const front = cam.depth([fx,fy]), side = cam.across([fx,fy]);
  const {dot, line} = shopArt(g);
  const m = cam.m * (person.kind === "ped" ? 0.85 : worker ? 1 : 0.96);
  const [x, y] = cam.pixel(pt, person.z || 0);
  const P = (a,b,h) => [m * (a * front + b * side), m * ((b * front - a * side) * cam.pitch - h * cam.up)];
  const parts = [];
  function ball(a,b,z,r,h,color,layer = 0,edge = "#532f344d") {
    const [u,v] = P(a,b,z);
    const radius = m * r, height = m * Math.hypot(h * cam.up,r * cam.pitch);
    const depth = (b * front - a * side) * cam.up + z * cam.pitch + layer;
    parts.push([depth, () => {
      let paint = color;
      if (radius > 1.7 && color?.[0] === "#" && color.length === 7) {
        const ramp = g.createLinearGradient(u-radius*0.5, v-height, u+radius*0.52, v+height);
        ramp.addColorStop(0, shopTone(color, 29));
        ramp.addColorStop(0.45, color);
        ramp.addColorStop(1, shopTone(color, -32));
        paint = ramp;
      }
      dot(u,v,radius,paint,height,edge,Math.min(0.8,m*0.012));
    }]);
  }
  function limb(a,b,r,color) {
    const start = P(...a), end = P(...b);
    parts.push([((a[1]+b[1])*front-(a[0]+b[0])*side)*cam.up/2 + (a[2]+b[2])*cam.pitch/2,
      () => {line([start,end],"#4e303b80",m*r+0.85); line([start,end],color,m*r);}]);
  }
  g.save();
  g.translate(x,y);
  g.globalAlpha *= person.alpha ?? 1;
  g.lineCap = "round";
  if (!sitting) {
    dot(0,0,m*0.234,"#65363433",m*0.109);
    dot(0,0,m*0.159,"#55312630",m*0.074);
  }
  const sitRatio = person.sit ?? (seated ? 1 : 0);
  const base = (person.tallSeat ? 0.13 : -0.055) * sitRatio + bounce;
  const head = base + 1.016;
  if (cam.heads && person.kind !== "ped" && !(person.alpha < .4))
    cam.heads.push({ x, y: y-head*cam.up*m, radius: m*.31 });
  for (const k of [-1,1]) {
    const swing = k * stride;
    if (!sitting) {
      const lift = Math.max(0, k*Math.cos(phase))*motion;
      const foot = [k*0.091,0.024+swing*0.145,0.052+lift*0.091];
      const knee = [k*0.091,foot[1]*0.51+lift*0.055,0.208+lift*0.062];
      limb([k*0.077,0,0.355+base],knee,0.131,"#443d55");
      limb(knee,foot,0.105,"#534561");
      ball(foot[0],foot[1]+0.017,foot[2]-0.017,0.091,0.047,ivory);
      ball(foot[0],foot[1]+0.007,foot[2]+0.016,0.087,0.064,worker ? "#6a4137" : "#685568",0.012);
    }
    const holding = carry || action === "collect";
    const hand = [k*(holding ? 0.152 : 0.207),
      holding ? 0.227 : action || seated ? 0.173 + k*stir*0.05 : -swing*0.123+0.019,
      base+(holding ? 0.586 : action || seated ? 0.575+k*stir*0.085 : 0.371+0.035*Math.abs(stride))];
    const elbow = [k*0.202,hand[1]*0.28,base+(holding || action || seated ? 0.479 : 0.486)];
    limb([k*0.134,0,0.603+base],elbow,0.135,worker ? ivory : cloth);
    limb(elbow,hand,0.104,worker ? "#ffead2" : cloth);
    ball(k*0.202,hand[1]*0.78,hand[2]+0.022,0.062,0.065,worker ? cloth : ivory,0.008);
    ball(...hand,0.07,0.073,skin,0.032);
  }
  const uniform = worker ? ivory : cloth;
  ball(0,0,base+0.455,0.193,0.273,uniform);
  if (rider) ball(0,-0.204,0.51+base,0.226,0.26,"#ed9531");
  parts.push([0.395, () => {
    g.save();
    g.translate(0,-(base+0.46)*m*cam.up);
    g.scale(m/100,m/100);
    const {poly,rect,grad} = shopArt(g);
    const f = side*7;
    const tint = grad(-11,33,shopTone(cloth,16),shopTone(cloth,-28));
    if (worker) {
      for (const k of [-1,1]) line([[k*10,-14],[f+k*7,-1]],cloth,3.2);
      poly([[f-10,-6],[f+10,-6],[16,16],[10,19],[-10,19],[-16,16]],tint,shopTone(cloth,-39),0.75);
      line([[-16,5],[0,7],[16,5]],shopTone(cloth,-42),1.25);
      if (front>0) {
        rect(f-5,7,10,6,shopTone(cloth,20),2.2,"#fff4ce95",0.65);
        for (const k of [-1,1]) dot(f+k*6,-3,1.45,"#ffda83");
      } else {
        for (const k of [-1,1]) dot(f+k*3,6,3.7,"#f4d9ac",2.6);
      }
    } else {
      line([[-16,12],[0,15],[16,12]],shopTone(cloth,-30),2);
      if (front>0) {
        line([[f,-8],[f+side*3,10]],shopTone(cloth,-37),1.1);
        for (let i=0;i<3;i++) dot(f+side*i, i*5, 1.26,ivory);
        if (face%3===1) {
          line([[f-12,-12],[f+12,11]],"#694537",2.6);
          rect(f+3,5,13,9,"#c68447",2,"#7c4a36",0.75);
          dot(f+10,9,1.45,"#ffeca3");
        }
      }
    }
    if (!rider && front>0.06) {
      for (const k of [-1,1]) poly([[f,-7],[f+k*6,-1],[k*11,-10],[f+k*5,-13]],"#fff3d6","#9659406b",0.7);
      dot(f,-6,2.6,worker?"#e78249":"#9b4941");
    }
    g.restore();
  }]);
  if (carry || action === "collect") {
    if (worker || person.service==="buffet") {
      const trayBias = front < 0 ? -0.34 : 0.065;
      ball(0,0.3,0.607+base,0.243,0.035,"#984937",trayBias);
      ball(0,0.3,0.648+base,0.176,0.066,ivory,trayBias+0.025);
      const section=person.rounds?.[person.round];
      ball(0,0.31,0.702+base,0.135,section==="饮料" ? .16 : .04,section==="甜品"?"#efa9be":"#e68742",trayBias+0.052);
      ball(0.049,0.33,0.733+base,0.044,0.019,"#719740",trayBias+0.08);
    } else {
      const bagBias = front < 0 ? -0.26 : 0.22;
      ball(0,0.26,0.497+base,0.145,0.172,"#f4bb71",bagBias);
      ball(0,0.38,0.493+base,0.061,0.055,"#cc5039",bagBias+0.026);
    }
  }
  parts.sort((a,b) => a[0]-b[0]).forEach(part => part[1]());
  shopPortrait(g,cam,person,time,front,side,m,head,0.036*stride+0.015*stir);
  if (action === "make") {
    for (let i=0;i<3;i++) {
      const k = (n*1.58 + i/3)%1;
      const at = P(0.35+Math.sin(i*2)*0.058,0.32,0.8+k*0.51);
      dot(...at,m*(0.038+k*0.032),"rgba(255,254,224,"+ (1-k)*0.8+")");
    }
  }
  g.restore();
}

function opsSeatPosition(a, layout) {
  const obj = layout.pieces[a.chair?.index];
  if (!obj) return a.pt;
  const scale = shopScale(obj.id)[0];
  return a.chair.at.map((v,i) => (i ? obj.y : obj.x) * (1-scale) + v*scale);
}

function opsTrailPoint(lead, backDist) {
  const path = lead.path;
  if (!path?.length) return { pt: lead.pt, facing: lead.facing || [0, 1], street: !!lead.streetNormal };
  let rem = backDist;
  let cur = lead.pt;
  for (let s = Math.min(lead.seg, path.length - 1); s >= 0; s--) {
    const prev = path[s];
    const d = Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
    if (d >= rem && d > 0.001) {
      const t = rem / d;
      return {
        pt: [cur[0] + (prev[0] - cur[0]) * t, cur[1] + (prev[1] - cur[1]) * t],
        facing: [cur[0] - prev[0], cur[1] - prev[1]],
        street: s < lead.insideStart - 1 || s > lead.insideEnd,
      };
    }
    rem -= d;
    cur = prev;
  }
  return { pt: path[0], facing: lead.facing || [0, 1], street: true };
}

function renderShop(g, cam, shape, layout, opt = {}) {
  const { m, pixel, depth, rect: q } = cam,
    { dot, poly, line, rect } = shopArt(g);
  g.save();
  g.beginPath();
  g.rect(q.left, q.top, q.width, q.height);
  g.clip();
  g.lineCap = "round";
  g.lineJoin = "round";
  const live = opt.liveActors, now = live?.clock ?? Date.now();
  if (live) cam.heads = [];
  const sidewalkZ = (pt) => {
    if (z5(shape.poly, pt[0], pt[1])) return 0;
    const dOut = shape.doors?.length
      ? Math.min(...shape.doors.map((d) => Math.hypot(pt[0] - d[0], pt[1] - d[1])))
      : 1;
    return -0.24 * t4(dOut / 0.43, 0, 1);
  };
  const visitors = live && opt.s?.ops?.phase === "open" ? live.actors.filter(a => !a.outside && (onStorey(shape,a.pt[0]) || a.refilling && onStorey(shape,a.chair.stand[0])) && !(shape.level===2&&a.streetNormal)).map(a => {
    const seatObj = a.chair ? layout.pieces[a.chair.index] : null;
    const seat = a.sit > 0 && seatObj ? opsSeatPosition(a,layout) : null;
    const sit=a.sit||0, mix = sit*sit*(3-2*sit);
    const pt = a.pt.map((v,i) => (seat ? v + (seat[i]-v)*mix : v) + (1-mix)*(a.offset?.[i] || 0));
    return {...a, pt, tallSeat: seatObj?.id === "tallSeat", z: seat ? 0 : sidewalkZ(pt)};
  }) : [];
  const companionShirts = ["#b74845", "#34695d", "#dc9852", "#8674b7", "#5c7c99", "#c9748f"];
  for (const lead of visitors.slice()) {
    if (!lead.party?.length) continue;
    lead.party.forEach((chair, i) => {
      const shirt = companionShirts[(lead.id + i) % companionShirts.length];
      const face = (lead.face + 2 + i * 3) % 16;
      if (lead.seated || lead.sit > 0.35 || lead.refilling) {
        const pt = opsSeatPosition({ chair }, layout);
        visitors.push({
          ...lead, chair, pt, party: null, face, shirt,
          ...(lead.refilling ? { seated:true, sit:1, meal:true, carry:false, streetNormal:null, walking:false, motion:0 } : {}),
          yaw: null, facing: opsVector(pt, chair.table || lead.chair?.table || lead.pt),
          alpha: lead.refilling ? 1 : Math.min(lead.alpha, lead.sit || 1), z: 0,
        });
      } else {
        const trail = opsTrailPoint(lead, 0.46 * (i + 1));
        if (!onStorey(shape, trail.pt[0]) || (shape.level === 2 && trail.street)) return;
        visitors.push({
          ...lead, chair: null, seated: false, sit: 0, meal: false, party: null, face, shirt,
          pt: trail.pt, facing: trail.facing, yaw: null,
          streetNormal: trail.street ? (lead.exiting ? lead.departNormal : lead.arriveNormal) : null,
          gait: (lead.gait || 0) - (i + 1) * 1.1,
          z: trail.street ? sidewalkZ(trail.pt) : 0,
        });
      }
    });
  }
  const street = (far) => {
    const people = visitors.filter(a => a.streetNormal && (depth(a.streetNormal)<0) === far);
    if (shape.level!==2 && far === (cam.c < 0)) for (const ped of live?.peds || [])
      people.push({ ...ped, pt:[ped.x,ped.y], z:-0.24, facing:[ped.dir,0], walking:true, kind:"ped" });
    if (shape.level!==2 && far === (depth([0,1])<0) && opt.s?.ops?.phase==="open")
      for (const ev of live?.visitQueue || []) if (ev.waiter) people.push(ev.waiter);
    people.sort((a,b) => depth(a.pt)-depth(b.pt));
    for (const person of people) shopFigure(g,cam,person,now);
  };
  const garden = ctx => storeyBase(ctx,cam,shape,opt.district,opt.edit);
  const building = ctx => shopBuilding(ctx, cam, shape, layout, opt.grid);
  const behind = !!live;
  if (opt.cache && typeof document !== "undefined" && document.createElement && g.drawImage) {
    const tr = g.getTransform?.();
    const sx = tr?.a > 0 ? tr.a : g.canvas.width / 432 || 2;
    const sy = tr?.d > 0 ? tr.d : sx;
    const cw = Math.max(1, Math.round(q.width * sx));
    const ch = Math.max(1, Math.round(q.height * sy));
    const key = [
      m,
      cam.c,
      cam.s,
      ...pixel([0, 0]),
      q.left,
      q.top,
      q.width,
      q.height,
      layout.style,
      !!opt.edit,
      !!opt.grid,
      JSON.stringify(layout.zones || {}),
      cw,
      ch,
    ].join();
    if (opt.cache.key !== key || !!opt.cache.room !== !!behind) {
      const paint = (surface, fn) => {
        const canvas = surface || document.createElement("canvas");
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext("2d");
        ctx.scale(cw / q.width, ch / q.height);
        ctx.translate(-q.left, -q.top);
        ctx.lineJoin = ctx.lineCap = "round";
        fn(ctx);
        return canvas;
      };
      opt.cache.surface = paint(opt.cache.surface, ctx => { garden(ctx); if (!behind) building(ctx); });
      opt.cache.room = behind ? paint(opt.cache.room, building) : null;
      opt.cache.key = key;
    }
    g.drawImage(opt.cache.surface, q.left, q.top, q.width, q.height);
    if (behind) {
      street(true);
      g.drawImage(opt.cache.room, q.left, q.top, q.width, q.height);
    }
  } else {
    garden(g);
    if (behind) street(true);
    building(g);
  }
  if(shape.landing)drawFlight(g,cam,shape);
  const list = [];
  function floor(obj, z = 0, scale = 1) {
    const [a, b] = A2(obj);
    return [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => pixel([obj.x + (a * i * scale) / 2, obj.y + (b * j * scale) / 2], z));
  }
  const current = opt.preview || layout.pieces[opt.selected];
  layout.pieces.forEach((obj, index) => {
    if (!onStorey(shape,obj.x)||opt.preview && opt.selected === index) return;
    const { x, y, id } = obj;
    if (id !== "mat")
      poly(
        floor(obj, 0, shopScale(id)[0]).map(([u, v]) => [u + 0.046 * m, v + 0.066 * m]),
        "#66381529",
        "#74442513",
        m * 0.09,
      );
    // 旧草图可能留下半格宽的接缝，补齐台面，不挪动存档里的家具。
    if (isServiceTop(id) && !opt.preview) {
      for (let j=0; j<index; j++) {
        const other = layout.pieces[j];
        if (!isServiceTop(other.id) || !(isBareBar(id) || isBareBar(other.id))) continue;
        const sizes = A2(obj), dims = A2(other);
        const axis = Math.abs(other.x-x) > Math.abs(other.y-y) ? 0 : 1;
        const delta = [other.x-x,other.y-y], sign = Math.sign(delta[axis]);
        const gap = Math.abs(delta[axis]) - (sizes[axis]+dims[axis])/2;
        if (gap <= 0.001 || gap > 0.151 || Math.abs(delta[1-axis]) > 0.035) continue;
        const center = [x,y];
        center[axis] += sign * (sizes[axis]+gap)/2;
        const bridge = {id:"barShort", x:center[0], y:center[1], length:gap+0.008, turn:axis};
        if (!layout.pieces.some((piece,k)=>k!==j && k!==index && !mo.has(piece.id) && ro(piece,bridge)))
          list.push({ depth:depth(center), bridge, width:Math.min(sizes[1-axis],dims[1-axis]) });
      }
    }
    list.push({ depth: id === "mat" ? -Infinity : depth([x, y]), obj, index });
  });
  if (current) {
    poly(
      floor(current, 0.019),
      opt.bad ? "#ff533788" : "#87f45eb0",
      opt.bad ? "#ea4535" : "#37ab50",
      2,
    );
  }
  const crew = live?.crew?.length ? live.crew : opt.staff || [];
  const centerServed = new Set();

  for (const person of [...crew, ...visitors]) {
    if (person.streetNormal || !onStorey(shape,person.pt[0])) continue;
    const who=stairPerson(shape,person);
    const sitting = who.seated || (who.sit || 0) > 0.35;
    if (sitting && who.chair) {
      const pt = who.pt;
      const obj = layout.pieces[who.chair.index];
      list.push({
        depth: obj ? Math.max(depth(pt), depth([obj.x, obj.y]) + 0.001) : depth(pt),
        who: { ...who, pt },
      });
    } else list.push({ depth: depth(who.pt), who });
    if (who.meal && who.chair?.table) {
      const tablePt = who.chair.table;
      const place = tablePt.map((v, i) => v * 0.65 + who.pt[i] * 0.35);
      const tableObj = layout.pieces.find(
        (pc) =>
          Math.hypot(pc.x - tablePt[0], pc.y - tablePt[1]) < 0.08 &&
          (standaloneTables.has(pc.id) || isBareBar(pc.id) || pc.id.startsWith("set")),
      );
      const plateZ = isDiningRoom(tableObj?.id) ? .89 : tableObj && isBareBar(tableObj.id) ? 0.78 : 0.639;
      const course=who.courses?.[who.servedCourse]?.name;
      const plateDepth = tableObj
        ? Math.max(depth(place), depth([tableObj.x, tableObj.y]) + 0.002)
        : depth(place) + 0.002;
      list.push({ depth: plateDepth, plate: { place, z: plateZ, course } });
      // 多菜/火锅/烤肉/多人聚餐在桌中央额外摆一盘共享主菜或锅底，画面更丰盛
      const tKey = Math.round(tablePt[0] * 10) + "," + Math.round(tablePt[1] * 10);
      if (who.service!=="buffet" && !centerServed.has(tKey) && ((who.ev?.itemCount || 1) >= 2 || who.ev?.hasSeasoning || who.party?.length)) {
        centerServed.add(tKey);
        const centerDepth = tableObj
          ? Math.max(depth(tablePt), depth([tableObj.x, tableObj.y]) + 0.0025)
          : depth(tablePt) + 0.0025;
        list.push({ depth: centerDepth, plate: { place: tablePt, z: plateZ } });
      }
    }
  }
  // 按实际出单状态在出餐台/吧台上摆放餐盘、外带袋或外卖待取餐包，无单时台面保持干净。
  const stagedByPiece = new Map();
  const buffet = opt.s?.venture?.service==="buffet" ? buffetType(opt.s) : null;
  if(buffet) {
    const flow=opt.edit ? (opt.fitMarks?.[0]===layout ? opt.fitMarks[1] : null) : live?.flow;
    const indices=flow ? buffetStations(layout,flow).map(st=>st.index) :
      layout.pieces.map((pc,i)=>pc.id==="pass"?i:-1).filter(i=>i>=0);
    buffetCounterKinds(opt.s,indices.length).forEach((label,i)=>stagedByPiece.set(indices[i],label));
  }
  if (live && opt.s?.ops?.phase === "open") {
    const addStage = (idx, kind) => {
      if (idx == null || idx < 0) return;
      if (buffet) return;
      let arr = stagedByPiece.get(idx);
      if (!arr) stagedByPiece.set(idx, (arr = []));
      if (arr.length < 4) arr.push(kind);
    };
    for (const a of live.actors || []) {
      if (a.outside || a.exiting || a.settled) continue;
      const pIdx = a.pickup?.index ?? a.station?.index;
      if (a.kind === "rider") {
        if (a.state === "collect" || a.state === "ready" || (a.state === "cook" && live.crew?.some((c) => c.job?.actor === a))) {
          const cnt = Math.min(3, Math.max(1, a.tickets?.length || 1));
          for (let k = 0; k < cnt; k++) addStage(pIdx, "delivery");
        }
      } else if (a.chair) {
        if (a.state === "collect") addStage(pIdx, "dine");
      } else if (a.state === "collect" || a.state === "ready") {
        addStage(pIdx, "takeout");
      }
    }
    if (live.deliveryQueue?.length) {
      const usable = (live.flow?.stations || []).filter(st=>st.customer && st.stand && !st.reason);
      const passes = usable.filter(st=>layout.pieces[st.index].id==="pass");
      const targets = passes.length ? passes : usable;
      for (let k=0; k<Math.min(3,live.deliveryQueue.length) && targets.length; k++)
        addStage(targets[k%targets.length].index, "delivery");
    }
  }

  // 访客与员工都按地面纵深同家具一起绘制，不能穿过台面或隔断显示。
  list.sort((a, b) => a.depth - b.depth);
  for (const item of list) {
    if (item.bridge) {
      const b = item.bridge;
      const {slab} = shopModel(g, cam, [b.x,b.y], b.turn, undefined, 1, 0.83);
      const [,cream,trim] = shopPalette[layout.style];
      slab(0,0,0.08,b.length,item.width-0.02,0.72,trim);
      slab(0,0,0.79,b.length,item.width,0.113,"#bb7849",cream);
    } else if (item.plate) {
      const [tx, ty] = pixel(item.plate.place, item.plate.z);
      dot(tx, ty, m * 0.154, "#fffae1", m * 0.089, "#93532f", 0.7);
      if(item.plate.course==="饮品"){
        rect(tx-m*.085,ty-m*.25,m*.17,m*.25,"#d4814b",m*.04,"#fff5ce",.7);
      } else dot(tx, ty - m * 0.02, m * 0.112, item.plate.course==="甜品"?"#efa7ac":"#dc7836", m * 0.068);
      dot(tx + m * 0.024, ty - m * 0.052, m * 0.051, "#82ad47", m * 0.031);
    } else if (item.who) {
      const { pt, worker } = item.who;
      const [x,y] = pixel(pt, item.who.z || 0);
      if(item.who.state==="boiling"){
        const [tx,ty]=pixel(item.who.chair.table,.9);
        for(let j=-1;j<=1;j++){
          const t=(now/1200+j*.33)%1;
          dot(tx+j*m*.12,ty-m*t*.55,m*.06,"#fffbe4ae",m*.1);
        }
      }
      if(item.who.state==="grilling"){
        const [tx,ty]=pixel(item.who.chair.table,.72);
        for(let j=-1;j<=1;j++){
          const glow=.65+.28*Math.sin(now/170+j);
          dot(tx+j*m*.1,ty,m*.075,"#ef7132",m*.1*glow);
          dot(tx+j*m*.1,ty-m*.15*glow,m*.045,"#fffcdfbd",m*.07);
        }
      }
      shopFigure(g, cam, item.who.state==="grilling"?{...item.who,action:"make"}:item.who, now);
      if (worker) cam.people.push({ x, y, h: m * 1.13, worker, action: item.who.action });
    } else {
      g.save();
      if (opt.preview) g.globalAlpha = 0.57;
      shopFixture(g, cam, item.obj, layout.style, item.index, stagedByPiece.get(item.index),buffet);
      g.restore();
    }
  }
  if (opt.preview) shopFixture(g, cam, current, layout.style, opt.selected,undefined,buffet);
  if (current) {
    const tone = opt.bad ? "#f04436" : "#42a556",
      loop = floor(current, 0.04);
    line([...loop, loop[0]], tone, 2);
    if (current.id === "wall")
      for (let i of [-1, 1]) {
        const pt = pixel(c3(current, i));
        dot(...pt, 6.2, tone, 6.2, "#fff5cd", 2);
      }
  }
  street(false);
  if (opt.fitMarks) drawFitStands(g,cam,shape,...opt.fitMarks);
  if (opt.liveActors && opt.s && typeof drawOpsOverlayInScene === "function")
    drawOpsOverlayInScene(g, cam, shape, layout, opt.s, opt.liveActors);
  g.restore();
}
