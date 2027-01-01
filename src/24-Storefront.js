var m7 = () => ({ query: "", kind: "", order: 0, offset: 0 }),
  So = { map: "找铺子", live: "选择连麦店铺", lease: "选择联系的店铺", notes: "切换店铺笔记" },
  Po = ["双层整租", "二楼单铺", "一层大铺", "商场内铺", "小区底商", "转角铺", "双边商街", "独立铺", ...Object.values(q7)],
  $8 = "临近院门",
  ke = (t) => t.replace(/\s+/g, "").toLowerCase(),
  ShopView = class {
    constructor(n) {
      this.p = n;
      this.memory = new WeakMap();
    }
    open(n, e, o, i, s, r) {
      let l = this.p,
        a = l.paper,
        c = l.s,
        h = (c.mapId ?? l.lot.mapId) + "/" + n,
        f = this.memory.get(c);
      f || this.memory.set(c, (f = new Map()));
      let d = (!o && f.get(h)) || { tab: 0, filters: [m7(), m7(), m7()] };
      (o || f.set(h, d), s !== void 0 && (d.tab = s));
      let u = o && new Set(o.map((b) => b.id));
      o && s === void 0 && o.length && o.every((b) => !b.shop.vacant) && (d.tab = 1);
      let p = L1(c.mapId ?? l.lot.mapId).title,
        g = E2(i2[l.lot.city]),
        m = () => {
          let b = (L) => !u || u.has(L.id),
            y = l.available.filter(b),
            x = new Set(y.map((L) => L.id)),
            v = [y.filter((L) => L.shop.vacant), y.filter((L) => !L.shop.vacant)],
            w = ["空铺", "营业中转让"],
            k = new Map(c.folders.map((L) => [L.lot, L.entries.length]));
          if (n === "notes") {
            for (let L of c.archive)
              for (let G of Object.keys(L.links ?? {})) k.set(+G, (k.get(+G) ?? 0) + 1);
            (v.push(l.all.filter((L) => b(L) && k.get(L.id))), w.push("有笔记"));
          }
          let M = v[d.tab],
            P = d.filters[d.tab],
            T = ke(P.query),
            E = ["", $8, ...Po.filter((L) => M.some((G) => G.shop.kind === L))];
          E.includes(P.kind) || (P.kind = "");
          let O = (L) => (c.leases[L.id]?.checked ? L.area : p2(L).advert),
            z = M.filter(
              (L) =>
                (!P.kind ||
                  (P.kind === $8 ? g.nearGate(L.shop.networkId) : L.shop.kind === P.kind)) &&
                (!T ||
                  ke(
                    [L.title, L.shop.kind, L.estate?.name, L.shop.vacant ? "" : L.shop.name].join(
                      " ",
                    ),
                  ).includes(T)),
            );
          P.order && z.sort((L, G) => (P.order === 1 ? O(L) - O(G) : O(G) - O(L)));
          let Z = (L) => {
              (Object.assign(P, L, { offset: 0 }), m());
            },
            V = () => Z(m7()),
            _ = (L) => {
              (L === d.tab && (P.offset = 0), (d.tab = L), m());
            },
            J = () => (o ? this.open(n, e, void 0, void 0, d.tab, r) : V()),
            C = !!(T || P.kind || P.order),
            S = 82,
            R = 218 + Math.ceil(E.length / 5) * 42,
            B = 0;
          a.page(
            () => {
              (a.head(p + "   /   " + (o ? i || "附近铺位" : "店铺手册"), So[n], e, 106),
                a.tabs(
                  15,
                  81,
                  402,
                  43,
                  w.map((e1, o1) => e1 + " " + v[o1].length),
                  d.tab,
                  _,
                ),
                a.box(15, 134, 270, 42, 14, "white"),
                a.icon("search", 36, 155, 19, D),
                a.text(P.query || "搜街道、门牌或店名", 55, 156, 14, T ? X : q, "left", !!T, 184),
                a.hit(15, 134, 270, 42, () =>
                  V3("搜索街道、门牌或店名", P.query, (e1) => Z({ query: e1.trim() }), !0),
                ),
                T &&
                  (a.text("\xD7", 264, 155, 22, q, "center"),
                  a.hit(243, 134, 42, 42, () => Z({ query: "" }))),
                a.button(
                  293,
                  134,
                  124,
                  42,
                  ["排序 \xB7 默认", "面积 从小到大", "面积 从大到小"][P.order],
                  () => Z({ order: (P.order + 1) % 3 }),
                  P.order ? l1 : "white",
                  P.order ? D : X,
                  14,
                ));
              let L = Math.min(5, E.length);
              if (
                (E.forEach((e1, o1) => {
                  let a1 = Math.min(L, E.length - Math.floor(o1 / L) * L),
                    h1 = (402 - (a1 - 1) * 5) / a1,
                    m1 = P.kind === e1;
                  a.button(
                    15 + (o1 % L) * (h1 + 5),
                    185 + Math.floor(o1 / L) * 42,
                    h1,
                    36,
                    e1 || "全部铺型",
                    () => Z({ kind: m1 ? "" : e1 }),
                    m1 ? D : "white",
                    m1 ? "white" : X,
                    13,
                  );
                }),
                a.text("共 " + z.length + " 间", 18, R - 17, 14, X),
                a.text(
                  P.kind === $8
                    ? "步行至院门 60 米内"
                    : n === "notes"
                      ? "点门牌查看笔记"
                      : n === "live"
                        ? "点门牌选店连麦"
                        : n === "lease"
                          ? "点门牌直接联系"
                          : d.tab === 1
                            ? "点门牌联系原店主"
                            : "点门牌查看店铺",
                  101,
                  R - 17,
                  13,
                  q,
                  "left",
                  !1,
                  185,
                ),
                (C || o) &&
                  (a.text(C ? "重置筛选" : "查看全区", 413, R - 17, 14, D, "right"),
                  a.hit(316, R - 34, 101, 34, C ? V : J)),
                !z.length)
              ) {
                let e1 = R + Math.min(130, (l.H - a.y - R) * 0.32);
                (a.icon(C ? "search" : d.tab === 2 ? "book" : "shop", 216, e1 - 28, 44, r1),
                  a.text(
                    C
                      ? "没找到符合条件的店铺"
                      : ["暂时没有招租的空铺", "暂无营业中转让的店铺", "暂时没有店铺笔记"][d.tab],
                    216,
                    e1 + 18,
                    18,
                    X,
                    "center",
                  ),
                  a.text(
                    C
                      ? "换个关键词或放宽筛选条件试试"
                      : d.tab === 2
                        ? "调查记录和想法会自动整理到这里"
                        : "可以先看看其他铺源",
                    216,
                    e1 + 52,
                    14,
                    q,
                    "center",
                    !1,
                  ));
                let o1 = v.findIndex((a1) => a1.length > 0);
                a.button(
                  125,
                  e1 + 82,
                  182,
                  44,
                  C ? "重置筛选" : o ? "查看全区" : o1 >= 0 ? "看看" + w[o1] : "返回",
                  C ? V : o ? J : o1 >= 0 ? () => _(o1) : e,
                );
                return;
              }
              let G = l.H - a.y - R,
                $ = S * z.length + 10;
              ((B = Math.max(0, $ - G)), (P.offset = Math.min(B, Math.max(0, P.offset))));
              let Q = l.ctx;
              (Q.save(), Q.beginPath(), Q.rect(0, R + a.y, 432, G), Q.clip());
              for (let e1 = Math.floor(P.offset / S); e1 < z.length; e1++) {
                let o1 = R + e1 * S - P.offset + 2;
                if (o1 >= R + G) break;
                let a1 = z[e1],
                  h1 = a1.id === l.lot.id,
                  m1 = h1 ? c.rent : c.deals[a1.id]?.[0],
                  M1 = m1 ? "\xA5" + m1.toLocaleString("en-US") + "/月" : "待询租",
                  u1 =
                    c.sign && h1
                      ? "已签约"
                      : x.has(a1.id)
                        ? c.hold?.id === a1.id
                          ? "已付定金"
                          : h1 && l.pickedShop
                            ? "当前关注"
                            : a1.shop.vacant
                              ? ""
                              : "转让"
                        : c.leases[a1.id]?.patience === 0
                          ? "不愿再谈"
                          : "已下架";
                (a.box(15, o1, 400, 73, 16, h1 ? l1 : "white", h1 ? D : ""),
                  this.storefront(27, o1 + 10, a1.shop.networkId),
                  a.text(a1.title, 95, o1 + 23, 17, X, "left", !0, 205));
                let F = [
                  c.leases[a1.id]?.checked ? "实测 " + a1.area : "约 " + O(a1),
                  "㎡  \xB7  " +
                    (a1.shop.vacant
                      ? a1.shop.kind
                      : a1.shop.name +
                        " · " +
                        (["空转", "带装修", "整店含货"][
                          c.market?.shops[a1.shop.networkId]?.sale?.mode
                        ] ?? "转让")),
                ].join(" ");
                (a.text(F, 95, o1 + 50, 14, q, "left", !1, 182),
                  u1 && a.text(u1, 378, o1 + 23, 13, h1 ? D : r1, "right"),
                  a.text(
                    n === "notes" ? (k.get(a1.id) || 0) + " 条笔记" : M1,
                    378,
                    o1 + 50,
                    14,
                    n === "notes" || m1 ? D : q,
                    "right",
                    !0,
                    98,
                  ),
                  a.icon("arrow", 396, o1 + 37, 15, q));
                let I = Math.max(o1, R),
                  A = Math.min(o1 + 73, R + G);
                A > I && a.hit(15, I, 400, A - I, () => (r ? r(a1) : l.selectShop(a1, n, m)));
              }
              if ((Q.restore(), B > 0)) {
                let e1 = Math.max(34, (G * G) / $);
                a.box(422, R + ((G - e1) * P.offset) / B, 4, e1, 2, "#b39b7e");
              }
            },
            (L, G) => {
              let $ = Math.min(B, Math.max(0, P.offset - G));
              return ($ !== P.offset && ((P.offset = $), (l.dirty = !0)), !0);
            },
          );
        };
      m();
    }
    storefront(n, e, o) {
      let { ctx: i, paper: s } = this.p,
        r = ["#ef8859", "#79b3a2", "#e9af4b", "#de857f"][o % 4],
        l = "#694533";
      (s.box(n, e, 55, 53, 13, v1),
        s.box(n + 10, e + 17, 36, 27, 2, "#ffe5b5", l),
        s.box(n + 14, e + 24, 13, 12, 1, "#b8dad3", l),
        s.box(n + 31, e + 24, 10, 20, 1, "#97c7bd", l),
        s.box(n + 33, e + 34, 2, 2, 1, l),
        s.box(n + 7, e + 43, 42, 3, 1.5, "#b98a61", l),
        i.save(),
        i.translate(n, e + s.y),
        (i.lineJoin = "round"),
        (i.lineWidth = 1.4),
        (i.strokeStyle = l));
      for (let a = 0; a < 5; a++) {
        let c = 10 + a * 7.2,
          h = 6 + a * 8.8;
        (i.beginPath(),
          i.moveTo(c, 9),
          i.lineTo(c + 7.2, 9),
          i.lineTo(h + 8.8, 18),
          i.bezierCurveTo(h + 8.8, 23, h, 23, h, 18),
          i.closePath(),
          (i.fillStyle = a % 2 ? "#fff9e8" : r),
          i.fill(),
          i.stroke());
      }
      (i.restore(),
        s.box(n + 5, e + 33, 8, 8, 4, "#91b767", l),
        s.box(n + 6, e + 39, 7, 6, 1, "#df8056", l));
    }
  };
function G8(t) {
  let n = t.paper,
    e = t.s,
    o = t.lot,
    i = t.H,
    s = t.ctx,
    r = !t.card && t.z <= 0.43,
    l = i - 73;
  n.y = 0;
  if (e.sign && !e.done) return signedDistrict(t);
  let a = (p, g, m, b, y, x, v = "white", w = X, k = 15) => n.button(p, g, m, b, y, x, v, w, k),
    c = t.rentals.length;
  if (r) {
    let p = t.dy;
    t.box(0, 0, 432, p, 0, "#fff2d9");
    let g = Math.min(202, (p - 60) * 2.38);
    if (p > 200) {
      (s.save(), (s.fillStyle = "#fffbef"));
      for (let [y, x] of [
        [284, p - 124],
        [375, p - 142],
      ])
        for (let v = 0; v < 3; v++)
          (s.beginPath(),
            s.arc(y + v * 14, x + (v === 1 ? -6 : 0), v === 1 ? 14 : 10, 0, Math.PI * 2),
            s.fill());
      for (let y = 0; y < 13; y++) {
        let x = 173 + y * 21,
          v = 33 + ((y * 29) % 54);
        t.box(x, p - v, 22, v, 2, "#f7e2b8");
        for (let w = 0; w < 2; w++) t.box(x + 4 + 8 * w, p - v + 7, 5, 6, 1, "#fffae8");
      }
      s.restore();
    }
    if (
      (g > 75 && ut(s, 420 - g, p - 4, g, e.mapId ?? 0),
      t.text(
        L1(e.mapId ?? o.mapId).title,
        18,
        Math.max(75, p / 2 + 15),
        p > 125 ? 26 : 22,
        X,
        "left",
      ),
      p > 126)
    ) {
      let y = V5(e.seed, e.mapId, e.time);
      if (y) {
        let v = y.includes("假日高峰"),
          w = e.mapId === 9 && y !== "非赶集日",
          k = v
            ? "假日高峰"
            : w && y3(e.time) === "已散集"
              ? "已散集"
              : y.replace("稻香农品", "农品");
        a(110, p / 2 - 2, 100, 33, k + " \u203A", t.time, v || w ? "#ffdf8c" : l1, X, 14);
      }
      let x = t.cityData.strips.reduce((v, w) => v + w.shops.length, 0);
      n.text(
        x + " 间门面 \xB7 " + c + " 空铺 \xB7 " + t.transfers.length + " 转让",
        18,
        p / 2 + 45,
        13,
        q,
        "left",
        !0,
        199,
      );
    }
    (s.save(), (s.lineJoin = "round"), _3(s, 432, 10, 24), s.restore());
    let m = t.dy + 1e3 * t.z;
    (t.box(0, p - 2, 432, 3, 0, "#926342"), t.box(0, m, 432, 3, 0, "#926342"));
    let b = (m + l - (l - m > 200 ? 152 : l - m > 134 ? 100 : 54)) / 2;
    l - m >= 88 &&
      [
        ["小区", "#519875"],
        ["学校", "#df9c42"],
        ["办公", "#6195b6"],
        ["医院", "#cd7c92"],
        ["空铺", "#eb762d"],
        ["转让", "#9360ac"],
      ].forEach(([x, v], w) => {
        let k = 20 + w * 67;
        (t.box(k, b - 6, 12, 12, 4, v, "#684832"), t.text(x, k + 17, b, 13, X, "left"));
      });
  }
  if (
    (t.box(11, 15, 133, 40, 13, "#9b6641"),
    t.box(11, 13, 133, 40, 13, "#ffdf8c", "#67442c"),
    n.icon("coin", 31, 33, 23),
    n.text("\xA5 " + (e.cash / 1e4).toFixed(2) + " 万", 91, 34, 16, X, "center", !0, 93),
    n.hit(11, 13, 133, 40, t.wallet),
    a(151, 13, 77, 40, learningShop(t)?"首店课堂":"换地图", t.maps, D, "white", 14),
    a(
      235,
      13,
      186,
      40,
      y1(e.time) + " " + H2(e.seed, e.mapId ?? 0, e.time).label + "  " + f1(e.time),
      t.time,
      "white",
      X,
      15,
    ),
    t.drawer.onMap)
  )
    return;
  let h = r ? t.dy + 14 : 71;
  (r
    ? (n.box(369, h, 51, 37, 11, U1),
      n.text("全区", 394.5, h + 19, 14, "white", "center"),
      n.hit(369, h, 51, 37, t.overview))
    : a(369, h, 51, 40, "全区", t.overview),
    a(369, h + 47, 51, 42, "＋", () => t.zoom(t.z * 1.82), "white", X, 23),
    a(369, h + 96, 51, 42, "\u2212", () => t.zoom(t.z / 1.82), "white", X, 23),
    t.card && a(369, h + 145, 51, 40, "定位", () => t.locate(o), "white", D, 14),
    typeof openBgmMenu === "function" &&
      a(
        367,
        (r ? t.dy + 160 : 266) + 47,
        53,
        36,
        BGM.enabled ? "♪音乐" : "♪静音",
        () => openBgmMenu(t),
        BGM.enabled ? "#fff7e0" : "#e9d7bd",
        BGM.enabled ? D : q,
        12,
      ));
  let f = [5, 10, 20, 50, 100, 200].find((p) => p * t.z >= 37) || 200,
    d = r ? t.dy + t.z * 1e3 - 37 : i - (t.card ? 309 : 169);
  if (
    (t.box(12, d, f * t.z + 18, 29, 7, "#fffbebed", "#a88462"),
    t.text(f + " 米", 21 + (f * t.z) / 2, d + 10, 12),
    t.box(21, d + 20, f * t.z, 2, 1, X),
    t.card)
  ) {
    let p = l - 204,
      shopNotes = y4(e, o.id).length;
    (n.hit(0, p, 432, i - p, () => {}),
      t.box(5, p, 422, 254, 19, "#fff6e4", "#674434"),
      t.box(26, p + 29, 146, 8, 4, "#ffda87"),
      n.text(o.title, 20, p + 23, 20, X, "left", !0, 170),
      n.text(
        o.shop.vacant
          ? o.mall ? "商场内铺 · "+o.floor+"F" : o.duplex ? "双层整租 · 1–2F" : (o.estate?.name ?? o.shop.kind) +
              " \xB7 " +
              (o.estate ? "底商" : o.shop.corner ? "双门" : "临街")
          : "营业中 \xB7 " + o.shop.name,
        196,
        p + 24,
        13,
        q,
        "left",
        !0,
        112,
      ),
      a(
        312,
        p + 9,
        66,
        28,
        shopNotes ? "笔记 " + shopNotes : "笔记",
        () => t.book.open(o.id, 0, 0, !1, "", () => t.locate(o)),
        l1,
        D,
        12,
      ),
      n.text("\xD7", 402, p + 23, 24, q, "center"),
      n.hit(380, p, 48, 46, () => {
        ((t.card = !1), t.pan(0, 0));
      }));
    let g = e.leases[o.id]?.checked,
      checkedClues = i3.filter((cName) => y4(e, o.id).some((entry) => entry.topic === cName)).length;
    [
      [
        g ? "\u2713 实测面积" : "招租约 " + p2(o).advert + " ㎡",
        g ? o.area + " ㎡" : "实地量房",
        () => t.lease.inspect(() => t.locate(o)),
      ],
      e.sign
        ? ["合同月租", e.rent.toLocaleString() + " 元"]
        : [
            checkedClues ? "\u2713 查铺与隐患" : "邻铺 \xB7 水电",
            checkedClues ? "已查 " + checkedClues + "/" + i3.length : "查铺与隐患",
            () => t.guide.study(() => t.locate(o)),
          ],
      [
        e.walks[o.id] ? "\u2713 步行距离" : "步行距离",
        e.walks[o.id] ? e.walks[o.id] + " 米" : "去测距离",
        () => t.walk.start(),
      ],
    ].forEach(([x, v, w], k) => {
      let M = 15 + k * 136;
      (n.box(M, p + 45, 130, 57, 11, "white"),
        n.text(x, M + 11, p + 60, 12, x.startsWith("\u2713") ? D : q, "left", !1),
        n.text(v, M + 11, p + 84, 16, w ? D : X, "left", !0, 99),
        w && (n.icon("arrow", M + 115, p + 83, 14, D), n.hit(M, p + 45, 130, 57, w)));
    });
    let b = !e.sign && e.market?.shops[o.shop.networkId]?.sale;
    if (e.sign) {
      (a(15, p + 109, 198, 38, "＋ 记一笔", () => t.book.memo(o.id), l1, D),
        a(219, p + 109, 198, 38, "查看本店笔记", () => t.book.open(o.id, 0, 0, !1, "", () => t.locate(o)), v1, X));
    } else if (b) {
      (a(15, p + 109, 130, 38, "看店内", () => seeInside(t, o, () => t.locate(o)), D, "white"),
        a(151, p + 109, 130, 38, "联系原店主", () => t.owner(o.shop.networkId), v1, X),
        a(287, p + 109, 130, 38, "＋ 记一笔", () => t.book.memo(o.id), l1, D));
    } else {
      (a(15, p + 109, 198, 38, "看店内", () => seeInside(t, o, () => t.locate(o)), D, "white"),
        a(219, p + 109, 198, 38, "＋ 记一笔", () => t.book.memo(o.id), l1, D));
    }
    if(learningShop(t))paintLesson(t,p-62,shopLesson(t));
    let y = learningShop(t)?null:t.due.advice();
    if (
      (y &&
        (n.box(15, p - 37, 402, 34, 11, "#ffedbf", "#bc8340"),
        n.text("选址提示 \xB7 " + y, 216, p - 20, 13, X, "center", !0, 390),
        n.hit(15, p - 37, 402, 34, () => {})),
      e.sign)
    ) {
      a(15, p + 154, 130, 43, "退租结算", t.due.release, v1, r1);
      let x = e.venture?.dishes.length;
      a(151, p + 154, 266, 43, "进入店铺", t.workshop.open, D, "white", 17);
    } else {
      a(15, p + 154, 155, 43, "店前蹲点", t.watch, "#ffda85", X, 17);
      let x =
        e.leases[o.id]?.patience === 0
          ? "不愿再谈"
          : e.rent
            ? "\xA5" + e.rent.toLocaleString() + "/月"
            : "询价";
      (n.box(177, p + 156, 240, 43, 12, "#443021"),
        n.box(177, p + 154, 240, 43, 12, D, "#443021"),
        n.icon("phone", 199, p + 175, 22, "white"),
        n.text("联系房东", 218, p + 176, 18, "white"),
        n.box(302, p + 162, 106, 27, 9, "#fff1c6"),
        n.text(x, 355, p + 176, 14, X, "center", !0, 99),
        n.hit(177, p + 154, 240, 43, t.landlord));
    }
  } else {
    let tipY = l - 56;
    if (e.sign) {
      (n.box(15, tipY, 402, 46, 13, "#fff6de", D),
        n.icon("pin", 37, tipY + 23, 20, D),
        n.text("我的店 \xB7 " + r0(e), 56, tipY + 23, 15, X, "left", !0, 236),
        n.text("进入店铺", 378, tipY + 23, 14, D, "right"),
        n.icon("arrow", 392, tipY + 23, 16, D),
        n.hit(15, tipY, 402, 46, t.workshop.open));
    } else if(learningShop(t)){
      paintLesson(t,l-67,shopLesson(t));
    } else if (!t.pickedShop) {
      (n.box(15, tipY, 402, 46, 13, "#fff6de", "#c79a66"),
        n.icon("shop", 37, tipY + 23, 20, D),
        n.text("点地图挑空铺或转让铺，也可点找铺浏览", 56, tipY + 23, 14, X, "left", !0, 260),
        n.text("找铺", 378, tipY + 23, 14, D, "right"),
        n.icon("arrow", 392, tipY + 23, 16, D),
        n.hit(15, tipY, 402, 46, t.list));
    } else {
      let curLease = e.leases[o.id],
        hintTxt = d2(curLease)
          ? "租约已问齐 · 可谈价看合同"
          : curLease?.checked
            ? "已量房 · 建议蹲点或问房东"
            : "点定位看详情与实地量房";
      (n.box(15, tipY, 402, 46, 13, "white", "#c79a66"),
        n.icon("pin", 37, tipY + 23, 20, D),
        n.text(o.title, 56, tipY + 15, 14, X, "left", !0, 240),
        n.text(hintTxt, 56, tipY + 34, 12, q, "left", !1, 250),
        n.text("定位", 378, tipY + 23, 14, D, "right"),
        n.icon("arrow", 392, tipY + 23, 16, D),
        n.hit(15, tipY, 402, 46, () => t.locate(o)));
    }
    r &&
      !learningShop(t) && l - (t.dy + 422) > 134 &&
      n.text("点建筑查周边客源，点橙色或紫色圆点看铺位", 216, tipY - 18, 13, q, "center", !1);
  }
  t.box(0, l + 3, 432, 90, 14, "#fffaf0", "#654433");
  let u = [
    ["shop", "找铺", t.list, "#ffd38a"],
    ["book", "笔记", () => t.notes(0), "#b5deca"],
    ["message", "情报", t.localNews, "#f6d895"],
    ["mic", "连麦", t.call, "#fabbad"],
  ];
  (u.forEach(([p, g, m, b], y) => {
    let x = 432 / u.length,
      v = x * (y + 0.5);
    (p === "shop"
      ? (t.box(v - 40, l + 13, 80, 26, 12, b),
        n.icon(p, v - 27, l + 25, 23),
        n.text("空铺 " + c, v + 13, l + 26, 13, X, "center", !0, 55))
      : (t.box(v - 18, l + 13, 36, 26, 12, b),
        p === "message"
          ? (n.box(v - 12, l + 16, 24, 18, 4, "#fffbde", X),
            s.save(),
            s.beginPath(),
            s.moveTo(v - 11, l + 18),
            s.lineTo(v, l + 26),
            s.lineTo(v + 11, l + 18),
            (s.strokeStyle = X),
            (s.lineWidth = 1.8),
            s.stroke(),
            s.restore())
          : n.icon(p, v, l + 25, 26)),
      n.text(g, v, l + 54, 15, X, "center"),
      n.hit(y * x, l + 3, x, 70, m));
  }),
    e.done &&
      ((t.hits = []),
      a(235, 13, 186, 40, "回到主菜单", t.title, D, "white"),
      a(151, 13, 77, 40, "复盘", () => t.finish(e.done), U1, "white")));
}
var _8 = (t, n, e) => Math.max(n, Math.min(e, t)),
  Se = (t) => Number(t.toPrecision(12));
function Me(t, n) {
  let e = 0,
    o = t[0];
  for (let s = 0; s < n.length; s++) {
    let r = t[s + 1],
      l = n[s];
    if (l === "\xD7") o *= r;
    else if (l === "\xF7") {
      if (r === 0) throw Error("不能除以零");
      o /= r;
    } else ((e += o), (o = l === "+" ? r : -r));
  }
  let i = Se(e + o);
  if (!Number.isFinite(i)) throw Error("数值过大");
  return i;
}
