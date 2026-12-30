// Keep measurements inside the leased unit exact. Compress only distant streets and landmarks.
function shopDistrict(p, lot) {
  const shape = shopLevel(T3(lot)),
    unit = lot.shop,
    right = Math.max(...unit.shape.map((v) => v[0])),
    back = Math.max(...unit.shape.map((v) => v[1]));
  const cs = Math.cos(lot.a),
    sn = Math.sin(lot.a);
  function local(x, y) {
    const dx = x - lot.cx,
      dy = y - lot.cy;
    return [right - dx * cs - dy * sn, back + dx * sn - dy * cs];
  }
  const neighbors = lot.shops
    .filter((a) => a.networkId !== unit.networkId)
    .map((a) => {
      const [u, v] = local(a.x, a.y);
      const state = p.s.market?.shops?.[a.networkId];
      return {
        x: u,
        y: v,
        name: state?.sale?.merchant || (a.vacant ? "招租" : a.name),
        width: a.width,
        depth: a.depth,
        tree: a.tree,
      };
    })
    .sort((a, b) => a.x - b.x);
  const landmark = p.cityData.places
    .map((a) => ({ pt: local(a.x, a.y), name: a.name, type: a.type }))
    .sort(
      (a, b) =>
        Math.hypot(a.pt[0] - shape.w / 2, a.pt[1] - shape.h / 2) -
        Math.hypot(b.pt[0] - shape.w / 2, b.pt[1] - shape.h / 2),
    )[0];
  const road = shape.h + 1.64,
    width = t4(lot.gap * 0.26, 2.35, 4.55);
  const blocks = [];
  for (const n of neighbors) {
    const x = n.x < 0 ? n.x * 0.65 - 0.62 : shape.w + (n.x - shape.w) * 0.65 + 0.62;
    blocks.push({
      x,
      y: shape.h - 0.58,
      name: n.name,
      w: n.width * 0.64,
      d: n.depth * 0.48,
      shop: true,
      tree: n.tree,
    });
  }
  // Project the actual opposite bank of the road from map coordinates.
  const buildings = p.cityData.buildings
    .map((b) => ({ ...b, pt: local(b.x, b.y) }))
    .filter((b) => b.pt[1] > back);
  buildings.sort(
    (a, b) =>
      Math.abs(a.pt[0] - shape.w / 2) + a.pt[1] - (Math.abs(b.pt[0] - shape.w / 2) + b.pt[1]),
  );
  for (const b of buildings) {
    const x = shape.w / 2 + (b.pt[0] - shape.w / 2) * 0.16;
    if (Math.abs(x - shape.w / 2) > 32 || blocks.some((r) => !r.shop && Math.abs(r.x - x) < 5.8))
      continue;
    blocks.push({
      x,
      y: road + width + 1.5 + Math.min(3, (b.pt[1] - back) * 0.016),
      w: 5.75,
      d: 3.8,
      name: b.group || b.label,
      use: b.use,
      floors: b.floors,
    });
  }
  const seed =
    1 +
    ((lot.mapId + 1) * 19837 + (unit.networkId + 1) * 1289 + Math.round(unit.x * 7 + unit.y * 199));
  return {
    seed,
    road,
    width,
    blocks,
    landmark,
    street: lot.street, mall:unit.mall, floor:unit.floor,
    map: lot.mapId,
    spin: neighbors.some((n) => n.x < 0) ? 1 : 2,
  };
}
// 绿化位置固定在地面坐标。按四个等距视角中树冠最靠近地板的边缘留出空隙。
function shopPlantings(shape,area,edit,cam,sites){
  const {road,width,map}=area,plants=[];
  const {depth,s,c}=cam;
  // 包括当前镜头隐藏的楼体，保证换方向时树木落点不变。
  const footprints=area.blocks.map(site=>[site.x,site.y+(site.shop?-1:1)*site.d/2,site.w/2,site.d/2]);
  // 树冠的最高点和左右半宽，以绘制树的单位为准。使用最低视角，旋转时不挪树。
  const setback=(k,bush)=>.18+k*((bush?1.7:3.1)/.59+1.3)*Math.SQRT1_2;
  function add(x,y,k,flower,bush){
    if(shape.doors.some(([a,b])=>Math.hypot(x-a,y-b)<1.25+k))return;
    if(plants.some(p=>Math.hypot(p.x-x,p.y-y)<(k+p.k)*1.12))return;
    if(y>=road+width&&x>shape.w+.25-k&&x<shape.w+1.47+k)return;
    if(footprints.some(([a,b,w,d])=>Math.hypot(Math.max(0,Math.abs(x-a)-w),Math.max(0,Math.abs(y-b)-d))<k*.78+.1))return;
    let layer=sites.length;
    for(const [index,site] of sites.entries()){
      const dx=x-site.x,dy=y-site.cy;
      // 树根在可见外墙前就后画。楼后方只在投影相交时参与遮挡。
      if(dx*Math.sign(s)>site.w/2 || dy*Math.sign(c)>site.d/2)continue;
      const span=(Math.abs(c)*site.w+Math.abs(s)*site.d)/2;
      if(Math.abs(c*dx-s*dy)<span+1.3*k)layer=Math.min(layer,index);
    }
    plants.push({x,y,k,flower,bush,layer,rank:depth([x,y])});
  }
  for(let i=-8;i<=8;i++){
    const x=shape.w*.5+i*3.21;
    const bush=edit||i%3===0,k=bush ? .49 : .72+Math.abs(i%3)*.11;
    add(x,-setback(k,bush)-Math.abs(i%2)*.27,k,(i+map)%4===0,bush);
    const low=i%2!==0;
    add(x,road+width+(low ? .45 : .67),low ? .43 : .71,!low&&(i+map)%3===0,low);
  }
  for(const side of [-1,1]){
    if(shape.doors.slice(1).some(d=>(d[0]<shape.w/2?-1:1)===side))continue;
    for(let i=0;i<5&&i*1.83-2<shape.h-.35;i++){
      const x=(side<0?0:shape.w)+side*(setback(.48,true)+.18*Math.abs(Math.sin(i)));
      add(x,i*1.83-2,.48,i%4===2,true);
    }
  }
  for(const site of area.blocks)if(site.tree){
    const x=site.x+site.w*.32;
    if(x< -2.9||x>shape.w+2.9)add(x,road-.54,.59,false,false);
  }
  return plants.sort((a,b)=>a.layer-b.layer||a.rank-b.rank);
}
function shopGarden(g, cam, shape, edit, district) {
  if(district?.mall||district?.floor===2)return venueGallery(g,cam,shape,district);
  const { pixel, m, pitch, up, depth, world, rect: q, c, s } = cam;
  const { rect, dot, poly, grad, line } = shopArt(g);
  const area = district || { seed: 98731, road: shape.h + 1.64, width: 3, blocks: [], map: 0 };
  const { road, width, map } = area;
  let seed = area.seed;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const P = (x, y, z = -0.24) => pixel([x, y], z);
  const visible = (x, y, r) =>
    x >= q.left - r && x <= q.left + q.width + r && y >= q.top - r && y <= q.top + q.height + r;
  const green = map === 9 ? "#cdd977" : map === 8 ? "#8bc078" : map === 11 ? "#cacf91" : "#b1d17f";
  rect(q.left, q.top, q.width, q.height, green);
  function tree(x, y, k, blossom = false, bush = false) {
    if (!visible(x, y - k * 0.95, 2.2 * k)) return;
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    dot(0.17, 0.02, 1.03, "#53694c35", 0.41);
    if (!bush) {
      line(
        [
          [0, 0],
          [0, -1.34],
          [-0.39, -1.88],
        ],
        "#956042",
        0.2,
      );
      line(
        [
          [-0.045, -0.13],
          [-0.045, -1.26],
        ],
        "#cb8753",
        0.06,
      );
      line(
        [
          [0, -0.79],
          [0.49, -1.56],
        ],
        "#986444",
        0.13,
      );
    }
    g.translate(0, bush ? -0.35 : -1.74);
    const colors = blossom
      ? ["#bd7176", "#df8581", "#ffa785", "#ffbd9b", "#ffe1b0"]
      : ["#477e5c", "#659653", "#8db449", "#aacc52", "#dce866"];
    for (let j = 0; j < 21; j++) {
      let u = Math.sin(j * 2.4) * (0.46 + (j % 3) * 0.13),
        v = 0.28 - j * 0.042 + Math.sin(j * 1.8) * 0.19,
        r = 0.38 + (j % 4) * 0.047;
      dot(u, v, r, colors[Math.floor(j / 6)], r * 0.9);
      for (let z = 0; z < 5; z++)
        dot(
          u + Math.sin(z * 13 + j) * r * 0.64,
          v - r * 0.5 + Math.sin(z * 1.6) * 0.087,
          0.094,
          colors[1 + Math.floor(j / 6)],
          0.045,
          null,
          0,
          z % 2 ? 0.45 : -0.52,
        );
    }
    g.restore();
  }
  function flowers(x, y, k) {
    for (let i = 0; i < 3; i++) {
      let u = x + k * i * 0.24,
        v = y + Math.cos(i * 4) * k * 0.085;
      line(
        [
          [u, v],
          [u + 0.07 * k, v - 0.12 * k],
        ],
        "#82a04a",
        k * 0.054,
      );
      dot(u, v - 0.146 * k, 0.094 * k, i % 2 ? "#ffaf42" : "#fffbd6", 0.07 * k);
      dot(u, v - 0.15 * k, k * 0.034, "#f7a42c");
    }
  }
  // World-anchored cells. Camera movement changes only which cells are visible.
  const bounds = [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ].map(([x, y]) => world(q.left + x * q.width, q.top + y * q.height));
  const min = (i) => Math.floor(Math.min(...bounds.map((p) => p[i]))) - 3,
    max = (i) => Math.ceil(Math.max(...bounds.map((p) => p[i]))) + 3;
  const x0 = min(0),
    x1 = max(0),
    y0 = min(1),
    y1 = max(1);
  const tile = (x, y, w, h, col, edge) =>
    poly([P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], col, edge, 0.55);
  for (let i = x0; i <= x1; i++)
    for (let j = y0; j <= y1; j++) {
      seed = (area.seed ^ Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) >>> 0;
      rand();
      const [x, y] = P(i + rand(), j + rand());
      if (!visible(x, y, m * 0.67)) continue;
      const k = m * (0.046 + rand() * 0.119);
      dot(x, y, k * 1.4, rand() > 0.54 ? "#6d964936" : "#fff2a74d", 0.36 * k);
      if (rand() < 0.17) flowers(x, y, m * (0.28 + rand() * 0.32));
      else if (rand() < 0.4)
        line(
          [
            [x - k * 0.46, y - 0.65 * k],
            [x, y],
            [x + k * 0.54, y - k * 0.9],
          ],
          "#83ab4f96",
          m * 0.032,
        );
    }
  const span = x1 - x0 + 3;
  tile(x0, road - 1.7, span, width + 3.28, "#d8cbc2");
  for (let j of [-1.6, -0.8, width, width + 0.8])
    for (let i = x0; i < x1; i += 1)
      tile(i, road + j, 1, 0.8, i % 4 === 0 ? "#e0d6c9" : "#d1c7c2", "#b1a49f88");
  tile(x0, road, span, width, map === 11 ? "#948d93" : "#9195a5");
  for (const y of [road, road + width - 0.086]) tile(x0, y, span, 0.086, "#f5e2c5");
  for (let i = x0; i < x1; i++)
    if (i % 2 === 0) tile(i, road + width * 0.5, 1.12, 0.065, "#ffe7a7");
  const cross = shape.w + 0.25;
  for (let j = 0.22; j < width - 0.12; j += 0.38) tile(cross, road + j, 1.22, 0.21, "#eee6d7");
  const centerDepth=depth([shape.w*.5,shape.h*.5]);
  const sites=area.blocks.map(site=>({...site,cy:site.y+(site.shop?-1:1)*site.d/2}))
    .filter(site=>depth([site.x,site.cy])<=centerDepth+.5)
    .sort((a,b)=>depth([a.x,a.cy])-depth([b.x,b.cy]));
  const sign = (x, y, title, accent, h = 1.46) => {
    const [u, v] = P(x, y, h),
      size = Math.min(m * 0.395, 20);
    if (!visible(u, v, 4 * m)) return;
    line([P(x, y), [u, v]], "#775034", m * 0.09);
    rect(
      u - size * 2.7,
      v - size * 0.78,
      size * 5.4,
      size * 1.56,
      accent,
      size * 0.33,
      "#fff4ce",
      1.15,
    );
    g.fillStyle = "#fff9df";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "bold " + size + 'px "Microsoft YaHei",sans-serif';
    g.fillText(title, u, v, size * 4.96);
  };
  const plants=shopPlantings(shape,area,edit,cam,sites);
  let cursor=0;
  const paintTrees=layer=>{
    while(cursor<plants.length&&plants[cursor].layer<=layer){
      const {x,y,k,flower,bush}=plants[cursor++];
      tree(...P(x,y),m*k,flower,bush);
    }
  };
  for (const [index,site] of sites.entries()) {
    paintTrees(index);
    const { x, y, w, d, name, shop } = site;
    const origin = [x,site.cy];
    if (!visible(...P(...origin),m*(Math.max(w,d)+7))) continue;
    const h = shop ? 3.24 : 3.55 + Math.min(3, (site.floors || 2) * 0.52);
    const seedColor = Array.from(name || "").reduce((a, c) => a + c.charCodeAt(0), map);
    const col =
      site.use === "school"
        ? "#be6446"
        : ["#c0654a", "#418777", "#d49248", "#6388a0", "#986285"][(seedColor >>> 0) % 5];
    const house = shopModel(g, cam, origin);
    house.slab(0, 0, -0.24, w, d, h, "#e0b284", "#e8cab2");
    const front = c > 0 ? 1 : -1,
      side = s > 0 ? 1 : -1;
    for (let axis of [0, 1]) {
      const len = axis ? d : w,
        normal = axis ? side : front;
      const face = (u, z, out = 0.02) =>
        axis
          ? P(x + side * (w * 0.5 + out), origin[1] + u, z)
          : P(x + u, origin[1] + front * (d * 0.5 + out), z);
      const [a, b] = face(-len / 2, -0.24),
        [aa, bb] = face(len / 2, -0.24);
      const mirrored = aa < a;
      g.save();
      g.transform(
        Math.abs(aa - a) / 5,
        ((bb - b) * (mirrored ? -1 : 1)) / 5,
        0,
        m * up,
        mirrored ? aa : a,
        mirrored ? bb : b,
      );
      rect(0, -h, 5, h, axis ? "#d6a175" : "#f6d59d");
      rect(0.06, -h, 0.11, h, "#af7654");
      rect(0.05, -0.46, 4.9, 0.45, "#a46543");
      for (let i = 0; i < 4; i++) {
        const a = 0.26 + i * 1.14;
        rect(a, -2.19, 1.04, 1.72, "#905c44", 0.04);
        rect(a + 0.078, -2.105, 0.89, 1.56, grad(-2.11, 1.62, "#7bacbd", "#ffe1a5"));
        rect(a, -1.71, 1.04, 0.068, "#825538");
        line(
          [
            [a + 0.19, -1.21],
            [a + 0.58, -1.59],
          ],
          "#fff4e896",
          0.06,
        );
        if (h > 4.36) {
          rect(a, -h + 0.25, 0.97, h - 3.8, "#93644c");
          rect(a + 0.07, -h + 0.32, 0.84, h - 3.94, "#91bcc5");
        }
      }
      if (!axis || shop) {
        rect(0.09, -3.05, 4.82, 0.73, col, 0.091, "#ffebbb", 0.053);
        g.font = 'bold 0.49px "Microsoft YaHei",sans-serif';
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillStyle = "#fff0ca";
        g.fillText(name || area.street, 2.5, -2.67, 4.31);
      }
      g.restore();
      if (shop)
        for (let j = 0; j < 10; j++) {
          const a = -len / 2 + (len * j) / 10,
            b = a + len / 10;
          poly(
            [face(a, 1.99), face(b, 1.99), face(b, 1.75, 0.45), face(a, 1.75, 0.45)],
            j % 2 ? col : "#fff1ca",
          );
          poly(
            [
              face(a, 1.75, 0.45),
              face(b, 1.75, 0.45),
              face(b, 1.56, 0.45),
              face((a + b) / 2, 1.5, 0.45),
              face(a, 1.56, 0.45),
            ],
            j % 2 ? shopTone(col, -14) : "#fbe7bb",
          );
        }
    }
    house.slab(
      0,
      0,
      h - 0.24,
      w + 0.21,
      d + 0.23,
      0.15,
      "#90634a",
      map === 11 ? "#707280" : "#b67a58",
    );
    for (let i = 0.1; i < w; i += 0.26)
      house.rod(
        [
          [i - w / 2, -d / 2, h - 0.05],
          [i - w / 2, d / 2, h - 0.05],
        ],
        map === 11 ? "#9392a1" : "#d59667",
        0.091,
      );
  }
  paintTrees(sites.length);
  if (area.street && c < 0 && !edit) {
    const x = shape.w * 0.5 + (s > 0 ? -1 : 1) * 0.28;
    sign(x, road - 0.28, area.street, "#377965", 3.24);
    if (area.landmark)
      sign(
        x,
        road - 0.28,
        (area.landmark.pt[0] < shape.w * 0.5 ? "‹ " : "") +
          area.landmark.name +
          (area.landmark.pt[0] >= shape.w * 0.5 ? " ›" : ""),
        "#995d3e",
        2.56,
      );
  }
}
// With inward-facing normals, recessed and angled cuts must never carry a tall wall.
function supportsShopWall(ring, x, y, dx, dy) {
  return Math.min(Math.abs(dx), Math.abs(dy)) < 1e-5 &&
    ring.every(([a, b]) => dx * (b - y) - dy * (a - x) >= -0.001);
}
function shopBuilding(g, cam, shape, layout, edit) {
  const { pixel, depth, m, pitch, up, c, s } = cam,
    { dot, poly, line, rect, path, grad } = shopArt(g);
  const [wood, cream, trim, accent, tile] = shopPalette[layout.style],
    pts = shape.poly,
    outline = pts.map((v) => pixel(v)),
    leg = "#b37144";
  // Normalize winding for maps drawn in either direction.
  const signed = pts.reduce((sum, [x, y], i) => {
    let b = pts[(i + 1) % pts.length];
    return sum + x * b[1] - y * b[0];
  }, 0);
  const ring = signed < 0 ? [...pts].reverse() : pts;
  const edges = ring
    .map(([x, y], i) => {
      const [u, v] = ring[(i + 1) % ring.length],
        len = Math.hypot(u - x, v - y) || 1,
        dx = (u - x) / len,
        dy = (v - y) / len;
      const at = (r, b = 0) => [x + dx * r - dy * b, y + dy * r + dx * b],
        pt = (r, z, b) => pixel(at(r, b), z);
      let doors = shape.doors
        .map(([a, b]) => ({
          at: (a - x) * dx + (b - y) * dy,
          dist: Math.abs((a - x) * dy - (b - y) * dx),
        }))
        .filter((d) => d.dist < 0.18 && d.at >= -0.02 && d.at <= len + 0.02)
        .sort((a, b) => a.at - b.at);
      const far = dx * c - dy * s > 0;
      const tall = far && supportsShopWall(ring, x, y, dx, dy);
      const landing=shape.landing;
      const stairOpening=landing && x===landing.edge && u===x && Math.min(y,v)===landing.a && Math.max(y,v)===landing.b;
      return { pt, len, doors, far, tall, stairOpening, rank: depth(at(len / 2)) };
    })
    .filter(e=>!e.stairOpening)
    .sort((a, b) => a.rank - b.rank);
  poly(
    outline.map(([x, y]) => [x + 4, y + 0.38 * m]),
    "#69462d32",
    "#69462d1e",
    m * 0.3,
  );
  for (let { pt, len, far, doors } of edges)
    if (!far) {
      poly([pt(0, 0), pt(len, 0), pt(len, -0.26), pt(0, -0.26)], leg, "#935940", 1);
      for (let d of doors) {
        for (let j = 5; j > 0; j--) {
          const r = j * 0.58,
            z = -0.27 + j * 0.001;
          poly(
            [
              pt(d.at - 0.72, z, -r + 0.235),
              pt(d.at + 0.72, z, -r + 0.235),
              pt(d.at + 0.72, z, -r - 0.25),
              pt(d.at - 0.72, z, -r - 0.25),
            ],
            "#ede0c4",
            "#b89e79",
            0.75,
          );
        }
      }
    }
  // Floor plane: matching half-metre cells with zone-specific material.
  g.save();
  path(outline);
  g.clip();
  g.transform(m * c, m * s * pitch, -m * s, m * c * pitch, ...pixel([0, 0]));
  const x0=shape.left||0;
  rect(x0, 0, shape.w, shape.h, tile);
  for (let i = Math.floor(x0*2); i < (x0+shape.w)*2; i++)
    for (let j = 0; j < shape.h * 2; j++) {
      let z = layout.zones?.[i + "," + j] || 0,
        x = i / 2,
        y = j / 2;
      rect(x, y, 0.501, 0.501, [tile, "#ebbf8e", "#dfbc9f"][z]);
      rect(
        x,
        y,
        0.5,
        0.5,
        (i * 17 + j * 7) % 5 === 0 ? "#b4754111" : "#ffffec0b",
        0,
        edit ? "#95634775" : "#a477502d",
        edit ? 0.018 : 0.013,
      );
      if (z === 1 || layout.style === 0) {
        line(
          [
            [x, y + 0.25],
            [x + 0.5, y + 0.25],
          ],
          "#ab63372c",
          0.012,
        );
        line(
          [
            [x + 0.12, y + 0.36],
            [x + 0.39, y + 0.36],
          ],
          "#fdf7c559",
          0.02,
        );
      }
    }
  g.restore();
  g.save();
  path(outline);
  g.clip();
  for (let { pt, len, tall } of edges)
    if (tall) {
      poly([pt(0, 0), pt(len, 0), pt(len, 0, 0.47), pt(0, 0, 0.47)], "#7d482a1e");
    }
  g.restore();
  for (let { pt, len, tall, doors } of edges) {
    if (!tall) {
      line([pt(0, 0), pt(len, 0)], wood, Math.max(2, 0.094 * m));
      for (let { at } of doors) {
        line([pt(at - 0.71, 0), pt(at + 0.71, 0)], "#ffe7a5", 0.155 * m);
        for (let k of [-1, 1]) line([pt(at + k * 0.7, 0), pt(at + k * 0.7, 0.47)], leg, 0.104 * m);
      }
      continue;
    }
    let [x, y] = pt(0, 0),
      [u, v] = pt(1, 0),
      h = 2.42;
    function panel(a, b) {
      let w = b - a;
      if (w < 0.02) return;
      g.save();
      g.transform(u - x, v - y, 0, up * m, x, y);
      rect(a, -h, w, h, grad(-h, h, cream, "#ffe3b9"));
      if (v > y) rect(a, -h, w, h, "#a45a3525");
      for (let j = a; j < b - 0.24; j += 0.49) rect(j, -h, 0.237, h, "#bc815015");
      rect(a, -0.65, w, 0.65, trim);
      for (let j = a; j < b; j += 0.29) rect(j, -0.62, 0.034, 0.61, "#6b42234a");
      rect(a, -0.71, w, 0.102, wood);
      rect(a, -0.11, w, 0.11, leg);
      let count = Math.floor(w / 2.2);
      for (let i = 0; i < count; i++) {
        let x = a + (w * (i + 0.5)) / count;
        if (i % 2 === 1) {
          rect(x - 0.49, -2.01, 0.98, 1.03, leg, 0.04);
          rect(x - 0.42, -1.94, 0.84, 0.89, "#fff3ce");
          dot(x, -1.52, 0.282, accent);
          rect(x - 0.19, -1.61, 0.38, 0.24, "#fff3ca", 0.08);
          dot(x + 0.17, -1.51, 0.095, null, 0.082, "#fff3ca", 0.047);
          continue;
        }
        rect(x - 0.742, -2.124, 1.484, 1.253, leg, 0.04);
        rect(x - 0.65, -2.05, 1.3, 1.04, grad(-2.05, 1.04, "#88c3d4", "#fff3c1"));
        for (let i = 0; i < 8; i++)
          dot(x - 0.535 + i * 0.149, -1.11, 0.116, i % 2 ? "#7fae6c" : "#a9c767", 0.19);
        for (let j of [-0.5, 0.07])
          line(
            [
              [x + j, -1.53],
              [x + 0.29 + j, -1.93],
            ],
            "#ffffffa8",
            0.055,
          );
        rect(x - 0.044, -2.068, 0.088, 1.04, wood);
        rect(x - 0.65, -1.83, 1.3, 0.069, wood);
        rect(x - 0.806, -1.056, 1.612, 0.122, wood, 0.04);
        rect(x - 0.813, -2.18, 1.626, 0.123, trim, 0.045);
      }
      for (let j of [a, b - 0.107]) rect(j, -h, 0.11, h, leg);
      g.restore();
      line([pt(a, h), pt(b, h)], "#93563a", 0.171 * m);
      line([pt(a, h + 0.058), pt(b, h + 0.058)], wood, 0.109 * m);
    }
    let last = 0;
    for (let d of doors) {
      let a = Math.max(last, d.at - 0.69),
        b = Math.min(len, d.at + 0.69);
      panel(last, a);
      last = b;
      for (let j of [a, b]) line([pt(j, 0), pt(j, h)], leg, m * 0.113);
      line([pt(a, h), pt(b, h)], wood, m * 0.135);
      line([pt(a, 0), pt(b, 0)], trim, m * 0.11);
    }
    panel(last, len);
  }
}
