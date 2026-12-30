var V2 = 1440,
  u2 = (t, n, e = 0) => t * V2 + n * 60 + e,
  H5 = new Map();
function P5(t, n) {
  let e = t + ":" + n,
    o = H5.get(e);
  if (o) return o;
  let i = L1(n),
    s = Math.abs(t + n * 17) % 3,
    r = [];
  if (i.kind === "valley" || i.kind === "ancient") {
    let f = i.kind === "valley";
    return (
      r.push({
        id: "fair-" + i.id,
        mapId: n,
        kind: "mall-activity",
        title: f ? "峡川滨河美食市集" : "宁安古城灯会市集",
        target: f ? "峡川大桥商业带" : "古城中轴牌坊街",
        x: f ? 520 : 500,
        y: f ? 520 : 480,
        announceAt: u2(0, 8),
        startAt: f ? u2(3 + s, 10) : u2(4 + s, 16),
        endAt: f ? u2(4 + s, 21) : u2(6 + s, 22),
        source: f ? "峡川区商管办 \xB7 街区公告" : "宁安文旅中心 \xB7 活动预告",
        verified: !0,
        phases: f ? ["预告", "市集开放", "恢复常态"] : ["预告", "夜游灯会", "恢复常态"],
      }),
      H5.size > 128 && H5.clear(),
      H5.set(e, r),
      r
    );
  }
  if (i.kind === "scenic" || i.kind === "rural") {
    let f = i.kind === "scenic";
    return (
      r.push({
        id: "fair-" + i.id,
        mapId: n,
        kind: "mall-activity",
        title: f ? "云岚山春游节" : "稻香农品大集",
        target: f ? "云岚山景区" : "稻香早市",
        x: f ? 500 : 355,
        y: f ? 428 : 466,
        announceAt: u2(0, 6),
        startAt: f ? u2(5, 7) : u2(2 + s, 5),
        endAt: f ? u2(6, 19) : u2(2 + s, 13),
        source: f ? "景区服务中心 \xB7 春游指南" : "稻香镇集市办 \xB7 摊位公告",
        verified: !0,
        phases: f ? ["预告", "春游节", "恢复常态"] : ["预告", "开集", "散集"],
      }),
      H5.size > 128 && H5.clear(),
      H5.set(e, r),
      r
    );
  }
  let l = o4(n),
    a = {
      id: "school-" + n + "-move",
      mapId: n,
      kind: "school-move",
      title: "青禾系学校迁址公示",
      target: i.kind === "school" ? "青禾中学迁往江城印象改建的新禾中学" : "片区学校",
      x: 540,
      y: 430,
      announceAt: u2(1 + s, 10),
      startAt: u2(5 + s, 8),
      source: "区教育局公示栏 \xB7 编号 JG-27-" + (n + 1),
      verified: !0,
      phases: ["公示", "迁出", "新址开学"],
    },
    c = {
      id: "mall-" + n + "-open",
      mapId: n,
      kind: "mall-open",
      title: "会展中心商业体开业",
      target: "会展中心",
      x: 714,
      y: 638,
      announceAt: u2(1, 11),
      startAt: u2(4 + s, 9),
      source: "项目围挡公示牌 \xB7 编号 XM-27-" + (n + 2),
      verified: !0,
      phases: ["招商", "施工收尾", "正式开业"],
    };
  (i.kind === "school"
    ? r.push(a, {
        id: "school-" + n + "-walking",
        mapId: n,
        kind: "policy",
        title: "学校周边限时步行街公告",
        target: "学校正门与青禾路",
        x: 457,
        y: 422,
        announceAt: u2(1, 8),
        startAt: u2(3, 0),
        source: "街道办交通治理公告 \xB7 编号 BX-27-" + (n + 3),
        verified: !0,
        phases: ["发布", "生效"],
      })
    : i.kind === "new"
      ? r.push(c, {
          id: "mall-" + n + "-activity",
          mapId: n,
          kind: "mall-activity",
          title: "开业市集",
          target: "商业体外摆广场",
          x: 684,
          y: 524,
          announceAt: u2(3, 16),
          startAt: u2(7 + s, 10),
          endAt: u2(10 + s, 22),
          source: "商户联合活动备案 \xB7 编号 HD-27-" + (n + 4),
          verified: !0,
          phases: ["预告", "活动中", "恢复常态"],
        })
      : r.push({
          id: "factory-" + n + "-construction",
          mapId: n,
          kind: "construction",
          title: "北栅路雨污分流施工",
          target: "北栅路\u2014施工段",
          x: 795,
          y: 94,
          announceAt: u2(1, 7, 30),
          startAt: u2(2, 7),
          endAt: u2(4, 18),
          source: "市政施工围挡牌 \xB7 编号 SG-27-" + (n + 5),
          verified: !0,
          phases: ["预告", "封闭施工", "恢复通行"],
        }),
    (i.kind === "new" || i.kind === "village") &&
      r.push({
        id: "housing-" + n + "-phases",
        mapId: n,
        kind: "housing",
        title: i.kind === "village" ? "北栅村分批交付" : "翠微府分批交付",
        target: i.kind === "village" ? "北栅村" : "翠微府",
        x: i.kind === "village" ? 890 : 328,
        y: i.kind === "village" ? 121 : 857,
        announceAt: u2(1, 14),
        startAt: u2(3, 9),
        endAt: u2(12, 18),
        source: "交付通知书与现场公示 \xB7 编号 JF-27-" + (n + 6),
        verified: !0,
        phases: ["首批入住", "二期交付", "稳定入住"],
      }),
    r.push({
      id: "metro-" + n + "-open",
      mapId: n,
      kind: "metro-open",
      title: "规划地铁站建设与开通公告",
      target: "片区第二座地铁站",
      x: 600,
      y: 600,
      announceAt: l.planningAt,
      startAt: l.constructionAt,
      source: "轨道交通建设公示 \xB7 编号 GD-27-" + (n + 7),
      verified: !0,
      phases: ["规划公示", "施工", "开通运营"],
    }),
    r.push({
      id: "rumour-" + n + "-metro",
      mapId: n,
      kind: "metro-open",
      title: "传：新区还要再添一条地铁线",
      target: "片区交通",
      x: 600,
      y: 600,
      announceAt: u2(1, 15),
      startAt: u2(30, 9),
      source: "街坊口述 \xB7 未核实",
      verified: !1,
    }));
  let h = i2[i.plan];
  (H5.size > 128 && H5.clear(), H5.set(e, r));
  for (let f of r) {
    if (!f.verified) continue;
    let d =
        f.kind === "school-move"
          ? "江城印象"
          : f.kind === "policy"
            ? "青禾中学"
            : f.kind === "mall-activity"
              ? "会展中心"
              : f.target,
      u = h.estates[d]?.gates[0];
    if ((u && ((f.x = u[0]), (f.y = u[1])), f.kind === "metro-open")) {
      let p = m5(h)[1];
      ((f.target = p.name), (f.x = p.x), (f.y = p.y));
    }
    if (f.kind === "construction") {
      let p = P9(h, t, n);
      p && ((f.x = (p[0][0] + p[1][0]) / 2), (f.y = (p[0][1] + p[1][1]) / 2));
    }
  }
  return r;
}
function W5(t, n) {
  return t.verified
    ? n < t.announceAt
      ? "hidden"
      : n < t.startAt
        ? "announced"
        : t.endAt !== void 0 && n >= t.endAt
          ? "ended"
          : "active"
    : n >= t.announceAt
      ? "rumour"
      : "hidden";
}
function W3(t, n, e) {
  return P5(t, n).filter((o) => e >= o.announceAt);
}
function t6(t, n) {
  if (t.kind === "metro-open") {
    let e = o4(t.mapId);
    return n < e.constructionAt ? "planning" : n < e.opensAt ? "construction" : "operating";
  }
  if (t.kind === "housing" && W5(t, n) === "active") {
    let e = n - t.startAt;
    return e < 3 * V2 ? "first" : e < 6 * V2 ? "second" : "stable";
  }
  return W5(t, n);
}
function I5(t, n, e) {
  let o = h0(t, n, e);
  return (
    P5(t, n)
      .filter(
        (i) => i.verified && ["construction", "housing", "school-move", "mall-open"].includes(i.kind),
      )
      .map((i) =>
        i.kind === "housing" && e >= i.startAt
          ? Math.min(3, 1 + Math.floor((e - i.startAt) / (3 * V2)))
          : +(W5(i, e) === "active"),
      )
      .join(",") +
    "@" +
    (o < 0.2 ? 0 : o)
  );
}
function k9(t, n) {
  return P5(t, 9).find(
    (e) =>
      e.kind === "mall-activity" && e.verified && Math.floor(n / V2) === Math.floor(e.startAt / V2),
  );
}
function V5(t, n, e) {
  return n === 8
    ? "景区" + O3(e) + (x2(e).holiday ? " \xB7 假日高峰" : "")
    : n === 9
      ? (k9(t, e)?.title ?? (x3(e) ? "赶集日" : "非赶集日"))
      : "";
}
function M9(t, n, e) {
  let o = W3(t, n, e)
    .filter(
      (i) =>
        i.verified &&
        (W5(i, e) === "active" ||
          (i.kind === "mall-activity" && i.endAt !== void 0 && e >= i.endAt && e < i.endAt + 2 * V2)),
    )
    .map((i) =>
      i.kind === "metro-open"
        ? i.target + (t6(i, e) === "operating" ? "已开通" : "施工中")
        : i.kind === "housing"
          ? i.target + ({ first: "首期交付", second: "二期交付", stable: "稳定入住" }[t6(i, e)] ?? "")
          : i.title + (W5(i, e) === "ended" ? "（活动后）" : ""),
    );
  return (
    n === 8 && o.push(V5(t, n, e)),
    n === 9 && o.push(x3(e) || k9(t, e) ? "赶集日 \xB7 " + y3(e) : "非赶集日"),
    o
  );
}
function S9(t, n) {
  if (t.kind === "mall-activity" && t.mapId >= 8) {
    let e = n?.estates[t.target]?.gates[0];
    if (e) return [e[0], e[1]];
  }
  return [t.x, t.y];
}
function O7(t, n, e, o) {
  function i(s, r, l = s.name) {
    let a = t.buildings.filter((d) => d.group === l),
      c = a.reduce((d, u) => d + u.pop, 0),
      h = 0,
      f = 0;
    s.pop = r;
    for (let d of a) {
      h += d.pop;
      let u = c ? Math.round((r * h) / c) : 0;
      ((d.pop = u - f),
        (f = u),
        (d.occupancy = s.occupancy),
        (d.group = s.name),
        (d.use = s.type),
        (d.place = s),
        (d.label = s.name + " " + d.code));
    }
  }
  for (let s of P5(n, e)) {
    if (!s.verified) continue;
    let r = t.places.find((l) => l.name === s.target);
    if (s.kind === "school-move" && o >= s.startAt) {
      let l = t.places.find((h) => h.name === "青禾中学"),
        a = t.places.find((h) => h.name === "江城印象");
      if (!a || !l.pop) continue;
      let c = l.pop;
      (Object.assign(a, { name: "新禾中学", type: "school", day: l.day, open: !0, closed: !1 }),
        i(a, c, "江城印象"),
        (l.closed = !0),
        (l.open = !1),
        i(l, 0));
    }
    if (
      r &&
      (s.kind === "mall-open" &&
        ((r.type = "retail"),
        (r.closed = o < s.startAt),
        (r.open = !r.closed),
        i(r, r.closed ? 0 : r.pop)),
      s.kind === "housing")
    ) {
      let l = o < s.startAt ? 0 : o < s.startAt + 3 * V2 ? 0.35 : o < s.startAt + 6 * V2 ? 0.68 : 1;
      ((r.occupancy *= l), (r.closed = !l), i(r, Math.round(r.pop * l)));
    }
  }
}
function m0(t, n, e, o, i, s) {
  let r = P5(n, e).find((c) => c.kind === "construction");
  if (!r || o < r.startAt || o >= r.endAt) return !1;
  let l = P9(t, n, e);
  if (!l) return !1;
  let a = (c, h) => c === h || (c[0] === h[0] && c[1] === h[1]);
  return (a(l[0], i) && a(l[1], s)) || (a(l[0], s) && a(l[1], i));
}
var w9 = new WeakMap();
function P9(t, n, e) {
  if (L1(e).kind !== "village") return;
  let o = w9.get(t);
  if (o) return o;
  let i = t.avenues.find((h) => h[0] === "北栅路");
  if (!i) return;
  let [s, r] = i[2],
    l = [(s[0] + r[0]) / 2 - i[1] / 2, (s[1] + r[1]) / 2 + 10],
    a,
    c = 1 / 0;
  for (let [h, f, d] of t.net.edges) {
    if (d !== -1) continue;
    let u = t.net.points[h],
      p = t.net.points[f],
      g = Math.hypot((u[0] + p[0]) / 2 - l[0], (u[1] + p[1]) / 2 - l[1]);
    g < c && ((a = [u, p]), (c = g));
  }
  return (a && w9.set(t, a), a);
}
function I9(t, n, e, o, i) {
  let s = P5(t, n).find((c) => c.kind === "policy");
  if (!s || W5(s, e) !== "active") return 1;
  let r = W2(t, n, e),
    l = ((e % V2) + V2) % V2,
    a = (l >= 420 && l < 540) || (l >= 960 && l < 1080);
  return r.active && a && Math.hypot(o - s.x, i - s.y) < 360 ? 0.58 : 1;
}
function C9(t, n, e) {
  let o = P5(t, n).find((s) => s.kind === "mall-activity");
  if (!o) return { active: 1, normal: 1, label: "" };
  let i = W5(o, e);
  return i === "active"
    ? { active: 1.72, normal: 0.94, label: o.title }
    : i === "ended" && o.endAt !== void 0 && e < o.endAt + 2 * V2
      ? {
          active: 1,
          normal: 1 + 0.08 * (1 - (e - o.endAt) / (2 * V2)),
          label: o.title + "（活动后）",
        }
      : { active: 1, normal: 1, label: "" };
}
var B7 = new WeakMap(),
  T9 = new WeakMap();
function ln(t, n, e, o, i, s) {
  let r = T9.get(t);
  r || T9.set(t, (r = new Map()));
  let l = h0(e, o, i),
    a = n + ":" + (l < 0.2 ? "" : e) + ":" + I5(e, o, i);
  r.size > 600 && r.clear();
  let c = r.get(a);
  if (!c) {
    let h = E2(t),
      f = new Int32Array(h.points.length).fill(-1),
      d = h.solve([n], 720, f, 18, s);
    ((c = { prev: f, cost: Float32Array.from(d), dist: Float32Array.from(t.net.doors, (u) => d[u]) }),
      r.set(a, c));
  }
  return c;
}
function H7(t, n, e, o, i, s = o % 3, r = 570, l) {
  let a = E2(t),
    { points: c, links: h } = a,
    f =
      s === 8
        ? "云岚山景区"
        : s === 9
          ? "稻香早市"
          : s === 10
            ? "滨江夜市"
            : s === 11
              ? "古城博物馆"
              : "会展中心",
    d = new Map(),
    u = (I, A) => {
      let j = I < A ? I * c.length + A : A * c.length + I,
        N = d.get(j);
      if (N !== void 0) return N;
      let W = c[I],
        H = c[A],
        Y = m0(t, o, s, r, W, H) ? 1 / 0 : Y4(t, o, s, r, W, H);
      return (d.set(j, Y), Y);
    },
    p = new Set(),
    g = new TrafficTrace(a, p, u),
    m = x9(t, p, u, g),
    b = c.map((I, A) => A).filter((I) => h[I].some((A) => A.owner === -1)),
    y = B7.get(t)?.frontage ?? new Map();
  function x(I) {
    let A = y.get(I);
    if (A !== void 0) return A;
    let j = a.solve([I], 16, void 0, 100),
      N = I,
      W = 1 / 0;
    for (let H of b) j[H] < W && ((W = j[H]), (N = H));
    if (N === I)
      for (let H = 0; H < c.length; H++)
        j[H] < W && h[H].filter((Y) => Y.owner === 0).length >= 3 && ((W = j[H]), (N = H));
    return (y.set(I, N), N);
  }
  let v = new Set(),
    w = new Map(),
    k = [],
    M = ["school", "office", "retail", "park", "hospital", "work"];
  for (let I of e) {
    if (I.closed) continue;
    let A = M.indexOf(
      (s === 9 && I.name === "农机厂") || (s === 10 && I.name === "峡口机厂") ? "work" : I.type,
    );
    if (A < 0) continue;
    let j = I.estate?.nodes ?? [],
      N = j.map((W, H) => Math.sqrt(I.estate.gates[H][5]) * (H === 0 ? 1.35 : 1));
    for (let [W, H] of j.entries())
      k.push({
        at: H,
        kind: A,
        power: (I.pop * (A === 0 ? I.day : 1) * N[W]) / N.reduce((Y, U) => Y + U, 0),
        name: I.name,
        open: I.open,
        group: I.name,
      });
  }
  let P = new Map();
  n.forEach((I, A) => {
    if (!I.pop || I.place?.closed || I.place?.estate || !M.includes(I.use)) return;
    let j = P.get(I.group);
    (j === void 0 || I.pop > n[j].pop) && P.set(I.group, A);
  });
  for (let I of Array.from(P.values())
    .sort((A, j) => n[j].pop - n[A].pop)
    .slice(0, 32)) {
    let A = n[I];
    k.push({
      at: t.net.doors[I],
      kind: M.indexOf(A.use),
      power: A.pop,
      name: A.group,
      open: A.place?.open ?? !0,
      group: A.group,
    });
  }
  let T = 0;
  for (let [, , , I, , , , , , A] of t.strips) {
    let j = x(t.net.shops[T][0]);
    if (
      ((T += A.length),
      !(
        t.avenues[I][1] < 15 ||
        Array.from(v).some((N) => Math.hypot(c[N][0] - c[j][0], c[N][1] - c[j][1]) < 195)
      ))
    ) {
      v.add(j);
      for (let [N, W] of b9(a, j, u))
        (w.set(N, W),
          k.push({
            at: N,
            kind: 6,
            power: 1450 * W,
            name: t.avenues[I][0] + "公交站",
            group: "",
            open: !0,
          }));
    }
  }
  for (let I of e)
    if (!I.closed && I.type === "home" && I.estate) {
      let A = I.estate.gates.map((j) => Math.sqrt(j[5]));
      I.estate.nodes.forEach((j, N) =>
        k.push({
          at: j,
          kind: 8,
          power: (I.pop * 0.22 * A[N]) / A.reduce((W, H) => W + H, 0),
          group: I.name,
          name: I.name,
          open: !0,
        }),
      );
    }
  let E = k.map((I) => ln(t, I.at, o, s, r, u)),
    O = new Map(),
    z = new Map(),
    Z = new Map(),
    V = new Map(),
    _ = new Map(),
    J = new Map(),
    C = t.net.shops.map((I) => x(I[0])),
    S =
      B7.get(t)?.opposite ??
      C.map((I, A) => {
        let [j, N] = c[I],
          W = -1,
          H = 1 / 0,
          Y = A,
          U = t.strips.find((c1) => (Y < c1[9].length ? !0 : ((Y -= c1[9].length), !1))),
          t1 = t.avenues[U[3]][1] + 2,
          n1 = Math.sin(U[2]),
          i1 = -Math.cos(U[2]),
          s1 = 1;
        for (let c1 of b) {
          let x1 = c[c1][0] - j,
            S1 = c[c1][1] - N,
            b1 = (x1 * n1 + S1 * i1) / s1,
            d1 = Math.abs(x1 * i1 - S1 * n1) / s1;
          if (
            Math.abs(b1 - t1) > Math.max(3, t1 * 0.26) ||
            d1 > 18 ||
            !h[c1].some(
              (w1) =>
                w1.owner === -1 &&
                Math.abs((c[w1.to][0] - c[c1][0]) * n1 + (c[w1.to][1] - c[c1][1]) * i1) <
                  0.45 * s1 * w1.meters,
            )
          )
            continue;
          let z1 = Math.abs(b1 - t1) * 2 + d1;
          z1 < H && ((H = z1), (W = c1));
        }
        return W;
      });
  B7.set(t, { frontage: y, opposite: S });
  let R = e.flatMap((I) => I.estate?.nodes ?? []),
    B = m.stations.flatMap((I) => I.entrances);
  for (let I of C.concat(
    S,
    R,
    B.map((A) => A.node),
  ))
    I >= 0 && (p.add(I), V.set(I, Array(18).fill(0)), J.set(I, Array(18).fill(0)));
  let L = new Set([...R, ...B.map((I) => I.node)]);
  for (let I of p) L.has(I) || g.watch(I);
  let G = k.map(() => new Float64Array(n.length));
  n.forEach((I, A) => {
    let j = I.use === "village" || I.use === "home",
      N = I.use === "office" || I.use === "work";
    if (!I.pop || (!j && !N)) return;
    let W = [900, 1450, 850, 950, 1700, 1600, 1600];
    (k.forEach((H, Y) => {
      let U = E[Y].dist[A];
      if (H.kind === 8 || !isFinite(U) || I.group === H.group) return;
      let t1 = H.power * Math.exp(-U / 205);
      ((G[Y][A] = t1), (W[H.kind] += t1));
    }),
      k.forEach((H, Y) => {
        let U = j ? [0.16, 0.39, 0.42, 0.18, 0.07, 0.19, 0.39] : [0, 0, 0.29, 0.05, 0.025, 0, 0.21];
        H.kind !== 8 && (G[Y][A] *= (I.pop * U[H.kind]) / W[H.kind]);
      }));
  });
  let $ = k.map(() => new Map()),
    Q = b.filter((I) => {
      let [A, j] = c[I];
      return Math.min(A, j, 1e3 - A, 1e3 - j) < 24;
    }),
    e1 = G.map((I) => I.reduce((A, j) => A + j, 0)),
    o1 = new Map();
  (k.forEach((I, A) => o1.set(I.group, (o1.get(I.group) || 0) + e1[A])),
    k.forEach((I, A) => {
      if (I.kind === 6 || !a.gates.has(I.at)) return;
      let j = E[A],
        N = $[A],
        W = o1.get(I.group) || 0,
        H = e.find((b1) => b1.name === I.group),
        Y = H.pop * (I.kind === 0 ? H.day : 1),
        U = W ? e1[A] / W : I.power / Y,
        t1 =
          I.kind === 8
            ? I.power
            : (0.68 * I.power + 0.32 * Y * U) * [1, 0.88, 0.56, 0.38, 0.66, 0.83][I.kind],
        n1 = Math.min(e1[A], t1 * 0.8),
        i1 = (b1, d1, z1) => {
          let w1 = b1.map((R1, I1) => (isFinite(j.cost[R1]) && j.cost[R1] > 0 ? z1(R1, I1) : 0)),
            N1 = w1.reduce((R1, I1) => R1 + I1, 0);
          return N1
            ? (w1.forEach((R1, I1) => {
                R1 && N.set(b1[I1], (N.get(b1[I1]) || 0) + (d1 * R1) / N1);
              }),
              d1)
            : 0;
        },
        s1 =
          I.kind === 8
            ? i1(C, t1, (b1, d1) =>
                j.cost[b1] > 320 || i()[d1]?.vacant || i()[d1]?.preparing
                  ? 0
                  : Math.sqrt(i()[d1].area) * Math.exp(-j.cost[b1] / 95),
              )
            : I.kind === 0
              ? i1(C, t1 * 0.18, (b1, d1) => {
                  let z1 = j.cost[b1],
                    w1 = i()[d1];
                  return z1 > 240 || w1?.vacant || w1?.preparing
                    ? 0
                    : (/文具|书店|打印/.test(w1?.name ?? "")
                        ? 3
                        : /包子|烘焙|茶饮|小吃|便利/.test(w1?.name ?? "")
                          ? 1.7
                          : 0.15) * Math.exp(-z1 / 95);
                })
              : 0,
        c1 = t1 - n1 - s1;
      i1(
        Array.from(w.keys()).concat(Q),
        c1,
        (b1) => Math.exp(-j.cost[b1] / 230) * (w.has(b1) ? 6 * w.get(b1) : 1),
      ) || i1(b, c1, (b1) => (j.cost[b1] > 90 ? Math.exp(-j.cost[b1] / 160) : 0));
      let S1 = e1[A] ? n1 / e1[A] : 0;
      (G[A].forEach((b1, d1) => (G[A][d1] = b1 * S1)),
        I.kind !== 0 &&
          I.kind !== 8 &&
          N.size &&
          (m.sources.push({
            id: "arrival:" + I.group + ":" + I.at,
            node: I.at,
            kind: I.kind,
            local: n1,
            mall: I.name === f,
            alternatives: Array.from(N, ([b1, d1]) => ({
              node: b1,
              amount: d1,
              prev: j.prev,
              cost: j.cost,
              bus: w.has(b1),
            })),
          }),
          N.clear()));
    }));
  let a1 = new Int32Array(c.length).fill(-1),
    h1 = a.solve(Q, 1 / 0, a1, 18, u);
  (n.forEach((I, A) => {
    if (!I.pop || (I.use !== "home" && I.use !== "village")) return;
    let j = t.net.doors[A],
      N = [],
      W = 0;
    k.forEach((n1, i1) => {
      ((n1.kind === 1 || n1.kind === 5) && (W += G[i1][A]),
        !(n1.kind !== 6 || !G[i1][A]) &&
          (N.push({ node: j, amount: G[i1][A], prev: E[i1].prev, cost: E[i1].cost, bus: !0 }),
          (G[i1][A] = 0)));
    });
    let H = N.reduce((n1, i1) => n1 + i1.amount, 0),
      Y = Math.max(0, 0.58 * I.pop - W),
      U = Number.isFinite(h1[j]) ? Math.exp(-h1[j] / 260) : 0,
      t1 = U && H ? U / (1 + U) : U ? 1 : 0;
    for (let n1 of N) n1.amount *= (Y * (1 - t1)) / H;
    (t1 && N.push({ node: j, amount: Y * t1, prev: a1, cost: h1, bus: !1 }),
      N.length &&
        m.sources.push({ id: "home:" + A, node: j, kind: 6, local: W, alternatives: N, mall: !1 }));
  }),
    k.forEach((I, A) => {
      let j = I.kind === 0 && I.open ? 7 : I.kind,
        N = new Map();
      function W(H, Y, U, t1, n1) {
        let i1 = U !== (I.kind === 8) ? 0 : 1;
        ((V.get(H)[2 * j + i1] += Y),
          n4(V.get(H), I.name === f ? 9 : j, Y, n1, I.kind === 8),
          I.name === f && (J.get(H)[2 * j + i1] += Y),
          N.set(H, (N.get(H) ?? 0) + Y));
      }
      for (let H = 0; H < n.length; H++) {
        let Y = G[A][H];
        Y && g.trace(E[A], t.net.doors[H], Y, I.kind, W);
      }
      $[A].forEach((H, Y) => g.trace(E[A], Y, H, I.kind, W));
      for (let [H, Y] of N) {
        if (I.kind === 8) {
          let U = e.find((t1) => t1.name === I.group);
          (z.set(H, (z.get(H) || 0) + Y * U.children), Z.set(H, (Z.get(H) || 0) + Y * U.senior));
        }
        (I.kind === 0 && I.name.includes("小学") && O.set(H, (O.get(H) ?? 0) + Y),
          (_.get(H)?.[0] ?? 0) < Y && _.set(H, [Y, I.name]));
      }
    }));
  let m1 = new Map();
  function M1(I) {
    if (m1.has(I)) return m1.get(I);
    let A = new Int32Array(c.length).fill(-1),
      j = a.solve([I], 310, A, 18, u),
      N = 0,
      W = 0,
      H = 0,
      Y = 0,
      U = 0,
      t1 = 0;
    for (let w1 = 0; w1 < n.length; w1++) {
      let N1 = n[w1],
        R1 = j[t.net.doors[w1]];
      if (R1 >= 310 || (s >= 8 && N1.group === f)) continue;
      let I1 = N1.use === "home" || N1.use === "village",
        C1 = N1.pop * Math.exp(-R1 / 88) * (1 - R1 / 310),
        P1 = N1.use === "office" || N1.use === "work",
        O1 = P1 ? C1 : C1 * (I1 ? 1 : N1.use === "school" ? 0.04 : 0.42);
      (P1 ? (W += O1) : (H += O1),
        D7(a, A, V.get(I), t.net.doors[w1], P1 ? 11 : 10, O1),
        I1 &&
          (N1.use === "village" && (N += C1),
          (t1 += C1),
          (Y += C1 * (N1.place?.senior ?? 0.15)),
          (U += C1 * (N1.place?.children ?? 0.14))));
    }
    let n1 = h[I].find((w1) => w1.owner === -1) ?? h[I][0],
      i1 = c[I],
      s1 = c[n1.to],
      c1 = [0, 0, 0],
      x1 = 0,
      S1 = 0;
    for (let w1 of i()) {
      let N1 = j[C[w1.networkId]];
      if (N1 < 18) {
        let Y1 = 18 - N1;
        ((S1 += Y1), $4(o, w1.networkId, w1.area) && (x1 += Y1));
      }
      if (w1.vacant || w1.preparing) continue;
      let R1 = t.net.shops[w1.networkId].reduce((Y1, B1) => (j[Y1] <= j[B1] ? Y1 : B1)),
        I1 = j[R1],
        C1 = s === 9,
        P1 = C1 ? 140 : 110;
      if (I1 >= P1) continue;
      let O1 = /包子|烘焙|生鲜/.test(w1.name) ? 0 : /面馆|快餐|餐厅|米线|炸鸡/.test(w1.name) ? 1 : 2,
        V1 =
          Math.sqrt(w1.area) *
          (C1 ? 0.79 * Math.exp(-Math.hypot(I1, 16) / 50) : 0.94 * Math.exp(-I1 / 34)) *
          (1 - I1 / P1);
      ((c1[O1] += V1), D7(a, A, V.get(I), R1, 12 + O1, V1));
    }
    let b1 = Math.max(
        0.65,
        Math.min(
          1.4,
          1 +
            (0.32 * W) / (W + t1 + 10) -
            (0.28 * N) / (t1 + 10) +
            ((t1 ? Y / t1 : 0.15) - 0.18) * -0.65,
        ),
      ),
      d1 = (O.get(I) ?? 0) / ([0, 1, 14, 15].reduce((w1, N1) => w1 + V.get(I)[N1], 0) || 1),
      z1 = {
        streams: V.get(I),
        local: H,
        staff: W,
        shops: c1,
        spending: b1,
        primary: d1,
        residentialTrips: (z.get(I) || 0) / (V.get(I)[16] + V.get(I)[17] || 1),
        seniorTrips: (Z.get(I) || 0) / (V.get(I)[16] + V.get(I)[17] || 1),
        elder: t1 ? Y / t1 : 0.15,
        child: t1 ? U / t1 : 0.14,
        axis: Math.abs(s1[0] - i1[0]) > Math.abs(s1[1] - i1[1]) ? ["向东", "向西"] : ["向南", "向北"],
        near: _.get(I)?.[1] ?? "邻里街巷",
        stop: v.has(I),
        cover: S1 ? x1 / S1 : 0,
        crossing: Math.min(311, ...u1.map((w1) => j[w1])),
        node: I,
        metro: (w1) => m.at(w1).byNode.get(I),
        mall: J.get(I),
        seed: o,
        mapId: s,
      };
    return (
      Object.defineProperty(z1, "metro", { enumerable: !1 }),
      l && Object.defineProperty(z1, "atTime", { value: (w1) => l(w1, I, !1) }),
      m1.set(I, z1),
      z1
    );
  }
  let u1 = c.map((I, A) => A).filter((I) => h[I].some((A) => A.owner === -2));
  for (let I of e)
    I.estate &&
      (I.gateFlows = I.estate.nodes.map((A) => {
        let j = { ...M1(A), local: 0, staff: 0, cover: 0, shops: [0, 0, 0] };
        return (
          Object.defineProperty(j, "metro", { value: M1(A).metro }),
          l && Object.defineProperty(j, "atTime", { value: (N) => l(N, A, !0) }),
          j
        );
      }));
  return Object.assign((I) => ({ side: M1(C[I]), other: S[I] >= 0 ? M1(S[I]) : void 0 }), {
    allocations: (I) => m.at(I).ledger,
    atNode: (I) => (p.has(I) ? M1(I) : void 0),
  });
}

