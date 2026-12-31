var g7 = ["待考察", "重点看", "有顾虑", "已排除"],
  V8 = ["全部", "客流", "附近调查", "路线", "想法", "租赁"],
  x7 = (t) =>
    t.memo || t.topic === "连麦"
      ? 4
      : t.rows
        ? 1
        : t.path
          ? 3
          : [
                "水电",
                "租赁报价",
                "合同条款",
                "租赁沟通",
                "合同审查",
                "退租结算",
                "实地看铺",
                "议价",
                "签约",
              ].includes(t.topic)
            ? 5
            : 2,
  y7 = (t) =>
    t.topic
      .replace("地点走访", "附近调查")
      .replace("竞品走访", "竞品调查")
      .replace("楼栋走访", "楼栋调查"),
  Pe = (t) => Math.round((P0(t.rows).total * 60) / (t.until - t.at)),
  Ie = (t) => (t ? "\xA5" + t.toLocaleString("en-US") : "未询价"),
  Ce = (t) =>
    t.until - t.at === 1440 && t.at % 1440 === 0
      ? "全天 00:00\u201323:59"
      : f1(t.at) +
        "\u2013" +
        (Math.floor(t.at / 1440) !== Math.floor(t.until / 1440) ? "次日" : "") +
        f1(t.until),
  Io = (t) => (x2(t.at).workday ? "工作日" : "周末"),
  l0 = () => ({ filter: 0, offset: 0, query: "", pinned: !1 }),
  Te = 80,
  Notebook = class extends Paper {
    constructor() {
      super(...arguments);
      this.chart = new FlowChart(this);
    }
    get files() {
      return this.p.s.folders;
    }
    price(e) {
      let o = this.p;
      return e === o.lot.id ? o.s.rent : o.s.deals[e]?.[0] || 0;
    }
    index(e) {
      return this.files.findIndex((o) => o.lot === e);
    }
    entries(e) {
      return [
        ...(this.files[this.index(e)]?.entries ?? []),
        ...this.p.s.archive.filter((o) => o.links?.[e] !== void 0),
      ];
    }
    front(e) {
      return this.entries(e).filter((o) => o.rows && o.front === e);
    }
    ensure(e) {
      let o = this.index(e);
      return (o < 0 && ((o = this.files.length), this.files.push({ lot: e, entries: [] })), o);
    }
    memo(e, o, i) {
      let s = this.p;
      V3(s.all[e].title + " \xB7 选址想法", o?.body || "", (r) => {
        let l = r.trim().slice(0, 100);
        if (!l) return s.toast("手记内容不能为空", "warn");
        (o
          ? (o.body = l)
          : this.files[this.ensure(e)].entries.unshift({
              memo: !0,
              label: "我的想法",
              topic: "想法",
              at: s.s.time,
              until: s.s.time,
              body: l,
            }),
          i ? i() : this.open(e),
          s.store(),
          s.toast(o ? "已更新手记" : "已记入手账", "ok"),
          (s.dirty = !0));
      });
    }
    overview() {
      let e = this.p.lot.id,
        o =
          !this.entries(e).length &&
          (!!this.p.s.archive.length || this.files.some((i) => i.entries.length > 0));
      this.open(e, 0, 0, o);
    }
    open(e = this.p.lot.id, o = 0, i = 0, s = !1, r = "", l = this.p.close) {
      let a = s ? 1 : 0,
        c = [l0(), l0(), l0()];
      (Object.assign(c[a], { filter: o, offset: i * 4 * Te, query: r }),
        this.desk({ id: e, tab: a, views: c, back: l, marking: !1 }));
    }
    desk(e) {
      let { id: o, tab: i, views: s, back: r } = e,
        l = s[i],
        a = this.p,
        c = a.all[o],
        h = () => this.desk(e),
        f = (S) => {
          ((e.marking = !1), (e.tab = S), h());
        },
        d = (S) => {
          (Object.assign(l, { offset: 0 }, S), h());
        },
        u = this.files[this.index(o)]?.status ?? 0,
        p = this.price(o),
        g = this.front(o)[0],
        m = [
          a.s.leases[o]?.checked ? c.area + " ㎡" : "未看铺",
          p ? "月租 " + Ie(p) : "未询价",
          g ? Pe(g) + " 人次/h" : "未蹲点",
        ].join("  \xB7  "),
        b = this.entries(o),
        y = this.files.reduce((S, R) => S + R.entries.length, a.s.archive.length),
        x = i < 2,
        v = (S) => S.toLowerCase().replace(/\s+/g, ""),
        w = v(l.query),
        M = (
          i === 0
            ? b.map((S) => ({ r: S, owner: o }))
            : i === 1
              ? [
                  ...this.files.flatMap((S) => S.entries.map((R) => ({ r: R, owner: S.lot }))),
                  ...a.s.archive.map((S) => ({ r: S, owner: o })),
                ]
              : []
        )
          .filter(({ r: S, owner: R }) =>
            (l.filter && x7(S) !== l.filter) || (l.pinned && !S.pin)
              ? !1
              : w
                ? v(
                    [
                      S.links
                        ? Object.keys(S.links)
                            .map((B) => a.all[+B]?.title)
                            .join(" ")
                        : a.all[R].title,
                      S.label,
                      S.body,
                      y7(S),
                      V8[x7(S)],
                      y1(S.at),
                      f1(S.at),
                    ].join(" "),
                  ).includes(w)
                : !0,
          )
          .sort((S, R) => +!!R.r.pin - +!!S.r.pin || R.r.until - S.r.until),
        P = new Map(this.files.map((S) => [S.lot, S]));
      for (let S of a.s.archive)
        for (let R of Object.keys(S.links ?? {}))
          if (!P.has(+R)) P.set(+R, { lot: +R, entries: [] });
      let T = x
          ? []
          : Array.from(P.keys()).filter((S) => {
              let R = P.get(S);
              return (
                a.all[S] &&
                v(a.all[S].title).includes(w) &&
                (!l.filter || (R?.status ?? 0) === l.filter - 1)
              );
            }),
        E = M.map((S) => this.layout(S)),
        O = [0];
      for (let S of E) O.push(O[O.length - 1] + S.height);
      let z = x ? M.length : T.length,
        Z = () =>
          V3(
            ["查找本店笔记", "查找所有店铺的笔记", "查找店铺档案"][i],
            l.query,
            (S) => d({ query: S.trim() }),
            !0,
          ),
        V = () => {
          (Object.assign(s[1], l, { offset: 0 }), f(1));
        },
        _ = () => {
          (a.locate(c), a.lot.id === o && !a.panel && !a.overlay && a.watch());
        },
        J = () =>
          this.memo(o, void 0, () => {
            ((s[0] = l0()), f(0));
          }),
        C = 0;
      this.page(
        () => {
          this.y = a.paper.y = Math.min(this.y, 16);
          let S = a.H - this.y - 72;
          (this.head("选址手账   /   " + (o === a.lot.id ? "当前店铺" : "店铺档案"), c.title, r, 139),
            this.button(
              181,
              7,
              95,
              34,
              g7[u] + (e.marking ? "  \u25B4" : "  \u25BE"),
              () => {
                ((e.marking = !e.marking), h());
              },
              u < 2 ? l1 : v1,
              u < 2 ? D : r1,
              13,
            ),
            this.text(m, 21, 97, 14, "#ffedd6", "left", !0, 282),
            this.button(
              308,
              77,
              108,
              38,
              "切换店铺",
              () =>
                a.pickShop("notes", h, (L) => {
                  (e.id !== L.id && ((e.id = L.id), (e.views[0] = l0())), f(0));
                }),
              v1,
              r1,
              14,
            ));
          let R = 126;
          (e.marking &&
            (this.tabs(15, R, 402, 42, g7, u, (L) => {
              ((this.files[this.ensure(o)].status = L), (e.marking = !1), h());
            }),
            (R += 51)),
            this.tabs(15, R, 402, 44, ["本店 " + b.length, "全区笔记 " + y, "店铺档案"], i, f),
            (R += 54));
          let B = x ? 285 : 402;
          if (
            (this.box(15, R, B, 40, 14),
            this.icon("search", 36, R + 20, 18, D),
            this.text(l.query || (x ? "查找" : "查找门牌"), 54, R + 20, 14, X, "left", !0, B - 108),
            this.hit(15, R, B, 40, Z),
            l.query
              ? this.button(15 + B - 62, R + 3, 59, 34, "清除", () => d({ query: "" }), l1, D, 13)
              : (x && this.text("门牌、日期或想法", 94, R + 20, 13, q, "left", !1),
                this.text(z + (x ? " 条" : " 家"), B + 2, R + 20, 13, q, "right")),
            x &&
              this.button(
                309,
                R,
                108,
                40,
                l.pinned ? "只看置顶 ✓" : "只看置顶",
                () => d({ pinned: !l.pinned }),
                l.pinned ? r1 : v1,
                l.pinned ? "white" : r1,
                14,
              ),
            (R += 46),
            x)
          ) {
            let L = 15;
            V8.forEach((G, $) => {
              let Q = [60, 60, 91, 60, 60, 61][$];
              (l.filter === $ && this.box(L, R + 2, Q, 34, 12, l1),
                this.text(G, L + Q / 2, R + 19, 14, l.filter === $ ? D : q, "center"),
                this.hit(L, R, Q, 38, () => d({ filter: $ })),
                (L += Q + 2));
            });
          } else this.tabs(15, R, 402, 39, ["全部", ...g7], l.filter, (L) => d({ filter: L }));
          if (((R += 46), z))
            (this.chart.viewport(this.y + R, this.y + S),
              (C = this.viewport(l, R, S, z, x ? O : Te, (L, G, $) => {
                if (x) this.record(E[L], G, o, i === 1, $, h, () => d({}));
                else {
                  let Q = T[L],
                    e1 = P.get(Q),
                    o1 = e1 ? D : q;
                  (this.box(15, G, 402, 72, 15),
                    this.box(26, G + 13, 46, 46, 14, e1 ? l1 : v1),
                    this.icon("shop", 49, G + 36, 27, e1 ? D : r1),
                    this.text(a.all[Q].title, 84, G + 23, 16, X, "left", !0, 213),
                    this.text(
                      [
                        e1 ? g7[e1.status || 0] : "未建档",
                        this.entries(Q).length + " 条",
                        Ie(this.price(Q)),
                      ].join("  \xB7  "),
                      84,
                      G + 50,
                      13,
                      q,
                      "left",
                      !1,
                      245,
                    ),
                    this.text("查看", 373, G + 36, 14, o1, "right"),
                    this.icon("arrow", 392, G + 36, 15, o1),
                    $(15, G, 402, 72, () => this.open(Q, 0, 0, !1, "", h)));
                }
              })));
          else {
            C = 0;
            let L = !!(l.filter || l.query || l.pinned),
              G = Math.min(318, S - R - 6),
              $ = R + Math.min(84, (S - R - 6 - G) * 0.4),
              Q = $ + G / 2 + 11;
            if (
              (this.box(15, $, 402, G, 18),
              this.box(152, Q - 67, 128, 31, 10, v1, "#be8857"),
              I0(a.ctx, 216, Q - 67 + this.y, 94),
              this.icon(L ? "search" : x ? "book" : "shop", 216, Q - 50, 20, r1),
              this.icon("star", 152, Q - 98, 17, r1),
              this.icon("star", 284, Q - 87, 14, D),
              this.text(
                L
                  ? "没有符合条件的记录"
                  : ["这间店，先看哪一点？", "还没有全区笔记", "还没有店铺档案"][i],
                216,
                Q - 9,
                18,
                X,
                "center",
              ),
              this.text(
                L
                  ? "试试其他关键词，或清除筛选条件"
                  : [
                      "店前记录和步行 250 米内的调查会自动归入本店",
                      "各店笔记和街区调查都会汇总在这里",
                      "看铺、询价或写想法后，会自动建立档案",
                    ][i],
                216,
                Q + 22,
                13,
                q,
                "center",
                !1,
                368,
              ),
              L)
            ) {
              let e1 = i === 0 && !!y;
              (this.button(
                35,
                Q + 48,
                e1 ? 175 : 362,
                43,
                x ? "查看全部笔记" : "清除筛选",
                () => d(l0()),
                l1,
                D,
              ),
                e1 && this.button(222, Q + 48, 175, 43, "到全区查找", V));
            } else
              i === 0 && y
                ? this.button(35, Q + 48, 362, 43, "查看全区 " + y + " 条笔记", V)
                : i === 2
                  ? this.button(35, Q + 48, 362, 43, "记下第一印象", J)
                  : this.button(
                      35,
                      Q + 48,
                      362,
                      43,
                      "去地图做附近调查",
                      () => {
                        (a.locate(c), a.lot.id === o && !a.panel && !a.overlay && a.overview());
                      },
                      l1,
                      D,
                    );
          }
          x
            ? (this.button(15, S + 7, 116, 48, "定位店铺", () => a.locate(c), "white", D),
              this.button(139, S + 7, 120, 48, "店前蹲点", _, l1, D),
              this.button(267, S + 7, 150, 48, "＋ 写想法", J),
              this.chart.peek())
            : (this.button(15, S + 7, 190, 48, "支出与往来", () => this.history(h), l1, D),
              this.button(213, S + 7, 204, 48, "返回本店", () => f(0)));
        },
        (S, R) => ((l.offset = Math.max(0, Math.min(C, l.offset - R))), (a.dirty = !0), !0),
      );
    }
    viewport(e, o, i, s, r, l) {
      let a = this.p.ctx,
        c = i - o,
        h = (g) => (typeof r == "number" ? g * r : r[g]),
        f = Math.max(0, h(s) - c);
      e.offset = Math.min(f, Math.max(0, e.offset));
      let d = (g, m, b, y, x) => {
        let v = Math.max(o, m),
          w = Math.min(i, m + y);
        w > v && this.hit(g, v, b, w - v, x);
      };
      (a.save(), a.beginPath(), a.rect(0, o + this.y, 432, c), a.clip());
      let u = 0,
        p = s;
      for (; u < p; ) {
        let g = (u + p) >>> 1;
        h(g + 1) <= e.offset ? (u = g + 1) : (p = g);
      }
      for (let g = u; g < s && h(g) < e.offset + c; g++) l(g, o + h(g) - e.offset, d);
      if (f) {
        let g = Math.max(34, (c * c) / (c + f));
        (this.box(423, o, 4, c, 2, "#eadcc9"),
          this.box(423, o + ((c - g) * e.offset) / f, 4, g, 2, D));
      }
      return (a.restore(), f);
    }
    insights(e) {
      let o = e.rows,
        i = P0(o),
        s = i.total,
        r = [],
        l = o.filter((u) => u.until - u.at === 30);
      if (!s) r.push("这次没有观察到人流，可换个时段再看。");
      else if (l.length >= 2) {
        let u = l.reduce((g, m) => (g.total >= m.total ? g : m)),
          p = Math.min(...l.map((g) => g.total));
        r.push(
          u.total === p
            ? "各完整半小时客流相同，每段 " + p + " 人次。"
            : "半小时高峰 " + f1(u.at) + "\u2013" + f1(u.until) + "，共 " + u.total + " 人次。",
        );
      } else r.push("样本不足两个完整半小时，暂不判断高峰。");
      let a = g6(e);
      a && r.push(a);
      let c = N4(o);
      c && r.push(c);
      let h = e.street;
      (h?.opposite != null &&
        (h.n || h.opposite) &&
        r.push(
          "本侧 " +
            h.n +
            " 人次，对侧 " +
            h.opposite +
            " 人次。" +
            (h.opposite > h.n ? "留意行人过街是否方便。" : ""),
        ),
        h?.near && r.push("沿线去向 \xB7 " + h.near),
        e.metro &&
          r.push(
            "进站 " +
              e.metro.enter +
              " \xB7 出站 " +
              e.metro.exit +
              " \xB7 路过 " +
              e.metro.pass +
              " 人次",
          ));
      let f =
          e.segments?.map((u) => u.weather) ??
          (e.environment?.weather ? [e.environment.weather] : []),
        d = Array.from(new Set(f))
          .concat(e.tags || [])
          .join(" \xB7 ");
      return { sum: i, notes: r, context: d };
    }
    lines(e) {
      let o = this.p.ctx;
      o.font = '15px "Microsoft YaHei", sans-serif';
      let i = [],
        s = "",
        r = 0;
      for (let l of e.match(/[\d¥.,%:–/]{1,18}|./gu) || []) {
        let a = o.measureText(l).width;
        (s &&
          a + r > 348 &&
          (a + r > 362 || !/^[。？！、，：；）”·]$/.test(l)) &&
          (i.push(s.trimEnd()), (s = ""), (r = 0)),
          !(!s && !l.trim()) && ((s += l), (r += a)));
      }
      return (s && i.push(s.trimEnd()), i);
    }
    layout(e) {
      let { r: o } = e,
        i = o.rows?.length ? this.insights(o) : void 0,
        s = i
          ? i.notes.join(`
`)
          : o.path
            ? "步行 " + v3(o.path) + " 米 \xB7 " + (o.until - o.at) + " 分钟"
            : o.body || "",
        r = 64 + (i ? 201 : 0),
        l = o.key?.startsWith("走访/"),
        a = [],
        c = r;
      for (let [h, f] of s
        .split(
          `
`,
        )
        .entries()) {
        let d = l && f.match(/^(\d+月\d+日 周. \d\d:\d\d .+?) · (.+)$/);
        d && (a.push({ text: d[1], offset: c + 6, kind: "source" }), (c += 28));
        for (let u of this.lines(d ? d[2] : f))
          (a.push({ text: u, offset: c, kind: h === 0 && (l || i) ? "summary" : "body" }), (c += 23));
      }
      return { ...e, flow: i, start: r, lines: a, height: c + 22 };
    }
    graph(e, o, i) {
      let s = e.rows,
        { sum: r, context: l } = o;
      (this.text(r.total + " 人次", 32, i + 16, 19, Q1),
        this.text("左右滑看", 170, i + 16, 12, D),
        this.text("折合 " + Pe(e) + " 人次/小时", 400, i + 16, 14, q, "right"),
        this.box(32, i + 35, 368, 89, 12, "#edf5f3"),
        this.chart.bars(s, i + 99, !0));
      let a = [r.child, r.adult, r.senior],
        c = [D, Q1, r1];
      (this.stack(32, i + 133, 368, 9, a, c),
        a.forEach((h, f) => {
          let d = r.total ? Math.round((h * 100) / r.total) + "%" : "\u2014";
          this.text(
            ["0\u201317 岁", "18\u201359 岁", "60 岁以上"][f] + "  " + d,
            32 + f * 126,
            i + 157,
            13,
            c[f],
          );
        }),
        this.text("男 " + r.male + " \xB7 女 " + r.female + " 人次", 32, i + 181, 13, q),
        this.text(l, 400, i + 181, 13, q, "right", !1, 205));
    }
    record({ r: e, owner: o, flow: i, start: s, lines: r, height: l }, a, c, h, f, d, u) {
      let p = this.p,
        g = x7(e),
        m = [X, Q1, D, r1, "#945271", "#774b32"][g],
        b = ["white", a5, l1, v1, "#fbe4ed", "#f4e6da"][g],
        y = i && e.front === o ? "店前客流" : g === 5 || e.label === p.all[o].title ? y7(e) : e.label,
        v = [
          e.links
            ? e.links[c] !== void 0
              ? "步行 " + e.links[c] + " 米"
              : "全区"
            : h
              ? p.all[o].title
              : "",
          y1(e.at),
          i ? Ce(e) : f1(e.at),
          e.rating || e.source,
        ]
          .filter(Boolean)
          .join("  \xB7  ");
      this.box(15, a + 1, 402, l - 10, 15, e.pin ? "#fff6d8" : "white", e.pin ? "#d59c52" : "");
      let w = g === 2 ? 70 : 46;
      (this.box(30, a + 11, w, 26, 8, b),
        this.text(V8[g], 30 + w / 2, a + 24, 13, m, "center"),
        this.text(y, 40 + w, a + 24, 16, X, "left", !0, 268 - w),
        this.text(v, 32, a + 51, 13, e.rating === "上次挂牌" ? r1 : q, "left", !1, 371),
        i && this.graph(e, i, a + 62),
        r.length &&
          (this.box(31, a + s + 2, 3, l - s - 25, 1, m),
          r.forEach(({ text: P, offset: T, kind: E }) => {
            let O = a + T + 12;
            O > -this.y &&
              O < p.H &&
              this.text(
                P,
                43,
                O,
                E === "source" ? 13 : 15,
                E === "summary" ? m : E === "source" ? q : X,
                "left",
                E !== "body",
                365,
              );
          })));
      let k = () => this.view(o, e, d),
        M = () => (i ? p.field.chart(e, 0, d) : e.path ? p.walk.review(e, d) : k());
      (this.text(
        i ? "分时图" : e.path ? "路线图" : e.memo ? "编辑" : "详情",
        340,
        a + 24,
        13,
        D,
        "center",
      ),
        f(26, a + 3, 284, 40, M),
        f(310, a + 3, 58, 40, e.memo ? () => this.memo(o, e, d) : M),
        f(26, a + 46, 382, l - 60, k),
        this.text(
          e.pin ? "\u2605" : "\u2606",
          390,
          a + 24,
          24,
          e.pin ? "#bf6918" : "#927a64",
          "center",
          !1,
        ),
        f(369, a + 3, 46, 42, () => {
          ((e.pin = !e.pin), e.pin ? u() : d());
        }));
    }
    history(e) {
      let o = l0(),
        i = this.p,
        s = 0,
        r = [];
      i.ctx.font = '15px "Microsoft YaHei", sans-serif';
      for (let l of i.s.notes) {
        let a = "";
        for (let c of l)
          ((c ===
            `
` ||
            i.ctx.measureText(a + c).width > 354) &&
            (r.push(a), (a = "")),
            c !==
              `
` && (a += c));
        (a && r.push(a), r.push(""));
      }
      this.page(
        () => {
          ((this.y = i.paper.y = Math.min(16, this.y)),
            this.head("选址手账   /   店铺档案", "支出与往来", e, 117));
          let l = i.H - this.y - 80;
          (this.box(15, 95, 402, l - 80, 15),
            r.length || this.text("还没有房东报价、合同或连麦记录。", 216, 270, 15, q, "center"),
            (s = this.viewport(o, 112, l, r.length, 25, (a, c) => {
              r[a]
                ? this.text(r[a], 35, c + 12, 15, X, "left", !1, 362)
                : this.box(36, c + 11, 360, 1, 0, "#ebdbc7");
            })),
            this.button(15, l + 27, 402, 42, "返回笔记", e));
        },
        (l, a) => ((o.offset = Math.min(s, Math.max(0, o.offset - a))), (i.dirty = !0), !0),
      );
    }
    view(e, o, i) {
      let s = this.p,
        r = this.index(e),
        l = this.files[r],
        a = [],
        c = x7(o) === 5 ? y7(o) + "  /  " + o.label : o.label;
      if (
        (o.rows && a.push(["查看分时图表", () => s.field.chart(o, 0, i)]),
        o.path && a.push(["回看步行路线", () => s.walk.review(o, i)]),
        o.memo && a.push(["编辑想法", () => this.memo(e, o, i)]),
        o.key?.startsWith("走访/"))
      ) {
        let d = s.cityData.places.find((u) => u.name === o.label);
        d &&
          !s.s.done &&
          (!s.s.sign || s.lot.id === e) &&
          a.push([
            "继续调查 " + o.label,
            () => {
              (s.lot.id !== e && s.locate(s.all[e]), s.lot.id === e && s.inquiry.area(d));
            },
          ]);
      }
      o.memo &&
        a.push([
          "删除这条想法",
          () =>
            s.popup(
              "删除这条想法？",
              "只移除你自己记下的这条想法。",
              [
                "确定删除",
                () => {
                  let d = l.entries.indexOf(o);
                  (d >= 0 && l.entries.splice(d, 1), i(), d >= 0 && s.toast("已删除想法", "ok"));
                },
                "#af504e",
              ],
              ["取消", i],
            ),
          "#a65745",
        ]);
      let h = o.rows ? P0(o.rows) : void 0,
        f = h
          ? Io(o) +
            " " +
            Ce(o) +
            "   共 " +
            h.total +
            ` 人次
男 ` +
            h.male +
            "   女 " +
            h.female +
            "   儿童 " +
            h.child +
            "   老人 " +
            h.senior
          : o.body || "";
      s.popup(
        c,
        y1(o.at) +
          " " +
          f1(o.at) +
          "  \xB7  " +
          (o.source || y7(o)) +
          `
` +
          f +
          (o.links
            ? `
` +
              (!s.pickedShop && e === s.lot.id
                ? "选定铺位后自动显示步行距离"
                : o.links[e] == null
                  ? "本店步行 250 米以外"
                  : "距本店步行 " + o.links[e] + " 米")
            : ""),
        ...a,
        ...(e !== s.lot.id
          ? [["查看 " + s.all[e].title + " 的笔记", () => this.open(e, 0, 0, !1, "", i)]]
          : []),
        ["返回笔记", i],
      );
    }
  };
var X1 = Math.round,
  Z8 = (t) => X1(t * 100) + "%",
  _0 = (t, n) => X1(Math.max(0, t - n)) + "\u2013" + X1(t + n),
  Co = (t, n) => X1(Math.max(0, t * 100 - n)) + "\u2013" + X1(Math.min(100, t * 100 + n)) + "%";
function J0(t, n) {
  let e = n.time === void 0 ? t.time : t.time + n2(n.time - t.time, 1440);
  if (n.weekday) for (; !(n.schoolDay ? W2(t.seed, t.mapId, e).active : x2(e).workday); ) e += 1440;
  return e;
}
function To(t, n = !1) {
  let e = Math.max(1, Math.min(t.homes, n ? 24 : 80)),
    o = n ? 0.18 : 0.08,
    i = X1(
      Math.max(0, Math.min(1, t.occupancy + (n ? (t.homes % 2 ? 0.07 : -0.065) : 0))) * 0.82 * e,
    ),
    s = Math.min(1, i / e / 0.82),
    r = Math.min(0.99, t.occupancy + (t.homes % 3 === 0 ? 0.03 : 0.16)),
    l = Math.max(1, Math.min(20, Math.round(t.homes * t.occupancy))),
    a = Math.max(1, Math.min(60, t.pop)),
    c = 2.65 + ((t.homes % 5) - 2) * 0.055;
  return {
    clues: [
      {
        title: "核对楼栋公示",
        hint: "查交付户数，空置房也算在内",
        minutes: 20,
        fee: 0,
        value: t.closed ? "尚未交付" : t.homes + " 户规划住宅",
        source: "楼栋公示",
      },
      {
        title: "问附近房产中介",
        hint: "听听对方怎么说入住率",
        minutes: 10,
        fee: 0,
        value: "中介称入住率有 " + Z8(r),
        source: "中介口述",
        bar: [r, 1 - r],
        weak: !0,
      },
      {
        title: "夜间抽查亮灯",
        hint: n ? "只看临街一侧，样本偏小" : "分散抽样，降低临街偏差",
        minutes: n ? 12 : 35,
        fee: 0,
        time: 1170,
        value: i + "/" + e + " 户亮灯 \xB7 入住约 " + Co(s, o * 100),
        bar: [Math.max(0, s - o), Math.min(1, s + o) - Math.max(0, s - o), 1 - Math.min(1, s + o)],
        source: n ? "临街亮灯抽样" : "分区亮灯抽样",
      },
      {
        title: "访谈常住家庭",
        hint: "访谈 " + l + " 户，摸清每户住几人",
        minutes: 40,
        fee: 0,
        time: 1080,
        value: l + " 户共 " + X1(c * l) + " 人 \xB7 户均 " + (X1(c * l) / l).toFixed(2) + " 人",
        source: "住户访谈",
      },
      {
        title: "在活动室做问卷",
        hint: "抽样 " + a + " 人，了解老幼占比",
        minutes: 30,
        fee: 0,
        value: a + " 人中未成年 " + X1(t.children * a) + " 人 \xB7 老人 " + X1(t.senior * a) + " 人",
        source: "社区问卷",
        bar: [X1(t.children * a), a - X1(t.children * a) - X1(t.senior * a), X1(t.senior * a)],
      },
    ],
    summary: (f) => {
      let d = (t.homes * X1(c * l)) / l,
        u = f[1] && f[2] && r > s + o;
      return f[0] && f[2] && f[3]
        ? "常住约 " +
            X1(d * Math.max(0, s - o) * 0.92) +
            "\u2013" +
            X1(d * Math.min(1, s + o) * 1.08) +
            " 人" +
            (u ? " \xB7 中介偏高" : "")
        : u
          ? "中介口述偏高，优先参考亮灯抽样"
          : "估算常住人口还缺" +
            ["交付户数", "亮灯抽样", "户均人数"].filter((p, g) => !f[[0, 2, 3][g]]).join("、");
    },
  };
}

