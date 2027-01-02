// Orthographic shop camera. All geometry, including the picking pass, is in metres.
function shopCamera(shape, rect, view, pad = 9) {
  const angle = Math.PI / 4 + ((view.spin || 0) * Math.PI) / 2,
    c = Math.cos(angle),
    s = Math.sin(angle),
    pitch = view.pitch ?? 0.59,
    up = Math.sqrt(1 - pitch * pitch);
  const depth = ([x, y]) => s * x + c * y,
    across = ([x, y]) => c * x - s * y;
  const range = (f) => {
    const a = shape.poly.map(f);
    return [Math.min(...a), Math.max(...a)];
  };
  const [left, right] = range(across),
    [far, near] = range(depth);
  const roof = 2.55 * up,
    span = (near - far) * pitch + roof;
  const m =
    Math.min((rect.width - pad * 2) / (right - left), (rect.height - pad * 2) / span) * view.zoom;
  const cx = rect.left + rect.width * 0.5 + view.dx - (m * (left + right)) / 2,
    cy = rect.top + rect.height * 0.5 + view.dy - (m * ((far + near) * pitch - roof)) / 2;
  const pixel = (pt, z = 0) => [cx + across(pt) * m, cy + depth(pt) * m * pitch - z * up * m];
  const world = (x, y, z = 0) => {
    let u = (x - cx) / m,
      v = ((y - cy) / m + z * up) / pitch;
    return [c * u + s * v, -s * u + c * v];
  };
  const hits = [],
    people = [];
  function pick(x, y) {
    for (let i = hits.length - 1; i >= 0; i--) if (z5(hits[i][1], x, y)) return hits[i][0];
    return -1;
  }
  return { m, pixel, depth, across, world, pick, hits, people, pitch, up, c, s, rect };
}
function shopPanLimits(shape, cam, width, height, spatial = true) {
  const bounds = shape.poly.flatMap((pt) => [cam.pixel(pt), cam.pixel(pt, spatial ? 2.55 : 0)]);
  const range = (index, span) =>
    Math.max(
      12,
      (Math.max(...bounds.map((a) => a[index])) - Math.min(...bounds.map((a) => a[index])) - span) /
        2 +
        24,
    );
  return [range(0, width), range(1, height)];
}
function shopTone(color, k) {
  const n = parseInt(color.slice(1), 16),
    v = (i) => Math.min(255, Math.max(0, ((n >> i) & 255) + k));
  return "rgb(" + v(16) + "," + v(8) + "," + v(0) + ")";
}
function shopArt(g) {
  const path = (pts, loop = true) => {
    g.beginPath();
    for (const p of pts) g.lineTo(...p);
    if (loop) g.closePath();
  };
  const ink = (fill, edge, w) => {
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (edge) {
      g.lineWidth = w || 0.7;
      g.strokeStyle = edge;
      g.stroke();
    }
  };
  const poly = (pts, f, l, w) => {
    path(pts);
    ink(f, l, w);
  };
  const line = (pts, l, w) => {
    path(pts, false);
    ink(null, l, w);
  };
  const dot = (x, y, r, f, h = r, l, w, angle = 0) => {
    g.beginPath();
    g.ellipse(x, y, Math.max(0.001, r), Math.max(0.001, h), angle, 0, Math.PI * 2);
    ink(f, l, w);
  };
  const rect = (x, y, a, b, f, r = 0, l, w) => {
    g.beginPath();
    if (r && g.roundRect) g.roundRect(x, y, a, b, r);
    else g.rect(x, y, a, b);
    ink(f, l, w);
  };
  const grad = (y, h, a, b) => {
    let u = g.createLinearGradient(0, y, 0, y + h);
    u.addColorStop(0, a);
    u.addColorStop(1, b);
    return u;
  };
  return { path, ink, poly, line, dot, rect, grad };
}
const shopPalette = [
  ["#e8a361", "#ffefcd", "#c9824c", "#c5643d", "#ffdfae"],
  ["#eeb575", "#fff1cf", "#619e88", "#3c8475", "#f8dfba"],
  ["#c48454", "#f5c6a1", "#a65d42", "#844538", "#efbb8c"],
  ["#f3cba0", "#fff2e1", "#a38da8", "#926781", "#ffe8d3"],
];
// Keep the floor footprint for collision and snapping. Reduce only the visible mesh.
function shopScale(id) {
  if (isDiningRoom(id) || ["wall", "door", "mat", "screen"].includes(id)) return [1, 1];
  if (isBareBar(id) || ["counter", "pass", "prep", "sink"].includes(id)) return [1, 0.83];
  if (id === "fridge" || id === "rack" || id.startsWith("gear:")) return [0.94, 0.82];
  if (seatingCatalog.includes(id) || standaloneTables.has(id) || l2(id)[4]) return [0.73, 0.74];
  return [0.83, 0.83];
}
function shopModel(g, cam, origin, turn = 0, hit, scale = 1, rise = 1) {
  const { pixel, depth, pitch, up } = cam, m = cam.m * scale,
    { poly, line, dot } = shopArt(g);
  const cs = Math.round(Math.cos((turn * Math.PI) / 2)),
    sn = Math.round(Math.sin((turn * Math.PI) / 2));
  const at = (x, y) => [origin[0] + scale * (x * cs - y * sn), origin[1] + scale * (x * sn + y * cs)],
    p = (x, y, z = 0) => pixel(at(x, y), z * rise);
  const corners = (x, y, w, d) => [
    [x - w / 2, y - d / 2],
    [x + w / 2, y - d / 2],
    [x + w / 2, y + d / 2],
    [x - w / 2, y + d / 2],
  ];
  function face(pts, f, edge = "#6c422e80", lw = 0.52) {
    poly(pts, f, edge, lw);
    if (hit !== undefined) cam.hits.push([hit, pts]);
  }
  function slab(x, y, z, w, d, h, col, cap = shopTone(col, 23), edge = "#74452e8f") {
    const a = corners(x, y, w, d),
      top = a.map(([u, v]) => p(u, v, z + h)),
      bot = a.map(([u, v]) => p(u, v, z));
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      if (bot[j][0] <= bot[k][0]) continue;
      face([bot[j], bot[k], top[k], top[j]], j % 2 ? shopTone(col, -19) : col, edge);
    }
    face(top, cap, edge);
    if (m * w > 15 && h > 0.06) line([top[0], top[1], top[2]], "#fff3c199", 0.6);
  }
  function cyl(x, y, z, r, h, col, top = shopTone(col, 21)) {
    let [u, v] = p(x, y, z + h),
      a = r * m,
      b = a * pitch,
      H = h * up * cam.m * rise;
    if (H) {
      g.beginPath();
      g.ellipse(u, v + H, a, b, 0, 0, Math.PI);
      g.lineTo(u - a, v);
      g.lineTo(u + a, v);
      g.closePath();
      g.fillStyle = col;
      g.fill();
      g.strokeStyle = "#6c422e88";
      g.lineWidth = 0.5;
      g.stroke();
    }
    dot(u, v, a, top, b, "#6c422ea0", 0.55);
    if (hit !== undefined)
      cam.hits.push([
        hit,
        [
          [u - a, v - b],
          [u + a, v - b],
          [u + a, v + H + b],
          [u - a, v + H + b],
        ],
      ]);
  }
  function rod(pts, col, r = 0.05) {
    line(
      pts.map((v) => p(...v)),
      col,
      Math.max(0.65, m * r),
    );
  }
  return { at, p, slab, cyl, rod, corners, order: (a, b) => depth(at(...a)) - depth(at(...b)) };
}
function shopFixture(g, cam, obj, style, index, stagedItems, buffet, open=false) {
  const { id, x, y, turn } = obj,
    [title, width, d] = l2(id),
    w = obj.length ?? width;
  const [scale, rise] = index === undefined ? [1, 1] : shopScale(id);
  const { slab: B, cyl: C, rod: R, p, order } = shopModel(g, cam, [x, y], turn, index, scale, rise);
  const front = order([0, 1], [0, 0]) > 0,
    rightward = order([1, 0], [0, 0]) > 0;
  const { dot, line } = shopArt(g),
    m = cam.m * scale,
    [wood, cream, trim, accent] = shopPalette[style],
    dark = "#91593a",
    leg = "#bb7849",
    metal = "#a2b3b7",
    steel = "#e6eeea",
    ink = "#554643";
  function feet(w, d, h) {
    for (let a of [-1, 1])
      for (let b of [-1, 1]) B(a * (w / 2 - 0.082), b * (d / 2 - 0.082), 0, 0.084, 0.084, h, leg);
  }
  function chair(x, y, side = 1, axis = false) {
    const map = (u, v) => (axis ? [x + v, y + u * side] : [x + u * side, y + v]);
    for (let k of [-1, 1])
      for (let j of [-1, 1]) B(...map(0.157 * k, 0.16 * j), 0, 0.066, 0.066, 0.42, leg);
    B(x, y, 0.4, 0.47, 0.47, 0.105, dark, wood);
    B(x, y, 0.505, 0.4, 0.405, 0.045, trim);
    for (let j of [-1, 1]) B(...map(0.193, 0.176 * j), 0.495, 0.057, 0.057, 0.33, dark);
    B(...map(0.193, 0), 0.71, axis ? 0.46 : 0.08, axis ? 0.08 : 0.46, 0.185, leg, wood);
  }
  function cup(a, b, z) {
    C(a, b, z, 0.074, 0.15, cream, "#ad6231");
    R(
      [
        [a, b, z + 0.12],
        [a + 0.03, b, z + 0.28],
      ],
      accent,
      0.026,
    );
  }
  function tableKit(y=0,z=.83) {
    if (open && (!buffet || buffet==="mixed")) return;
    if(buffet==="pot"){
      C(0,y,z,.245,.07,ink);
      C(0,y,z+.07,.268,.17,metal,open?ink:"#e45b29");
      if(!open) for(let i=-1;i<=1;i++) C(.12*i,y+.055*i,z+.245,.053,.025,i?"#99b459":"#ffe8ab");
      for(let i of [-1,1]) B(.28*i,y,z+.17,.1,.095,.05,ink);
    } else if(buffet==="grill"){
      B(0,y,z,.58,.42,.075,ink,"#ce5b38");
      for(let j=-3;j<=3;j++) B(.075*j,y,z+.076,.025,.39,.02,dark);
      if(!open) for(let j of [-1,1]) B(.12*j,y,z+.1,.145,.21,.05,j<0?"#f5996d":"#bc593d");
    } else {
      C(0,y,z,.224,.037,cream);
      for(let i=-1;i<=1;i++) C(.105*i,y,z+.04,.065,.04,["#86ae48","#e98945","#ffcc54"][i+1]);
    }
  }
  function table(w, d, round = false) {
    if (round) {
      C(0, 0, 0, 0.33, 0.075, leg);
      C(0, 0, 0.07, 0.12, 0.63, dark);
      C(0, 0, 0.69, w / 2, 0.11, leg, wood);
      C(0, 0, 0.805, w * 0.31, 0.017, cream);
    } else {
      feet(w, d, 0.7);
      B(0, 0, 0.63, w - 0.13, d - 0.13, 0.095, dark);
      B(0, 0, 0.705, w, d, 0.11, leg, wood);
      for (let u of [-1, 0, 1])
        R(
          [
            [(u * w) / 4, -d / 2, 0.819],
            [(u * w) / 4, d / 2, 0.819],
          ],
          "#85502a75",
          0.014,
        );
    }
    if(buffet || open)return tableKit();
    B(-0.15, -0.12, 0.825, 0.26, 0.17, 0.12, accent, cream);
    B(-0.15, -0.12, 0.95, 0.14, 0.04, 0.063, "#fffdeb");
    cup(0.17, 0.12, 0.83);
  }
  function herb(a, b, z, r) {
    C(a, b, z, r * 0.79, r * 1.2, "#ce7951");
    C(a, b, z + r, r, 0.29 * r, "#ecaa72", dark);
    for (let i = 0; i < 9; i++) {
      const t = i * 2.4,
        k = (i % 3) * 0.2 + 0.62,
        [u, v] = p(
          a + r * k * Math.cos(t),
          b + r * k * Math.sin(t),
          z + r * (1.65 + (i % 4) * 0.32),
        );
      dot(
        u,
        v,
        r * m * 0.37,
        ["#377d57", "#75aa47", "#a7c950"][i % 3],
        r * m * 0.94,
        "#43663795",
        0.48,
        Math.cos(t) * 0.8,
      );
    }
  }
  if (extraTables[id] || extraDecor[id])
    return shopCollection(id, {B,C,R,p,dot,order,chair,table,tableKit:buffet||open?tableKit:null,herb,feet,cup,wood,leg,cream,dark,trim,accent,ink,w,d,m,front});
  if (id === "set2" || id === "set4") {
    let group = [[0, 0, () => table(id === "set2" ? 0.83 : 1.48, 0.86)]];
    for (let side of [-1, 1])
      if (id === "set2") group.push([0.68 * side, 0, () => chair(0.68 * side, 0, side)]);
      else
        for (let j of [-0.39, 0.39])
          group.push([j, 0.71 * side, () => chair(j, 0.71 * side, side, true)]);
    group.sort(order).forEach((a) => a[2]());
    return;
  }
  if (id === "table" || id === "round") return table(w, d, id === "round");
  if (id === "chair") return chair(0, 0);
  if (id === "stool") {
    feet(w, d, 0.4);
    C(0, 0, 0.4, 0.215, 0.095, leg, wood);
    return;
  }
  if (id === "booth" || id === "bench") {
    feet(w, d, 0.4);
    B(0, 0, 0.36, w, d, 0.15, leg, wood);
    if (id === "booth") {
      if (front) B(0, -0.22, 0.5, w, 0.19, 0.58, accent);
      B(0, 0.075, 0.5, w, 0.47, 0.1, trim);
      if (!front) B(0, -0.22, 0.5, w, 0.19, 0.58, accent);
    }
    return;
  }
  if (id === "mat") {
    B(0, 0, 0.005, w, d, 0.012, accent, trim);
    B(0, 0, 0.019, w - 0.13, d - 0.12, 0.005, cream, cream);
    B(0, 0, 0.026, w - 0.2, d - 0.19, 0.005, trim, trim);
    return;
  }
  if (id === "lamp") {
    C(0, 0, 0, 0.22, 0.07, leg);
    C(0, 0, 0.06, 0.034, 1.19, dark);
    C(0, 0, 1.2, 0.224, 0.37, "#ffbd57", "#fff8ae");
    C(0, 0, 1.57, 0.065, 0.052, leg);
    let [a, b] = p(0, 0, 1.37),
      gr = g.createRadialGradient(a, b, 0, a, b, m * 0.53);
    gr.addColorStop(0, "#fffdd8a6");
    gr.addColorStop(1, "#fff8a600");
    dot(a, b, m * 0.53, gr);
    return;
  }
  if (id === "plant") return herb(0, 0, 0, 0.255);
  if (id === "door") {
    for (let j of [-1, 1]) B(j * (w / 2 - 0.043), 0, 0, 0.078, d, 1.96, dark);
    B(0, 0, 1.93, w, d, 0.1, leg);
    for (let j = 0; j < 3; j++) B((j - 1) * 0.29, 0, 1.5, 0.274, 0.05, 0.41, trim);
    return;
  }
  if (id === "screen" || id === "wall") {
    let H = id === "screen" ? 1.25 : 0.97;
    B(0, 0, 0, w, d, H * 0.6, id === "screen" ? leg : trim);
    B(0, 0, H * 0.6, w, 0.09, H * 0.4, id === "screen" ? cream : "#e8c38c");
    for (let j = 0, n = Math.ceil(w / 0.39); j <= n; j++)
      B((w - 0.045) * (j / n - 0.5), 0, H * 0.58, 0.045, 0.138, H * 0.42, leg);
    B(0, 0, H, w, d + 0.025, 0.08, dark, wood);
    return;
  }
  if (id === "rack") {
    const post = (b) => {
      for (let a of [-1, 1]) B(a * 0.56, b * 0.24, 0, 0.055, 0.055, 1.73, dark);
    };
    post(front ? -1 : 1);
    for (let j = 0; j < 4; j++) {
      B(0, 0, 0.1 + j * 0.5, w, d, 0.06, leg, wood);
      for (let k of rightward ? [-1, 0, 1] : [1, 0, -1])
        B(
          k * 0.355,
          0,
          0.16 + j * 0.5,
          0.29,
          0.37,
          0.19 + 0.076 * ((j + k + 1) % 3),
          [trim, "#e7ad63", cream][k + 1],
        );
    }
    post(front ? 1 : -1);
    return;
  }
  if (id === "bin") {
    C(0, 0.07, 0, 0.21, 0.52, trim);
    C(0, 0.07, 0.52, 0.236, 0.078, cream, ink);
    return;
  }
  if (id === "water" || id === "power") {
    B(0, 0, 0, w, d, 0.22, metal);
    C(0, 0, 0.23, 0.11, 0.05, id === "water" ? "#56afca" : "#ffbb43");
    return;
  }
  if (id === "fridge") {
    B(0, 0, 0, w, d, 1.84, metal, steel);
    if (!front) {
      B(0, -d / 2 - 0.009, 0.14, w * 0.78, 0.025, 0.47, "#83969e");
      for (let j = 0; j < 5; j++)
        R(
          [
            [-0.36, -0.43, 0.2 + j * 0.084],
            [0.36, -0.43, 0.2 + j * 0.084],
          ],
          "#5e7377",
          0.026,
        );
      B(rightward ? 0.28 : -0.28, -0.42, 1.28, 0.24, 0.025, 0.16, steel);
      return;
    }
    for (let j of rightward ? [-1, 1] : [1, -1]) {
      B(j * 0.29, 0.4, 0.09, 0.56, 0.05, 1.68, "#c5d7d8");
      B(j * 0.29, 0.434, 0.49, 0.48, 0.025, 1.2, "#8ba6ae");
      R(
        [
          [j * 0.12, 0.459, 0.99],
          [j * 0.12, 0.459, 1.32],
        ],
        steel,
        0.06,
      );
      R(
        [
          [j * 0.29 - 0.18, 0.458, 1.27],
          [j * 0.29 + 0.025, 0.458, 1.56],
        ],
        "#d7f6f3",
        0.045,
      );
    }
    return;
  }
  const food = isBareBar(id) || ["pass", "counter"].includes(id);
  B(0, 0, 0, w - 0.1, d - 0.09, 0.15, ink);
  B(0, 0, 0.1, food ? w : w - 0.04, d - 0.03, 0.71, food ? trim : metal);
  if (!front) {
    if (food)
      for (let k = 1; k < 4; k++) B(w * (k / 4 - 0.5), -d * 0.484, 0.12, 0.029, 0.023, 0.62, wood);
    else B(0, -d * 0.48, 0.17, w * 0.77, 0.022, 0.53, "#b3bfc3");
  } else if (food) {
    for (let j = 0; j < Math.floor(w / 0.16); j++)
      B(0.09 - w * 0.5 + j * 0.16, d * 0.48, 0.16, 0.127, 0.045, 0.57, leg, wood);
  } else
    for (let j of [-1, 1]) {
      B(w * 0.226 * j, d * 0.48, 0.18, w * 0.42, 0.043, 0.55, "#cad5d4");
      B(w * 0.222 * j, d * 0.53, 0.63, w * 0.22, 0.043, 0.048, ink);
    }
  function drawStaged(items, leftX, rightX) {
    if (!items?.length) return;
    const list = items.slice(0, 4);
    const n = list.length;
    for (let i = 0; i < n; i++) {
      const kind = list[i];
      const u = n === 1 ? (leftX + rightX) * 0.5 : leftX + ((rightX - leftX) * i) / (n - 1);
      if (kind === "dine") {
        C(u, 0, 0.915, 0.145, 0.045, cream);
        C(u, 0, 0.955, 0.095, 0.032, "#e07b39");
        cup(u + 0.09, -0.07, 0.96);
      } else {
        B(u, 0, 0.915, 0.175, 0.135, 0.21, "#ebb56b", "#f7cc88");
        B(u, 0, 1.12, 0.178, 0.032, 0.045, "#c98b44", "#dfb06a");
        if (kind === "delivery") {
          B(u, 0.071, 0.99, 0.075, 0.014, 0.068, "#d44b34", "#e3634d");
        }
      }
    }
  }
  B(0, 0, 0.79, w + (food ? 0.006 : 0), d, 0.113, food ? leg : metal, food ? cream : steel);
  if (isBareBar(id)) {
    drawStaged(stagedItems, -w * 0.34, w * 0.34);
    return;
  }
  if (id === "counter") {
    B(-0.25, 0, 0.906, 0.49, 0.37, 0.13, ink);
    B(-0.25, 0, 1.03, 0.11, 0.07, 0.17, ink);
    B(-0.25, 0, 1.12, 0.51, 0.086, 0.33, ink);
    if (front) {
      B(-0.25, 0.05, 1.16, 0.43, 0.018, 0.254, "#8dd4cc");
      R(
        [
          [-0.41, 0.062, 1.32],
          [-0.23, 0.062, 1.32],
        ],
        "#f5fce7",
        0.035,
      );
    } else B(-0.25, -0.05, 1.23, 0.115, 0.015, 0.09, "#8b8278");
    drawStaged(stagedItems?.slice(0, 2), 0.13, 0.32);
    herb(0.5, 0, 0.91, 0.11);
  } else if (id === "sink") {
    B(0, 0, 0.906, w * 0.81, d * 0.72, 0.018, ink, "#7a9ea8");
    B(0, 0.025, 0.928, w * 0.69, d * 0.57, 0.004, metal, "#afdee0");
    R(
      [
        [0, -0.25, 0.91],
        [0, -0.25, 1.27],
        [0, -0.04, 1.27],
        [0, -0.04, 1.18],
      ],
      ink,
      0.055,
    );
  } else if (id === "prep") {
    B(0, 0, 0.91, 0.76, 0.42, 0.04, wood);
    for (let j = 0; j < 4; j++)
      C(-0.23 + j * 0.148, 0, 0.96, 0.07, 0.036, j % 2 ? trim : "#e97143");
  } else if (id === "pass") {
    if(stagedItems==="饮料"){
      for(let j of [-1,0,1]){
        C(j*.39,0,.91,.17,.1,ink);
        C(j*.39,0,1.01,.146,.37,["#f19a47","#6eac7b","#a35354"][j+1],cream);
        C(j*.39,0,1.38,.17,.05,steel);
        B(j*.39,.165,1.12,.067,.12,.06,ink);
      }
    } else if(stagedItems==="甜品"){
      for(let j of [-1,0,1])for(let k of [-1,1]){
        C(j*.4,k*.13,.92,.125,.06,cream);
        C(j*.4,k*.13,.98,.102,.108,j?"#efacbb":"#965541");
        C(j*.4,k*.13,1.09,.046,.052,"#ba3532");
      }
    } else if(stagedItems==="菜品"){
      for(let j=-1;j<=1;j++){
        B(j*.4,0,.91,.37,.48,.065,ink,cream);
        for(let k=-1;k<=1;k++) B(j*.4,k*.124,.985,.28,.09,.042,["#cb6143","#7b9c48","#efaa56"][j+1]);
      }
    } else if (index === undefined) {
      for (let j of [-1, 1]) {
        C(0.28 * j, 0, 0.92, 0.14, 0.055, cream);
        cup(0.28 * j, 0, 0.985);
      }
    } else {
      // 出餐台平时干净空置（仅放呼餐铃与浅木托盘垫），按实际出单动态摆放餐盘或外卖/外带袋。
      B(-0.08, 0, 0.905, w * 0.68, d * 0.64, 0.014, "#cfa06c", "#e4bc8a");
      C(w * 0.39, 0.08, 0.908, 0.072, 0.048, "#d4b468", "#fff0b2");
      C(w * 0.39, 0.08, 0.955, 0.022, 0.02, ink, ink);
      drawStaged(stagedItems, -w * 0.34, w * 0.22);
    }
  } else if (/灶|炉|烤|锅|煮|蒸|炸/.test(title)) {
    for (let j of [-1, 1]) {
      C(j * w * 0.24, 0, 0.925, w * 0.18, 0.067, ink, ink);
      C(j * w * 0.24, 0, 0.99, w * 0.16, 0.15, j < 0 ? metal : "#c05337");
      C(j * w * 0.24, 0, 1.15, w * 0.06, 0.065, ink);
    }
  } else if (/冷藏|冷冻|冷柜|保鲜柜/.test(title)) {
    B(0, 0, 0.06, w * 0.94, d * 0.9, 1.48, "#d7e7ea", "#eaf4f6");
    if (front) {
      B(0, d * 0.44, 0.84, w * 0.78, 0.04, 0.54, "#8fd1d5", "#cdeef0");
      B(0, d * 0.44, 0.22, w * 0.78, 0.04, 0.52, "#b5d6dc", "#d5ebef");
    }
    B(0, 0, 1.54, w * 0.94, d * 0.9, 0.09, "#89b7be", "#a9ced4");
  } else if (/制冰|沙冰|奶昔|萃茶|榨汁|茶机|豆浆/.test(title)) {
    B(0, -0.04, 0.92, w * 0.82, d * 0.72, 0.68, "#dce6e8", "#f4f8f8");
    if (front) {
      B(0, d * 0.3, 1.06, w * 0.56, 0.05, 0.32, "#7ab9c4", "#a8dce4");
      C(0, d * 0.33, 1.44, 0.06, 0.05, "#428b7b");
    }
    B(0, -0.04, 1.6, w * 0.84, d * 0.74, 0.08, "#6a8e99", "#8eaeb7");
  } else if (/封口|电子秤|打蛋|搅拌|榨/.test(title)) {
    B(0, 0, 0.92, w * 0.62, d * 0.56, 0.44, "#f4d18b", "#ffe9b8");
    B(0, -0.05, 1.36, w * 0.54, d * 0.46, 0.14, accent, trim);
    if (front) {
      C(0, 0.06, 0.98, 0.12, 0.18, cream);
      B(w * 0.26, 0, 1.02, 0.08, 0.08, 0.34, ink, steel);
    }
  } else if (/和面|压面|拌面|切片|排烟|操作|台|柜/.test(title)) {
    B(0, 0, 0.91, w * 0.88, d * 0.78, 0.08, metal, "#eef4f4");
    B(-w * 0.18, 0, 0.99, w * 0.36, d * 0.46, 0.24, "#ced7db", "#e8eff1");
    C(w * 0.2, 0, 0.99, w * 0.16, 0.14, cream);
  } else {
    B(0, -0.1, 0.92, w * 0.78, d * 0.53, 0.57, accent, trim);

    B(0, 0, 1.45, w * 0.85, d * 0.8, 0.145, ink, steel);
    if (front) {
      C(0, 0.17, 0.93, 0.118, 0.267, cream);
      C(0, 0.147, 1.35, 0.086, 0.1, metal);
    }
    for (let j of [-1, 1]) C(j * 0.125, 0, 1.6, 0.079, 0.163, j === 1 ? leg : "#8c5c47");
  }
}
