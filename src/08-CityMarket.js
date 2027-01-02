var cn = [
  "面馆",
  "药房",
  "便利店",
  "茶饮",
  "文具店",
  "米线",
  "手机维修",
  "咖啡",
  "水果店",
  "理发店",
  "包子铺",
  "打印店",
  "快餐",
  "超市",
  "炸鸡",
  "花店",
  "烘焙",
  "小吃",
  "洗衣店",
  "书店",
];
function W7(t) {
  return Math.round(
    Math.abs(
      t.reduce((n, [e, o], i) => {
        let [s, r] = t[(i + 1) % t.length];
        return n + e * r - o * s;
      }, 0),
    ) / 2,
  );
}
// 扩建后的楼层图每格对应 1.025 米。四层共用首层占地，计面积时不叠加楼层。
const mallMetres=1.025, mallAreaScale=mallMetres**2, mallAngle=.26917+Math.PI/2;
var i2 = [...basePlans, mountainPlan(), ruralPlan(), valleyPlan(), ancientPlan(), mallPlan()],
  q7 = { local: "邻里街铺", high: "主街商铺", bazaar: "老街门面", new: "新交付底商" },
  v3 = (t) =>
    Math.round(t.slice(1).reduce((n, [e, o], i) => n + Math.hypot(e - t[i][0], o - t[i][1]), 0));
function Z5(t, n, e) {
  return [
    t.cx + n * Math.cos(t.a) - e * Math.sin(t.a),
    t.cy + n * Math.sin(t.a) + e * Math.cos(t.a),
  ];
}
var hn = [/茶饮|咖啡/, /包子|烘焙/, /快餐|面馆|米线|小吃|炸鸡|火锅店|餐厅/];
function fn(t, n, e) {
  let o = 0,
    i = 0,
    s = 1 / 0,
    r = 0;
  for (let l = 1; l < t.length; l++) {
    let [a, c] = t[l - 1],
      h = t[l][0] - a,
      f = t[l][1] - c,
      d = Math.hypot(h, f);
    if (!d) continue;
    let u = Math.min(1, Math.max(0, ((n - a) * h + (e - c) * f) / (d * d))),
      p = Math.hypot(n - a - h * u, e - c - f * u);
    (p < s && ((i = o + d * u), (s = p), (r = h * (e - c) - f * (n - a) > 0 ? 0 : 1)), (o += d));
  }
  return 2 + 2 * Math.floor(i / 7) + r;
}
var E9 = {
  village: "城中村",
  home: "居民住宅",
  office: "写字楼",
  work: "产业园",
  retail: "商业设施",
  school: "校园",
  hospital: "医院",
  park: "公园配套",
};
function un(t) {
  return t >= 400 ? 0 : Math.exp(-t / 108) * Math.min(1, (400 - t) / 80);
}
function dn(t, n = !1, e, o = 570) {
  let i = S2(t, e),
    s = i.plan,
    r = i2[s],
    frontage = r.project ? basePlans[2] : r, // 旧档的街铺编号和门前条件仍按原图生成。
    l = s % 3,
    a = (z) => {
      let Z = Math.sin((z + 9973 * t) * 387.87) * 46821;
      return Z - Math.floor(Z);
    },
    [c, h, f] = r.strips[0],
    [d, u] = Z5({ cx: c, cy: h, a: f }, 5, -43),
    p = [
      ["青禾中学", "school", d, u],
      ["听雨园", "park", d, u],
      ["星港艺术馆", "retail", d, u],
    ],
    g = (s < 3 ? [p[l], ...r.places] : r.places).map(([z, Z, V, _], J) => {
      let C = Z,
        S = r.estates[z],
        R =
          Math.round((C === "office" ? 0.84 + 0.14 * a(450 + J) : 0.68 + 0.29 * a(450 + J)) * 100) /
          100,
        B = Math.round((S?.area ?? 5200) * (0.035 + 0.037 * a(180 + J))),
        L = 0.11 + 0.19 * a(1750 + J),
        G = 0.11 + 0.12 * a(1790 + J);
      return {
        name: z,
        type: C,
        x: S?.center[0] ?? V,
        y: S?.center[1] ?? _,
        estate: S,
        homes: B,
        occupancy: R,
        senior: L,
        children: G,
        pop:
          r.attendance?.[z] ??
          (C === "home"
            ? Math.round(B * R * 2.65)
            : Math.round((850 + a(411 + J) * 2200 + (C === "office" ? 900 : 0)) / 10) * 10),
        day: 0.35 + Math.round(a(662 + J) * 60) / 100,
        open: a(813 + J) > 0.57,
      };
    }),
    m = r.groups.map(() => 0);
  for (let [z, , , , , Z] of r.units) m[z] += Z;
  let b = r.units.map(([z, Z, V, _, J, C], S) => {
      let [R, B, L, G] = r.groups[z],
        $ = G ? g.find((h1) => h1.name === R) : void 0,
        Q = B,
        e1 = $?.occupancy ?? 0.64 + 0.32 * a(2e4 + S),
        o1 = Math.max(1, Math.round($ ? ($.pop * C) / m[z] : C * e1)),
        a1 = Z + (Q === "village" ? "号" : "号楼");
      return {
        x: V,
        y: _,
        floors: J,
        group: R,
        use: Q,
        code: a1,
        label: R + " " + a1,
        occupancy: e1,
        pop: o1,
        place: $,
        center: L === S,
      };
    }),
    y = E2(r),
    x = [],
    v,
    w = (z) => v(z),
    k = 0;
  function M(z) {
    let Z = y.distances(z),
      V = { home: 0, office: 0, retail: 0 },
      deliveryPop = { home: 0, office: 0 },
      _ = new Map(),
      J = new Map(),
      C = new Map(),
      S = 0,
      R = 0,
      B = 0,
      L = [];
    for (let a1 = 0; a1 < b.length; a1++) {
      // 外卖看路网 1.5 公里内的实际入住人口，独立于步行商圈。
      const unit = b[a1];
      if (Z[a1] < 1500 && unit.pop) {
        const type = unit.use === "village" ? "home" : unit.use === "work" ? "office" : unit.use;
        if (type === "home" || type === "office") deliveryPop[type] += unit.pop * (1 - Z[a1] / 1500);
      }
      if (Z[a1] >= 400 || !unit.pop) continue;
      let h1 = b[a1],
        m1 = h1.place,
        M1 = h1.use === "village" ? "home" : h1.use === "work" ? "office" : h1.use,
        u1 = h1.pop * un(Z[a1]) * (M1 === "home" ? 0.56 : m1 ? 0.72 : 0.26);
      (_.set(h1.group, (_.get(h1.group) ?? 0) + u1),
        m1 && J.set(m1, Math.min(Z[a1], J.get(m1) ?? 1 / 0)),
        M1 === "home"
          ? ((S += u1 / h1.occupancy), (V.home += u1))
          : M1 === "school" && m1
            ? L.push({ type: M1, pop: u1, day: m1.day, open: m1.open })
            : (C.set(M1, (C.get(M1) ?? 0) + u1),
              (M1 === "office" || M1 === "retail") && (V[M1] += u1)),
        (R += u1 * Z[a1]),
        (B += u1));
    }
    let G = L.concat(Array.from(C, ([a1, h1]) => ({ type: a1, pop: h1, day: 1, open: !0 }))),
      $ = Array.from(J, ([a1, h1]) => ({ p: a1, d: h1 })).sort((a1, h1) => a1.d - h1.d),
      Q = Array.from(_)
        .sort((a1, h1) => h1[1] - a1[1])
        .slice(0, 4)
        .map((a1) => a1[0]),
      e1 = Math.round(S / 2.65),
      o1 = S ? V.home / S : 0;
    return {
      sources: G,
      nearby: $,
      extra: V,
      deliveryPop,
      feeders: Q,
      homes: e1,
      occ: o1,
      meters: B ? Math.round(R / B) : 400,
      mass: B,
    };
  }
  let P = new Set(),
    T = r.strips.map(([z, Z, V, _, J, C, S, R, B, L], G) => {
      let $ = g.find((U) => U.type === "home" && U.estate?.retail.includes(G)),
        Q = { cx: z, cy: Z, a: V },
        e1 = -R,
        o1 = r.avenues[_][0],
        a1 = k;
      k += L.length;
      let h1 = M(a1 + Math.floor(L.length / 2)),
        { nearby: m1 } = h1,
        M1 = Math.round(100 * ((S === "new" ? 0.39 : 0.72) + 0.24 * a(2300 + _))) / 100,
        u1 = h1.mass / 3400,
        F = 3,
        A =
          { local: 0.056, high: 0.052, bazaar: 0.072, new: 0.118 }[S] +
          Math.max(0, 0.8 - M1) * 0.18 +
          (J >= 10 && C > 1 && !$ ? 0.083 : 0) +
          (G !== 0 && a(3100 + G) < (S === "new" ? 0.25 : 0.11) ? 0.19 : 0) -
          Math.min(0.039, u1 * 0.033),
        j = m1.find((U) => U.d < 130)?.p.type,
        N =
          i.kind === "scenic" && _ === 0
            ? ["茶饮", "小吃", "咖啡", "便利店", "米线", "面馆"]
            : i.kind === "rural"
              ? ["包子铺", "米线", "面馆", "快餐", "便利店", "水果店", "超市"]
              : i.kind === "ancient" && S === "bazaar"
                ? ["茶饮", "小吃", "包子铺", "米线", "面馆", "烘焙"]
                : j === "school"
                  ? ["文具店", "茶饮", "包子铺", "打印店", "书店", "小吃"]
                  : j === "hospital"
                    ? ["药房", "便利店", "面馆", "水果店"]
                    : j === "office" || S === "new"
                      ? ["咖啡", "快餐", "米线", "便利店", "打印店", "烘焙"]
                      : S === "bazaar"
                        ? ["小吃", "面馆", "米线", "包子铺", "快餐", "水果店"]
                        : ["便利店", "水果店", "理发店", "洗衣店", "药房", "超市", "包子铺"],
        W = cn.concat(N, N),
        H = "",
        Y = L.map(([U, t1, n1, i1, s1, c1, x1, S1], b1) => {
          let d1 = (U + t1) / 2,
            z1 = J + (n1 + i1) / 2,
            [w1, N1] = Z5(Q, d1, z1),
            R1 = t1 - U,
            I1 = Math.abs(i1 - n1),
            C1 = W7(c1),
            P1 = c1.map(([B5, j3]) => [B5, j3 + J]),
            O1 = [[d1, J + (x1 ?? n1)]];
          s1 && O1.push([s1 < 0 ? U : t1, J + (S1 ?? n1 + I1 * 0.65)]);
          let V1 = G * 32 + b1,
            Y1 = o1 + " " + fn(frontage.avenues[_][2], w1, N1),
            B1 = Y1 + " 号",
            g2 = 1;
          for (; P.has(B1); ) B1 = Y1 + "-" + ++g2 + " 号";
          P.add(B1);
          let [N5, S5] = Z5(Q, d1, J + n1 - 1),
            O5 = frontage.trees.some(([B5, j3]) => Math.hypot(B5 - N5, j3 - S5) < 1.8),
            $5 = Math.min(b1, C - 1 - b1) === 0,
            W1 = A + (O5 ? 0.044 : 0) - ($5 ? 0.018 : 0),
            J1 = (
              C1 > 128
                ? ["超市", "快餐", "书店", "便利店", "烘焙", "火锅店", "生鲜店", "餐厅"]
                : C1 < 38
                  ? ["茶饮", "包子铺", "手机维修", "水果店", "小吃", "花店", "打印店"]
                  : W
            ).filter((B5) => B5 !== H),
            G5 = J1[Math.floor(a(6e3 + V1) * J1.length)];
          return (
            (H = G5),
            {
              i: b1,
              x: w1,
              y: N1,
              u: d1,
              name: G5,
              networkId: a1 + b1,
              tree: O5,
              risk: W1,
              title: B1,
              area: C1,
              width: R1,
              depth: I1,
              v: z1,
              shape: P1,
              doors: O1,
              corner: s1,
              front: n1,
              rear: i1,
              left: U,
              right: t1,
              kind: $
                ? "小区底商"
                : s1
                  ? "转角铺"
                  : C === 1
                    ? "独立铺"
                    : B >= 0
                      ? "双边商街"
                      : q7[S],
              preparing: !1,
              fresh: !1,
              vacant: !1,
            }
          );
        });
      for (let U of Y) {
        let t1 = Y[U.i - 1]?.vacant;
        U.vacant = a(1e4 + 32 * G + U.i) < U.risk + (t1 ? (S === "new" ? 0.2 : 0.12) : 0);
      }
      if(r.project)for(const shop of Y){
        // 将单铺的局部坐标映射到新街区，保留租约的米制尺寸。
        const point=(u,v)=>r.project(Z5(Q,u,v));
        const {u,v,width,depth}=shop;
        [shop.x,shop.y]=point(u,v);
        const along=point(u+width/2,v),back=point(u,v+depth/2);
        const a=(along[0]-shop.x)*2/width,b=(along[1]-shop.y)*2/width;
        const c=(back[0]-shop.x)*2/depth,d=(back[1]-shop.y)*2/depth;
        shop.streetMatrix=[a,b,c,d,shop.x-a*u-c*v,shop.y-b*u-d*v];
      }
      return {
        ...Q,
        city: s,
        mapId: i.id,
        sid: G,
        row: _,
        gap: J,
        zone: S,
        gate: F,
        estate: $,
        pair: B,
        street: o1,
        start: e1,
        shops: Y,
        catchment: M,
        streetFlow: w,
        seed: t,
        ...h1,
      };
    }),
    E = T.flatMap((z) => z.shops);
  ((x = E),
    E.some((z) => z.vacant) || (E.reduce((z, Z) => (z.risk > Z.risk ? z : Z)).vacant = !0),
    i.kind === "new" &&
      g.forEach((z, Z) => {
        if (z.type !== "home") return;
        ((z.occupancy = Math.round((0.34 + 0.24 * a(450 + Z)) * 100) / 100),
          (z.pop = Math.round(z.homes * z.occupancy * 2.65)));
        let V = b.filter((S) => S.place === z),
          _ = V.reduce((S, R) => S + R.pop, 0),
          J = 0,
          C = 0;
        for (let S of V) {
          J += S.pop;
          let R = Math.round((J * z.pop) / _);
          ((S.pop = R - C), (C = R), (S.occupancy = z.occupancy));
        }
      }));
  let O = () => {
    let z = g.map((L) => ({ ...L })),
      Z = b.map((L) => ({ ...L, index: L.place ? g.indexOf(L.place) : -1 })),
      V = I5(t, i.id, o),
      _ = new Map(),
      J = new Map();
    function C(L, G) {
      let $ = new Map();
      return (
        G.forEach((Q) => Q.estate?.nodes.forEach((e1, o1) => $.set(e1, Q.gateFlows[o1]))),
        { at: L, gates: $ }
      );
    }
    function S(L) {
      let G = Math.floor(L / 60),
        $ = J.get(G);
      $ || (($ = I5(t, i.id, L)), J.set(G, $));
      let Q = _.get($);
      if (!Q) {
        let e1 = z.map((a1) => ({ ...a1 })),
          o1 = { places: e1, buildings: Z.map((a1) => ({ ...a1, place: e1[a1.index] })) };
        (O7(o1, t, i.id, L),
          (Q = C(
            H7(r, o1.buildings, o1.places, t, () => x, i.id, L),
            o1.places,
          )),
          _.set($, Q));
      }
      return Q;
    }
    function R(L, G, $) {
      let Q = S(L);
      return $ ? Q.gates.get(G) : Q.at.atNode(G);
    }
    (O7({ buildings: b, places: g }, t, i.id, o),
      (v = H7(r, b, g, t, () => x, i.id, o, R)),
      _.set(V, C(v, g)));
    let B = v.allocations;
    return (
      (v.allocations = (L) => {
        let G = S(L).at;
        return G === v ? B(L) : G.allocations(L);
      }),
      v
    );
  };
  return (n || O(), { strips: T, buildings: b, places: g, route: O });
}
function i4(t, n = [], e = {}, o, i = 570, s, expanded = true) {
  let r = S2(t, o),
    { strips: l, buildings: a, places: c, route: h } = dn(t, !0, r.id, i),
    f = l.flatMap((b) => b.shops.map((y) => ({ strip: b, u: y }))); 
  if (expanded) prepareVenues(l, r.id, t);
  let
    d = new Set(n),
    u = s?.length ? s.map((b) => f[b]) : f.filter((b) => b.u.vacant);
  if (s?.length) for (let { u: b } of f) e[b.networkId] || (b.vacant = !1);
  let p = u.concat(
    Array.from(d)
      .map((b) => f[b])
      .filter((b) => b && !u.includes(b)),
  );
  for (let { u: b } of p) {
    let y = e[b.networkId];
    ((b.vacant = !y || y.phase === "empty" || y.phase === "let"),
      y && (b.name = b.mall ? mallRestaurants[b.floor-1][b.room-1] : y.name),
      y?.phase === "open" && (b.fresh = !0),
      (y?.phase === "let" || (y?.phase === "open" && i < y.since)) &&
        ((b.preparing = !0), (b.vacant = !1), (b.fresh = !1)));
  }
  let g = h(),
    m = p.map(({ u: b, strip: y }, x) => q3(y, b, l, x));
  const retail=r.id===12?[1,2,3,4].map(mallRetail):undefined;
  return { strips: l, lots: m, buildings: a, places: c, mapId: r.id, route: g, retail };
}
function C5(t) {
  if (mallDiningKinds.has(t)) return mallDiningKinds.get(t);
  return [
    "茶饮",
    "包子铺",
    "快餐",
    "咖啡",
    "",
    "面馆",
    "",
    "",
    "",
    "",
    "小吃",
    "",
    "",
    "烘焙",
    "",
    "",
    "",
    "炸鸡",
    "",
    "",
    "米线",
    "",
    "",
    "餐厅",
  ].findIndex((n) => n !== "" && n === t.replace("火锅店", "餐厅"));
}
function s4(t, n) {
  let e = t * 257 + n.networkId * 31 + Math.round(n.area),
    o = n.fresh ? 0 : 1 + (e % 12),
    i = +(3.3 + (Math.floor(e / 7) % 17) / 10).toFixed(1),
    s = e % 5 === 1,
    r = e % 7 < 2,
    l = 2 + (e % 8),
    a = 3 + ((e * 5) % 3),
    c = (i - 3.2) * 0.43 + 0.51,
    h = Math.round(12 + o * 2.5 + c * 10),
    f =
      c *
      (1 + o * 0.022) *
      (s ? 1.16 : 1) *
      (r ? 1.1 : 1) *
      (1.13 - l * 0.023) *
      (0.84 + a * 0.04) *
      (n.tree ? 0.8 : 1);
  return { age: o, rating: i, chain: s, promo: r, speed: l, service: a, quality: f, loyalty: h };
}
function mn(t, n, e) {
  let o = t * 439 + n.networkId * 71 + n.area * 17,
    i = o % 7 === 2,
    s = o % 11 < 2,
    r = o % 13 === 5,
    l = o % 8 === 4,
    a = o % 19 === 1,
    c = o % 5 === 1,
    h = o % 17 === 4,
    f = e >= 9,
    d = n.width < 4.8 || n.depth > n.width * 2.6,
    u = 4 + (o % 83),
    p = o % 7 === 4,
    g =
      (n.tree ? 0.71 : 1) *
      (s ? 0.85 : 1) *
      (d ? 0.81 : 1) *
      (a ? 0.74 : 1) *
      (h ? 0.93 : 1) *
      (n.corner ? 1.13 : 1);
  return {
    steps: i,
    bikes: s,
    wet: r,
    power: l,
    odor: a,
    old: c,
    slope: h,
    rail: f,
    narrow: d,
    vacancy: u,
    bluff: p,
    visibility: g,
    parking: e < 7 && !s,
    tree: n.tree,
    awning: $4(t, n.networkId, n.area),
    outdoor: o % 6 === 0,
    decor: (n.networkId * 13 + (t % 3) * 41 + n.area) % 5,
  };
}
// 消费抽样和营业分流共用同一客单价。
function marketCoverPrice(strip, shop, profile, category) {
  if (shop.mall) return mallCoverPrice(shop);
  return X1(
    ([17, 9, 24][category] || 22) * (1 + Math.min(0.26, shop.area / 680)) *
    (strip.zone === "high" ? 1.1 : 1) * (profile.promo ? 0.86 : 1) * (profile.chain ? 1.12 : 1),
  );
}
function q3(t, n, e, o = -1) {
  let i = t.city,
    s = t.catchment(n.networkId),
    r = i2[i],
    l = E2(r).distances(n.networkId),
    a = [0, 0, 0],
    c = [],
    h = 0,
    f = 0;
  for (let p of e)
    for (let g of p.shops) {
      let m = n.mall&&g.mall?mallWalkDistance(n,g):l[r.units.length + g.networkId];
      if (g === n || g.vacant || g.preparing || m > 260) continue;
      let b = C5(g.name),
        y = s4(p.seed, g);
      if (b >= 0) {
        const { open, close } = e2(p.seed, g.networkId, g.area, p.mapId);
        c.push({ kind: b, d: m, id: g.networkId, quality: y.quality, age: y.age, name: g.name,
          open, close, price: marketCoverPrice(p, g, y, D1[b][1]) });
      }
      if (m <= 100) {
        f += Math.sqrt(g.area) * 2.5 * (1 - m / 100);
        if (g.name === n.name) h++;
        hn.forEach((x, v) => { if (x.test(g.name)) a[v]++; });
      }
    }
  let d =
      t.sid === 0
        ? s.nearby.find((p) => p.p.name === ["青禾中学", "听雨园", "星港艺术馆"][i])?.p
        : void 0,
    u = t.streetFlow(n.networkId);
  return (
    s.sources.push({ type: "retail", pop: f, day: 1, open: !0 }),
    {
      ...t,
      ...s,
      ...u,
      peers: c,
      site: { ...mn(t.seed, n, t.gap) },
      same: h,
      shop: n,
      id: o,
      mapId: t.mapId,
      position: [n.x, n.y],
      area: n.area,
      floor: n.floor, mall:n.mall, duplex:n.duplex,
      street: n.mall ? "星港汇 "+n.floor+"F" : t.street,
      title: n.title,
      tree: n.tree,
      rivals: a,
      name: d?.name ?? t.street,
      type: d?.type ?? "street",
      point: d ? d.name + "正门" : "对街人行道",
      pop: d?.pop ?? 0,
      day: d?.day ?? 0,
      open: d?.open ?? !1,
      residential: t.estate ? { senior: t.estate.senior, children: t.estate.children } : void 0,
      traffic:
        { local: 0.84, high: 1.26, bazaar: 1.16, new: 0.82 }[t.zone] *
        (n.corner ? 1.17 : t.pair >= 0 ? 1.06 : 1),
    }
  );
}
function e6(t) {
  return {
    id: t.id,
    seed: t.seed,
    mapId: t.mapId,
    position: t.position,
    type: t.type,
    meters: t.meters,
    tree: t.tree,
    area: t.area,
    floor: t.floor, mall:t.mall, duplex:t.duplex,
    title: t.title,
    rivals: t.rivals,
    sources: t.sources,
    traffic: t.traffic,
    side: t.side,
    other: t.other,
    peers: t.peers,
    site: t.site,
    networkId: t.shop.networkId,
    residential: t.residential,
  };
}
var U7 = ["低龄学生", "中学生", "青年学生", "上班族", "家庭客", "长者", "游逛客", "产业工人"],
  Z1 = (t, n, e) => Math.exp(-0.5 * ((t - n) / e) ** 2) / (2.50663 * e);
function pn(t, n, e, o) {
  let i = C9(t, n, e),
    s = 1,
    r = 0;
  if (n === 8) {
    let a = O3(e),
      c = a === "旺季" ? 1.38 : a === "淡季" ? 0.42 : 1;
    ((s = c * (o.holiday ? 3.75 : o.workday ? 1 : 1.54)), o.holiday && (r = s - c * 1.54));
  } else
    n === 9 &&
      (y3(e) !== "开集" ? (s = 0) : i.active > 1 || x3(e) ? (r = i.normal - 0.12) : (s = 0.12));
  let l = s * (i.active - 1);
  return { change: l + s * i.normal - 1, extra: l + r };
}
function Q5(t, n, e, o) {
  t = t.atTime?.(n) ?? t;
  let i = e ?? G4(t.seed, t.mapId, n, t.cover ?? !1),
    s = (n % 1440) / 60,
    r = x2(n),
    l = !r.workday,
    a = t.streams,
    c = typeof t.metro == "function" ? t.metro(n) : void 0,
    h = pn(t.seed, t.mapId, n, r),
    f = W2(t.seed, t.mapId, n).active,
    d = 0,
    u = 0,
    p = 0,
    g = 0,
    m = Z1(s, 8.25, 0.82),
    b = Z1(s, 18.05, 1.1),
    y = Z1(s, 12.25, 0.66),
    x = f ? Z1(s, 7.45, 0.39) : 0,
    v = f ? Z1(s, 17.15, 0.62) : 0,
    w = Z1(s, 9.3, 1.6) + 0.64 * Z1(s, 16.6, 1.35),
    k = Z1(s, 19.4, 1.28),
    M = s >= 6 && s < 22 ? 0.026 : 0.001,
    P = l ? 0.14 : 1,
    T = l ? 1.54 : 1,
    E = 0,
    O = 0,
    z = 0,
    Z = 0,
    V = 0,
    _ = 0,
    J = 0;
  function C(H, Y, U, t1 = !1) {
    let n1 =
      H === 0 || H === 7
        ? i.school
        : H === 6 || H === 1 || H === 5
          ? i.commute
          : H === 8
            ? i.local
            : i.leisure;
    ((Y *= n1), (U *= n1));
    function i1(x1) {
      let S1 = a[x1] + (c?.delta[x1] ?? 0),
        b1 = t.mall[x1] + (c?.mall[x1] ?? 0);
      if (t.mapId === 10 && H === 2) return t1 ? b1 : Math.max(0, S1 - b1);
      let d1 = h.change;
      if (((g += b1 * h.extra * (Y + U)), c)) {
        let z1 = c.entrance[x1] + c.mallEntrance[x1] * d1;
        ((d += z1 * (H === 6 ? Y : U)),
          (u += z1 * (H === 6 ? U : Y)),
          (p += (c.rail[x1] + c.mallRail[x1] * d1) * (Y + U)));
      }
      return S1 + b1 * d1;
    }
    let s1 = i1(2 * H),
      c1 = i1(2 * H + 1);
    if (o) {
      let x1 = H === 0 || H === 7 ? 1.12 + 0.39 * t.primary : 1;
      t1 || (_5(o, a, H, Y * x1, U * x1), _5(o, c?.delta, H, Y * x1, U * x1));
      let S1 = 2 * H;
      if (t.mall[S1] || t.mall[S1 + 1] || c?.mall[S1] || c?.mall[S1 + 1]) {
        let b1 = t.mapId === 10 && H === 2 ? Number(t1) : 1 + h.change;
        (_5(o, a, 9, Y * b1, U * b1), _5(o, c?.delta, 9, Y * b1, U * b1));
      }
    }
    return ((E += s1 * Y + c1 * U), (O += s1 * U + c1 * Y), (s1 + c1) * (Y + U));
  }
  z =
    C(0, x, v) +
    C(7, x + (f ? 0.44 * Z1(s, 13.35, 0.28) : 0), v + (f ? 0.44 * Z1(s, 12, 0.32) : 0));
  let S = a[0] + a[1] + a[14] + a[15],
    R = S * (f ? 0.105 : 0) * i.commute,
    B = R * (Z1(s, 7.35, 0.61) + 0.23 * y + M),
    L = R * (Z1(s, 17.68, 0.96) + 0.23 * y + M);
  if (o && S) for (let H of [0, 7]) _5(o, a, H, B / S, L / S);
  let G = S ? (a[0] + a[14]) / S : 0,
    $ = z * (0.12 + 0.39 * t.primary),
    Q = E + O;
  if (
    (Q && ((E += ($ * E) / Q), (O += ($ * O) / Q)),
    (E += B * G + L * (1 - G)),
    (O += L * G + B * (1 - G)),
    (Z = B + L + C(1, P * (m + y * 0.32), P * (b + y * 0.32))),
    (V = C(5, P * (Z1(s, 7.6, 0.59) + y * 0.33), P * (Z1(s, 17.45, 0.74) + y * 0.33))),
    (J =
      t.mapId === 9
        ? C(
            2,
            (l ? 1.18 : 1) * (0.84 * Z1(s, 7.15, 1.04) + 0.16 * Z1(s, 10, 1.05)),
            (l ? 1.18 : 1) * (0.78 * Z1(s, 8.5, 1.12) + 0.22 * Z1(s, 11.45, 0.93)),
          )
        : C(2, T * (w * 0.39 + y * 0.23 + k * 0.22), T * (w * 0.32 + y * 0.21 + k * 0.35))),
    t.mapId === 10 && s >= 16 && s < 24)
  ) {
    let H = r.holiday ? 1.9 : T;
    J += C(2, H * Z1(s, 18.85, 1.16), H * Z1(s, 20.35, 1.18), !0);
  }
  let e1 =
    t.mapId === 11
      ? C(
          3,
          s < 8.5 || s >= 17
            ? 0
            : (r.holiday ? 2.2 : T) * (0.68 * Z1(s, 10.25, 1.09) + 0.32 * Z1(s, 14, 1.07)),
          s < 9 || s >= 18.5
            ? 0
            : (r.holiday ? 2.2 : T) * (0.55 * Z1(s, 12.15, 1.05) + 0.45 * Z1(s, 16.2, 0.89)),
        )
      : t.mapId === 8
        ? C(
            3,
            s < 6 || s >= 17 ? 0 : 0.79 * Z1(s, 9.1, 1.34) + 0.21 * Z1(s, 13, 1.05),
            s < 8 || s >= 20 ? 0 : 0.26 * Z1(s, 12.2, 1.36) + 0.74 * Z1(s, 16.6, 1.35),
          )
        : C(3, T * (m * 0.39 + k * 0.54), T * (w * 0.45 + k * 0.19));
  _ = e1 + C(4, w * 0.56, w * 0.56);
  let o1 = C(6, (l ? 0.38 : 0.84) * m + 0.17 * y, (l ? 0.36 : 0.81) * b + 0.17 * y);
  ((Z += o1 * 0.73), (_ += o1 * 0.27));
  let a1 = i.commute * t.staff * P * (0.49 * y + 0.23 * m + 0.19 * b + 0.012);
  ((Z += a1), (E += a1 * 0.5), (O += a1 * 0.5));
  let h1 = i.local * 1.43 * t.local * (M + 0.29 * w + 0.2 * y + 0.19 * k + 0.24 * (m + b) * P);
  ((E += h1 * 0.5), (O += h1 * 0.5));
  let m1 =
      a.length > 16
        ? C(8, T * (w * 0.34 + y * 0.22 + k * 0.22), T * (w * 0.34 + y * 0.22 + k * 0.22))
        : 0,
    M1 = m1 * t.seniorTrips + h1 * t.elder * (0.78 + Math.min(0.99, w * 3)),
    u1 = m1 * t.residentialTrips + h1 * t.child * (0.45 + Math.min(0.92, x + v)),
    F =
      i.leisure *
      (t.shops[0] * m +
        t.shops[1] * (y * 0.65 + b * 0.55) +
        t.shops[2] * (w * 0.29 + k * 0.26 + y * 0.19));
  if (((J += F), o)) {
    (t.local && _5(o, a, 10, h1 / t.local / 2, h1 / t.local / 2),
      t.staff && _5(o, a, 11, a1 / t.staff / 2, a1 / t.staff / 2));
    let H = [m, y * 0.65 + b * 0.55, w * 0.29 + k * 0.26 + y * 0.19];
    for (let Y = 0; Y < 3; Y++)
      if (t.shops[Y]) {
        let U = (H[Y] * i.leisure) / 2;
        _5(o, a, Y + 12, U, U);
      }
  }
  ((E += F * 0.5), (O += F * 0.5));
  let I = t.mapId === 8 ? e1 * (l ? 0.11 : 0.18) : 0,
    A = J * 0.12 + _ * 0.09,
    j = J * 0.04 + _ * 0.08 + o1 * 0.055,
    N = [
      u1 + z * t.primary + j,
      z * (1 - t.primary),
      A,
      Z - o1 * 0.055,
      $ + Math.max(0, m1 + h1 - M1 - u1) + J * 0.64,
      M1 + J * 0.2 + I,
      _ * 0.83 - I,
      V,
    ],
    W = N.reduce((H, Y) => H + Y, 0);
  return {
    out: E,
    ret: O,
    total: W,
    g: N,
    school: z,
    home: h1 + m1,
    shopping: J,
    wait: t.stop
      ? Math.max(
          0,
          o1 -
            ((c?.rail[12] ?? 0) + (c?.rail[13] ?? 0)) *
              i.commute *
              ((l ? 0.38 : 0.84) * m + (l ? 0.36 : 0.81) * b + 0.34 * y),
        ) * 0.44
      : 0,
    metro: p,
    enter: d,
    exit: u,
    pass: Math.max(0, W - d - u),
    activityTrips: g,
  };
}
function w3(t, n, e = !1) {
  let o = e ? t.other : t.side;
  if (o) return venueFlow(t,n,Q5(o, n));
}
function n6(t, n, e) {
  let o = 0,
    i = 0,
    s = 0,
    r = 0,
    l = 0,
    a = 0,
    c = 0,
    h = 0,
    f = U7.map(() => 0);
  for (let y = n + 0.5; y < e; y++) {
    let x = w3(t, y);
    l += x.total;
    let v = w3(t, y, !0);
    ((a += v?.total ?? 0),
      (s += x.school),
      (r += v?.school ?? 0),
      (o += x.g[0] + x.g[1]),
      (i += v ? v.g[0] + v.g[1] : 0),
      (c += x.out),
      (h += x.wait),
      x.g.forEach((w, k) => (f[k] += w)));
  }
  let d = Math.round(l / 60),
    u = Math.round(c / 60),
    p = t.other ? Math.round(a / 60) : null,
    g =
      p === null
        ? "对侧无测点"
        : d + p < 40
          ? "样本较少"
          : d > 1.32 * p
            ? "阳街 \xB7 本侧更旺"
            : p > 1.32 * d
              ? "阴街 \xB7 对侧更旺"
              : "两侧接近",
    m = 0,
    b = f.map((y) => {
      let x = Math.round(m);
      return ((m += l ? (y * 100) / l : 0), Math.round(m) - x);
    });
  return {
    n: d,
    schoolTrips: Math.round(s / 60),
    acrossTrips: t.other ? Math.round(r / 60) : null,
    opposite: p,
    minors: Math.round(o / 60),
    acrossMinors: t.other ? Math.round(i / 60) : null,
    a: u,
    b: d - u,
    axis: t.side.axis,
    label: g,
    near: t.side.near,
    waiting: Math.round(h / 60),
    mix: b,
    spending: t.side.spending,
  };
}
function bn(t, n) {
  let e = 1 + n.reduce((o, i) => o + i, 0);
  return n.map((o) => (t * o) / e);
}
var gn = [
    [1, 1.75, 1.7, 0.75, 0.82, 0.18, 1.1, 0.43],
    [0.8, 0.9, 0.86, 1.05, 1.18, 1.1, 0.48, 1.31],
    [0.35, 0.77, 1, 1.32, 0.84, 0.74, 0.66, 1.55],
    [0.05, 0.18, 1.18, 2.35, 0.55, 0.13, 1, 0.33],
    [1.12, 0.9, 0.6, 0.81, 1.2, 1.82, 0.5, 1.23],
    [0.52, 0.77, 0.87, 1, 1, 1.17, 1.12, 1.32],
    [1.32, 0.89, 1, 0.83, 1.6, 0.77, 1.34, 0.38],
    [0.6, 0.82, 0.78, 0.83, 1.12, 1.27, 0.5, 1.68],
    [0.43, 0.9, 1.16, 1.14, 1, 0.57, 0.83, 1.65],
    [0.65, 1.42, 1.6, 0.82, 1.1, 0.31, 1.5, 0.8],
    [0.64, 1.14, 1.13, 1.31, 0.65, 0.56, 1.15, 1.48],
    [0.4, 1.42, 1.57, 0.9, 0.73, 0.26, 1.28, 0.73],
    [2.5, 1.5, 0.87, 0.35, 1.32, 0.17, 2.1, 0.19],
    [1.39, 0.97, 0.92, 1.37, 1.52, 0.62, 1.08, 0.51],
    [1.22, 0.8, 0.7, 0.72, 1.19, 1.54, 0.79, 0.68],
    [0.9, 1.23, 1.4, 0.84, 1.14, 0.41, 1.96, 0.26],
    [1.16, 0.58, 0.52, 0.75, 1.11, 2.2, 0.42, 0.65],
    [1.6, 1.94, 1.43, 0.73, 0.81, 0.13, 1.19, 0.62],
    [0.54, 0.86, 1.6, 1.64, 1.1, 0.25, 1, 0.22],
    [0.7, 1.32, 1.55, 1.47, 0.63, 0.34, 1, 0.87],
    [0.6, 1.05, 1.39, 1.05, 0.96, 0.78, 1.16, 0.94],
    [0.66, 0.92, 0.84, 0.86, 1.27, 1.71, 0.76, 1.1],
    [0.6, 1.1, 0.97, 1.02, 0.78, 0.77, 0.85, 1.72],
    [0.64, 0.64, 0.85, 1.47, 1.26, 0.71, 0.73, 1.18],
    [0.85, 1.44, 1.51, 1.05, 1.14, 0.37, 1.42, 0.46],
    [1.04, 0.96, 0.86, 0.89, 1.19, 1.38, 0.76, 1.21],
    [0.18, 1.25, 1.88, 0.86, 0.61, 0.26, 1.19, 0.78],
    [1.17, 1.12, 1.37, 0.99, 1.49, 0.48, 1.31, 0.36],
    [0.84, 1.53, 1.24, 1.15, 0.74, 0.28, 0.86, 1.36],
    [0.25, 1.23, 1.58, 1.04, 0.79, 0.29, 1.03, 0.92],
    [1.05, 1.44, 1.15, 0.73, 1.18, 0.24, 1.52, 0.36],
    [0.92, 1.24, 1.12, 1.82, 0.89, 0.24, 0.89, 0.59],
    [0.42, 0.68, 0.86, 1.07, 1.38, 0.91, 0.88, 1.31],
    [1.04, 1.14, 1.13, 0.84, 1.09, 0.85, 1.64, 0.92],
    [0.83, 1.02, 1.04, 1.21, 1.17, 0.98, 1.19, 1.26],
    [0.28, 0.58, 1.25, 1.31, 1.16, 0.28, 0.98, 0.85],
    [1.35, 1.13, 1.24, 0.77, 1.16, 0.32, 1.82, 0.29],
    [0.4, 0.67, 0.78, 0.83, 1.08, 1.34, 0.82, 1.56],
    [0.19, 0.32, 0.67, 1.07, 1.52, 1.12, 1.48, 0.91],
    [1.23, 1.57, 1.47, 0.72, 1.26, 0.38, 1.72, 0.52],
    [1.01, 1.14, 1.05, 0.92, 1.16, 1.18, 0.75, 1.31],
    [0.99, 0.79, 0.91, 1.08, 1.37, 1.62, 0.87, 1.09],
    [0.88, 1.23, 1.31, 1.18, 1.07, 0.49, 1.62, 0.4],
    [1.01, 0.58, 0.62, 1.02, 1.32, 1.87, 0.52, 1.14],
    [0.13, 0.68, 1.48, 1.23, 0.77, 0.27, 1.63, 1.42],
    [0.18, 0.63, 1.21, 1.7, 0.7, 0.48, 1.25, 0.69],
    [0.21, 0.52, 1.33, 2.15, 0.87, 0.45, 0.61, 0.26],
    [0.27, 0.72, 1.32, 1.37, 1.27, 0.46, 1.47, 0.74],
    [1.21, 0.98, 1.26, 0.95, 1.23, 0.99, 1.66, 0.37],
    [0.82, 0.97, 0.96, 1.05, 1.15, 1.37, 1.07, 1.54],
    [0.31, 0.65, 1.18, 1.32, 1.04, 0.74, 1.02, 1.12],
    [1.09, 1.17, 1.31, 0.86, 1.16, 0.85, 1.51, 0.37],
    [0.59, 1.04, 1.09, 0.96, 1.03, 1.04, 1.31, 1.33],
    [1.31, 1.22, 1.29, 1.15, 1.47, 0.27, 0.98, 0.42],
  ],
  xn = [
    1, 0, 1, 2, 0, 1, 2, 0, 1, 0, 0, 1, 1, 2, 0, 2, 0, 1, 2, 0, 1, 0, 0, 2, 1, 0, 1, 2, 0, 1, 1, 1,
    1, 0, 0, 2, 2, 0, 2, 0, 0, 1, 1, 0, 1, 1, 2, 2, 1, 0, 1, 1, 0, 2,
  ],
  yn = [
    1.43, 1.2, 1.04, 0.82, 1.22, 1.04, 1.01, 1.17, 1.14, 1.2, 1.27, 1.19, 1.29, 0.88, 1.02, 1.14,
    1.18, 1, 1.09, 1.26, 1.02, 1.01, 1.2, 0.81, 1.14, 1.12, 1.07, 0.99, 1.22, 1.03, 0.9, 0.94, 0.83,
    1.14, 1.11, 0.63, 0.89, 1.02, 0.58, 1.14, 1.08, 1.04, 1.08, 0.91, 0.92, 1.03, 0.82, 0.68, 0.87,
    1.14, 0.95, 1.04, 1.18, 0.89,
  ];
function K7(t, n, e) {
  return t === 44
    ? e < 16
      ? 0
      : e < 18
        ? 0.08
        : e < 22
          ? 0.36
          : 0.19
    : t === 32
      ? e < 10
        ? 0
        : e < 14
          ? 0.18
          : e < 17
            ? 0.12
            : e < 21
              ? 0.33
              : 0.06
      : t === 46
        ? e < 7
          ? 0
          : e < 11
            ? 0.11
            : e < 14
              ? 0.36
              : e < 17
                ? 0.08
                : e < 20
                  ? 0.2
                  : 0
        : t === 31
          ? e < 10
            ? 0.43
            : e < 14
              ? 0.19
              : e < 18
                ? 0.08
                : 0
          : t === 3
            ? e < 7
              ? 0
              : e < 11
                ? 0.23
                : e < 17
                  ? 0.139
                  : e < 20
                    ? 0.045
                    : 0
            : n === 0
              ? e < 9
                ? 0
                : e < 11
                  ? 0.073
                  : e < 14
                    ? 0.176
                    : e < 20
                      ? 0.245
                      : 0.14
              : n === 1
                ? e < 10
                  ? 0.63
                  : e < 11
                    ? 0.21
                    : t === 13 && e < 20
                      ? 0.078
                      : 0
                : e < 10
                  ? 0
                  : (e >= 11 && e < 14) || (e >= 17 && e < 20)
                    ? 0.32
                    : e >= 21
                      ? 0.043
                      : 0.072;
}
function r4(t, n, e, o) {
  let i = e[n][1],
    s = 0,
    r = 0,
    l = "",
    a = 0;
  for (let c of t.peers) {
    let h = c.kind === n ? 1 : e[c.kind][1] === i ? 0.62 : 0.028,
      f = h * c.quality * Math.exp(-c.d / 91);
    ((s += f),
      (r += h * c.quality * Math.exp(-c.d / 230)),
      f > a && h > 0.1 && ((l = c.name), (a = f)));
  }
  return { walk: s, delivery: r, strong: l };
}
function o6(t, n) {
  return n * t.site.visibility * (t.side.stop ? 0.94 : 1) * (t.site.parking ? 1.07 : 1);
}
function i6(t, n, e, o, i, s, r, l, a) {
  let c = t.site,
    h = o6(t, l),
    f = Math.min(1, (t.area + 12) / (i === 2 ? 65 : 36)),
    d = 0;
  for (let m = 0; m < o.g.length; m++) {
    let b = c.steps ? (m === 5 ? 0.54 : 0.92) : 1;
    d += o.g[m] * gn[n][m] * b;
  }
  let u = xn[n],
    p = Math.pow(t.side.spending, u - 1),
    g = bn(1, [h, a])[0];
  return Math.min(r * f, Math.min(o.total, d * p * s * yn[n] * K7(n, i, e)) * g);
}
var U3 = ["厨师", "后厨", "收银", "服务员"],
  p0 = ["早餐", "午餐", "午后", "晚餐"],
  k3 = [
    {
      name: "门口花篮",
      fee: 360,
      minutes: 30,
      detail: "两对花篮和一条横幅。门口更醒目，费用签单后不退。",
    },
    {
      name: "街坊试吃",
      fee: 580,
      minutes: 60,
      detail: "预订 50 份试吃和派样服务，首日要留出位置分发。",
    },
    {
      name: "首日八折",
      fee: 0,
      minutes: 15,
      detail: "开业当天前 100 笔堂食单打八折。折扣由门店承担。",
    },
    {
      name: "开业预售券",
      fee: 0,
      minutes: 60,
      detail: "每张收 29 元抵 50 元，收款立即可用。七天内未开业需原路退款。",
    },
  ],
  vn = [360, 600, 840, 1080, 1320];
function s2(t) {
  return (
    t.team ??
    (t.team = {
      serial: 0,
      owner: {
        id: 0,
        name: "老板",
        face: 2,
        role: 4,
        part: !1,
        pay: 0,
        at: t.time,
        rota: Array(7).fill(6),
        skills: [],
      },
      members: [],
      hours: vn.slice(),
      booked: [],
      promos: [],
    })
  );
}
function a6(t, n) {
  return [t, 600, 840, 1080, n];
}
function X5(t, n) {
  return t.at <= n && (!t.leaveAt || n < t.leaveAt);
}
var s6 = (t, n) => t[n + 1] - t[n];
function t3(t, n) {
  let e = 0;
  for (let d = 0; d < 7; d++) {
    let mask = dailyHours(t, d, n);
    while (mask) {
      e += 60;
      mask &= mask - 1;
    }
  }
  return e / 60;
}
function Y7(t, n, e) {
  if (e <= 0) return 0;
  let o = 7 * 1440,
    i = Math.floor(e / o),
    s = e % o,
    r = t.part ? 1440 : 2880,
    l = 0,
    a = 0;
  for (let f = 0; f < 7; f++)
    for (let mask = dailyHours(t, f, n); mask; mask &= mask - 1) {
      const hour = 31 - Math.clz32(mask & -mask);
      a += 60;
      l += Math.min(60, Math.max(0, s - f * 1440 - hour * 60));
    }
  let c = i * a + l,
    h = i * Math.max(0, a - r) + Math.max(0, l - r);
  return t.part
    ? (t.pay * (c + h * 0.5)) / 60
    : (t.pay * e) / (30 * 1440) + (h * t.pay * 1.5) / 12480;
}
function D9(t, n, e) {
  let o = t.team;
  if (!o || e <= n) return 0;
  let i = 0,
    weekLen = 7 * 1440;
  for (let s of o.members) {
    let r = Math.max(n, s.at),
      l = Math.min(e, s.leaveAt ?? e);
    if (r >= l) continue;
    let firstWeek = Math.floor(s.at / weekLen),
      wStart = Math.floor(r / weekLen);
    if (wStart > firstWeek) {
      i += Math.floor(Y7(s, o.hours, l)) - Math.floor(Y7(s, o.hours, r));
    } else {
      let cap = s.part ? 1440 : 2880,
        payRange = (from, to) => {
          let tot = 0;
          for (let wk = Math.floor(from / weekLen); wk <= Math.floor((to - 1) / weekLen); wk++) {
            let ws = wk * weekLen,
              a = Math.max(from, ws),
              b = Math.min(to, ws + weekLen),
              mins = 0;
            for (let f = 0; f < 7; f++)
              for (let mask = dailyHours(s, f, o.hours); mask; mask &= mask - 1) {
                let hr = 31 - Math.clz32(mask & -mask),
                  hs = ws + f * 1440 + hr * 60,
                  he = hs + 60;
                if (he > a && hs < b) mins += Math.min(he, b) - Math.max(hs, a);
              }
            let otMins = Math.max(0, mins - cap);
            tot += s.part
              ? (s.pay * (mins + otMins * 0.5)) / 60
              : (s.pay * (b - a)) / (30 * 1440) + (otMins * s.pay * 1.5) / 12480;
          }
          return tot;
        };
      i += Math.floor(payRange(s.at, l)) - Math.floor(payRange(s.at, r));
    }
  }
  return i;
}
function a4(t, n) {
  return Math.round((Y7(t, n, 7 * 1440) * 30) / 7);
}
function M3(t) {
  let n = s2(t);
  return [n.owner, ...n.members.filter((e) => !e.leaveAt || e.leaveAt > t.time)];
}
function l4(t, n, e) {
  t.id &&
    (t3(t, n) > (t.part ? 32 : 56)
      ? (t.leaveAt ?? (t.leaveAt = Math.max(e, t.at) + 1440 * 3))
      : delete t.leaveAt);
}
function N9(t) {
  autoWeek(t, ...shopWorkWindow(s2(t)));
}
var F9 = "陈周林黄许何魏徐郑张杨沈马高梁冯金孙刘田",
  j9 = [
    "小满",
    "月华",
    "安安",
    "知远",
    "俊文",
    "秋菊",
    "桂英",
    "明朗",
    "小磊",
    "大成",
    "阿珍",
    "小蓉",
    "宇杰",
    "清河",
    "竹青",
    "阿敏",
    "浩宇",
  ];
function O9(t) {
  return {
    name: F9[t % F9.length] + j9[Math.floor(t / 7) % j9.length],
    face: Math.floor(t / 11) % 4,
  };
}
function B9(t, n, e, o) {
  let i = s2(t),
    s = i.candidates ?? (i.candidates = {});
  if (i.ad) {
    let c = i.ad.inbox[0];
    (c &&
      i.ad.until > t.time &&
      (s[[t.mapId, c.role, +c.part, c.role < 2 ? (c.skills[0] ?? o) : 0].join("/")] = i.ad),
      delete i.ad);
  }
  let r = [t.mapId, n, +e, n < 2 ? o : 0, counterOnly(shopKinds(t)) ? "吧台" : "常规"].join("/");
  for (let [c, h] of Object.entries(s)) h.until <= t.time && delete s[c];
  if (s[r]) return s[r];
  let l = ++i.serial,
    a = [];
  for (let c = 0; c < 3; c++) {
    let h = l * 10 + c,
      f = (Math.imul(t.seed + 13, 391) + Math.imul(h + 37, 937) + n * 19) >>> 0,
      d = 1 + ((f + 3 * c) % 9),
      u = t.mapId === 9 ? 0.78 : t.mapId === 8 || t.mapId === 2 ? 1.12 : 1,
      p = e
        ? Math.max(14, Math.round(((isBarKind(o) && n === 0 ? 23 : [30, 22, 19, 20][n]) + d) * u))
        : 100 * Math.round(((isBarKind(o) && n === 0 ? 38 : [48, 36, 33, 34][n]) + d * 2) * u),
      g = p - (e ? 1 : 100) * (1 + (f % 4)),
      m = n === 0 ? [o] : n === 1 && c === 1 ? [o] : [],
      b = t.venture?.dishes.find((y) => y !== o);
    (n === 0 && d >= 6 && b !== void 0 && m.push(b),
      a.push({
        id: h,
        ...O9(f),
        role: n,
        part: e,
        ask: p,
        floor: g,
        years: d,
        skills: m,
        wait: [0, 240, 1440][c],
        attempts: 0,
      }));
  }
  return (s[r] = { inbox: a, until: t.time + 1440 });
}
function l6(t) {
  let n = s2(t);
  return (t.venture?.dishes ?? []).filter(
    (e) => t.venture?.skills[e]?.retainer && !n.booked.includes(e),
  );
}
function H9(t, n) {
  let e = s2(t);
  return (
    (n.rota = Array.from({ length: 7 }, (o, i) => (i === 6 ? 0 : n.part ? 2 : 3))),
    e.members.push(n),
    l4(n, e.hours, t.time),
    n
  );
}
function W9(t, n) {
  let e = s2(t);
  if (!l6(t).includes(n)) return;
  let o = t.venture.skills[n].retainer;
  return (
    e.booked.push(n),
    H9(t, {
      id: -(n + 1),
      ...O9(n * 83 + 17),
      role: 0,
      dept: n,
      part: !1,
      pay: o,
      at: t.time,
      skills: [n],
      rota: [],
    })
  );
}
function q9(t, n, e) {
  let o = s2(t),
    i = Object.values(o.candidates ?? {}).find((s) => s.inbox.includes(n));
  if (!(!i || t.time >= i.until || !i.inbox.includes(n) || !Number.isInteger(e) || e < 1)) {
    if (e < n.floor) {
      (n.attempts++, n.attempts >= 2 && (i.inbox = i.inbox.filter((s) => s !== n)));
      return;
    }
    return (
      (i.inbox = i.inbox.filter((s) => s !== n)),
      H9(t, {
        id: n.id,
        name: n.name,
        face: n.face,
        role: n.role,
        part: n.part,
        pay: e,
        at: t.time + n.wait,
        rota: [],
        skills: n.skills.slice(),
        frontDuties: counterOnly(shopKinds(t)) || n.role >= 2 ? 3 : 0,
      })
    );
  }
}
function r6(t) {
  return t.mapId + "/" + t.local?.networkId + "/" + t.contractRecord?.at;
}
function $7(t, n) {
  let e = n.kinds.length ? n.kinds : (t.venture?.dishes ?? []);
  return Array.from(new Set(e.map((o) => o % 3))).sort();
}
function c6(t, n) {
  let e = t.team?.permit;
  return !!e && e.lease === r6(t) && $7(t, n).every((o) => e.scope.includes(o));
}
function U9(t, n) {
  let e = s2(t);
  if (!t.sign || !$7(t, n).length || c6(t, n)) return !1;
  let o = e.permit?.lease === r6(t);
  return (
    (e.permit = {
      lease: r6(t),
      scope: Array.from(new Set([...(o ? e.permit.scope : []), ...$7(t, n)])),
      readyAt: t.time + 360,
    }),
    !0
  );
}
function K9(t, n) {
  let e = t.venture?.active;
  return [
    r6(t),
    e?.at,
    e?.brand.id,
    n.style,
    n.seats,
    n.listed,
    ...n.kinds.slice().sort((o, i) => o - i),
  ].join("/");
}
function h6(t, n) {
  let e = t.venture?.active;
  if (!e) return "";
  if (!e.site || e.site.unit !== t.local?.networkId || e.city !== t.mapId)
    return "请先完成加盟审铺与交付";
  if (!n.built || !n.listed) return "总部验收需要完工并上架餐品";
  if (e.violations.length) return "总部验收前需撤下违规品项并整改";
  let o = t.team?.approval;
  return !o || o.key !== K9(t, n)
    ? "待提交总部开业验收"
    : o.readyAt > t.time
      ? "总部开业验收中"
      : "";
}
function Y9(t, n) {
  return h6(t, n) !== "待提交总部开业验收"
    ? !1
    : ((s2(t).approval = {
        key: K9(t, n),
        readyAt: t.time + (t.venture?.active?.coached ? 60 : 180),
      }),
      !0);
}
function U2(t) {
  let n = t.team?.presale;
  return n && !n.cancelled ? n.count * 29 : 0;
}
function p5(t) {
  let n = t.team?.presale;
  return n && !n.cancelled ? n.count * 50 : 0;
}
function G7(t, n) {
  return Math.min(
    60,
    12 +
      n.style * 2 +
      Math.min(12, n.listed) +
      Math.floor(n.seats / 3) +
      (t.venture?.active?.site ? 8 : 0) +
      (t.seed % 9),
  );
}
function canPlanOpening(s) {
  return !s.openingRecord && !s.ops?.active && s.done !== "正式开业";
}
function $9(t, n, e) {
  if (!canPlanOpening(t)) return false;
  let o = s2(t);
  return !t.sign || !k3[e] || o.promos.includes(e) || (e === 3 && o.presale)
    ? !1
    : (e === 3 && ((o.presale = { count: G7(t, n), until: t.time + 1440 * 7 }), (t.cash += U2(t))),
      o.promos.push(e),
      !0);
}
function G9(t, n) {
  if (!canPlanOpening(t)) return false;
  let e = s2(t);
  if (!e.promos.includes(n)) return !1;
  if (n === 3 && e.presale) {
    if (t.cash < U2(t)) return !1;
    ((t.cash -= U2(t)), (e.presale.cancelled = !0));
  }
  return ((e.promos = e.promos.filter((o) => o !== n)), !0);
}
function b0(t, n) {
  let e = s2(t),
    o = [],
    i = [],
    s = [],
    r = M3(t),
    l = r.filter((w) => X5(w, t.time)),
    a = l.filter((w) => w.rota.some(Boolean)),
    c = a.map((w) => w.name),
    h = staffedSkills(t, a),
    f = r.reduce((w, k) => w + a4(k, e.hours), 0),
    d = e.promos.map((w) => k3[w].name),
    u = "未申办";
  c6(t, n)
    ? e.permit.readyAt > t.time
      ? ((u = "材料审核中"), o.push("证照尚在审核"), s.push(e.permit.readyAt))
      : n.built
        ? (u = "已核发")
        : ((u = "登记完成，待完工核发"), o.push("完工后核发经营许可"))
    : ((u = e.permit ? "经营范围待增补" : "未申办"), o.push("请联办营业登记和经营许可"));
  let p = h6(t, n);
  p && (o.push(p), p === "总部开业验收中" && e.approval && s.push(e.approval.readyAt));
  let g = Math.floor(t.time / 1440) % 7,
    m = t.time % 1440,
    b = p0.findIndex((w, k) => m >= e.hours[k] && m < e.hours[k + 1]);
  (c.length
    ? b === -1
      ? i.push("现在不在租约营业时段，留意开门时间")
      : a.some((w) => dailyHours(w, g, e.hours) & (1 << Math.floor(m / 60))) ||
        i.push("当前时段没有排班，开业后注意到岗")
    : i.push("还没有安排人手"),
    t3(e.owner, e.hours) > 60 && i.push("老板顶岗超过每周 60 小时"),
    a.length === 1 && n.seats > 10 && i.push("一个人要兼顾出餐和前厅"));
  let x = new Set(),
    gaps = new Set();
  if (e.window) {
    const [ws, we2] = shopWorkWindow(e),
      winHours = hourList(ws, we2);
    for (let day = 0; day < 7; day++) {
      for (const hour of winHours) {
        const dIdx = (day + (hour < ws ? 1 : 0)) % 7;
        const note = serviceCoverage(t, a, dIdx, 0, n.kinds, hour);
        if (note === "空班") x.add("营业时段");
        else if (note !== "齐") gaps.add(note);
      }
    }
  } else {
    let y = new Set(
      (n.kinds.length ? n.kinds : [t.kind]).flatMap((w) =>
        w % 3 === 1 ? [0] : w % 3 === 2 ? [1, 3] : [2],
      ),
    );
    for (const shift of y)
      for (let hour = e.hours[shift] / 60; hour < e.hours[shift + 1] / 60; hour++) {
        for (let day = 0; day < 7; day++) {
          const note = serviceCoverage(t, a, day, shift, n.kinds, hour);
          if (note === "空班") x.add(p0[shift]);
          else if (note !== "齐") gaps.add(note);
        }
      }
  }
  if (x.size) i.push([...x].join("、") + "有空班");
  if (gaps.size) i.push("部分小时" + [...gaps].join("、") + "，可安排兼岗或排班");
  for (let w of r)
    (w.at > t.time && (s.push(w.at), i.push(w.name + "还未到岗")),
      w.leaveAt && (i.push(w.name + "排班过长，准备离职"), s.push(w.leaveAt)),
      !w.rota.some(Boolean) && w.id && i.push(w.name + "未排班"));
  let v = e.presale;
  return (
    canPlanOpening(t) && v &&
      !v.cancelled &&
      (v.until <= t.time
        ? o.push("预售逾期，请先办理退款")
        : (s.push(v.until), i.push("预售待核销 " + p5(t) + " 元"))),
    canPlanOpening(t) && e.promos.includes(1) && n.ready === 0 && i.push("试吃活动尚无可做餐品"),
    canPlanOpening(t) && e.promos.includes(2) && v && !v.cancelled && i.push("预售券可叠加首日八折"),
    {
      hired: l.filter((w) => !!w.id).length,
      people: c,
      skilled: h,
      monthly: f,
      campaigns: d,
      permit: u,
      blocked: o,
      warnings: i,
      next: s.length ? Math.min(...s) : 0,
    }
  );
}
function _9(t) {
  let n = t.team;
  if (!n) return "老板自行照看，尚未招聘";
  let o = M3(t)
      .filter((s) => s.id || s.rota.some(Boolean))
      .map(
        (s) =>
          s.name +
          " \xB7 " +
          dutyName(t, s) +
          (s.id && frontDuties(t, s) ? " · " + frontLabels[frontDuties(t, s)] : "") +
          (s.id ? " " + s.pay + (s.part ? "元/时" : "元/月") : "") +
          " \xB7 周" +
          t3(s, n.hours) +
          "小时" +
          (X5(s, t.time) ? "" : "（待到岗）"),
      ),
    i = n.promos.map((s) => k3[s].name).join("、");
  return [
    ...o.slice(0, 6),
    ...(o.length > 6 ? ["另有 " + (o.length - 6) + " 人"] : []),
    ...(canPlanOpening(t) ? ["开业活动 · " + (i || "未安排")] : []),
    ...(p5(t) ? ["已收预售 " + U2(t) + " 元，待核销 " + p5(t) + " 元"] : []),
  ].join(`
`);
}
function wn(t) {
  let n = new Set();
  for (let [e, o] of t.places) if (o === "home") for (let i of t.estates[e]?.retail ?? []) n.add(i);
  return t.strips.flatMap((e, o) => {
    let i = t.avenues[e[3]][1],
      s = n.has(o);
    return e[9].map(([r, l, a]) => ({
      road: i,
      home: s,
      width: l - r,
      front: e[4] + a - i / 2,
      zone: e[6],
    }));
  });
}
var J9 = new WeakMap();
function e2(t, n, e, o) {
  let i = S2(t, o).plan,
    s = i2[i],
    r = J9.get(s);
  r || ((r = wn(s)), J9.set(s, r));
  let {
      road: l,
      home: a,
      width: c,
      front: h,
      zone: f,
    } = r[n] ?? { road: 10, home: !1, width: 5, front: 3, zone: "local" },
    d = n * 13 + i * 41 + e,
    u = e < 26 || d % 7 === 0 ? 0 : a || d % 3 === 0 ? 1 : 2,
    p = t * 439 + n * 71 + e * 17,
    g = (E, O) =>
      ((Math.imul(t + 37, 127 + E * 56) +
        Math.imul(n + 19, 79 + E * 91) +
        Math.round(e * 13 + l * 5 + i * 37) +
        E * 157) >>>
        0) %
      O,
    m = !a && e >= 42 && f !== "bazaar" && g(1, 9) === 0 ? 2 : 1,
    b = (27 + g(2, 9) + (f === "new" ? 6 : 0) + (e > 60 ? 3 : 0) - (m === 2 ? 2 : 0)) / 10,
    y =
      d % 5 === 1 || d % 5 === 2
        ? "上下水齐全"
        : ["上下水齐全", "上下水齐全", "上下水齐全", "有上水，需接排水", "需接上下水"][g(3, 5)],
    x = (e >= 65 ? 18 : e >= 35 ? 12 : 8) + g(4, 5) * 4 + (f === "new" ? 6 : 0),
    v = u === 2 && i !== 6 && g(5, 5) !== 0,
    w = f === "bazaar" ? 300 : a ? 420 : [300, 360, 360, 420, 480][g(6, 5)],
    k = a ? 1260 : f === "bazaar" ? 1200 : [1260, 1320, 1380, 1440][g(7, 4)],
    M = p % 6 === 0 && m === 1 ? Math.max(0, Math.floor((c - 1.2) * Math.min(2.5, h - 2.5))) : 0,
    T =
      a || f === "new" || g(8, 4) === 0
        ? Math.ceil((e * (a ? 4 : f === "new" ? 6 : l >= 16 ? 3 : 2)) / 10) * 10
        : 0;
  const venue = venueSpec(o, n, e);
  if (venue) {
    m = venue.floor;
    if (e >= largeMinArea || venue.mall) { u = 2; v = !venue.mall; x = Math.max(36,x); }
    if (venue.mall) { w = 600; k = 1320; T = Math.ceil(e*9/10)*10; }
    if (m > 1 || venue.duplex || venue.mall) M = 0;
  }
  return {
    duplex:!!venue?.duplex,
    floor: m,
    height: b,
    water: y,
    power: x,
    fire: v,
    open: w,
    close: k,
    outdoor: M,
    management: T,
    level: u,
  };
}
var kn = new Set([2, 7, 8, 10, 17, 22, 23, 28, 34, 35, 38, 44, 49, 50]);
function x0(t, n) {
  return t.level === 2 || n % 3 === 0 || (t.level === 1 && !kn.has(n));
}
var g0 = (t) => "\xA5" + t.toLocaleString("en-US"),
  V9 = (t) => String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"),
  y0 = (t) => V9(t.open) + "\u2013" + V9(t.close),
  v0 = (t) => (t.outdoor ? "可外摆 " + t.outdoor + " ㎡" : "不可外摆"),
  c4 = (t) =>
    t.management ? "物业费另收 " + g0(t.management) + "/月，按月后付" : "物业费已含在房租内";
function f6(t) {
  return (
    (t.duplex ? "1–2" : t.floor) +
    " 层 \xB7 层高 " +
    t.height.toFixed(1) +
    " 米 \xB7 " +
    t.water +
    " \xB7 电力 " +
    t.power +
    ` kW
` +
    (t.fire ? "允许明火" : "禁用明火") +
    " \xB7 营业 " +
    y0(t) +
    " \xB7 " +
    v0(t)
  );
}
var Mn = [
    10, 14, 27, 12, 15, 21, 8, 18, 24, 8, 10, 18, 12, 24, 16, 10, 14, 23, 8, 9, 18, 10, 19, 26, 12,
    16, 21, 9, 11, 19, 12, 12, 19, 9, 17, 42, 9, 14, 35, 8, 16, 18, 10, 16, 26, 9, 11, 39, 14, 12,
    25, 13, 17, 26,
  ],
  Sn = new Set([
    1, 2, 4, 5, 7, 8, 10, 11, 14, 16, 17, 20, 22, 23, 25, 26, 28, 29, 32, 34, 35, 37, 38, 40, 41,
    43, 44, 47, 49, 50, 52,
  ]);
function e3(t, n) {
  let e = Sn.has(n),
    o = !t.fire && e,
    i = (Mn[n] ?? 10) + (o ? 5 : 0),
    s = Math.max(0, i - t.power) * 240,
    r = t.water === "需接上下水" ? 4200 : t.water === "上下水齐全" ? 0 : 2500,
    l = r + (r && t.floor === 2 ? 900 : 0),
    a = e && t.height < 3 ? 1200 : 0,
    c = o ? 1800 : 0;
  return { need: i, wiring: s, water: l, heat: c, hood: a, total: s + l + c + a };
}
function u6(t, n) {
  return e3(t, n).total;
}
function d6(t, n) {
  let e = e3(t, n),
    o = [
      e.water
        ? (t.floor === 2 ? "二楼接管，" : "") +
          (t.water === "需接上下水" ? "接上下水" : "接排水") +
          " " +
          g0(e.water)
        : "",
      e.heat ? "禁用明火，改电热设备 " + g0(e.heat) : "",
      e.wiring ? "专线扩至 " + e.need + " kW " + g0(e.wiring) : "",
      e.hood ? "层高不足 3 米，装薄型集气罩 " + g0(e.hood) : "",
    ].filter(Boolean);
  return e.total
    ? o.join("，") + (o.length > 1 ? "，合计 " + g0(e.total) : "")
    : "现有条件够用，无需额外整改";
}
var b5 = 10,
  f4 = 300,
  J7 = 1440,
  m6 = (J7 - f4) / b5,
  Pn = [
    ["早间", f4, 600],
    ["午间", 600, 840],
    ["下午", 840, 1020],
    ["晚间", 1020, J7],
  ],
  In = (t) => (t < 600 ? 0 : t < 840 ? 1 : t < 1020 ? 2 : 3),
  w0;
function Cn(t, n, e) {
  if (w0 && w0.side === t.side && w0.first === n && w0.days === e) return w0.rows;
  let o = [];
  for (let i = n; i < n + e; i++)
    for (let s = f4 + b5 / 2; s < J7; s += b5) o.push(w3(t, i * 1440 + s));
  return ((w0 = { side: t.side, first: n, days: e, rows: o }), o);
}
var Z9 = new WeakMap();
function Tn(t) {
  let n = i2[S2(t.seed, t.mapId).plan],
    e = Z9.get(n);
  return (e || ((e = n.strips.flatMap((o) => o[9].map((i) => W7(i[5])))), Z9.set(n, e)), e);
}
function Q9(t, n, e, o, i) {
  let [, s, , , , r] = n[e],
    l = e2(t.seed, o, i, t.mapId),
    a = Math.min(1, (i + 12) / (s === 2 ? 65 : 36)),
    c =
      Math.max(0, Math.floor((i - [11, 13, 18][s]) / [3, 2.7, 2.15][s])) +
      Math.floor(l.outdoor / 2),
    h = Math.floor(
      r * a * (s === 1 && e !== 13 ? 3.6 : s === 2 ? 5.8 : 7.4) * Math.min(1, 0.7 + i / 180),
    ),
    f =
      s === 2
        ? e === 17
          ? 0.38
          : 0.58
        : s === 1
          ? e === 1 || e === 16
            ? 0.32
            : 0.12
          : e === 3 || e === 15
            ? 0.42
            : 0.14,
    d = Array.from({ length: m6 }, (u, p) => {
      let g = f4 + p * b5,
        m = Math.max(g, l.open),
        b = Math.min(g + b5, l.close);
      if (!(m >= b || !K7(e, s, (m + b) / 120)))
        return { minutes: b - m, after: Math.min(12, l.close - b) };
    });
  for (let u = m6 - 1; u >= 0; u--) {
    let p = d[u],
      g = d[u + 1];
    p && (p.after = g ? Math.min(p.after, g.minutes + g.after) : 0);
  }
  return {
    seats: c,
    stock: h,
    slots: d,
    dineShare: f,
    perMinute: (r * a) / 60,
    patience: [5, 3, 7][s],
    tables: new Float64Array(s === 2 ? 3 : 2),
    seated: 0,
    remaining: h,
    pending: 0,
    spare: 0,
  };
}
function X9(t) {
  (t.tables.fill(0), (t.remaining = t.stock), (t.pending = t.seated = t.spare = 0));
}
function _7(t, n, e, o) {
  let i = t.slots[n],
    s = n % t.tables.length;
  t.seated -= t.tables[s];
  let r = Math.min(e * t.dineShare, Math.max(0, t.seats - t.seated)),
    l = e * (1 - t.dineShare),
    a = Math.max(0, e * t.dineShare - r),
    c = r + l + o,
    h = Math.min(t.remaining, c),
    f = c - h,
    d = i.minutes * t.perMinute,
    u = d - t.pending,
    p = Math.max(0, u + i.after * t.perMinute),
    g = Math.min(h, p),
    m = h - g,
    b = Math.min(i.after, Math.max(0, (t.pending + g - d) / t.perMinute)),
    x = Math.min(g, Math.max(0, b - t.patience) * t.perMinute) * 0.75,
    v = g - x,
    w = c ? v / c : 0,
    k = r * w,
    M = l * w,
    P = o * w;
  return (
    (t.pending = Math.max(0, t.pending + v - d)),
    (t.remaining = Math.max(0, t.remaining - v)),
    (t.tables[s] = k),
    (t.seated += k),
    (t.spare = Math.min(
      t.remaining,
      Math.max(0, u - v),
      Math.max(0, t.seats - t.seated) / t.dineShare,
    )),
    {
      dineIn: k,
      takeout: M,
      delivery: P,
      seatLost: a,
      soldOut: f,
      capacityLost: m,
      queueLost: x,
      wait: b,
      overflow: c ? ((m + x) * (r + l)) / c : 0,
    }
  );
}
function tt(t, n, e) {
  let o = Math.min(t.spare, e);
  return (
    (t.spare -= o),
    (t.remaining -= o),
    (t.seated += o * t.dineShare),
    (t.tables[n % t.tables.length] += o * t.dineShare),
    o
  );
}
function An(t, n) {
  if (t === 1) return n < 600 ? 0.85 / 24 : n < 660 ? 0.15 / 6 : 0;
  let e = t === 2 ? 600 : 540;
  return n < e
    ? 0
    : n < 660
      ? (0.2 * b5) / (660 - e)
      : n < 840
        ? 0.5 / 18
        : n >= 1020 && n < 1200
          ? 0.3 / 18
          : 0;
}
function Rn(t, n, e, o, i) {
  let [, s, , , r] = e[n],
    l = o6(t, 1),
    a = l > 0 ? (i6(t, n, o, i, s, r, 1 / 0, 1, 0) * (1 + l)) / l : 0,
    c = i.total || 1,
    h = s === 1 ? 0.72 : s === 2 && ((o >= 11 && o < 14) || (o >= 17 && o < 20)) ? 1 : 0,
    f = (h * (0.24 * i.g[3] + 0.19 * i.g[7] + 0.12 * i.g[4])) / c,
    d = (h * (0.62 * i.school + 0.49 * i.g[7] + 0.15 * i.g[3])) / c;
  return { demand: (Math.min(i.total, a) * b5) / 60, packed: f, canteen: d, outside: 1 + f + d };
}
var i5 = (t) => t.reduce((n, e) => n + e, 0);
function h4(t, n = Math.round(i5(t))) {
  let e = i5(t);
  if (!e || !n) return t.map(() => 0);
  let o = t.map((r) => (r * n) / e),
    i = o.map(Math.floor),
    s = t.map((r, l) => l).sort((r, l) => o[l] - i[l] - (o[r] - i[r]));
  for (let r = n - i5(i); r > 0; r--) i[s[r - 1]]++;
  return i;
}
function et(t, n, e, o, i, s) {
  let r = t.local,
    l = r.networkId,
    [, a, , , c] = e[n],
    h = Q9(t, e, n, l, r.area),
    f = r4(r, n, e, i * 1440),
    d = Tn(t),
    u = r.peers
      .filter((U) => e[U.kind][1] === a)
      .map((U) => ({
        ...r4({ ...r, peers: [U] }, n, e, i * 1440),
        name: U.name,
        shop: Q9(t, e, U.kind, U.id, d[U.id] ?? r.area),
        distanceWeight: Math.exp(-U.d / 91),
        weight: 0,
        online: 0,
        sent: 0,
        received: 0,
      })),
    p = Math.max(0, f.walk - i5(u.map((U) => U.walk))),
    g = Math.max(0, f.delivery - i5(u.map((U) => U.delivery))),
    m = o6(r, o),
    b = o * c,
    y = Cn(r, i, s),
    x = Pn.map(([U, t1, n1]) => ({
      label: U,
      start: t1,
      end: n1,
      pass: 0,
      browsing: 0,
      dineIn: 0,
      takeout: 0,
      delivery: 0,
      walkLost: 0,
      deliveryLost: 0,
    })),
    v = 0,
    w = 0,
    k = 0,
    M = 0,
    P = 0,
    T = 0,
    E = 0,
    O = 0,
    z = 0,
    Z = 0,
    V = 0,
    _ = 0;
  for (let U = 0; U < s; U++) {
    X9(h);
    for (let s1 of u) X9(s1.shop);
    let t1 = (i + U) * 1440,
      n1 = x2(t1).workday ? 1 : 0.12,
      i1 =
        t.homes * t.occupied * 2.65 * 0.078 +
        r.sources.reduce((s1, c1) => s1 + (c1.type === "office" ? c1.pop * 0.081 * n1 : 0), 0);
    for (let s1 = 0; s1 < m6; s1++) {
      let c1 = f4 + s1 * b5 + b5 / 2,
        x1 = t1 + c1,
        S1 = h.slots[s1],
        b1 = y[U * m6 + s1],
        d1 = x[In(c1)];
      if (((d1.pass += (b1.total * b5) / 60), !S1 && !u.some((J1) => J1.shop.slots[s1]))) continue;
      let { demand: z1, packed: w1, canteen: N1, outside: R1 } = Rn(r, n, e, c1 / 60, b1),
        I1 = G4(t.seed, t.mapId, x1),
        C1 = I9(t.seed, t.mapId, x1, r.position[0], r.position[1]),
        P1 = i1 * [0.73, 0.35, 1.18][a] * An(a, c1) * I1.delivery * C1,
        O1 = (S1?.minutes ?? 0) / b5,
        V1 = 0,
        Y1 = 0;
      for (let J1 of u) {
        let G5 = (J1.shop.slots[s1]?.minutes ?? 0) / b5;
        ((J1.weight = J1.walk * G5),
          (J1.online = J1.delivery * G5),
          (V1 += J1.weight),
          (Y1 += J1.online));
      }
      let B1 = R1 + p,
        g2 = z1 / (B1 + V1 + m * O1),
        N5 = P1 / (2 + g + Y1 + b * O1);
      if (!S1) {
        for (let J1 of u) J1.weight && _7(J1.shop, s1, g2 * J1.weight, N5 * J1.online);
        continue;
      }
      let S5 = g2 * m * O1,
        O5 = N5 * b * O1;
      ((T += g2 * w1), (E += g2 * N1), (d1.browsing += (g2 * m * O1) / (1 + m)));
      let $5 = Math.min(O5, h.perMinute * S1.minutes * I1.deliverySpeed),
        W1 = _7(h, s1, S5, $5),
        J2 = W1.dineIn + W1.takeout;
      ((d1.dineIn += W1.dineIn),
        (d1.takeout += W1.takeout),
        (d1.delivery += W1.delivery),
        (d1.walkLost += Math.max(0, S5 - J2)),
        (d1.deliveryLost += Math.max(0, O5 - W1.delivery)),
        (M += W1.seatLost),
        (v += W1.soldOut),
        (k += W1.queueLost),
        (w += W1.capacityLost + (O5 - $5)),
        (P = Math.max(P, W1.wait)),
        (O += Math.max(0, Math.min(h.perMinute * S1.minutes, (z1 * m * O1) / (B1 + m * O1)) - S5)));
      for (let J1 of u) {
        if (!J1.weight) continue;
        let G5 = _7(J1.shop, s1, g2 * J1.weight, N5 * J1.online);
        z += G5.dineIn + G5.takeout;
        let B5 = tt(h, s1, (G5.overflow * J1.distanceWeight * m) / (1 + m)),
          j3 = tt(J1.shop, s1, (W1.overflow * J1.weight) / (0.5 + V1));
        ((J1.sent += B5),
          (J1.received += j3),
          (z += j3),
          (_ += B5),
          (V += j3),
          (d1.dineIn += B5 * h.dineShare),
          (d1.takeout += B5 * (1 - h.dineShare)),
          (Z += Math.min(J1.shop.spare, (J2 * J1.weight) / (B1 + V1))));
      }
    }
  }
  let J = (U) => Math.round(U / s),
    C = (U) => h4(x.map((t1) => t1[U] / s)),
    S = h4(x.flatMap((U) => [U.dineIn / s, U.takeout / s])),
    R = x.map((U) => U.delivery / s),
    B = h4(R, Math.min(h.stock - i5(S), Math.round(i5(R)))),
    L = C("walkLost"),
    G = C("deliveryLost"),
    $ = C("browsing"),
    Q = x.map((U, t1) => {
      let n1 = S[2 * t1],
        i1 = S[2 * t1 + 1],
        s1 = n1 + i1,
        c1 = s1 + L[t1],
        x1 = c1 + $[t1];
      return {
        label: U.label,
        start: U.start,
        end: U.end,
        pass: Math.round(U.pass / s),
        stopped: x1,
        entered: c1,
        dineIn: n1,
        takeout: i1,
        counter: s1,
        delivery: B[t1],
        orders: s1 + B[t1],
        walkLost: L[t1],
        deliveryLost: G[t1],
      };
    }),
    e1 = (U) => i5(Q.map((t1) => t1[U])),
    o1 = J(i5(x.map((U) => U.pass))),
    a1 = h4(
      x.map((U, t1) => Math.max(0, U.pass / s - Q[t1].stopped)),
      o1 - e1("stopped"),
    );
  Q.forEach((U, t1) => (U.pass = U.stopped + a1[t1]));
  let h1 = i5(S),
    m1 = i5(B),
    M1 = i5(L),
    u1 = i5(G),
    [F, I, A, j] = h4([k, M, v, w], M1 + u1),
    N = Math.min(h1, J(Z)),
    W = (U) =>
      u.reduce((t1, n1) => (n1[U] > t1[U] ? n1 : t1), { name: "", sent: 0, received: 0 }).name,
    H = Math.min(h1, J(_)),
    Y = Math.min(M1, J(V));
  return {
    periods: Q,
    days: s,
    pass: o1,
    stopped: e1("stopped"),
    entered: e1("entered"),
    dineIn: e1("dineIn"),
    takeout: e1("takeout"),
    counter: h1,
    delivery: m1,
    orders: h1 + m1,
    walkLost: M1,
    deliveryLost: u1,
    queueLost: F,
    seatLost: I,
    soldOut: A,
    capacityLost: j,
    peakWait: Math.ceil(P),
    seats: h.seats,
    stock: h.stock,
    hourlyCapacity: Math.round(h.perMinute * 60),
    packedMeal: J(T),
    canteen: J(E),
    fromPeers: H,
    toPeers: Y,
    fromPeer: H ? W("sent") : "",
    toPeer: Y ? W("received") : "",
    lost: J(O),
    strong: f.strong,
    sharedAfter: J(z),
    sharedBefore: J(z) + N,
    diverted: N,
    converted: h1 - N,
  };
}
function nt(t) {
  let n = Math.round(t.price * 100) - Math.round(t.cost * 100),
    e = t.labour + t.rent + t.other,
    o = n > 0 ? Math.ceil((e * 100) / (30 * n)) : null,
    i = Math.round(30 * n * t.orders - e * 100) / 100,
    s = i > 0 ? Math.ceil((t.capital / i) * 10) / 10 : null;
  return { margin: n / 100, profit: i, threshold: o, months: s, fixed: e };
}
function u4(t, n, e) {
  if (t.local)
    return {
      at: e,
      lot: t.local.id,
      unit: t.local.networkId,
      title: t.local.title,
      rate: t.rent,
      powerRate: Number(n.power),
      waterRate: Number(n.water),
      years: t.years,
      months: n.months,
      deposit: n.deposit * t.rent,
      rentPaid: n.months * t.rent,
      fee: n.fee,
      inventory: n.inventory,
      held: n.held,
      charged: n.total,
      management: n.management,
      rise: n.rise,
    };
}
function d4(t, n) {
  return [
    t.mapId,
    t.local?.networkId,
    t.rent,
    t.years,
    n.deposit,
    n.months,
    n.fee,
    n.inventory,
    n.management,
    n.rise,
    t.market?.shops[t.local.networkId]?.since,
  ].join("/");
}
function V7(t, n) {
  let e = Math.min(t.years * 360, 1 + Math.floor(Math.max(n - t.at, 0) / 1440)),
    o = 0;
  for (let r = 0; r < t.years && e > 360 * r; r++)
    o += Math.round((Math.min(e - 360 * r, 360) * t.rate * (1 + t.rise / 100) ** r) / 30);
  let i = Math.round((t.management * e) / 30),
    s = t.deposit + t.fee + t.inventory + o + i;
  return { days: e, rentUsed: o, service: i, loss: s, refund: t.held + t.charged - s };
}
function Z7(t, n) {
  let e = V7(n, t.time),
    o = t.leaseExtras || 0,
    i = U2(t);
  return { ...e, extra: o, presale: i, refund: e.refund + o - i };
}
function ot(t, n) {
  if (
    !t.sign ||
    t.done ||
    t.contractRecord !== n ||
    n.lot !== t.local?.id ||
    n.unit !== t.local.networkId
  )
    return;
  let e = Z7(t, n),
    salvage = 0;
  if (t.room?.owned) {
    for (let [id, cnt] of Object.entries(t.room.owned)) {
      if (cnt >= 1 && !["wall", "water", "power", "door"].includes(id))
        salvage += Math.round(l2(id)[3] * 0.45) * Math.floor(cnt);
    }
  }
  let unpaid = X2(t),
    netDelta = e.refund + salvage - unpaid;
  if (t.cash + netDelta < 0) return;
  ((t.cash += netDelta),
    (t.leaseExtras = 0),
    (t.room = void 0),
    (t.team = void 0),
    (t.provisions = void 0),
    (t.sign = !1),
    (t.contractRecord = void 0));
  let o = t.venture?.active;
  o || (t.kind = 0);
  q1(
    t,
    "退租/" + n.unit + "/" + t.time,
    n.title + " \xB7 退租结算",
    "退租净收回 " + K(e.refund) + (salvage ? "，自购设备折价回收 " + K(salvage) : "") + (unpaid ? "，结清货款 " + K(unpaid) : ""),
    -netDelta,
  );
  o?.site &&
    o.site.unit === n.unit &&
    ((o.priorSites ?? (o.priorSites = [])).push(o.site), (o.site = void 0));
  let i = n.lot;
  for (let c of t.folders.find((h) => h.lot === i)?.entries ?? [])
    c.key &&
      !c.memo &&
      !c.rows &&
      !c.key.startsWith("旧/") &&
      ((c.key = "旧/" + c.at + "/" + c.key), (c.rating = "上次挂牌"));
  let s = t.market?.shops[n.unit];
  if (s) {
    ((s.phase = "empty"), (s.since = t.time), (s.next = 0), delete s.sale);
    let c = "退租后重新挂牌";
    (s.history.unshift(c),
      (s.history.length = Math.min(5, s.history.length)),
      t.market.events.unshift(n.title + " \xB7 " + c),
      (t.market.events.length = Math.min(30, t.market.events.length)),
      delete t.market.losses[n.unit]);
  }
  ((t.deadlines[i] = t.time + 3 * 1440),
    delete t.fees[i],
    delete t.leases[i],
    delete t.deals[i],
    (t.rent = 0),
    (t.years = 3),
    (t.hold = null));
  let { extra: r, presale: l, ...a } = e;
  return a;
}
var D1 = [
    ["奶茶", 0, 8, 6600, 1, 70],
    ["综合早餐", 1, 5, 5100, 1, 105],
    ["自选快餐", 2, 10, 9e3, 1, 75],
    ["咖啡", 0, 11, 8700, 0.76, 50],
    ["手工包子", 1, 4, 4200, 1.18, 130],
    ["牛肉面", 2, 10, 7900, 0.91, 58],
    ["鲜榨果汁", 0, 7, 4900, 0.83, 50],
    ["豆浆油条", 1, 4, 3800, 1.13, 120],
    ["盖浇饭", 2, 9, 7300, 0.96, 70],
    ["柠檬茶", 0, 6, 4500, 1.07, 78],
    ["煎饼", 1, 5, 3700, 0.86, 32],
    ["麻辣烫", 2, 12, 9300, 0.83, 46],
    ["冰淇淋", 0, 6, 5300, 0.77, 88],
    ["烘焙面包", 1, 8, 9200, 0.81, 83],
    ["馄饨", 2, 8, 5600, 0.92, 55],
    ["甜品", 0, 12, 8100, 0.6, 35],
    ["早餐粥铺", 1, 6, 5800, 0.87, 68],
    ["炸鸡汉堡", 2, 12, 8800, 0.82, 50],
    ["酸奶碗", 0, 10, 5800, 0.59, 35],
    ["饭团", 1, 5, 4100, 0.79, 43],
    ["米线", 2, 9, 6500, 0.94, 59],
    ["现磨豆饮", 0, 5, 3500, 1.04, 90],
    ["烧饼夹肉", 1, 6, 4600, 0.85, 53],
    ["小碗菜", 2, 11, 10500, 0.99, 78],
    ["水果茶", 0, 9, 7500, 0.95, 56],
    ["肠粉", 1, 6, 5100, 0.92, 42],
    ["螺蛳粉", 2, 10, 7800, 0.91, 51],
    ["水果捞", 0, 11, 6800, 0.76, 42],
    ["手抓饼", 1, 5, 4100, 1.01, 38],
    ["冒菜", 2, 13, 9400, 0.84, 43],
    ["奶昔", 0, 10, 6200, 0.64, 46],
    ["三明治", 1, 8, 5900, 0.8, 50],
    ["卤味熟食", 2, 13, 8600, 0.86, 69],
    ["酸梅汤", 0, 5, 3800, 0.8, 88],
    ["生煎锅贴", 1, 7, 6700, 1, 54],
    ["烤肉馆", 2, 32, 22700, 0.6, 29],
    ["椰子冻", 0, 11, 6300, 0.58, 66],
    ["胡辣汤", 1, 5, 4800, 0.84, 94],
    ["铁锅炖", 2, 34, 20800, 0.55, 23],
    ["仙草冰粉", 0, 7, 4300, 0.83, 57],
    ["糯米烧麦", 1, 5, 5200, 0.96, 77],
    ["手工水饺", 2, 10, 8200, 1.07, 49],
    ["椰乳饮品", 0, 8, 5600, 0.75, 56],
    ["杂粮蒸食", 1, 4, 4300, 0.87, 83],
    ["夜市烧烤", 2, 22, 13200, 0.87, 32],
    ["冷萃茶", 0, 9, 6500, 0.69, 73],
    ["轻食沙拉", 1, 13, 8100, 0.65, 39],
    ["火锅", 2, 32, 21500, 0.79, 30],
    ["港式糖水", 0, 9, 7400, 0.84, 40],
    ["葱油饼", 1, 4, 3600, 0.92, 41],
    ["酸菜鱼", 2, 18, 12800, 0.87, 38],
    ["芋圆豆花", 0, 8, 5500, 0.86, 52],
    ["热干面", 1, 6, 5400, 0.97, 64],
    ["披萨", 2, 18, 11100, 0.83, 36],
  ],
  g1 = D1.map((t) => t[0]),
  n2 = (t, n) => ((t % n) + n) % n,
  T5 = Math.round;
function f1(t) {
  return (
    (t = Math.round(t)),
    [Math.floor(n2(t, 1440) / 60), n2(t, 60)].map((n) => ("0" + n).slice(-2)).join(":")
  );
}
function y1(t) {
  let n = new Date(Date.UTC(2027, 2, 1 + Math.floor(t / 1440)));
  return n.getUTCMonth() + 1 + "月" + n.getUTCDate() + "日 周" + "日一二三四五六"[n.getUTCDay()];
}
function y1Full(t) {
  let n = new Date(Date.UTC(2027, 2, 1 + Math.floor(t / 1440)));
  return n.getUTCMonth() + 1 + "月" + n.getUTCDate() + "日 星期" + "日一二三四五六"[n.getUTCDay()];
}
var k0 = ["房租", "押金", "水电", "合同", "餐饮限制", "转让费"];
function d2(t) {
  return !!t && t.patience > 0 && k0.every((n, e) => t.asked.includes(e));
}
function K3(t = 0, n) {
  let e = S2(t, n),
    o = e.plan % 3;
  return {
    seed: t,
    largeEdition: 1,
    brandSeed: t,
    venture: void 0,
    provisions: void 0,
    team: void 0,
    room: void 0,
    openingRecord: void 0,
    payroll: 0,
    leaseExtras: 0,
    relief: void 0,
    mapId: e.id,
    roadEdition: Z4(e.id),
    startedAt: 570,
    originalListings: void 0,
    mapVariant: e.variant,
    local: null,
    deals: {},
    students: [2600, 3100, 2200][o],
    day: [0.42, 0.76, 0.58][o],
    open: o === 1,
    homes: [1680, 1460, 2010][o],
    occupied: [0.81, 0.69, 0.92][o],
    rivals: [3, 1, 4][o],
    cash: 15e4,
    time: 570,
    pos: 3,
    seen: [],
    notes: [],
    folders: [],
    archive: [],
    leases: {},
    findings: {},
    fees: {},
    deadlines: {},
    difficulty: 1,
    capital: 15e4,
    living: 100,
    person: "裸辞打工人",
    debt: 0,
    interest: 0,
    hold: null,
    brand: "",
    brandCost: 0,
    boost: 1,
    royalty: 0,
    rent: 0,
    years: 3,
    calls: 0,
    sign: !1,
    contractRecord: void 0,
    worksheets: {},
    kind: 0,
    done: "",
    walks: {},
    watches: 0,
    cityStart: 570,
    travel: 0,
    districts: {},
    board: [],
    openings: [],
    market: void 0,
  };
}
var r2 = (t, n, e) => Math.exp(-0.5 * ((t - n) / e) ** 2) / (e * 2.50663);
function it(t, n) {
  if (t.local?.side) {
    let d = w3(t.local, n);
    return {
      school: d.school,
      groups: d.g,
      access: 1,
      home: d.home,
      market: d.shopping,
      gate: d.total,
      alley: d.total,
      main: d.total,
    };
  }
  let e = n2(n, 1440) / 60,
    o = !x2(n).workday,
    i = o
      ? 0
      : W2(t.seed, t.mapId, n).active
        ? t.students *
          t.day *
          0.78 *
          (r2(e, 7.35, 0.33) +
            r2(e, 17.25, 0.45) +
            (t.open ? 0.58 * (r2(e, 12, 0.22) + r2(e, 13.5, 0.25)) : 0))
        : 0,
    s = t.homes * t.occupied * 2.65,
    r =
      s *
      0.64 *
      ((o ? 0.16 : 0.42) * (r2(e, 8, 0.85) + r2(e, 18, 1.25)) +
        0.23 * r2(e, 12, 1) +
        0.21 * r2(e, 19.5, 1.1) +
        0.045 * (e >= 7 && e < 22 ? 1 : 0.1)),
    l = s * 0.36 * (o ? 1.3 : 1) * (0.67 * r2(e, 8.8, 1.5) + 0.33 * r2(e, 16, 1.4)),
    a = t.local,
    c = a ? 0 : i;
  if (a)
    for (let d of a.sources) {
      let { type: u, pop: p, day: g, open: m } = d;
      switch (u) {
        case "school":
          W2(t.seed, t.mapId, n).active &&
            (c +=
              p *
              g *
              0.78 *
              (r2(e, 7.35, 0.33) +
                r2(e, 17.25, 0.45) +
                (m ? 0.58 * (r2(e, 12, 0.22) + r2(e, 13.5, 0.25)) : 0)));
          break;
        case "office":
          c +=
            p *
            (o ? 0.09 : 1) *
            (0.6 * r2(e, 8.7, 0.52) + 0.73 * r2(e, 12.25, 0.42) + 0.62 * r2(e, 18, 0.7));
          break;
        case "home":
          break;
        case "park":
          c += p * (o ? 1.6 : 1) * (0.3 * r2(e, 7, 1.2) + 0.34 * r2(e, 18, 1.1));
          break;
        case "hospital":
          c += p * (0.55 * r2(e, 9, 1.4) + 0.48 * r2(e, 14, 1.7));
          break;
        case "retail":
          c += p * (0.65 * r2(e, 9, 1.3) + 0.45 * r2(e, 16, 1.6));
          break;
      }
    }
  let h = a ? 0.84 : 0.19,
    f = (a?.traffic ?? 1) * (c * h + r * 0.45 + l * 0.39);
  return {
    school: c,
    access: h,
    home: r,
    market: l,
    gate: c + r * 0.18 + l * 0.21,
    alley: f,
    main: c * (1 - h) + r * 0.52 + l * 0.88,
  };
}
function p6(t, n, e, o) {
  let i = 0,
    s = 0,
    r = 0;
  for (let l = n; l < n + e; l++) {
    let a = it(t, l + 0.5),
      c = n2(l, 1440) / 60,
      h = [a.gate, a.market, a.home, a.alley, a.main, a.gate][o];
    ((i += h / 60),
      c >= 10 &&
        c < 21 &&
        ((s +=
          ((a.school * (1 - a.access) * 0.28 + (a.main - a.school * (1 - a.access)) * 0.09) * 1.4) /
          (1.4 + t.rivals + 1) /
          60),
        (r +=
          (t.homes * t.occupied * 0.065 * (0.4 * r2(c, 12.5, 1) + 0.6 * r2(c, 16, 1.6))) /
          (t.rivals + 1) /
          60)));
  }
  return [i, s, r].map(T5);
}
function b6(t, n, e) {
  const venue = venueSpec(t,n,e);
  if (t === 12) return Math.round(e * (venue?.mall ? [0,148,125,112,96][venue.floor] :
    venue?.duplex ? 61 : venue?.floor === 2 ? 46 : 79) / 100) * 100;
  if (t < 8 || t > 11) return;
  let o = i2[L1(t).plan],
    i = E2(o),
    s = (a, c) => {
      let h = c;
      for (let f of o.estates[a]?.nodes ?? []) h = Math.min(h, i.distanceToGate(n, f));
      return 1 - h / c;
    },
    r = Math.min(e, 85),
    l;
  if (t === 10) {
    let a = Math.max(s("峡川客运站", 360), s("滨江夜市", 260)),
      c = Math.max(s("峡川医院", 275), s("峡川中学", 200), s("沿江小学", 200), s("峡口机厂", 275));
    l = 900 + e * 36 + (1200 + r * 36) * a + (750 + r * 23) * c;
  } else if (t === 11) {
    let a = Math.max(s("鼓楼市集", 390), s("古城博物馆", 280)),
      c = Math.max(
        s("文庙街小学", 180),
        s("府学书院", 200),
        s("西关客运站", 250),
        s("东关医院", 240),
      );
    l = 1200 + e * 43 + (1600 + r * 60) * a + (950 + r * 32) * c;
  } else if (t === 9) {
    let a = s("稻香早市", 330),
      c = Math.max(s("镇中心小学", 215), s("镇卫生院", 190), s("农机厂", 200));
    l = 320 + e * 14 + (310 + r * 20) * a + (220 + r * 9) * c;
  } else {
    let a = s("云岚山景区", 375),
      c = Math.max(s("云岚客运站", 185), s("索道广场", 185));
    l = 1400 + e * 48 + (3e3 + r * 87) * a ** 1.2 + (900 + r * 24) * c;
  }
  return T5(l * (venue?.duplex ? 0.79 : venue?.floor === 2 ? 0.64 : 1) / 100) * 100;
}
function Y3(t) {
  if (t.local?.side) {
    let n = t.local,
      e = Math.floor((t.time - (t.market?.shops[n.networkId]?.since ?? t.cityStart ?? 570)) / 1440),
      o = b6(t.mapId, n.networkId, n.area);
    if (o !== void 0 && t.market?.shops[n.networkId]?.sale) return o;
    let i = o ?? 1800 + n.area * 45 + Math.sqrt(p6(t, 360, 960, 3)[0]) * 62;
    return (
      T5(
        (i * (1 - Math.min(0.12, Math.max(0, e - 2) * 0.018 + (n.site.vacancy > 60 ? 0.04 : 0)))) /
          100,
      ) * 100
    );
  }
  return T5((1800 + (t.local?.area || 42) * 50 + p6(t, 360, 960, 3)[0] * 1.65) / 100) * 100;
}
function M0(t, n) {
  let e = t.local,
    o = e.site,
    i = D1[n][1],
    s = t.market?.shops[e.networkId]?.sale,
    r = s && C5(s.merchant) === n,
    l = s && s.mode > 0,
    a =
      T5(((l ? (r ? 0.32 : 0.73) : 1) * (e.area * [620, 340, 465, 295, 390][o.decor])) / 100) * 100,
    c =
      T5(
        (([16500, 11200, 25600][i] + (n === 3 || n === 13 ? 9500 : 0)) * (l && r ? 0.3 : 1)) / 100,
      ) * 100,
    h = (o.wet ? 5300 : 0) + (o.power ? 4800 : 0) + (o.old ? 3900 : 0),
    f = s && (s.mode === 2 || s.stock) ? s.value : 0,
    d = Math.max(0, [3800, 2700, 5900][i] - (r ? f : 0)),
    u = u6(e2(t.seed, e.networkId, e.area, t.mapId), n),
    p = t.venture?.active,
    g =
      t.brand && p?.site?.unit === e.networkId && p.city === t.mapId && p.brand.k === n
        ? p.brand
        : void 0,
    m = g && g.decor !== "free" ? 0 : a,
    b = g?.equipment ? 0 : c,
    y = g?.materials ? 0 : d;
  return { decor: m, kit: b, repair: h, stock: y, upgrades: u, total: m + b + h + y + u };
}
function S0(t, n, e = 1, o) {
  let [, i, s, r] = D1[n],
    l = t.local,
    a = !!t.brand && t.kind === n,
    c = (a ? t.boost : 1) * e,
    h = o ?? Math.floor(t.time / 1440),
    d = et(t, n, D1, c, h, o === void 0 ? 7 : 1),
    { counter: u, delivery: p, orders: g } = d,
    m = a ? t.venture?.active?.brand : void 0,
    b = Math.ceil(s * 1.65),
    y = (b - s) * (m?.supply ? m.markup : 1),
    x = m ? b * (1 - m.royalty) - y : s * (1 - (a ? t.royalty : 0)),
    v = x * 0.68,
    w = T5((g ? (u * x + p * v) / g : x) * 100) / 100,
    k = M0(t, n),
    M = a ? Math.max(0, t.brandCost - (m?.deposit ?? 0) - (m?.materials ?? 0)) : 0,
    P = t.rent || Y3(t),
    T = $1(t, l.id, P),
    E = T5((k.total - k.stock + T.fee + M) / (t.years * 12)),
    O = T5(Number(T.power) * [370, 475, 810][i] + Number(T.water) * [18, 24, 44][i]),
    z = e2(t.seed, l.networkId, l.area, t.mapId).management,
    Z =
      P +
      z +
      r +
      (m?.monthly ?? 0) +
      Math.max(0, (m?.minimum ?? 0) - Math.round(g * y * 30)) +
      Math.ceil(t.debt * 5e-4) * 30 +
      E +
      O,
    V = T5(g * w * 30 - Z);
  return {
    ...d,
    management: z,
    fixed: Z,
    margin: w,
    profit: V,
    threshold: w > 0 ? Math.ceil(Z / 30 / w) : 0,
    monthly: E,
    utilities: O,
    second: V - T5((P * T.rise) / 100),
  };
}
function s5(t, n) {
  let e = t.time + n,
    baseDay =
      t.ops?.active && t.ops.billing?.lastLivingDay != null
        ? Math.max(Math.floor(t.time / 1440), t.ops.billing.lastLivingDay)
        : Math.floor(t.time / 1440),
    o = Math.max(0, Math.floor(e / 1440) - baseDay),
    i = o * Math.ceil(t.debt * 5e-4),
    s = t.ops?.active ? 0 : D9(t, t.time, e),
    r = t.sign && !t.ops?.active ? t.contractRecord : void 0,
    l = (f) => {
      if (!r) return 0;
      let d = Math.max(0, Math.min(r.years * 360, Math.floor((f - r.at) / 1440))),
        u = (d * r.management) / 30;
      for (let p = 0; p < r.years; p++)
        u +=
          (Math.max(0, Math.min(360, d - p * 360) - (p === 0 ? r.months * 30 : 0)) *
            r.rate *
            (1 + r.rise / 100) ** p) /
          30;
      return Math.round(u);
    },
    a = l(e) - l(t.time),
    c = t.relief,
    h = c
      ? Math.max(
          0,
          Math.round((c.principal * Math.min(36, Math.floor((e - c.at) / 43200))) / 36) - c.repaid,
        )
      : 0;
  return {
    interest: i,
    staff: s,
    lease: a,
    payment: h,
    living: o * t.living,
    total: i + s + a + h + o * t.living,
  };
}
function y2(t, n, e) {
  let o = s5(t, n),
    i = e + o.total;
  if (!Number.isFinite(i) || n < 0 || t.cash < i) return !1;
  let prevDay = Math.floor(t.time / 1440);
  t.time += n;
  if (t.provisions) pantryWriteOff(t);
  let nextDay = Math.floor(t.time / 1440);
  if (t.ops?.active && t.ops.billing && nextDay > prevDay)
    t.ops.billing.lastLivingDay = Math.max(t.ops.billing.lastLivingDay ?? prevDay, nextDay);
  t.cash -= i;
  t.interest += o.interest;
  t.payroll = (t.payroll || 0) + o.staff;
  t.leaseExtras = (t.leaseExtras || 0) + o.lease;
  t.relief && (t.relief.repaid += o.payment);
  t.hold &&
    t.time >= t.hold.until &&
    ((t.hold = null), D2(t, "到期", "留铺定金到期，未签约的定金已失效。"));
  return !0;
}
function D2(t, n, e) {
  (t.seen.includes(n) || t.seen.push(n), t.notes.unshift(y1(t.time) + " " + f1(t.time) + "  " + e));
}
function v2(t) {
  return t.living + Math.ceil(t.debt * 5e-4);
}
function $1(
  t,
  n = t.local?.id ?? 0,
  e = t.rent,
  o = t.local?.area ?? 42,
  i = t.local?.networkId,
  s = (t.leases?.[n]?.agreed ?? t.leases?.[n]?.counter)?.annual === !0,
) {
  let r = (t.seed * 53 + n * 17 + Math.round(o)) % 101,
    l = r % 3 ? 1 : 2,
    a = s ? 12 : [1, 3, 3, 6][r % 4],
    c = i !== void 0 ? t.market?.shops[i] : void 0,
    h = c?.sale,
    f = h?.stock && h.mode !== 2 ? h.value : 0,
    d =
      t.fees[n] ??
      h?.charge ??
      (c?.phase === "empty" && c.history.length ? 0 : void 0) ??
      (r % 5 === 0 || r % 7 === 1
        ? 0
        : Math.round((e * (0.45 + (r % 6) * 0.42 + Math.max(0, e / o - 120) * 0.005)) / 100) * 100),
    u = t.hold?.id === n ? t.hold.paid : 0;
  return {
    deposit: l,
    annual: s,
    months: a,
    fee: d,
    held: u,
    water: (3 + (r % 4) * 0.75).toFixed(2),
    power: (0.75 + (r % 6) * 0.13).toFixed(2),
    rise: [0, 0, 5, 8][r % 4],
    inventory: f,
    management: i === void 0 ? 0 : e2(t.seed, i, o, t.mapId).management,
    total: e * (l + a) + d + f - u,
  };
}
function st(t) {
  if (t.local) {
    let e = t.market?.shops[t.local.networkId];
    if (e && (e.phase === "let" || e.phase === "open" || (e.sale && !e.sale.asked))) return !1;
    let o = t.leases[t.local.id];
    if (!d2(o) || (!t.hold && o.offerUntil && o.offerUntil <= t.time + 30)) return !1;
  }
  if (t.local && !t.hold && t.deadlines[t.local.id] && t.deadlines[t.local.id] <= t.time + 30)
    return !1;
  let n = $1(t);
  return !t.rent ||
    t.sign ||
    (t.hold && t.hold.id !== t.local?.id) ||
    (t.hold && t.hold.until <= t.time + 30) ||
    !y2(t, 30, n.total)
    ? !1
    : ((t.sign = !0),
      (t.contractRecord = u4(t, n, t.time)),
      (t.hold = null),
      D2(
        t,
        "合同",
        "签约 " +
          t.local?.title +
          "，月租 " +
          t.rent +
          " 元" +
          (n.annual ? "，租金年付，首年预付 12 个月共 " + t.rent * n.months + " 元" : "") +
          "，租期 " +
          t.years +
          " 年，转让费 " +
          n.fee +
          " 元，另购存货 " +
          n.inventory +
          " 元。",
      ),
      !0);
}
function r5(t, n) {
  if (
    (t.local && t.local.id !== n.id && (t.deals[t.local.id] = [t.rent, t.years]),
    t.local?.id !== n.id)
  ) {
    let e = t.deals[n.id];
    ((t.rent = e?.[0] || 0), (t.years = e?.[1] || 3));
  }
  ((t.local = e6(n)),
    (t.students = n.pop),
    (t.homes = n.homes),
    (t.occupied = n.occ),
    (t.open = n.open),
    (t.day = n.day),
    (t.rivals = n.rivals[0]));
}
function rt(t, n, e) {
  let o = t + n2(n - t, 1440),
    i = n === 0 && e === 1440 ? 1440 : n2(e - n, 1440),
    s = o + i,
    r = Math.floor(s / 1440) - Math.floor(t / 1440);
  return { at: o, until: s, wait: o - t, duration: i, nights: r, cost: 0 };
}
function zn(t, n, e, o) {
  let i = n2(e, 1440) / 60,
    s = !x2(e).workday,
    l = n.place?.gateFlows?.[n.gate ?? 0],
    a = n.metro
      ? Q5(n.metro.corridor, e, void 0, o)
      : l
        ? Q5(l, e, void 0, o)
        : n.loc === 3 && t.local?.side
          ? Q5(t.local.side, e, void 0, o)
          : void 0;
  if (a) {
    let { total: m, g: b } = a,
      y = m || 1;
    return {
      routed: a,
      count: m / 60,
      kids: (b[0] + b[1]) / y,
      old: b[5] / y,
      men: 0.492 + (0.08 * b[7] + 0.026 * b[3] - 0.04 * b[4]) / y,
    };
  }
  let c = Math.min(1, Math.exp(-((i - 7.6) ** 2) / 0.65) + Math.exp(-((i - 16.9) ** 2) / 1.1)),
    h = Math.exp(-((i - 9) ** 2) / 5),
    f = i >= 6 && i < 21,
    d = 0,
    u = 0.06,
    p = 0.12,
    g = 0.497;
  {
    let m = it(t, e);
    d = n.loc === 3 ? m.alley : m.gate;
    let b = t.local,
      y = b.sources.reduce((M, P) => M + P.pop, 0) || 1,
      x = (M) => b.sources.filter((P) => P.type === M).reduce((P, T) => P + T.pop, 0) / y,
      v = x("office"),
      w = x("school") * (W2(t.seed, t.mapId, e).active ? 1 : 0),
      k = b.residential;
    ((u = (k?.children ?? 0.115) * (0.6 + c * 0.87) + w * (0.58 * c + 0.05)),
      (p = (k?.senior ?? 0.155) * (0.59 + h * 0.83) + x("hospital") * 0.19),
      (u *= 1 - v * 0.63),
      (p *= 1 - v * 0.46),
      (g = 0.504 + v * 0.039 - 0.039 * c));
  }
  return (
    f || ((u *= 0.12), (p *= 0.32), (g += 0.056)),
    (p = Math.min(p, 0.94 - u)),
    { count: d / 60, kids: u, old: p, men: g, routed: void 0 }
  );
}
function at(t, n, e, o) {
  let i = [],
    s = 0,
    r = 0,
    l = 0,
    a = 0,
    c = 0,
    h = 0,
    f = [0, 0, 0],
    d = n.metro && m5(i2[S2(t.seed, t.mapId).plan]).find((x) => x.id === n.metro.stationId),
    u = [],
    p = "";
  function g(x) {
    let v = H2(t.seed, t.mapId, x),
      w = W2(t.seed, t.mapId, x).label,
      k = M9(t.seed, t.mapId, x),
      P = W3(t.seed, t.mapId, x)
        .filter((z) => z.verified)
        .map((z) => t6(z, x))
        .join("/"),
      T = g3(d5(x)),
      E = d
        ? d.name +
          " \xB7 " +
          { operating: "运营", suspended: "停运", planned: "规划", construction: "施工" }[
            H3(d, x)
          ] +
          " \xB7 " +
          d.entrances.map((z) => z.label[0] + (J5(d, z, x) === "open" ? "开" : "关")).join(" ")
        : void 0,
      O = [v.since, w, P, T, E, I5(t.seed, t.mapId, x), k.join("|")].join("/");
    O !== p
      ? (u.length && (u[u.length - 1].until = x),
        u.push({
          at: x,
          until: x + 1,
          weather: v.label,
          school: w,
          daypart: T,
          station: E,
          tags: k,
        }),
        (p = O))
      : (u[u.length - 1].until = x + 1);
  }
  let m = [],
    b = V4();
  for (let x = e; x < o; x += 30) {
    let v = [0, 0, 0],
      w = V4(),
      k = 0,
      M = 0,
      P = 0,
      T = 0,
      E = 0,
      O = Math.min(x + 30, o);
    for (let J = x; J < O; J++) {
      let C = zn(t, n, J + 0.5, w);
      ((E += C.count),
        (M += C.kids * C.count),
        (P += C.old * C.count),
        (T += C.men * C.count),
        (J === e || J % 10 === 0 || d5(J) !== d5(J - 1)) && g(J),
        C.routed &&
          ((c += C.routed.out / 60),
          (k += C.routed.activityTrips / 60),
          n.metro &&
            ((v[0] += C.routed.enter / 60),
            (v[1] += C.routed.exit / 60),
            (v[2] += C.routed.pass / 60))));
    }
    (u.length && (u[u.length - 1].until = O), (s += E));
    let z = Math.round(s) - r;
    r += z;
    let Z = E ? z / E : 0;
    ((l += M),
      m.push(M),
      (M = Math.max(0, Math.min(z, Math.round(l) - a))),
      (a += M),
      (P = Math.min(z - M, Math.round(P * Z))),
      (T = Math.round(T * Z)));
    let V = Math.max(0, Math.min(z, Math.round(c) - h));
    h += V;
    let _ = v.map((J) => Math.floor(J));
    if (n.metro) {
      v.forEach((C, S) => (f[S] += C - _[S]));
      let J = z - _.reduce((C, S) => C + S, 0);
      for (; J-- > 0; ) {
        let C = v
          .map((S, R) => (S ? R : -1))
          .filter((S) => S >= 0)
          .sort((S, R) => f[R] - f[S])[0];
        (_[C]++, f[C]--);
      }
    }
    i.push({
      ...m9(w, z, b),
      ...(n.metro ? { enter: _[0], exit: _[1], pass: _[2] } : {}),
      forward: V,
      reverse: z - V,
      activity: Math.min(z, Math.round(k)),
      at: x,
      until: O,
      total: z,
      male: T,
      female: z - T,
      child: M,
      adult: z - M - P,
      senior: P,
    });
  }
  let y = Math.round(l) - a;
  for (; y > 0; ) {
    let x = -1;
    if (
      (i.forEach((w, k) => {
        w.child < w.total && (x < 0 || m[k] - w.child > m[x] - i[x].child) && (x = k);
      }),
      x < 0)
    )
      break;
    let v = i[x];
    (v.child++, v.adult ? v.adult-- : v.senior--, y--);
  }
  return (
    u.length && (u[u.length - 1].until = o),
    {
      segments: u,
      label: n.label,
      topic: "蹲点客流",
      at: e,
      until: o,
      rows: i,
      front: n.loc === 3 ? t.local?.id : void 0,
      gateLabel: n.place?.name,
      street: n.loc === 3 && t.local?.side ? n6(t.local, e, o) : void 0,
      metro: n.metro
        ? {
            enter: i.reduce((x, v) => x + v.enter, 0),
            exit: i.reduce((x, v) => x + v.exit, 0),
            pass: i.reduce((x, v) => x + v.pass, 0),
          }
        : void 0,
      environment: {
        label: B3(t.seed, t.mapId ?? 0, e),
        weather: H2(t.seed, t.mapId ?? 0, e).kind,
        season: N3(u5(e)),
        daypart: g3(d5(e)),
      },
      tags: Array.from(new Set(u.flatMap((x) => x.tags))),
    }
  );
}
function g6(t) {
  if (t.gateLabel !== "云岚山景区" || !t.rows?.length) return "";
  let n = 0,
    e = 0;
  for (let o of t.rows) {
    if (o.reverse == null || o.forward == null) return "";
    ((n += o.reverse), (e += o.forward));
  }
  return "进山 " + n + " \xB7 下山 " + e + " 人次";
}
function P0(t) {
  return t.reduce(
    (n, e) => ({
      total: n.total + e.total,
      male: n.male + e.male,
      female: n.female + e.female,
      child: n.child + e.child,
      adult: n.adult + e.adult,
      senior: n.senior + e.senior,
    }),
    { total: 0, male: 0, female: 0, child: 0, adult: 0, senior: 0 },
  );
}
var lt = ["空转", "装修设备随铺交付", "整店含货"],
  n3 = 1440,
  A5 = (t, n, e, o) => {
    let i = Math.sin(t * 9743 + n * 13.54 + e * 251.11 + o * 39.431 + 1.7) * 27961;
    return i - Math.floor(i);
  };
function x6(t) {
  return t.mode === 2
    ? "含装修、设备和全部存货"
    : (t.mode ? "含装修设备" : "空转，原店主清走设备") +
        (t.stock ? "，另购存货 \xA5" + t.value.toLocaleString("en-US") : "，原店主带走存货");
}
function Ln(t, n, e, o) {
  let i = n.streetFlow(e.networkId).side,
    s = C5(e.name),
    r = D1[s],
    l = r?.[1],
    a = s4(t.seed, e),
    c = n.shops.filter((m) => m !== e && !m.vacant && !m.preparing && m.name === e.name).length,
    h = o * n3,
    f = 0,
    d = 0;
  for (let m of [7, 9, 11, 13, 15, 17, 19, 21]) {
    let b = e.mall ? venueFlow(e,h+m*60,Q5(i,h+m*60)) : Q5(i,h+m*60),
      y =
        l === 1
          ? m < 11
            ? 1.55
            : 0.2
          : l === 2
            ? m === 11 || m === 13 || m === 17 || m === 19
              ? 1.25
              : 0.18
            : m < 9
              ? 0.43
              : 1,
      x = b.total * 2;
    ((f += x),
      (d += Math.min(
        (e.mall?Math.min(e.area/3,56):(r?.[5] || 40)) * 2,
        (x * y * a.quality * (l === 1 ? 0.091 : l === 2 ? 0.051 : s >= 0 ? 0.039 : 0.032)) /
          (1 + 0.55 * c)*(e.mall?.56:1),
      )));
  }
  let u = b6(t.mapId, e.networkId, e.area) ?? 1800 + e.area * 45 + Math.sqrt(f) * 62,
    p = u + (r?.[3] ?? 4600)*(e.mall?1.7:1) + e.area * 19,
    g = (d + (i.local + i.staff) * 0.014) * (e.mall?mallCoverPrice(e)*.38:(r?.[2] ?? 11)) * 30;
  return { profit: g - p, stress: Math.max(0, Math.min(1, (p - g) / p)), daily: f, rent: u };
}
function ct(t) {
  let n = t.s,
    e = !n.market,
    o = n.market ?? (n.market = { day: -1, shops: {}, events: [], losses: {} }),
    { shops: i, events: s, losses: r } = o,
    l = n.time;
  if (
    !e &&
    o.day === Math.floor((l - n.cityStart) / n3) &&
    !Object.values(i).some((k) => k.phase === "let" && k.next <= l) &&
    !t.all.some(
      (k) =>
        n.deadlines[k.id] <= l &&
        n.hold?.id !== k.id &&
        ["sale", "empty"].includes(i[k.shop.networkId]?.phase),
    )
  )
    return;
  let a = t.cityData,
    c = n.local?.id ?? 0,
    h = a.strips.flatMap((k) => k.shops.map((M) => ({ l: k, u: M }))),
    f = new Map(a.lots.map((k) => [k.shop.networkId, k.id])),
    d = !1,
    u = !1;
  function p(k) {
    let M = k.networkId;
    return (f.has(M) || (f.set(M, f.size), n.openings.push(M)), f.get(M));
  }
  function g(k) {
    (delete n.fees[k],
      delete n.deals[k],
      delete n.leases[k],
      delete n.deadlines[k],
      k === c && ((n.rent = 0), (n.years = 3)));
    let M = n.folders.find((P) => P.lot === k);
    if (M)
      for (let P of M.entries)
        !P.memo &&
          P.key &&
          !P.key.startsWith("旧/") &&
          !P.rows &&
          ((P.key = "旧/" + P.at + "/" + P.key), (P.rating = "上次挂牌"));
  }
  function m(k, M, P, T) {
    let E = y1(T).split(" ")[0] + "  " + P;
    (k.history.unshift(E),
      (k.history.length = Math.min(k.history.length, 5)),
      s.unshift(M.title + "  " + E),
      (s.length = Math.min(s.length, 30)),
      (d = !0),
      k.phase !== "sale" && (u = !0));
  }
  function b(k, M, P, T, E) {
    let O = k.streetFlow(M.networkId).side,
      z = O.streams.reduce((_, J) => _ + J, 0) + O.local * 0.7 + O.staff,
      Z = Math.min(1, z / 1350 + (M.corner ? 0.18 : 0)),
      V = (0.07 + Z * 0.66) * [0.62, 1, 1.14, 1.25][n.difficulty];
    if (A5(n.seed, M.networkId, E, 1) < V) {
      let _ = [6, 3.5, 2.5, 1.5][n.difficulty] + (1 - Z) * 5 + A5(n.seed, M.networkId, E, 2) * 8;
      n.deadlines[P] = T + Math.ceil(_ * 24) * 60;
    }
  }
  function y(k, M, P, T, E, O) {
    let z = M.networkId,
      Z = p(M),
      V = A5(n.seed, z, T, 8),
      _ = Math.floor(A5(n.seed, z, T, 7) * 3),
      J =
        O ||
        (E > 0.62
          ? "连续亏损，急着止损"
          : E > 0.28
            ? "流水尚可，房租和人工太重"
            : V > 0.5
              ? "家里有事，准备回乡"
              : "租约快到期，准备换地方"),
      C = b6(n.mapId, z, M.area),
      S =
        C === void 0
          ? M.area * (_ === 2 ? 475 : _ === 1 ? 315 : 155) + 3e3
          : C * 2 + M.area * 160 * _,
      R =
        E > 0.7 && V < 0.58
          ? 0
          : Math.round(((/回乡/.test(J) ? 0.58 : 1) * S * (1 - 0.66 * E)) / 100) * 100,
      B = (i[z] = {
        phase: "sale",
        since: P,
        name: M.name,
        history: i[z]?.history || [],
        next: P + n3 * (6 + Math.floor(V * 17)),
        sale: {
          reason: J,
          charge: R,
          mode: _,
          merchant: M.name,
          value: Math.ceil(M.area * (0.31 + V * 0.58)) * 100,
        },
      });
    (g(Z), b(k, M, Z, P, T), m(B, M, M.name + " 带客转让", P));
  }
  if (e) {
    for (let { u: k, l: M } of h)
      if (k.vacant) {
        let P = p(k);
        ((i[k.networkId] = {
          phase: "empty",
          name: k.name,
          since: n.cityStart,
          next: 0,
          history: [],
        }),
          n.deadlines[P] || b(M, k, P, n.cityStart, -1));
      }
  }
  let x = Math.floor((l - n.cityStart) / n3),
    v = (k) => {
      for (let [M, P] of Array.from(f.entries())) {
        let T = i[M],
          { u: E } = h[M];
        !T ||
          n.hold?.id === P ||
          !n.deadlines[P] ||
          n.deadlines[P] > k ||
          (T.phase !== "sale" && T.phase !== "empty") ||
          ((T.phase = "let"),
          (T.since = n.deadlines[P]),
          (T.next = T.since + n3 * (2 + Math.floor(A5(n.seed, M, T.since, 6) * 5))),
          delete T.sale,
          (E.vacant = !1),
          (E.preparing = !0),
          (u = !0),
          m(T, E, "已有租客签约，正在筹备", T.since));
      }
    };
  function w(k) {
    for (let { u: M } of h) {
      let P = M.networkId,
        T = i[P];
      if (T?.phase !== "let" || T.next > k) continue;
      let E = ["包子铺", "茶饮", "面馆", "便利店", "快餐", "水果店", "小吃", "咖啡", "花店"];
      ((T.name = M.mall ? mallRestaurants[M.floor-1][M.room-1] :
        E[Math.floor(A5(n.seed, P, Math.ceil((T.next - n.cityStart) / n3), 12) * E.length)]),
        (M.preparing = !1),
        (M.fresh = !0),
        (M.vacant = !1),
        (M.name = T.name),
        (T.phase = "open"),
        (T.since = T.next),
        (r[P] = 0),
        m(T, M, M.name + " 开业", T.since));
    }
  }
  for (let k = o.day + 1; k <= x; k++) {
    let M = n.cityStart + k * n3;
    (v(M), w(M));
    for (let { u: P, l: T } of h) {
      let E = P.networkId,
        O = i[E],
        z = f.get(E);
      if (O?.phase === "let") continue;
      if (O?.phase === "sale" || O?.phase === "empty") {
        if (n.hold?.id === z) continue;
        O.phase === "sale" && M >= O.next
          ? (g(z),
            (O.phase = "empty"),
            (O.since = M),
            delete O.sale,
            (P.vacant = !0),
            m(O, P, O.name + " 撤店，房东直租", M),
            b(T, P, z, M, k))
          : !n.deadlines[z] &&
            k > 0 &&
            k % 7 === 0 &&
            A5(n.seed, E, k, 41) < 0.22 &&
            b(T, P, z, M, k);
        continue;
      }
      if (O && M - O.since < n3 * 21) continue;
      let { stress: Z } = Ln(n, T, P, Math.floor(M / n3)),
        V = (r[E] = Math.max(0, (r[E] ?? 0) + (Z > 0.18 ? Z : -0.5))),
        _ = A5(n.seed, E, k, 3),
        J = A5(n.seed, E, k, 11) < 95e-5,
        C = A5(n.seed, E, k, 17) < 53e-5;
      if (!k) _ < 0.009 + 0.061 * Z ** 2 + Math.max(0, P.risk) * 0.034 && y(T, P, M, k, Z, "");
      else if (J || C || _ < 17e-5 + 0.005 * Z ** 2 + Math.min(0.006, V * 38e-5))
        if (C || A5(n.seed, E, k, 5) < 0.49)
          y(T, P, M, k, Z, C ? "家里有事，准备回乡" : J ? "租约将到期，想换地方" : "");
        else {
          let S = p(P);
          g(S);
          let R = (i[E] = {
            phase: "empty",
            name: P.name,
            since: M,
            next: 0,
            history: O?.history || [],
          });
          ((P.vacant = !0),
            m(R, P, R.name + (J ? " 到期退租" : Z > 0.18 ? " 亏损停业" : " 主动退租"), M),
            b(T, P, S, M, k));
        }
    }
    o.day = k;
  }
  if ((v(l), w(l), d)) {
    if (u) t.cityData = i4(n.seed, n.openings, i, n.mapId, n.time, n.originalListings, !!n.largeEdition);
    else
      for (let [k, M] of Array.from(f.entries()))
        if (M >= a.lots.length) {
          let { l: P, u: T } = h[k];
          a.lots.push(q3(P, T, a.strips, M));
        }
    r5(n, t.all[c]);
  }
}
var $3 = "#503429",
  o3 = "#fff9e9",
  Q7 = "#ef8759",
  En = "#ffca60",
  Fn = "#368375",
  ht = {
    shop: [
      [3, 10, 3, 21, 21, 21, 21, 10],
      [
        1, 8, 4, 3, 20, 3, 23, 8, 23, 10, 21, 12, 18, 12, 16, 10, 14, 12, 10, 12, 8, 10, 6, 12, 3,
        12, 1, 10, 1, 8, 23, 8,
      ],
      [8, 8, 9, 3],
      [16, 8, 15, 3],
      [7, 21, 7, 15, 12, 15, 12, 21],
      [16, 15, 18, 15],
    ],
    book: [
      [5, 2, 18, 2, 21, 5, 21, 22, 5, 22, 5, 2],
      [2, 6, 7, 6],
      [2, 12, 7, 12],
      [2, 18, 7, 18],
      [10, 8, 17, 8],
      [10, 12, 15, 12],
    ],
    mic: [
      [8, 11, 8, 6, 9, 3, 12, 2, 15, 3, 16, 6, 16, 11, 15, 14, 12, 15, 9, 14, 8, 11],
      [4, 10, 5, 15, 8, 18, 12, 19, 16, 18, 19, 15, 20, 10],
      [12, 19, 12, 22],
      [8, 22, 16, 22],
      [8, 7, 11, 7],
      [8, 10, 11, 10],
    ],
    phone: [
      [
        4, 3, 8, 2, 11, 8, 8, 11, 10, 14, 14, 16, 17, 13, 22, 16, 21, 21, 18, 22, 12, 20, 7, 16, 3,
        10, 2, 6, 4, 3,
      ],
      [15, 6, 18, 7, 19, 10],
      [15, 2, 19, 3, 22, 6, 23, 10],
    ],
    pin: [[12, 22, 6, 15, 4, 10, 5, 6, 8, 3, 12, 2, 16, 3, 19, 6, 20, 10, 18, 15, 12, 22]],
    heart: [
      [12, 21, 3, 12, 2, 8, 3, 5, 6, 3, 9, 3, 12, 6, 15, 3, 18, 3, 21, 5, 22, 8, 21, 12, 12, 21],
    ],
    pen: [
      [3, 21, 4, 15, 17, 2, 22, 7, 9, 20, 3, 21],
      [14, 5, 19, 10],
      [4, 15, 9, 20],
      [13, 21, 22, 21],
    ],
    star: [[12, 2, 15, 8, 22, 9, 17, 14, 18, 21, 12, 18, 6, 21, 7, 14, 2, 9, 9, 8, 12, 2]],
    back: [[14, 5, 7, 12, 14, 19]],
    arrow: [[9, 5, 16, 12, 9, 19]],
    clock: [[12, 6, 12, 12, 16, 14]],
    search: [[15, 15, 21, 21]],
    coin: [
      [8, 7, 12, 12, 16, 7],
      [8, 12, 16, 12],
      [8, 15, 16, 15],
      [12, 12, 12, 18],
    ],
    swap: [
      [3, 8, 21, 8, 16, 3],
      [21, 16, 3, 16, 8, 21],
    ],
    map: [
      [2, 6, 9, 3, 15, 6, 22, 3, 22, 18, 15, 21, 9, 18, 2, 21, 2, 6],
      [9, 3, 9, 18],
      [15, 6, 15, 21],
    ],
    check: [[4, 12, 10, 18, 21, 6]],
    sun: [],
  };
function P2(t, n, e = "", o = 1.65, i = $3) {
  (t.beginPath(), t.moveTo(n[0], n[1]));
  for (let s = 2; s < n.length; s += 2) t.lineTo(n[s], n[s + 1]);
  G3(t, e, o, i);
}
function G3(t, n, e, o = $3) {
  (n && (t.closePath(), (t.fillStyle = n), t.fill()),
    e && ((t.lineWidth = e), (t.strokeStyle = o), t.stroke()));
}
function a2(t, n, e, o, i, s, r = 0, l = $3) {
  (t.save(),
    t.translate(n, e),
    t.scale(o, i),
    t.beginPath(),
    t.arc(0, 0, 1, 0, Math.PI * 2),
    t.restore(),
    G3(t, s, r, l));
}
function ft(t, n, e, o, i, s = $3) {
  if (
    (t.save(),
    t.translate(e - i / 2, o - i / 2),
    t.scale(i / 24, i / 24),
    (t.lineJoin = t.lineCap = "round"),
    (n === "clock" || n === "coin") && a2(t, 12, 12, 10, 10, "", 2, s),
    n === "search" && a2(t, 10, 10, 7.6, 7.6, "", 2, s),
    n === "pin" && a2(t, 12, 10, 3, 3, "", 2, s),
    n === "sun")
  ) {
    (a2(t, 12, 12, 5, 5, En, 1.8, s), t.save(), t.translate(12, 12));
    for (let r = 0; r < 8; r++) (P2(t, [8, 0, 11, 0], "", 1.8, s), t.rotate(Math.PI / 4));
    t.restore();
  }
  for (let r of ht[n] || ht.star) P2(t, r, "", 2, s);
  t.restore();
}
function _3(t, n, e, o, i = Q7, s = o3) {
  let r = Math.ceil(n / o),
    l = n / r;
  for (let a = 0; a < r; a++) {
    let c = a * l;
    (t.beginPath(),
      t.moveTo(c, 0),
      t.lineTo(c + l, 0),
      t.lineTo(c + l, e * 0.55),
      t.quadraticCurveTo(c + l * 0.5, e * 1.42, c, e * 0.55),
      G3(t, a % 2 === 0 ? i : s, 1.25));
  }
}
function X7(t, n, e, o) {
  (t.save(), t.translate(n, e), t.scale(o, o), (t.lineCap = t.lineJoin = "round"));
}
function I0(t, n, e, o) {
  (X7(t, n, e, o / 80),
    t.beginPath(),
    t.moveTo(-31, 0),
    t.quadraticCurveTo(-40, -7, -32, -26),
    t.bezierCurveTo(-31, -58, -28, -58, -10, -42),
    t.quadraticCurveTo(-1, -44, 9, -42),
    t.bezierCurveTo(30, -60, 33, -60, 32, -27),
    t.quadraticCurveTo(41, -7, 28, 0),
    G3(t, o3, 2.5),
    t.save(),
    t.clip(),
    a2(t, -24, -40, 24, 20, "#f5a249"),
    a2(t, 31, -37, 19, 22, "#996050"),
    P2(t, [-29, -34, -27, -46, -19, -39], "#fa9786", 1.3),
    P2(t, [20, -39, 28, -47, 29, -33], "#fa9786", 1.3),
    P2(t, [-12, -39, -9, -32, -7, -41], "#c86b33", 0),
    t.restore());
  for (let i of [-1, 1])
    (a2(t, 12 * i, -21, 2.7, 4, $3),
      a2(t, 12 * i - 1, -22.2, 0.9, 1.2, o3),
      a2(t, 21 * i, -14, 5, 2.9, "#ffa997"),
      P2(t, [28 * i, -16, 39 * i, -19], "", 1.6),
      P2(t, [28 * i, -12, 39 * i, -10], "", 1.4),
      t.beginPath(),
      t.moveTo(0, -15),
      t.quadraticCurveTo(i * 4, -8, i * 7, -14),
      G3(t, "", 1.8));
  a2(t, 0, -16, 2, 1.4, $3);
  for (let i of [-1, 1]) {
    a2(t, i * 19, 0, 9.5, 6.5, o3, 2);
    for (let s of [-2, 2]) P2(t, [19 * i + s, 2.5, 19 * i + s, 5], "", 1.1);
  }
  t.restore();
}
function K2(t, n, e, o, i, s = !0) {
  (X7(t, n, e, o / 100), a2(t, 0, 0, 49, 49, i ? "#ffd99a" : "#b4ddd1", 2.2), t.save(), t.clip());
  let r = i ? "#784336" : "#50382f",
    l = "#ffdcaf";
  (i && (a2(t, 0, -2, 36, 43, r, 2.2), a2(t, 22, -30, 15, 15, r, 2)),
    a2(t, 0, 52, 41, 27, i ? "#e97756" : "#387d75", 2.2),
    P2(t, [-13, 25, 0, 43, 13, 25], o3, 2));
  for (let a of [-1, 1]) a2(t, 28 * a, 4, 6, 8, l, 2);
  (a2(t, 0, -1, 28, 31, l, 2),
    t.beginPath(),
    t.moveTo(-29, 1),
    t.bezierCurveTo(-43, -37, -10, -45, 17, -35),
    t.quadraticCurveTo(38, -29, 29, 1),
    t.quadraticCurveTo(18, -5, 14, -20),
    t.quadraticCurveTo(0, -5, -13, -10),
    t.lineTo(-6, -18),
    t.quadraticCurveTo(-22, -16, -29, 1),
    G3(t, r, 2),
    P2(t, [-25, -20, -16, -26, -9, -27], "", 3, "#ffffff38"));
  for (let a of [-1, 1])
    (s && a2(t, a * 13, 3, 10, 9, "#fff8e84d", 2),
      a2(t, 12 * a, 3, 1.9, 3.4, $3),
      a2(t, 18 * a, 13, 5, 2.4, "#f49b80"),
      P2(t, [8 * a, -7, 14 * a, -9, 18 * a, -8], "", 2));
  (s && P2(t, [-3, 2, 3, 2], "", 2),
    t.beginPath(),
    t.moveTo(-7, 15),
    t.quadraticCurveTo(0, 20, 7, 15),
    t.quadraticCurveTo(0, 29, -7, 15),
    G3(t, "#e97756", 1.5),
    t.restore(),
    a2(t, 0, 0, 49, 49, "", 2.2),
    t.restore());
}
function ut(t, n, e, o, i) {
  X7(t, n, e, o / 191);
  let s = (a, c, h, f, d, u = 1.4) => P2(t, [a, c, a + h, c, a + h, c + f, a, c + f], d, u);
  a2(t, 48, -38, 24, 24, "#ffd580");
  for (let a = 0; a < 7; a++) {
    let c = 15 + ((a * 29 + i * 13) % 28) + (i === 2 ? 18 : 0),
      h = 5 + a * 25;
    s(h, -c, 24, c, "#ecd6a9", 0);
    for (let f = 0; f < 3; f++) s(h + 3 + f * 7, 5 - c, 4, 6, o3, 0);
  }
  let r = (a, c, h) => {
    (a2(t, a, c, h, h, "#97bd75", 1.6),
      a2(t, a - h * 0.25, c - h * 0.25, h * 0.5, h * 0.36, "#c4d983"),
      P2(t, [a, c + 5, a, c + 21], "", 1.8));
  };
  (r(37, -14, 14),
    r(20, -9, 10),
    s(84, -51, 89, 52, "#f7b96f", 2),
    s(93, -28, 20, 29, "#6caba2"),
    s(118, -28, 46, 21, "#79b3a8"),
    s(121, -25, 40, 15, "#b6e2cd", 0),
    P2(t, [128, -14, 134, -20], "", 3, o3),
    P2(t, [136, -15, 139, -18], "", 2, o3),
    P2(t, [143, -26, 143, -7], "", 2),
    s(115, -8, 52, 3, "#e69756"),
    s(98, -72, 63, 19, "#a86947", 2),
    s(101, -69, 57, 13, "#ffe8b3", 1));
  for (let a = 0; a < 3; a++)
    (a2(t, 117 + a * 12, -62, 4, 4, Q7, 1),
      P2(t, [118 + a * 12, -65, 120 + a * 12, -67], "", 1.2, Fn));
  let l = ["#f17856", "#469384", "#e89c38"][i % 3];
  for (let a = 0; a < 9; a++)
    P2(
      t,
      [84 + a * 10, -52, 94 + a * 10, -52, 90 + a * 11, -40, 79 + a * 11, -40],
      a % 2 ? o3 : l,
      1.3,
    );
  (t.save(),
    t.translate(79, -40),
    _3(t, 99, 9, 11, l),
    t.restore(),
    r(177, -19, 11),
    s(169, -12, 16, 12, Q7),
    I0(t, 64, -2, 64),
    P2(t, [2, 0, 190, 0], "", 2),
    t.restore());
}
var X = "#482f27",
  q = "#795c4c",
  D = "#216d5d",
  l1 = "#dcf1df",
  r1 = "#a84320",
  v1 = "#ffe4bb",
  U1 = "#56382e",
  Q1 = "#326681",
  a5 = "#e0eff0",
  dt = "#fffcf2",
  m4 = (t) => Math.max(0, Math.min(54, Math.floor((t - 700) * 0.3)));
function J3(t) {
  t.box(0, 0, 432, t.H, 0, "#fff2d9");
  let n = t.ctx;
  n.fillStyle = "#e9ceaa";
  for (let e = 9; e < 430; e += 18) for (let o = 6; o < t.H; o += 18) n.fillRect(e, o, 1.25, 1.25);
}
