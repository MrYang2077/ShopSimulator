var k6 = (t) =>
    (t < 0 ? "\u2212" : "") +
    "\xA5" +
    Math.abs(t).toLocaleString("en-US", { maximumFractionDigits: 2 }),
  Nn = "#aa4c32",
  bt = [
    ["price", "平均售价", "每单平均实收，已扣除折扣", 9999],
    ["cost", "每单成本", "食材、包装、平台抽成等每单变动成本", 9999],
    ["labour", "每月人工", "每月员工工资及其他用工成本", 9999999],
    ["rent", "每月房租", "仅用于假设，不改变实际租约", 9999999],
    ["other", "每月杂费", "水电、物业、推广、利息等其他固定开销", 9999999],
    ["orders", "日均单量", "计划每天卖出多少单", 99999],
    ["capital", "回本投入", "一次性投入，排除可退押金与已按月计的预付租金", 9999999],
  ],
  Planning = class extends Paper {
    constructor(n) {
      super(n);
    }
    sheet(n, e) {
      this.y = 0;
      let o = this.p,
        i = o.s,
        s = o.lot,
        r = n.food,
        l = s.shop.networkId + "/" + r,
        a = () => {
          let g = i.leases[s.id],
            m = i.sign || d2(g),
            b = $1(i),
            y = M0(i, r),
            [, x, v, w] = D1[r],
            k = [6, 4, 9][x],
            M = v + k,
            P = i.folders
              .find((T) => T.lot === s.id)
              ?.entries.some((T) => T.topic === "水电与设备" && T.rating !== "上次挂牌");
          return {
            price: M,
            cost: k,
            labour: w,
            rent: i.rent || 0,
            other: (m ? b.management : 0) + (v2(i) - i.living) * 30,
            orders: 0,
            capital:
              (m ? b.fee + b.inventory : 0) +
              y.kit +
              y.stock +
              (g?.checked ? y.decor + y.upgrades : 0) +
              (P ? y.repair : 0),
          };
        },
        c = i.worksheets?.[l] ?? a(),
        h = nt(c),
        f = !c.orders;
      (this.box(26, e, 380, 75, 14, f || h.profit > 0 ? l1 : "#fde5d0"),
        [
          ["保本单量", h.threshold === null ? "无法保本" : h.threshold + " 单/天"],
          ["月净收益", f ? "待填单量" : k6(h.profit)],
          ["预计回本", f ? "待填单量" : h.months === null ? "无法回本" : h.months + " 个月"],
        ].forEach(([g, m], b) => {
          (this.text(g, 90 + b * 126, e + 20, 13, q, "center"),
            this.text(m, 90 + b * 126, e + 49, 17, f || h.profit > 0 ? D : Nn, "center", !0, 121));
        }));
      let u = (g) => {
        let [m, b, y, x] = bt[g];
        w2(
          b,
          c[m],
          y,
          0,
          x,
          (v) => {
            o.s !== i ||
              o.lot.id !== s.id ||
              (((i.worksheets ?? (i.worksheets = {}))[l] = { ...c, [m]: v }),
              o.store(),
              (o.dirty = !0));
          },
          g < 2 ? "price" : m === "orders" ? "orders" : "amount",
        );
      };
      (bt.forEach(([g, m], b) => {
        let y = 26 + (b % 2) * 194,
          x = e + 84 + Math.floor(b / 2) * 50;
        (this.box(y, x, 186, 44, 11, "#fffdf7", "#d9bc91"),
          this.text(m, y + 9, x + 22, 13, q),
          this.text(
            (g === "orders" ? (f ? "请填写" : c[g] + " 单") : k6(c[g])) + " \u203A",
            y + 177,
            x + 22,
            15,
            D,
            "right",
            !0,
            108,
          ),
          this.hit(y, x, 186, 44, () => u(b)));
      }),
        this.button(
          220,
          e + 234,
          186,
          44,
          "重置本品类",
          () => {
            (delete i.worksheets[l], (o.dirty = !0));
          },
          v1,
          r1,
          14,
        ),
        [
          c.rent
            ? i.worksheets?.[l]
              ? "已保存你的试算 \xB7 不影响询价和真实扣款"
              : "点数值可改 \xB7 首次带入参考值，试算不扣款"
            : "还没填租金 \xB7 当前按零租金试算，请点房租补入",
          "每单毛利 " + k6(h.margin) + "，每月固定开支 " + k6(h.fixed),
          h.margin <= 0
            ? "售价低于每单成本，请提高售价或压低成本。"
            : f
              ? "请结合蹲点观察填写预计日均单量。"
              : h.profit <= 0
                ? "当前单量不够覆盖月固定开支。"
                : "每月按 30 天估算，回本期精确到 0.1 个月。",
          "回本投入不含可退押金和已按月计入的房租。",
          "初值仅为参考，未询租按零租、未核实修缮费未计。",
          "人工初值含基础人手，水电推广可自行补入。",
          "修改后不随新报价自动覆盖，点重置可重新带入。",
        ].forEach((g, m) =>
          this.text(g, 31, e + 301 + m * 23, 13, m === 0 ? D : q, "left", m === 0, 370),
        ));
    }
  };
var gt = "#fff5df",
  xt = (t, n) => Math.min(n, Math.max(0, t)),
  n8 = (t) => (t < 0 ? "\u2212" : "") + "\xA5" + Math.abs(t).toLocaleString("en-US"),
  Drawer = class extends Paper {
    constructor() {
      super(...arguments);
      this.layers = [];
      this.planner = new Planning(this.p);
      this.dismiss = () => {
        (this.layers.pop(), (this.p.dirty = !0));
      };
    }
    worksheet() {
      let e = this.p,
        o = {
          standalone: !0,
          tab: 2,
          food: 0,
          picking: !1,
          family: 0,
          sign: () => {},
          quit: () => {},
        };
      this.present("回本试算  /  " + e.lot.title, "", [], !1, o);
    }
    get active() {
      return !!this.layers.length;
    }
    get onMap() {
      return !!this.layers[0]?.bottom;
    }
    get locked() {
      return !!this.layers[this.layers.length - 1]?.locked;
    }
    clear() {
      this.layers = [];
    }
    present(e, o, i, s = !1, r, locked = !1) {
      ((s || r) && this.clear(),
        this.layers.push({
          title: e,
          body: o,
          choices: i,
          bottom: s,
          offset: 0,
          limit: 0,
          order: r,
          locked: !!locked,
        }),
        (this.p.dirty = !0));
    }
    checkout(e, o, i, s, r) {
      this.present(e, o, [], !1, {
        sign: i,
        hold: s,
        quit: r,
        food: 0,
        tab: 0,
        picking: !1,
        family: 0,
      });
    }
    scroll(e) {
      let o = this.layers[this.layers.length - 1];
      return o ? ((o.offset = xt(o.offset - e, o.limit)), (this.p.dirty = !0), !0) : !1;
    }
    wrap(e, o, i = 15) {
      let s = this.p.ctx;
      s.font = i + 'px "Microsoft YaHei",sans-serif';
      let r = [];
      for (let l of e.split(`
`)) {
        let a = "";
        for (let c of l)
          (a &&
            s.measureText(a + c).width > o - 16 &&
            (!/[，。？！、」）]/.test(c) || s.measureText(a + c).width > o - 4) &&
            (r.push(a), (a = "")),
            (a += c));
        a && r.push(a);
      }
      return r;
    }
    viewport(e, o, i, s, r) {
      let { ctx: l, hits: a } = this.p,
        c = a.length;
      ((e.limit = Math.max(0, s - i)),
        (e.offset = xt(e.offset, e.limit)),
        l.save(),
        l.beginPath(),
        l.rect(0, o, 432, i),
        l.clip(),
        r(o - e.offset),
        l.restore());
      for (let h = a.length - 1; h >= c; h--) {
        let f = a[h],
          d = Math.min(o + i, f[1] + f[3]);
        ((f[1] = Math.max(o, f[1])), (f[3] = d - f[1]), f[3] <= 0 && a.splice(h, 1));
      }
      if (e.limit) {
        let h = Math.max(28, (i * i) / s);
        this.box(e.bottom ? 421 : 410, o + ((i - h) * e.offset) / e.limit, 4, h, 2, "#b88a65");
      }
    }
    draw() {
      this.y = 0;
      let e = this.p;
      for (let o of this.layers)
        ((e.hits = []),
          e.box(0, 0, 432, e.H, 0, o.bottom ? "#331b1038" : "#331b107f"),
          this.hit(0, 0, 432, e.H, o.locked ? () => {} : this.dismiss),
          o.audio ? o.audio.draw(this) : o.order ? this.payment(o, o.order) : this.details(o));
    }
    details(e) {
      let o = this.p,
        i = e.bottom,
        s = i ? 5 : 14,
        r = 432 - s * 2,
        l = this.wrap(e.body, r - 48),
        a = l.length * 23 + (l.length ? 24 : 0),
        c = e.choices,
        h = [],
        f = (v) => v && !v[0].includes("	") && v[0].length <= 10 && !/^(回到地图|返回)/.test(v[0]);
      for (let v = 0; v < c.length; v++)
        c.length > 2 && f(c[v]) && f(c[v + 1]) ? h.push([c[v], c[++v]]) : h.push([c[v]]);
      let d = c.some(([v]) => v.includes("	")) ? 63 : 52,
        u = a + h.length * d + 6,
        p = i ? 64 : 59,
        g = Math.min(u + p + 13, i ? Math.min(462, o.H * 0.61) : o.H - 100),
        m = i ? o.H - g : (o.H - g) / 2;
      (this.hit(s, m, r, g, () => {}),
        o.box(s, m + 3, r, g + (i ? 30 : 0), 21, "#71422e"),
        o.box(s, m, r, g + (i ? 30 : 0), 21, gt, "#623d2b"),
        i && this.box(187, m + 7, 58, 4, 2, "#c3a082"));
      let b = m + (i ? 36 : 29);
      (this.icon(i ? "pin" : "book", s + 27, b, 21, D),
        this.text(e.title, s + 46, b, e.title.length > 14 ? 16 : 18, X, "left", !0, e.locked ? r - 68 : r - 131),
        e.locked || this.button(s + r - 74, b - 18, 60, 35, "关闭", this.dismiss, "white", q, 14));
      let y = s + 14,
        x = r - 28;
      this.viewport(e, m + p, g - p - 11, u, (v) => {
        (l.length &&
          (this.box(y, v + 1, x, a - 7, 12, "#fffdf6", "#e1c59f"),
          l.forEach((w, k) =>
            this.text(w, y + 12, v + 21 + k * 23, 15, k ? q : X, "left", !1, x - 23),
          )),
          h.forEach((w, k) => {
            let M = v + a + k * d + 2;
            M + d < m + p ||
              M >= m + g - 11 ||
              w.forEach(([P, T, E], O) => {
                let z = w.length > 1 ? (x - 9) / 2 : x,
                  Z = y + O * (z + 9),
                  V = () => {
                    (this.dismiss(), T());
                  },
                  _ = /^(回到地图|返回|取消|再考虑|暂不|继续调查|继续查铺)/.test(P),
                  J = E?.startsWith("#a"),
                  C =
                    !_ &&
                    !J &&
                    (E === "#e66415" ||
                      (!k && !O && !c.some((S) => S[2] === "#e66415") && c.length < 7));
                if (P.includes("	")) {
                  let [S, R] = P.split("	");
                  (this.box(Z, M, z, d - 8, 12),
                    this.icon("shop", Z + 23, M + 27, 23, D),
                    this.text(S, Z + 46, M + 17, 16, X, "left", !0, z - 80),
                    this.text(R, Z + 46, M + 38, 13, q, "left", !1, z - 80),
                    this.icon("arrow", Z + z - 20, M + 27, 17, D),
                    this.hit(Z, M, z, d - 8, V));
                } else
                  P.length > 23
                    ? (this.box(Z, M, z, d - 9, 11, E === "#e66415" ? D : "white"),
                      this.text(P, Z + 10, M + 22, 13, E === "#e66415" ? "white" : X, "left", !0, z - 18),
                      this.hit(Z, M, z, d - 9, V))
                    : this.button(
                        Z,
                        M,
                        z,
                        d - 10,
                        P,
                        V,
                        C ? D : J ? "#ffe3dc" : _ ? "#f1e3cc" : w.length > 1 ? l1 : "white",
                        C ? "white" : J ? r1 : _ ? q : X,
                        P.length > 20 ? 14 : 15,
                      );
              });
          }));
      });
    }
    payment(e, o) {
      let i = this.p,
        s = i.s,
        r = $1(s),
        l = Math.min(i.H - 46, 656),
        a = (i.H - l) / 2,
        c = a + l,
        h = s5(s, 30).total,
        f = s.cash - r.total - h;
      (this.hit(11, a, 410, l, () => {}),
        this.box(11, a, 410, l, 21, gt, U1),
        this.text(e.title, 28, a + 33, 17, X, "left", !0, 240),
        this.button(276, a + 14, 65, 36, "计算器", () => (i.calc.open = !0), l1, D, 14),
        this.button(348, a + 14, 58, 36, "关闭", this.dismiss, "white", q, 14),
        o.standalone ||
          (this.box(26, a + 64, 380, 83, 14, U1),
          this.text("本次付款", 43, a + 85, 13, "#ffe0b5"),
          this.text("付款后余额", 389, a + 85, 13, "#ffe0b5", "right"),
          this.text(n8(r.total), 43, a + 118, 23, "white"),
          this.text(n8(f), 389, a + 118, 22, f < 0 ? "#ffbba1" : "#adedd0", "right")));
      let d = a + (o.standalone ? 12 : 161);
      (o.standalone ||
        this.tabs(26, d, 380, 43, ["租约明细", "资金试算", "回本试算"], o.tab, (g) => {
          ((o.tab = g), (o.picking = !1), (e.offset = 0));
        }),
        o.tab >= 1 &&
          this.button(
            26,
            d + 54,
            380,
            39,
            o.picking ? "收起品类" : "换品类  \xB7  " + g1[o.food] + "   \u25BE",
            () => {
              ((o.picking = !o.picking), (e.offset = 0));
            },
            v1,
            r1,
          ));
      let u = d + (o.tab ? 106 : 57);
      if (o.picking) {
        this.tabs(26, u, 380, 40, ["饮品甜品", "早餐轻食", "主食快餐"], o.family, (m) => {
          ((o.family = m), (e.offset = 0));
        });
        let g = D1.map((m, b) => ({ food: m, k: b })).filter((m) => m.food[1] === o.family);
        (this.viewport(e, u + 48, c - u - (o.standalone ? 88 : 122), Math.ceil(g.length / 3) * 47 + 16, (m) => {
          g.forEach(({ food: b, k: y }, x) => {
            let v = y === o.food;
            this.button(
              26 + (x % 3) * 128,
              m + 2 + Math.floor(x / 3) * 47,
              122,
              39,
              b[0],
              () => {
                ((o.food = y), (o.picking = !1), (e.offset = 0));
              },
              v ? D : "white",
              v ? "white" : X,
              14,
            );
          });
        }),
          this.text(
            s.sign ? "切换试算不改变已选品类" : "仅更换试算品类，签约后再正式选品",
            216,
            c - 53,
            14,
            q,
            "center",
          ));
        return;
      }
      if (o.tab >= 2) {
        let g = c - (o.standalone ? 24 : 126);
        if ((this.viewport(e, u, g - u, 495, (m) => this.planner.sheet(o, m)), o.standalone)) return;
      } else {
        let g = o.tab ? "" : i.due.advice(),
          m = (
            (g
              ? "选址提示 \xB7 " +
                g +
                `
`
              : "") + e.body
          )
            .split(
              `
`,
            )
            .filter((w) => !w.startsWith("本次付款 ")).join(`
`),
          b = this.wrap(o.tab ? i.guide.budgetSummary(o.food) : m, 364, 14),
          y = c - 127 - u,
          x = o.tab ? 0 : 57,
          v = Math.max(23, Math.min(32, Math.floor((y - 14 - x) / b.length)));
        if (!o.tab) {
          let w = [s.rent * r.deposit, s.rent * r.months, r.fee + r.inventory],
            k = ["押金", r.annual ? "首年租金" : "首期租金", r.inventory ? "转让及存货" : "转让费"];
          (this.stack(27, u, 378, 8, w, [D, "#4c86a5", "#eb9c41"]),
            w.forEach((M, P) => {
              (this.text(k[P], 86 + P * 129, u + 21, 12, q, "center", !1),
                this.text(n8(M), 86 + P * 129, u + 40, 14, X, "center", !0, 116));
            }));
        }
        (this.box(26, u + x, 380, y - x, 13, "#fffdf6", "#d7b795"),
          this.viewport(e, u + 4 + x, y - 8 - x, b.length * v + 22, (w) => {
            b.forEach((k, M) => {
              let P = w + M * v + v / 2 + 3;
              M % 2 === 1 && this.box(30, P - v / 2, 372, v, 4, "#faefdc");
              let T = o.tab && k.match(/^([^ ]+) ([−¥\d][^ ]*|待量房|待验设备|待询租|待问齐条款|已含租金内|已含租)$/);
              T
                ? (this.text(T[1], 40, P, 14, X), this.text(T[2], 391, P, 15, D, "right"))
                : this.text(
                    k,
                    40,
                    P,
                    14,
                    /选址提示|轻松提示|禁止|未查|未计|尚未|还差|缺口/.test(k) ? r1 : X,
                    "left",
                    !M,
                    353,
                  );
            });
          }));
      }
      (o.hold
        ? this.button(26, c - 115, 124, 40, "付定金留铺", o.hold, l1, D, 14)
        : this.text(
            s.hold?.id === i.lot.id ? "已抵扣定金" : "确认后才扣款",
            89,
            c - 94,
            14,
            D,
            "center",
          ),
        this.button(
          156,
          c - 115,
          120,
          40,
          i.due.audit ? "看审合同意见" : "请人审合同",
          i.due.review,
          l1,
          D,
          14,
        ),
        this.button(282, c - 115, 124, 40, "放弃本局并复盘", o.quit, "white", r1, 14),
        this.button(26, c - 62, 96, 46, "再考虑一下", this.dismiss, "white", q, 14),
        s.hold?.id === i.lot.id
          ? (this.box(128, c - 62, 101, 46, 12, "#eee2d1", "#d4c0ab"),
            this.text("定金已锁价", 178, c - 39, 13, q, "center"))
          : this.button(128, c - 62, 101, 46, "我要谈价", () => i.lease.talk(), "#ffda85", X, 16),
        this.button(235, c - 62, 171, 46, "签约并付款 \xB7 30 分钟", o.sign, D, "white", 15));
    }
  };
var b4 = 1440,
  T0 = 2160,
  P6 = 15,
  vt = 100,
  A0 = (t) => y1(t) + " " + f1(t),
  o8 = (t) => "\xA5" + t.toLocaleString("en-US"),
  S3 = (t, n) => ({ valid: !1, title: t, short: "", detail: n, cut: 0 });
function I6(t) {
  let n = t.shop.networkId * 13 + t.city * 41 + t.area;
  return n % 4 === 0 ? t.area : Math.ceil((t.area * (1.03 + (n % 5) * 0.021)) / 5) * 5;
}
function r8(t, n) {
  let e = n.id,
    o = t.market?.shops[n.shop.networkId],
    i = t.hold?.id === e && t.hold.until > t.time,
    s = i
      ? t.hold.until
      : Math.min(t.deadlines?.[e] || 1 / 0, (o?.phase === "sale" && o.next) || 1 / 0);
  return {
    active:
      (t.mapId ?? n.mapId) === n.mapId &&
      !n.shop.preparing &&
      !(t.sign && t.local?.id === e) &&
      (t.leases?.[e]?.patience ?? 1) > 0 &&
      (o
        ? o.since <= t.time &&
          ((o.phase === "empty" && n.shop.vacant && !o.sale) || (o.phase === "sale" && !!o.sale))
        : !t.market && n.shop.vacant) &&
      s > t.time,
    market: o,
    held: i,
    until: s,
  };
}
function i8(t, n) {
  return t.leases[n.id]?.checked ? n.area : I6(n);
}
function wt(t, n) {
  return Math.max(t, n) > 2 * Math.min(t, n);
}
function a8(t, n, e, o) {
  return e
    .filter(
      (i) =>
        i.id !== n.id &&
        i.city === n.city &&
        i.mapId === n.mapId &&
        i.seed === n.seed &&
        i.shop.vacant &&
        !t.leases[i.id]?.asked.includes(0),
    )
    .map((i) => ({
      l: i,
      meters: Math.hypot(i.shop.x - n.shop.x, i.shop.y - n.shop.y),
      mismatch: wt(i8(t, n), i8(t, i)),
      listing: r8(t, i),
    }))
    .filter((i) => i.meters <= vt && i.listing.active && i.listing.until > t.time + o + P6)
    .sort((i, s) => Number(i.mismatch) - Number(s.mismatch) || i.meters - s.meters);
}
function Z3(t, n) {
  let e = t.leases?.[n.id];
  if (!e) return;
  let { active: o, market: i, held: s, until: r } = r8(t, n);
  if (!o) return;
  let l = i?.since ?? t.cityStart ?? 0,
    a = e.history?.find((M) => /月租|房租|租金/.test(M.ask) && (!M.tone || M.tone === "ask")),
    c = e.offerUntil ?? (a ? a.at + T0 : 0),
    h = a?.at ?? c - T0,
    f =
      e.asked.includes(0) &&
      Number.isFinite(e.initialRent) &&
      e.initialRent > 0 &&
      h >= l &&
      h <= t.time &&
      (s || c > t.time),
    d = e.interview;
  if (!f && (!d || d.unit !== n.shop.networkId || d.at < l || d.at > t.time || d.at + T0 <= t.time))
    return;
  let u =
      !e.agreed && e.acceptedRent && e.acceptedRent.until > t.time && e.acceptedRent.until - T0 >= h
        ? e.acceptedRent
        : void 0,
    p = e.agreed ?? u,
    g = f && p && p.rent > 0 && Number.isFinite(p.rent),
    m = f ? (g ? p.rent : e.initialRent) : d.rent,
    b = f ? (g ? (u?.until ?? c) - T0 : h) : d.at,
    y = f ? (s ? r : Math.min(u?.until ?? c, c, r)) : Math.min(d.at + T0, r),
    x = i8(t, n);
  if (!(m > 0 && Number.isFinite(m) && x > 0 && y > t.time)) return;
  let v = m / x,
    w = g ? (p.annual ? "房东同意的年付月租" : "房东同意的月租") : f ? "挂牌月租" : "邻铺口述月租",
    k =
      n.title +
      " \xB7 " +
      A0(b) +
      (g ? " 谈妥" : f ? " 询租" : " 访谈") +
      `
` +
      w +
      " " +
      o8(m) +
      "，" +
      (e.checked ? "实测 " : "招租约 ") +
      x +
      " ㎡，约 " +
      o8(Math.round(v)) +
      "/㎡。";
  return { month: m, rate: v, label: k, end: y, area: x, source: w, official: f };
}
function yt(t, n) {
  let e = t.folders
    ?.find((i) => i.lot === n.id)
    ?.entries.filter((i) => i.front === n.id && i.street && !i.memo && i.until <= t.time)
    .sort((i, s) => s.until - i.until)[0];
  if (!e?.street) return "门前未蹲点";
  let o = Math.floor(e.at / b4) === Math.floor(e.until / b4) ? f1(e.until) : A0(e.until);
  return "门前 " + A0(e.at) + "\u2013" + o + " \xB7 " + e.street.n + " 人次";
}
function C6(t, n, e) {
  let o = "邻铺租金",
    i = [],
    s = (c) => ({ ...S3(o, c), rows: i });
  if (t.leases[n.id]?.neighborLock) return s("上次引用的邻铺折算后更贵，房东不再接受邻铺比价。");
  let r = Z3(t, n);
  if (!r?.official) return s("先向本铺房东问清月租。");
  if (r.end <= t.time + P6) return s(s8(n, r.end));
  let l = "",
    a = new Set();
  for (let c of e) {
    let h = c.shop.networkId;
    if (
      c.id === n.id ||
      h === n.shop.networkId ||
      a.has(h) ||
      c.mapId !== n.mapId ||
      c.city !== n.city ||
      c.seed !== n.seed
    )
      continue;
    let f = Math.hypot(c.shop.x - n.shop.x, c.shop.y - n.shop.y);
    if (!(f <= vt)) continue;
    let d = Z3(t, c);
    if (d) {
      if (d.end <= t.time + P6) {
        l = s8(c, d.end);
        continue;
      }
      (a.add(h),
        i.push({
          id: h,
          meters: f,
          month: d.month,
          source: d.source,
          address: c.title,
          valid: !0,
          title: o,
          cut: 100,
          short: c.title + " 月租 " + o8(d.month),
          detail:
            d.label +
            `
` +
            yt(t, c) +
            `
可引用至 ` +
            A0(d.end) +
            `。
` +
            r.label +
            `
` +
            yt(t, n) +
            `
直线相距约 ` +
            Math.round(f) +
            " 米。房东会按实际面积和店前客流折算，未实测的招租面积仅供参考。",
        }));
    }
  }
  return (
    i.sort((c, h) => c.meters - h.meters || c.id - h.id),
    i.length
      ? { ...i[0], rows: i }
      : s(l || "100 米内还没有有效的邻铺租金记录。可向房东询租，或在查铺时做邻铺访谈。")
  );
}
function kt(t, n, e) {
  let o = Z3(t, n),
    i = Z3(t, e);
  if (!o?.official || !i) return;
  let s = Math.floor(t.time / b4) * b4;
  function r(h) {
    let f = 0;
    for (let d = 6; d < 22; d++) f += Q5(h.side, s + d * 60 + 30).total;
    return 20 + f / 16;
  }
  let l = ((i.month * n.area) / (o.month * e.area)) * Math.pow(r(n) / r(e), 0.25),
    a = l >= 1 ? 0 : l <= 0.7 ? 300 : l <= 0.8 ? 250 : l <= 0.9 ? 200 : l <= 0.95 ? 150 : 100,
    c = wt(n.area, e.area) ? Math.round(a / 100) * 50 : a;
  return { adverse: l > 1, cut: c };
}
function s8(t, n) {
  return t.title + "的报价或铺位将在 " + A0(n) + " 到期。谈一轮要 15 分钟，届时这份证据已失效。";
}
function On(t, n) {
  let e = "空置记录",
    { market: o, active: i, until: s, held: r } = r8(t, n);
  if (!i || !n.shop.vacant || (o && (o.phase !== "empty" || o.sale)))
    return S3(e, n.title + "当前不是可租的空铺。营业中转让不能算作空置。");
  let l = Math.min(s, r ? 1 / 0 : (t.leases?.[n.id]?.offerUntil ?? 1 / 0));
  if (l <= t.time) return S3(e, n.title + "的房东报价已过期。请重新问租后再议价。");
  if (l <= t.time + P6) return S3(e, s8(n, l));
  let a = o?.since ?? t.cityStart ?? 0,
    c = t.folders
      ?.find((y) => y.lot === n.id)
      ?.entries.find(
        (y) =>
          y.topic === "转让记录" &&
          !y.memo &&
          y.rating !== "上次挂牌" &&
          (!y.key || y.key === "转让记录/" + n.id) &&
          y.at >= a &&
          y.until >= y.at &&
          y.until <= t.time,
      );
  if (!c)
    return S3(
      e,
      n.title +
        ` \xB7 还没查过转让记录。
本次连续空置超过 60 天就能用来议价。`,
    );
  let h = c.body?.match(/(?:^|\n)挂牌时空置\s*(\d+)\s*天/),
    f = o?.history?.[0],
    d =
      f &&
      c.body?.split(`
`)[0] === f &&
      /撤店，房东直租|到期退租|亏损停业|主动退租/.test(f),
    u = 0;
  if (!f && h && (!o || o.since === t.cityStart) && Number(h[1]) === n.site.vacancy) u = Number(h[1]);
  else if (!d) return S3(e, "这份转让记录无法确认本次空置的起点。请核对本轮挂牌后的撤店或退租记录。");
  let p = Math.floor((t.time - a) / b4),
    g = u + p,
    m = u ? "挂牌时已空置 " + u + " 天" : "退租后已空置 " + g + " 天",
    b =
      n.title +
      "  \xB7  " +
      A0(c.until) +
      ` 查得
` +
      (u ? m + "。" : f + "。") +
      (p || !u
        ? `
截至今天，已连续空置 ` +
          g +
          " 天。"
        : "");
  return g <= 60
    ? S3(e, b + "超过 60 天才能用来议价。")
    : {
        valid: !0,
        title: e,
        short: u > 60 ? m : "已连续空置 " + g + " 天",
        detail: b,
        cut: Math.min(300, 150 + 50 * Math.floor((g - 60) / 10)),
      };
}
function T6(t, n, e, o) {
  let i = C6(t, n, e);
  return {
    nearby:
      o === void 0
        ? i
        : (i.rows.find((r) => r.id === o) ?? S3("邻铺租金", "所选邻铺报价已失效，请重新选择。")),
    vacancy: On(t, n),
  };
}
var Bn = {
    greet: [
      "您好，铺子还空着。想先了解哪一项？",
      "铺子还在招租，您打算做什么生意？",
      "您好，看中这间铺子了？有什么想问的？",
      "你好，铺子刚腾出来，您问吧。",
    ],
    accept: [
      "行，就按你说的这个价来。",
      "成，听你的，这回让你一步。",
      "可以，这价我认了，咱们往下谈。",
      "就冲你实在，这个数我点头。",
    ],
    low: [
      "这个价太低，连本都回不来。",
      "你开的价我接不了，实在差太多。",
      "这个数不行，我租出去还得倒贴。",
      "价钱压得太狠，我这心里没底。",
    ],
    last: [
      "再这么砍，我就不回消息了。",
      "别老往下压了，再这样我不聊了。",
      "要还这么还价，我就先不回了。",
      "咱好好谈，再乱砍我可就不理了。",
    ],
    block: [
      "算了，这铺子我不租给你了。",
      "咱俩谈不拢，我还是另找租客吧。",
      "这生意谈得累，我看还是算了吧。",
      "别费劲了，这铺我不打算租你了。",
    ],
    floor: [
      "这已经是我能给的底价了。",
      "再往下真没有了，这就是底线。",
      "跟你说实话，到这儿一分不能让。",
      "最低也就这样了，实在降不动。",
    ],
  },
  K1 = (t) => "\xA5" + t.toLocaleString("en-US"),
  Hn = [
    "月租要多少？",
    "押几付几？",
    "水电怎么收？",
    "合同签多久？",
    "能做什么餐饮？",
    "转让费多少？",
  ],
  A6 = [10, 5, 10, 10, 5, 5];
function p2(t) {
  let n = t.shop.networkId * 13 + t.city * 41 + t.area,
    e = [
      "毛坯房，水泥地，需重新布线",
      "原奶茶店，留有吧台和上下水",
      "旧餐馆，后厨地砖破损，需翻修",
      "简装空铺，白墙、地砖，照明完好",
      "原便利店，隔断和货架待拆",
    ][n % 5],
    o = e2(t.seed, t.shop.networkId, t.area, t.mapId),
    { level: i } = o,
    s = [
      "只租给饮品和冷甜品店",
      "只做低油烟餐饮，不能煎炒油炸",
      o.fire ? "可做各类餐饮，包括热炒和油炸" : "可做各类餐饮，禁用明火，热食须用电",
    ][i],
    r = (l) => x0(o, l);
  return {
    info: o,
    decor: t.shop.vacant ? e : t.shop.name + "仍在营业，交付以交接清单为准",
    level: i,
    rule: s,
    allowed: r,
    advert: I6(t),
    host: ["王女士", "陈先生", "周阿姨", "徐先生"][n % 4],
    exhaust: ["未见排烟管道", "有通风口，未见独立烟道", "有独立排烟管道"][i],
  };
}
var Q3 = (t, n) => (n ? Math.max(100, Math.round(t * 0.95)) : t),
  g4 = (t, n) => (n ? Math.round(t / 0.95) : t),
  Mt = (t, n) => Q3(g4(t.rent, t.annual), n);
function Ct(t) {
  t.agreed &&
    t.offerUntil &&
    (t.acceptedRent = { rent: t.agreed.rent, annual: t.agreed.annual, until: t.offerUntil });
}
function Wn(t, n, e) {
  if (t.walked || !d2(t)) return;
  (Ct(t), (t.walked = !0));
  let o = !!e.annual,
    i = n === "firm" ? 30 : n === "fair" ? 20 : 12;
  if (t.patience <= i) return ((t.patience = 0), (t.counter = t.agreed = void 0), "stop");
  let s = t.patience >= 50 && n !== "firm";
  t.patience -= i;
  let r = Q3(
    Math.max(
      Math.ceil(t.initialRent * 0.8),
      g4(e.rent, o) - (n === "easy" ? 250 : 150) / (t.neighborLock ? 2 : 1),
    ),
    o,
  );
  return !s || r >= e.rent
    ? "refuse"
    : ((t.agreed = void 0), (t.counter = { ...e, rent: r }), "counter");
}
var Tt = {
  easy: {
    mood: 88,
    rentRate: 0.84,
    rentCut: 400,
    feeRate: 0.65,
    share: 0.2,
    severeRent: 0.72,
    severeFee: 0.45,
    dropSevere: 12,
    dropMild: 4,
  },
  fair: {
    mood: 76,
    rentRate: 0.89,
    rentCut: 220,
    feeRate: 0.79,
    share: 0.24,
    severeRent: 0.82,
    severeFee: 0.55,
    dropSevere: 18,
    dropMild: 6,
  },
  firm: {
    mood: 68,
    rentRate: 0.94,
    rentCut: 110,
    feeRate: 0.89,
    share: 0.32,
    severeRent: 0.89,
    severeFee: 0.68,
    dropSevere: 26,
    dropMild: 10,
  },
};
function l8(t) {
  let n = t.shop.networkId * 13 + t.city * 41 + t.area;
  return ["easy", "fair", "firm", "fair"][n % 4];
}
function St(t) {
  return Tt[l8(t)].mood;
}
function Pt(t) {
  return t <= 0
    ? "不愿再谈"
    : t < 28
      ? "很不耐烦"
      : t < 50
        ? "有些犹豫"
        : t < 72
          ? "还在观望"
          : t < 88
            ? "愿意商量"
            : "态度友好";
}
var It = (t, n) => Math.ceil(Math.max(0, t) / n) * n;
function qn(t, n, e, o, i, s, r = !1, l = 0) {
  if (t.patience <= 0) return { status: "stop", severe: !1 };
  Ct(t);
  let a = Tt[s],
    c = t.initialRent,
    h = t.initialFee,
    f = g4(n, r),
    d = Math.min(
      c,
      Math.max(
        Math.ceil((c * a.rentRate) / 10) * 10,
        c - a.rentCut - (o === 5 ? 250 : 0) - (i ? 150 : 0),
      ),
    ),
    u = Math.max(Math.ceil(c * 0.8), d - Math.max(0, l)),
    p = t.neighborLock ? Math.ceil((u + c) / 2) : u,
    g = Q3(p, r),
    m =
      t.ownerAgreedFee !== void 0
        ? t.ownerAgreedFee
        : h
          ? Math.min(
              h,
              Math.max(
                0,
                Math.round((h * a.feeRate) / 100) * 100 - (o === 5 ? 500 : 0) - Math.max(0, f - c) * 5,
              ),
            )
          : 0,
    b = t.ownerAgreedFee !== void 0 ? t.ownerAgreedFee : t.neighborLock ? Math.ceil((m + h) / 2) : m,
    y = Q3(Math.min(c, It(p + (c - p) * a.share, 50)), r),
    x = h ? Math.min(h, It(b + (h - b) * a.share, 100)) : 0,
    v = t.lastOffer,
    w = !!v && r === !!v.annual && n >= v.rent && e >= v.fee && (n > v.rent || e > v.fee);
  w && (t.patience = Math.min(a.mood, t.patience + 4));
  let k = r ? { annual: !0 } : {},
    M = { rent: n, fee: e, years: o, ...k };
  if (n >= g && e >= b)
    return (
      (t.agreed = M),
      (t.counter = void 0),
      (t.lastOffer = M),
      { status: "accept", offer: M, severe: !1 }
    );
  let P = n >= g,
    T = e >= b,
    E = { rent: P ? n : y, fee: T ? e : x, years: o, ...k },
    O = n / Math.max(1, g),
    z = h && b ? e / b : 1,
    Z = O < a.severeRent || z < a.severeFee,
    V = O < 0.96 || z < 0.9,
    _ = t.counter ?? t.agreed;
  if (_ && o >= _.years) {
    let J = w && !Z ? (s === "easy" ? 80 : s === "fair" ? 50 : 20) : 0;
    ((E.rent = Math.min(E.rent, Mt(_, r), Math.max(g, Mt(_, r) - J))),
      (E.fee = Math.min(E.fee, _.fee, Math.max(b, _.fee - J * 6))));
  }
  return (
    (t.agreed = void 0),
    (t.lastOffer = M),
    (t.patience = Math.max(0, t.patience - (Z ? a.dropSevere : V ? a.dropMild : 1))),
    t.patience <= 1
      ? ((t.patience = 0), (t.counter = void 0), { status: "stop", severe: Z })
      : ((t.counter = E), { status: "counter", offer: E, severe: Z })
  );
}

