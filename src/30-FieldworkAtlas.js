var Ae = "#fff2d9",
  Re = (t) => String(t).padStart(2, "0"),
  Q8 = (t, n) => (n ? ((100 * t) / n).toFixed(1) + "%" : "\u2014"),
  Fieldwork = class {
    constructor(n) {
      this.p = n;
    }
    surface(n) {
      let e = this.p;
      (e.show("", ""),
        (e.overlay = () => {
          ((e.hits = []), J3(e));
          let o = (e.paper.y = m4(e.H));
          n(o);
        }));
    }
    item(n, e, o, i, s, r, l = "white", a = X, c = 15) {
      let h = this.p;
      h.paper.button(n, e - h.paper.y, o, i, s, r, l, a, c);
    }
    heading(n, e, o, i) {
      this.p.paper.head(o, e, i, 103);
    }
    picker(n, e = n2(this.p.s.time, 1440), o = n2(this.p.s.time + 120, 1440), i = 0) {
      let s = this.p,
        r = s.s.time,
        { at: l, until: a, wait: c, duration: h, nights: f, cost: d } = rt(r, e, o),
        u = h === 1440,
        p = u ? 1439 : o,
        g = [Math.floor(e / 60), e % 60, Math.floor(p / 60), p % 60],
        m = (y) => {
          ((g[i] = y), this.picker(n, g[0] * 60 + g[1], g[2] * 60 + g[3], (i + 1) % 4));
        },
        b = (y) => ["今天", "明天", "后天"][Math.floor(y / 1440) - Math.floor(r / 1440)];
      this.surface((y) => {
        (this.heading(y, "安排蹲点", n.label + "  \xB7  " + y1(r) + " " + f1(r), s.close),
          s.paper.box(15, 85, 402, 126, 19));
        for (let P = 0; P < 2; P++) {
          let T = 31 + P * 206;
          s.text((P ? "结束" : "开始") + "   " + b(P ? a - Number(u) : l), T, y + 111, 14, q, "left");
          for (let E = 0; E < 2; E++) {
            let O = P * 2 + E;
            this.item(
              T + E * 85,
              y + 131,
              67,
              60,
              Re(g[O]),
              () => this.picker(n, e, o, O),
              O === i ? D : Ae,
              O === i ? "white" : X,
              29,
            );
          }
          s.text(":", T + 76, y + 160, 23, q);
        }
        s.text("\u2192", 210, y + 160, 22, q);
        let x = i % 2 === 1,
          v = x ? 4 : 6,
          w = x ? 3 : 4;
        (s.text(
          "选择" + (i < 2 ? "开始" : "结束") + (x ? "分钟（每 5 分钟）" : "小时"),
          20,
          y + 237,
          16,
          X,
          "left",
        ),
          s.text("24 小时制", 411, y + 237, 13, q, "right", !1));
        for (let P = 0; P < v * w; P++) {
          let val = x ? P * 5 : P,
            T = 400 / v,
            E = 222 / w;
          this.item(
            18 + (P % v) * T,
            y + 255 + Math.floor(P / v) * E,
            T - 6,
            E - 6,
            Re(val),
            () => m(val),
            Math.round(g[i] / (x ? 5 : 1)) * (x ? 5 : 1) === val ? D : "white",
            Math.round(g[i] / (x ? 5 : 1)) * (x ? 5 : 1) === val ? "white" : X,
            x ? 18 : 17,
          );
        }
        ([
          ["现在起两小时", n2(r, 1440), n2(r + 120, 1440)],
          ["早高峰", 420, 540],
          ["午高峰", 660, 810],
          ["晚高峰", 1020, 1170],
          ["全天", 0, 1440],
        ].forEach(([P, T, E], O) => {
          let z = e === T && o === E;
          this.item(
            16 + (O ? 108 + (O - 1) * 74 : 0),
            y + 488,
            O ? 70 : 104,
            39,
            String(P),
            () => this.picker(n, +T, +E),
            z ? D : l1,
            z ? "white" : D,
            13,
          );
        }),
          s.paper.box(16, 536, 400, 79, 15));
        let k =
          n.place?.type === "school"
            ? n.place.closed ||
              (n.place.name === "青禾中学" &&
                P5(s.s.seed, s.s.mapId).some((P) => P.kind === "school-move" && P.startAt <= l))
              ? "已迁出"
              : W2(s.s.seed, s.s.mapId, l).label
            : "";
        s.paper.text(
          h
            ? u
              ? b(l) + " 00:00\u201323:59  \xB7  全天 24 小时"
              : "等待 " + c + " 分钟   蹲点 " + h + " 分钟"
            : "请选择不同的起止时间",
          30,
          554,
          14,
          X,
          "left",
          !0,
          365,
        );
        let M = u ? "等待 " + c + " 分钟，" + b(a) + " 00:00 结束" : "";
        (s.paper.text(
          [M, k || V5(s.s.seed, s.s.mapId, l)].filter(Boolean).join(" \xB7 "),
          30,
          576,
          13,
          q,
          "left",
          !1,
          372,
        ),
          f > 0 &&
            s.text(
              "跨 " + f + " 天，生活费与利息合计 \xA5" + (v2(s.s) * f).toLocaleString("en-US"),
              30,
              y + 597,
              13,
              q,
              "left",
              !1,
            ),
          this.item(
            16,
            y + 626,
            400,
            54,
            "开始蹲点",
            () => {
              if (!h) return s.toast("请选择不同的起止时间", "warn");
              let runWatch = () =>
                s.withLoading("正在整理客流报告", () => {
                  if (!s.pay(a - r, d)) return;
                  let P =
                      n.shop === void 0
                        ? void 0
                        : s.cityData.strips.find((z) => z.shops.some((Z) => Z.networkId === n.shop)),
                    T = P
                      ? q3(
                          P,
                          P.shops.find((z) => z.networkId === n.shop),
                          s.cityData.strips,
                        )
                      : void 0,
                    E = at(T ? { ...s.s, local: e6(T) } : s.s, n, l, a);
                  (T && (E.front = void 0), s.s.watches++);
                  let O = n.place
                    ? "门/" + n.label
                    : n.metro
                      ? "地铁/" + n.metro.stationId + "/" + n.metro.entranceId
                      : n.shop !== void 0
                        ? "商户蹲点/" + n.shop
                        : "蹲点" + n.loc + ":" + s.lot.id;
                  (s.s.seen.includes(O) || s.s.seen.push(O),
                    E.front !== void 0
                      ? this.commit(E)
                      : this.nearby(E, {
                          place: n.place,
                          gate: n.gate,
                          shop: n.shop,
                          node: n.metro?.corridor.node,
                        }),
                    this.chart(E));
                });
              let expList = [];
              if (s.s.hold && a >= s.s.hold.until) expList.push("当前留铺定金将到期");
              if (Object.values(s.s.leases).some((ls) => ls.offerUntil && ls.offerUntil > r && a >= ls.offerUntil))
                expList.push("部分房东报价将过期");
              if (Object.values(s.s.deadlines).some((dl) => dl > r && a >= dl))
                expList.push("部分热门铺位即将被抢租");
              if (expList.length)
                return s.popup(
                  "蹲点期间有期限将到期",
                  "本次蹲点结束于 " + y1(a) + " " + f1(a) + "。\n注意：" + expList.join("、") + "。",
                  ["仍然开始蹲点", runWatch],
                  ["再调整时间", () => {}],
                );
              runWatch();
            },
            h ? D : "#aabbcc",
            "white",
            17,
          ));
      });
    }
    chart(n, e = 0, o) {
      let i = this.p,
        s = i.paper,
        r = n.rows,
        l = P0(r),
        a = l.total,
        c = new FlowChart(s),
        h = f0(r),
        f = r.reduce((O, z) => (O.total >= z.total ? O : z)),
        d = o || i.close,
        u = n.until - n.at === 1440 && n2(n.at, 1440) === 0,
        p = u
          ? "全天 00:00\u201323:59"
          : f1(n.at) +
            "\u2013" +
            (Math.floor(n.at / 1440) !== Math.floor(n.until / 1440) ? "次日" : "") +
            f1(n.until),
        m = [Array.from(new Set(n.segments?.map((O) => O.weather))).join("\u2192"), ...(n.tags ?? [])]
          .filter(Boolean)
          .join(" \xB7 "),
        b = n.street,
        y = g6(n),
        x = b ? 618 : 283,
        v = h ? 293 : 0,
        w = 283 + (b ? 0 : v),
        k = (b ? 618 : n.front == null ? 426 : 394) + v,
        M = 33,
        P = k + 53 + r.length * M,
        T = e ? k + e * 4 * M : 0,
        E = 0;
      s.page(
        () => {
          let O = s.y,
            z = O + 82,
            Z = i.H - 68,
            V = Z - z;
          ((E = Math.max(0, P - V)),
            (T = Math.min(T, E)),
            s.head(n.label + " \xB7 " + y1(n.at), "客流报告", d, 82),
            s.text(p, 132, 58, 14, "#ffe5bb", "left", !0, 154));
          let _ = i.ctx;
          (_.save(), _.beginPath(), _.rect(0, z, 432, V), _.clip(), (s.y = z - T), c.viewport(z, Z));
          let J = i.hits.length;
          if (
            (T < 118 &&
              (s.box(15, 6, 402, 104, 16),
              s.text("共经过", 30, 26, 13, q),
              s.text(a + " 人次", 30, 53, 20, X, "left", !0, 145),
              s.text("男 " + l.male, 176, 26, 14, D),
              s.text("女 " + l.female, 400, 26, 14, "#965721", "right"),
              s.stack(176, 37, 224, 8, [l.male, l.female], [D, "#e9a455"]),
              n.metro &&
                s.text(
                  "进站 " +
                    n.metro.enter +
                    " \xB7 出站 " +
                    n.metro.exit +
                    " \xB7 路过 " +
                    n.metro.pass,
                  401,
                  59,
                  12,
                  D,
                  "right",
                  !1,
                  258,
                ),
              y && s.text(y, 400, 57, 13, D, "right", !0, 224),
              s.text(m || r.length + " 个观测时段", 30, 87, 12, q, "left", !1, 222),
              s.button(268, 69, 135, 33, "查看分段详情 \u203A", () => this.details(n), l1, D, 14)),
            T < 284 &&
              (s.box(15, 121, 402, 151, 16),
              s.text("分时客流", 30, 144, 16),
              s.text("左右滑看", 105, 144, 12, D),
              s.text(
                a
                  ? "最高 " + f1(f.at) + "\u2013" + f1(f.until) + "  \xB7  " + f.total + " 人次"
                  : "本时段无人经过",
                401,
                144,
                12,
                q,
                "right",
                !1,
              ),
              c.bars(r, 237)),
            h && T < x + v && T + V > x && c.directionCard(r, h, x),
            T < w + 111)
          ) {
            s.box(15, w, 402, 100, 16);
            let C = [l.child, l.adult, l.senior],
              S = [D, "#326681", "#a65a14"];
            (s.text("年龄分布", 30, w + 22, 15),
              s.text(
                u ? "每半小时统计一次" : "每半小时统计，末段按实际时长",
                401,
                w + 22,
                12,
                q,
                "right",
                !1,
              ),
              s.stack(30, w + 41, 371, 9, C, S),
              C.forEach((R, B) =>
                s.text(
                  ["0\u201317 岁", "18\u201359 岁", "60 岁以上"][B] + " " + Q8(R, a),
                  30 + B * 126,
                  w + 73,
                  13,
                  S[B],
                ),
              ));
          }
          if (b && T < x) {
            (s.box(15, 394, 402, 212, 16),
              s.text("两侧客流与去向", 30, 420, 16),
              s.text(b.label, 155, 420, 12, q, "left", !0, 132));
            let C = () => this.direction(b);
            (s.button(293, 404, 108, 32, "分流详情 \u203A", C, l1, D, 14),
              s.hit(23, 402, 265, 38, C),
              [b.n, b.opposite].forEach((S, R) => {
                let B = 460 + 31 * R,
                  L = R ? "#326681" : D;
                (s.text(R ? "对侧" : "本侧", 30, B, 14, L),
                  s.stack(
                    82,
                    B - 5,
                    211,
                    10,
                    [S ?? 0, Math.max(1, b.n, b.opposite ?? 0) - (S ?? 0)],
                    [L, "#eee0cc"],
                  ),
                  s.text(S == null ? "暂无数据" : S + " 人次", 400, B, 14, L, "right"));
              }),
              s.text(b.axis[0] + " " + b.a, 30, 524, 15, D, "left", !0, 178),
              s.text(b.axis[1] + " " + b.b, 400, 524, 15, "#326681", "right", !0, 178),
              s.stack(30, 540, 370, 8, [b.a, b.b], [D, "#326681"]),
              s.text(
                "沿线去向 \xB7 " + b.near + (b.waiting ? "   候车约 " + b.waiting + " 人次" : ""),
                30,
                574,
                13,
                q,
                "left",
                !0,
                370,
              ));
          } else !b && n.front == null && s.text(this.location(n), 216, w + 122, 13, D, "center");
          if (T + V > k) {
            s.box(15, k, 402, P - k - 10, 15);
            let C = [76, 167, 216, 256, 310, 378];
            (["时段", "人次", "男", "女", "未成年", "60 岁+"].forEach((S, R) =>
              s.text(S, C[R], k + 19, 12, q, "center"),
            ),
              r.forEach((S, R) => {
                let B = k + 36 + M * R;
                B + M <= T ||
                  B >= T + V ||
                  (R % 2 || s.box(22, B, 388, M - 1, 5, "#fff1db"),
                  [
                    f1(S.at) + "\u2013" + f1(S.until),
                    S.total,
                    S.male,
                    S.female,
                    Q8(S.child, S.total),
                    Q8(S.senior, S.total),
                  ].forEach((L, G) =>
                    s.text(String(L), C[G], B + M / 2, 13, G < 2 ? D : X, "center", G === 1),
                  ),
                  s.hit(22, B, 388, M, () => this.detail(n, R)));
              }));
          }
          _.restore();
          for (let C = i.hits.length - 1; C >= J; C--) {
            let S = i.hits[C],
              R = Math.min(Z, S[1] + S[3]);
            ((S[1] = Math.max(z, S[1])), (S[3] = R - S[1]), S[3] <= 0 && i.hits.splice(C, 1));
          }
          if (((s.y = 0), E)) {
            let C = (V * V) / P;
            s.box(423, z + ((V - C) * T) / E, 4, C, 2, "#bb9262");
          }
          if ((s.box(0, Z, 432, 68, 0, Ae), s.box(0, Z, 432, 1, 0, "#dec09b"), o))
            s.button(15, Z + 9, 402, 47, "返回店铺档案", o);
          else {
            let C = n.front;
            (s.button(
              15,
              Z + 9,
              175,
              47,
              C == null ? "查看全区笔记" : "查看本店笔记",
              () => (C == null ? i.book.open(i.lot.id, 1, 0, !0) : i.book.open(C, 1)),
              l1,
              D,
            ),
              s.button(199, Z + 9, 218, 47, "回到地图", d));
          }
          (c.peek(), (s.y = O));
        },
        (O, z) => ((T = Math.max(0, Math.min(E, T - z))), (i.dirty = !0), !0),
      );
    }
    direction(n) {
      let e = (i, s) => "本侧 " + i + " 人次" + (s == null ? "" : "   对侧 " + s + " 人次"),
        o = [
          n.label + "  \xB7  " + e(n.n, n.opposite),
          n.opposite == null ? "街对面暂无人行道数据。" : "",
          n.minors != null ? "0\u201317 岁  \xB7  " + e(n.minors, n.acrossMinors) : "",
          n.schoolTrips != null ? "上学与放学  \xB7  " + e(n.schoolTrips, n.acrossTrips) : "",
          n.axis[0] + " " + n.a + " 人次   " + n.axis[1] + " " + n.b + " 人次",
          "沿线去向 \xB7 " + n.near + (n.waiting ? "   候车约 " + n.waiting + " 人次" : ""),
          n.spending == null
            ? ""
            : "估计消费偏好 \xB7 " +
              (n.spending > 1.1 ? "品质优先" : n.spending < 0.92 ? "价格敏感" : "较均衡"),
        ];
      if (n.mix?.length) {
        o.push("客群估计");
        for (let i = 0; i < n.mix.length; i += 2)
          o.push(
            n.mix
              .slice(i, i + 2)
              .map((s, r) => U7[i + r] + " " + s + "%")
              .join("      "),
          );
      }
      this.p.popup(
        "街道两侧与去向",
        o.filter(Boolean).join(`
`),
      );
    }
    details(n) {
      this.p.popup(
        "分段详情",
        "选择时段查看客流和现场记录。",
        ...n.rows.map((e, o) => [
          f1(e.at) +
            "\u2013" +
            f1(e.until) +
            " \xB7 " +
            e.total +
            " 人次" +
            (e.enter != null ? "   进 " + e.enter + "  出 " + e.exit + "  过 " + e.pass : ""),
          () => this.detail(n, o),
        ]),
      );
    }
    detail(n, e) {
      let o = n.rows[e],
        i = N4([o]),
        s = (n.segments ?? []).filter((l) => l.at < o.until && l.until > o.at),
        r = Array.from(new Set(s.length ? s.flatMap((l) => l.tags) : n.tags));
      this.p.popup(
        "时段记录",
        n.label +
          " \xB7 " +
          y1(o.at) +
          " " +
          f1(o.at) +
          "\u2013" +
          f1(o.until) +
          `
经过 ` +
          o.total +
          " 人次 \xB7 男 " +
          o.male +
          " \xB7 女 " +
          o.female +
          `
未成年 ` +
          o.child +
          " \xB7 成年 " +
          o.adult +
          " \xB7 长者 " +
          o.senior +
          (i
            ? `
` + i
            : "") +
          (o.enter != null
            ? `
进站 ` +
              o.enter +
              " \xB7 出站 " +
              o.exit +
              " \xB7 路过 " +
              o.pass
            : "") +
          (o.activity
            ? `
活动客 ` +
              o.activity +
              " \xB7 常态客 " +
              (o.total - o.activity)
            : "") +
          `
` +
          s.map(
            (l) =>
              f1(Math.max(l.at, o.at)) +
              "  " +
              [l.weather, l.daypart, l.school].filter(Boolean).join(" \xB7 ") +
              (l.station
                ? `
` + l.station
                : ""),
          ).join(`
`) +
          (r.length
            ? `
` + r.join(" / ")
            : ""),
        ["其他时段", () => this.details(n)],
      );
    }
    location(n) {
      if (!this.p.pickedShop) return "已记入全区笔记，选铺后自动关联步行距离";
      let e = n.links?.[this.p.lot.id];
      return e == null ? "本店步行 250 米以外" : "距本店步行 " + e + " 米";
    }
    nearby(n, e) {
      let o = this.p,
        i = i2[o.lot.city],
        s = E2(i),
        r = {},
        { place: l, gate: a, building: c, shop: h } = e,
        f = e.node === void 0 ? void 0 : s.solve([e.node], 250),
        d = l?.estate?.nodes,
        u =
          h !== void 0
            ? [i.net.doors.length + h]
            : c !== void 0
              ? [c]
              : d
                ? []
                : o.cityData.buildings.flatMap((p, g) =>
                    p.group === n.label || p.place?.name === n.label ? [g] : [],
                  );
      for (let p of o.all) {
        let g = p.shop.networkId,
          m = Math.min(
            ...(f
              ? i.net.shops[g].map((b) => f[b])
              : d
                ? (a === void 0 ? d : [d[a]]).map((b) => s.distanceToGate(g, b))
                : u.map((b) => s.distances(g)[b])),
          );
        m <= 250 && (r[p.id] = Math.round(m));
      }
      return ((n.links = r), this.merge(o.s.archive, n), this.location(n));
    }
    commit(n) {
      let e = n.front ?? n.origin ?? this.p.lot.id,
        o = this.p.s.folders,
        i = o.findIndex((s) => s.lot === e);
      (i < 0 && ((i = o.length), o.push({ lot: e, entries: [] })), this.merge(o[i].entries, n));
    }
    merge(n, e) {
      if (
        n.some((i) =>
          e.key ? i.key === e.key : i.at === e.at && i.label === e.label && i.topic === e.topic,
        )
      ) {
        if (!e.key) return;
        let i = n.findIndex((s) => s.key === e.key);
        ((e.pin = n[i].pin), n.splice(i, 1));
      }
      n.unshift({ ...e });
    }
  };
var b2 = "#624737",
  P7 = "#fff5ce",
  S7 = "#c45432",
  Ao = "#357568",
  { min: I7, max: C7, sin: F5, cos: V0, PI: O4 } = Math,
  k1 = (t) => {
    let n = F5(t * 49.124 + 31) * 4388.7;
    return n - Math.floor(n);
  };
function Z0(t, n, e, o, i) {
  let s = -e / n,
    r = (432 - e) / n,
    l = -o / n,
    a = (i - o) / n,
    c = (m, b, y, x = y) => m + y > s && m - y < r && b + x > l && b - x < a,
    h = (m, b, y, x, v) => {
      ((t.fillStyle = v), t.fillRect(m, b, y, x));
    },
    f = (m, b = 0, y = b2) => {
      (m && ((t.fillStyle = m), t.closePath(), t.fill()),
        b && ((t.lineWidth = b), (t.strokeStyle = y), t.stroke()));
    },
    d = (m, b, y = 0, x = b2) => {
      (t.beginPath(), t.moveTo(m[0], m[1]));
      for (let v = 2; v < m.length; v += 2) t.lineTo(m[v], m[v + 1]);
      f(b, y, x);
    };
  return {
    c: t,
    z: n,
    l: s,
    r,
    t: l,
    b: a,
    seen: c,
    box: h,
    finish: f,
    path: d,
    line: (m, b, y) => d(m, "", b, y),
    oval: (m, b, y, x, v, w = 0, k = b2) => {
      (t.beginPath(), t.ellipse(m, b, y, x, 0, 0, 2 * O4), f(v, w, k));
    },
    local: (m, b, y, x, v = 0) => {
      (t.save(), t.translate(m, b), v && t.rotate(v), t.scale(y, y), x(), t.restore());
    },
  };
}
function Ro(t, n) {
  let { c: e, z: o, seen: i, box: s, finish: r, path: l, line: a, oval: c, local: h } = t;
  if (t.t > 430) return;
  let f = n === "autumn",
    d = n === "winter";
  (e.save(),
    e.beginPath(),
    e.rect(0, 0, 1e3, 428),
    e.clip(),
    s(0, 0, 1e3, 428, d ? "#cbdcca" : f ? "#edce83" : "#accc83"));
  let u = e.createLinearGradient(0, 0, 0, 205);
  (u.addColorStop(0, "#a8ddd6"),
    u.addColorStop(0.74, "#ffefbe"),
    u.addColorStop(1, "#ffefbe00"),
    (e.fillStyle = u),
    e.fillRect(0, 0, 1e3, 205));
  function p(x, v, w, k, M, P, T) {
    i(x, v + k * 0.5, w, k * 0.55) &&
      h(x, v, 1, () => {
        if (
          (e.scale(w / 100, k / 100),
          l(
            [
              -104, 100, -70, 61, -56, 53, -33, 23, -22, 21, -11, 5, 0, 0, 14, 13, 23, 13, 41, 39, 52,
              43, 71, 69, 100, 100,
            ],
            M,
            1,
            T,
          ),
          l(
            [0, 0, 14, 13, 23, 13, 41, 39, 52, 43, 71, 69, 100, 100, -27, 100, 8, 58, -6, 60, 12, 31],
            P,
          ),
          l(
            [0, 0, -12, 17, -21, 21, -48, 65, -39, 42, -62, 64, -33, 23, -22, 21, -11, 5],
            d ? "#f7ffed" : "#fff3be88",
          ),
          l([19, 17, 24, 18, 41, 43, 49, 45, 73, 80, 35, 48], "#244d5136"),
          l([-6, 27, -33, 73, -16, 55, -43, 98, -5, 73, 8, 44, -18, 56], "#296a5c56"),
          o > 0.84)
        )
          for (let E = 0; E < 6; E++)
            a([-19 - E * 5, 41 + E * 6, -24 - E * 5, 49 + E * 6], 1, "#f8e5a380");
      });
  }
  for (let x = 0; x < 9; x++) p(x * 138, 5 + k1(x) * 58, 123, 145, "#96c6ae", "#75afa1", "#709f92");
  c(628, 61, 32, 32, "#fff1bd");
  for (let [x, v, w, k] of [
    [53, 77, 182, 128],
    [218, 23, 180, 174],
    [379, 73, 164, 132],
    [475, 15, 171, 178],
    [578, 83, 160, 134],
    [925, 42, 202, 197],
    [811, 83, 142, 141],
  ])
    p(x, v, w, k, f ? "#afac62" : "#69a888", f ? "#817c4c" : "#43847a", "#417461");
  for (let [x, v, w] of [
    [18, 60, 84],
    [182, 127, 118],
    [347, 64, 78],
    [634, 76, 85],
    [955, 125, 122],
  ])
    (c(x, v, w, 7, "#fff7dcab"),
      c(x + 14, v - 8, w * 0.6, 8, "#fff7dc9c"),
      c(x - 4, v - 17, w * 0.21, 11, "#fff7dc9c"));
  l(
    [
      0, 172, 94, 132, 162, 168, 327, 128, 482, 169, 708, 79, 841, 159, 1e3, 130, 1e3, 320, 842, 285,
      671, 252, 518, 310, 393, 262, 255, 263, 0, 311,
    ],
    d ? "#91b9a0" : "#548f63",
  );
  let g = d
    ? ["#71988a", "#aed1ad", "#e6f3ce"]
    : f
      ? ["#975433", "#d57a3e", "#ffbf4f"]
      : ["#286b56", "#5c9a58", "#a2c851"];
  for (let x = 0; x < 710; x++) {
    let v = 1e3 * k1(x + 88),
      w = 98 + k1(x + 3300) * 308,
      k = 8 + k1(x + 66) * 11;
    if (!i(v, w, k, k * 2.3) || w < 158 + F5(v / 66) * 18 - 54 * Math.exp(-((v - 708) ** 2) / 6500))
      continue;
    let [M, P, T] = g;
    x % 3 === 0
      ? (l([v - k, w + k, v, w - k * 2, v + k, w + k], M),
        l([v - k + 2, w + k - 3, v, w - k * 2, v, w + k - 3], P),
        l([v - k * 0.4, w - k, v, w - k * 2, v + 2, w - k * 0.7], T),
        o > 1 && a([v, w + k, v, w + k * 1.45], 1.5, b2))
      : (c(v, w, k, k * 0.82, M),
        c(v - k * 0.1, w - k * 0.2, k * 0.92, k * 0.71, P),
        c(v - k * 0.3, w - k * 0.51, k * 0.61, k * 0.43, x % 11 === 0 ? "#f8ac79" : T),
        o > 0.95 &&
          (c(v + k * 0.4, w - k * 0.42, k * 0.41, k * 0.34, T),
          c(v - k * 0.58, w - k * 0.63, k * 0.18, k * 0.09, P7)));
  }
  let m = () => {
    (e.beginPath(),
      e.moveTo(-5, 140),
      e.bezierCurveTo(82, 142, 74, 210, 168, 213),
      e.bezierCurveTo(248, 235, 206, 321, 161, 355),
      e.quadraticCurveTo(100, 390, 98, 435));
  };
  for (let [x, v] of [
    ["#47896f", 27],
    ["#f5de9d", 22],
    ["#72c9c4", 18],
    ["#a2e7db", 3],
  ])
    (m(), r("", v, x));
  (e.beginPath(),
    e.moveTo(84, 238),
    e.bezierCurveTo(150, 196, 254, 197, 292, 239),
    e.bezierCurveTo(335, 298, 237, 323, 179, 306),
    e.bezierCurveTo(146, 287, 73, 317, 67, 279),
    e.quadraticCurveTo(52, 262, 84, 238),
    r("#7ad3ca", 5, "#f1df9f"),
    e.save(),
    e.clip(),
    c(192, 253, 112, 44, "#51b3b0"));
  for (let x = 0; x < 50; x++) {
    let v = 73 + k1(x + 10) * 236,
      w = 222 + k1(x) * 82;
    a([v, w, v + k1(x) * 14, w], 1.9, x % 3 ? "#8edac6" : "#e7f6c6");
  }
  e.restore();
  let b = [
    [212, 425, 212, 386, 175, 353, 179, 329, 256, 333, 316, 312, 363, 275, 346, 212, 336, 158],
    [181, 328, 110, 330, 56, 306, 24, 253, 70, 210, 130, 183],
    [500, 426, 500, 367, 457, 319, 366, 277],
    [500, 369, 603, 357, 673, 315, 713, 276, 670, 221, 707, 177],
    [788, 425, 788, 380, 823, 347, 806, 294, 711, 276],
    [809, 296, 889, 265, 955, 287, 924, 355, 824, 347],
  ];
  for (let x of b) (a(x, 11.5, "#658450"), a(x, 8.4, "#f9d599"), a(x, 4.7, "#ffefbc"));
  for (let x of [323, 335]) {
    (a([148, x, 174, x - 6, 205, x], 4, b2), a([148, x, 174, x - 6, 205, x], 2.7, S7));
    for (let v = 149; v <= 205; v += 11)
      s(v - 1.3, x - 4 - 6 * F5(((v - 149) * O4) / 55), 2.6, 6, "#93352b");
  }
  let y = (x, v, w, k) => {
    i(x, v - 32 * w, 45 * w, (48 + k * 14) * w) &&
      h(x, v, w, () => {
        (c(1, 0, 42, 11, "#21493752"), s(-35, -7, 70, 10, "#b18a5b"), s(-35, -7, 70, 5, "#ffdea0"));
        for (let M = k - 1; M >= 0; M--) {
          let P = 1 - M * 0.13;
          h(0, -M * (31 - 1.6 * (M - 1)), P, () => {
            (M === k - 1 &&
              k > 1 &&
              (a([0, -50, 0, -76], 4, b2), c(0, -66, 5, 6, "#f8bd49", 1.4, b2)),
              s(-20, -31, 40, 24, "#ffe2a3"),
              s(-9, -24, 18, 17, b2));
            for (let T of [-24, -12, 9, 21]) s(T, -31, 4, 25, S7);
            for (let T of [-27, 27]) c(T, -21, 3.5, 6, "#ff7d39", 1, b2);
            if ((s(-24, -31, 49, 6, "#762f2c59"), o > 0.85)) {
              for (let T = -6; T < 8; T += 4) s(T, -22, 2, 10, "#ad7741");
              a([-8, -16, 8, -16], 1.8, b2);
              for (let T of [-1, 1]) (s(T * 26 - 2, -15, 4, 3, b2), s(T * 26 - 1, -12, 2, 4, S7));
            }
            (l(
              [-38, -36, -25, -36, -4, -51, 4, -51, 25, -36, 38, -36, 29, -29, -29, -29],
              "#295665",
              1.6,
              b2,
            ),
              a([-38, -36, -26, -33, 26, -33, 38, -36], 2.5, "#59a490"));
            for (let T = -3; T <= 3; T++) a([T * 3, -47, T * 7, -36], 1.3, "#94c8ae");
            s(-6, -53, 12, 4, "#e89e39");
          });
        }
      });
  };
  (y(705, 179, 1.16, 5),
    y(80, 251, 0.8, 1),
    y(915, 273, 0.78, 1),
    y(761, 279, 0.83, 1),
    y(856, 278, 0.83, 1),
    y(810, 300, 1.2, 1));
  for (let x of [212, 500, 788]) y(x, 402, x === 500 ? 0.68 : 0.74, 1);
  for (let [x, v] of [
    [336, 158],
    [453, 315],
  ]) {
    (s(x - 21, v - 12, 42, 24, b2), s(x - 18, v - 7, 36, 16, "#ffc45e"));
    for (let w of [-14, -4, 6]) s(x + w, v - 5, 8, 12, "#49796e");
    l([x - 25, v - 8, x - 18, v - 18, x + 15, v - 18, x + 23, v - 8], Ao, 2, b2);
  }
  for (let x of [-5, 5]) a([336 + x, 151, 453 + x, 304], 1.7, "#4d473e");
  for (let x of [0.18, 0.44, 0.7]) {
    let v = 336 + 117 * x,
      w = 151 + 153 * x;
    (a([v, w, v, w + 10], 2, b2),
      s(v - 9, w + 8, 18, 15, b2),
      s(v - 7.5, w + 9.5, 15, 12, "#fa6137"),
      s(v - 5.5, w + 11, 11, 6, "#d7ffed"),
      s(v - 0.6, w + 11, 1.2, 6, b2));
  }
  e.restore();
}
function t5(t, n, e, o, i, s = 6) {
  let { seen: r, z: l, oval: a } = t;
  if (!r(e, o, s * 4)) return;
  let c = n === "autumn",
    h = n === "winter";
  for (let f = 0; f < i; f++) {
    let d = e + o * 3 + f * 17,
      u = e + (f ? (k1(d) - 0.5) * 4.5 * s : 0),
      p = o + (f ? (k1(d + 9) - 0.5) * 3 * s : 0),
      g = s * (0.72 + 0.5 * k1(d + 4));
    (a(u + g * 0.36, p + g * 0.53, g, g * 0.7, "#54623541"),
      a(u, p, g, g * 0.91, h ? "#759487" : c ? "#a86539" : "#477c54"),
      a(u - g * 0.09, p - g * 0.2, g * 0.87, g * 0.69, h ? "#a7bf9f" : c ? "#ec9547" : "#80ad60"),
      a(
        u - g * 0.28,
        p - g * 0.48,
        g * 0.55,
        g * 0.39,
        h ? "#e9efd4" : c ? "#ffd671" : k1(d + 8) < 0.09 ? "#faad75" : "#bdd772",
      ),
      l > 1 &&
        (a(u - g * 0.46, p - g * 0.54, 0.95, 0.65, P7),
        a(u + g * 0.26, p - g * 0.18, 1.2, 1, k1(d + 8) < 0.09 ? "#fd9250" : "#bbd279")));
  }
}
function zo(t, n, e) {
  let { c: o, finish: i } = t,
    s = 0;
  o.beginPath();
  for (let l = 0; l < e.length; l++) {
    let [a, c] = e[l],
      [h, f] = e[(l + 1) % e.length];
    (o.lineTo(a, c), (s += a * f - c * h));
  }
  (o.closePath(), i("", 32, "#b5cf85"), i("", 14, "#d7e19a"));
  let r = 7;
  for (let l = 0; l < e.length; l++) {
    let [a, c] = e[l],
      [h, f] = e[(l + 1) % e.length],
      d = h - a,
      u = f - c,
      p = Math.hypot(d, u);
    for (; r < p; ) {
      let g = (6 + k1(a + c + r) * 8) * Math.sign(s),
        m = a + (r * d + g * u) / p,
        b = c + (r * u - g * d) / p;
      (t5(t, n, m, b, k1(m) < 0.38 ? 3 : 1, 4 + k1(b) * 3.3), (r += 11 + k1(m + b) * 22));
    }
    r -= p;
  }
}
function Lo(t, n, e, o, i, s) {
  let { c: r, z: l, seen: a, local: c, finish: h, line: f, oval: d } = t;
  if (a(e, o, i * 76)) {
    c(
      e,
      o,
      i,
      () => {
        (r.beginPath(),
          r.moveTo(-49, -3),
          r.bezierCurveTo(-50, -31, -16, -25, 2, -29),
          r.bezierCurveTo(30, -37, 58, -17, 44, 8),
          r.bezierCurveTo(36, 20, 22, 9, 8, 19),
          r.bezierCurveTo(-16, 39, -48, 26, -49, -3),
          h("#84d2c7", 21, "#acc971"),
          h("", 11, "#cfdc90"),
          h("", 6, "#f8eaba"),
          h("", 2.4, "#559f98"),
          r.save(),
          r.clip(),
          d(-8, -4, 45, 18, "#72c2b9"));
        for (let u = 0; u < 26; u++) {
          let p = k1(u) * 100 - 50,
            g = k1(u + 87) * 60 - 30;
          f([p, g, p + 3 + k1(u + 1) * 6, g], 1.3, "#c2f0e0");
        }
        for (let u = 0; u < 13; u++) {
          let p = -40 + k1(u) * 22,
            g = 5 + k1(u + 36) * 13;
          (d(p, g, 3.4, 2.4, "#57975d"),
            d(p - 0.5, g - 0.5, 2.6, 1.7, "#c1db78"),
            u % 4 === 0 && d(p, g - 2, 1.9, 1.6, "#ffb99d"));
        }
        if ((r.restore(), l * i > 0.8)) {
          f([12, 13, 13, 22], 7, "#7d6243");
          for (let u = 12; u <= 23; u += 2.2) f([9, u, 15, u], 1.6, "#f4c37c");
          for (let u of [9, 15]) d(u, 12, 1, 1, b2);
        }
      },
      s,
    );
    for (let [u, p] of [
      [-40, -19],
      [-11, -27],
      [43, 10],
    ])
      t5(t, n, e + i * (u * V0(s) - p * F5(s)), o + i * (p * V0(s) + u * F5(s)), 5, 6 * i);
  }
}
function Eo(t, n) {
  let { c: e, seen: o, local: i, finish: s, z: r, oval: l } = t;
  for (let [a, c, h, f, d] of [
    [42, 757, 58, 6, -0.57],
    [46, 868, 65, 7, -0.91],
    [477, 951, 73, 7, 0.35],
  ])
    o(a, c, h) &&
      (i(
        a,
        c,
        1,
        () => {
          (e.beginPath(),
            e.moveTo(-h * 0.62, 0),
            e.bezierCurveTo(-h * 0.7, -f * 6, -h * 0.33, -f * 3.8, 0, -f * 5.5),
            e.bezierCurveTo(h * 0.33, -f * 6.4, h * 0.71, -f * 4.6, h * 0.57, 0),
            e.bezierCurveTo(h * 0.5, f * 2, h * 0.66, f * 5.9, 0, f * 5.3),
            e.bezierCurveTo(-h * 0.66, f * 5.6, -h * 0.37, f * 2.2, -h * 0.62, 0),
            s("#c8db9e"));
          for (let u = 0; u < f; u++) {
            let p = Math.sqrt(1 - ((u + 0.5 - f / 2) / (f / 2)) ** 2),
              g = -(h * 0.5 - k1(a + u) * 5) * p,
              m = (h * 0.5 - k1(c + u) * 3) * p,
              b = (u - (f - 1) * 0.5) * 9,
              y = h * 0.18 * p * (a === 42 ? -1 : 1);
            if (
              (e.beginPath(),
              e.moveTo(g, b),
              e.bezierCurveTo(g * 0.45, b + y, m * 0.42, b - y, m, b - y * 0.37),
              s("", 11, "#cfdb99"),
              s("", 7.5, n === "winter" ? "#8da888" : "#588858"),
              s("", 4.7, n === "autumn" ? "#d8c765" : "#9abe5e"),
              r > 0.9)
            )
              for (let x = 0; x < 1; x += 4 / (m - g)) {
                let v = 1 - x,
                  w = g * v * v * (v + 1.35 * x) + m * x * x * (x + 1.26 * v),
                  k = b + y * x * (3 * v * (v - x) - 0.37 * x * x);
                l(w, k - 0.9, 1.35 + k1(w), 1.32, k1(w + u) > 0.6 ? "#d9e68d" : "#b4d36a");
              }
          }
        },
        d,
      ),
      t5(t, n, a + h * 0.31, c - 12, 4, 5),
      t5(t, n, a - h * 0.32, c + 14, 3, 4));
}
function Fo() {
  let t = [],
    n = (e, o) =>
      -78 + 106 * o + 40 * F5(e / 139 + o * 0.69) + 19 * V0(e / 79 - o * 0.56) + 7 * F5(e / 52 + o);
  for (let e = 0; e < 11; e++) {
    let o = -64 - k1(71 + e) * 100,
      i = 0;
    for (let s = 0; o < 1050; s++) {
      let r = e * 59 + s,
        l = 114 + k1(r) * 132,
        a = 100 * k1(r + 14) - 50,
        c = (b, y) => {
          let x = i + b * (a - i),
            v = o + l * b + x * (y - 0.5 + F5(O4 * y) * 0.16);
          return [v, n(v, e + y)];
        },
        h = [],
        f = [],
        d = [];
      for (let b = 0; b <= 20; b++) f.push(...c(b / 20, 0));
      h.push(...f);
      for (let b = 1; b < 6; b++) h.push(...c(1, b / 6));
      for (let b = 20; b >= 0; b--) h.push(...c(b / 20, 1));
      for (let b = 5; b > 0; b--) h.push(...c(0, b / 6));
      let u = k1(r + 25) > 0.69,
        p = Math.round((u ? l : 101) / (8 + k1(r + 33) * 4));
      for (let b = 1; b < p; b++) {
        let y = [],
          x = b / p,
          v = u ? 10 : 20;
        for (let w = 0; w <= v; w++) {
          let k = 0.04 + (0.92 * w) / v;
          y.push(...(u ? c(x, k) : c(k, x)));
        }
        d.push(y);
      }
      let [g, m] = c(0.5, 0.5);
      (t.push({ x: g, y: m, id: r, bank: h, rim: f, rows: d, canal: e === 2 || e === 6 || e === 9 }),
        (o += l),
        (i = a));
    }
  }
  return t;
}
var ze;
function jo(t, n) {
  let { z: e, seen: o, box: i, path: s, line: r, oval: l, local: a, c, finish: h } = t,
    f =
      n === "winter"
        ? ["#b5bb86", "#cccb91", "#e2d4a3", "#e9dcb7", "#9cb494", "#c1d2ae"]
        : n === "autumn"
          ? ["#c5b953", "#eac955", "#edaa48", "#f6d585", "#bad36f", "#b3c599"]
          : ["#acc96d", "#88bb73", "#f0cd68", "#d3dc78", "#b3d887", "#99ccb0"];
  (i(0, 0, 1e3, 1e3, "#e0da96"), ze ?? (ze = Fo()));
  let d = ze.filter(({ x: u, y: p }) => o(u, p, 165, 177));
  for (let { bank: u, rows: p, id: g } of d) {
    let m = Math.floor(k1(g + 10) * 5.4);
    (s(u, f[m], 4.6, "#8eaa5c"), h("", 3, "#eedb98"), c.beginPath());
    for (let b of p) {
      c.moveTo(b[0], b[1]);
      for (let y = 2; y < b.length; y += 2) c.lineTo(b[y], b[y + 1]);
    }
    if ((h("", 4.3, m === 5 ? "#d7edba" : "#fff6b85a"), h("", 1.35, "#5576414d"), e > 1.1)) {
      c.beginPath();
      for (let b of p)
        for (let y = 2; y < b.length; y += 2) {
          let x = F5(b[y] + b[y + 1]),
            v = b[y] + x,
            w = b[y + 1] + V0(b[y + 1]) * 0.47;
          (c.moveTo(v - 1.5 + x * 0.3, w - 1.1),
            c.lineTo(v, w + 1.3),
            c.lineTo(v + 1.3, w - 1.7 + x * 0.6));
        }
      h("", 1, m === 2 ? "#fff6b7" : "#527f3f70");
    }
  }
  c.beginPath();
  for (let { rim: u, canal: p } of d)
    if (p) {
      c.moveTo(u[0], u[1]);
      for (let g = 2; g < u.length; g += 2) c.lineTo(u[g], u[g + 1]);
    }
  (h("", 9, "#7da259"), h("", 6.7, "#fcf2b9"), h("", 4.6, "#71bcb2"), h("", 1.4, "#b7ecdb"));
  for (let { x: u, y: p, id: g, rim: m, canal: b } of d) {
    if (b || g % 3 === 1) {
      let y = 2 + 2 * Math.floor(k1(g + 10) * 16);
      t5(t, n, m[y], m[y + 1] - (b ? 12 : 4), 3 + (g % 5));
    }
    g % 7 === 0 &&
      u > 165 &&
      a(u, p, 1, () => {
        (l(0, 9, 12, 4, "#76532345"),
          s([-9, 8, -4, -5, -6, -10, 5, -10, 3, -5, 9, 8], "#f6ce6c", 1.3, "#a16b32"));
        for (let y = -2; y <= 2; y++) r([y, -5, y * 3, 7], 1, "#cb8c39");
        r([-5, -4, 4, -4], 2.2, S7);
      });
  }
  for (let [u, p, g, m] of [
    [510, 120, 1.06, 0.39],
    [430, 480, 0.68, -0.86],
    [940, 830, 0.87, 1.12],
    [50, 550, 0.8, -1.25],
  ])
    Lo(t, n, u, X8(u, p), g, m);
  for (let [u, p, g] of [
    [240, 60, -0.36],
    [580, 240, 0.32],
    [460, 950, 0.31],
    [950, 150, -0.44],
    [50, 890, 1.19],
    [270, 740, 0.06],
    [710, 40, -0.35],
  ])
    for (let m = -2; m <= 2; m++)
      for (let b = -1; b <= 1; b++) {
        let y = m * 12,
          x = b * 12 + k1(u + m) * 3;
        t5(
          t,
          n,
          u + V0(g) * y - F5(g) * x,
          C7(40, I7(960, X8(u, p))) + F5(g) * y + V0(g) * x,
          1,
          5.7,
        );
      }
}
function Le(t, n, e, o, i, s) {
  jo(Z0(t, n, e, o, i), s);
}
function Ee(t, n, e, o, i, s, r) {
  let l = Z0(t, n, e, o, i);
  for (let a of r) zo(l, s, a);
}
function Fe(t, n, e, o, i, s) {
  let r = Z0(t, n, e, o, i);
  (Ro(r, s), Eo(r, s));
  for (let [l, a] of [
    [130, 440],
    [450, 440],
    [520, 440],
    [850, 440],
    [60, 730],
    [70, 890],
    [150, 870],
    [300, 780],
    [380, 910],
    [650, 860],
    [820, 630],
    [820, 850],
    [610, 530],
    [940, 480],
    [20, 600],
    [20, 940],
    [640, 930],
    [660, 650],
    [860, 980],
    [980, 780],
    [360, 740],
    [510, 850],
    [530, 930],
    [680, 750],
    [770, 920],
    [800, 510],
    [880, 910],
  ])
    t5(r, s, l, a, 5, 4.9);
}
function T7(t, n) {
  return X8(t, n);
}
function X8(t, n) {
  return n + (t - 500) * (0.2 - 0.055 * C7(0, I7(1, (n - 327) / 334)));
}
function je(t, n, e, o, i) {
  let s = Z0(t, n, e, o, i),
    { l: r, r: l, box: a, path: c, line: h, oval: f, local: d } = s,
    u = [230, 750];
  (t.save(), (t.lineCap = "butt"));
  let p = 0;
  function g(x) {
    ((p = (T7(1e3, x) - x) / 500), t.save(), t.transform(1, p, 0, 1, 0, -500 * p));
  }
  let m = (x, v, w, k = w) => s.seen(x, v + (x - 500) * p, w, k + w * p);
  function b(x, v) {
    (a(0, x - v - 4, 1e3, 2 * v + 8, "#90a656"), a(0, x - v - 2, 1e3, 2 * v + 4, "#aeae71"));
    for (let w of u)
      (a(w - 15, x - v - 5, 30, v * 2 + 10, "#84684f"),
        a(w - 11, x - v - 6, 22, v * 2 + 12, "#f7dfb9"),
        a(w - 8.5, x - v - 6, 17, v * 2 + 12, "#a39e92"));
    for (let w = 8; w < 1e3; w += 15)
      if (!(w < r - 12 || w > l + 12 || u.some((k) => Math.abs(w - k) < 16)))
        for (let k of [-1, 1]) {
          let M = x + (v + 1) * k;
          (f(w, M, 4.9, 4.2, "#547e47"), f(w - 1, M - 1, 3.5, 2.6, "#c1cf64"));
        }
  }
  function y(x, v) {
    for (let w of u)
      if (m(w, x, 20, v + 9))
        for (let k of [-1, 1])
          d(
            w,
            x + k * v,
            1,
            () => {
              (c([-12, 0, -11, 5, 11, 5, 12, 0], "#513f33"), a(-15, -1, 30, 2, "#f8e8b7"));
              for (let M of [-15, 11]) {
                (a(M, -1, 4, 8, b2), a(M + 0.4, -0.5, 3.2, 7, "#ffbf44"));
                for (let P = 0; P < 2; P++) h([M, P * 3 + 1, M + 4, P * 3 + 3], 1.7, b2);
              }
              for (let M of [-6, 4]) a(M, 1, 2, 1, "#ffda75");
            },
            k === 1 ? 0 : O4,
          );
  }
  if (s.seen(500, 327, 505, 126)) {
    (g(327), b(327, 14), a(0, 313, 1e3, 28, "#5d5348"), a(0, 315, 1e3, 24, "#a68a73"));
    for (let x of [321, 333]) {
      let v = n < 0.85 ? 6.5 : 2.5;
      for (let w = C7(0, Math.floor(r / v) * v); w < I7(1001, l + 1); w += v)
        a(w, x - 5, v * 0.47, 10, "#654b3b");
      for (let w of [-1, 1])
        (a(0, x + w * 2.6 - 1, 1e3, 2.1, "#413b35"), a(0, x + w * 2.6 - 1, 1e3, 1.1, "#fff6db"));
    }
    for (let x = 0; x < 7; x++) {
      let v = 334 + x * 32;
      if (m(v + 16, 321, 19)) {
        (a(v, 316, 31, 12, "#383f43"),
          a(v + 1, 317, 29, 9, "#fbf1d7"),
          a(v + 2, 318, 27, 6.5, "#368889"),
          a(v + 8, 319, 14, 4, "#9fcbc0"));
        for (let w = 0; w < 5; w++) a(v + 9 + w * 2.7, 320, 1, 2, "#5e948c");
        if (x === 0 || x === 6) {
          let w = x === 0 ? v + 1 : v + 27;
          (a(w, 317, 3, 9, "#e4683f"), a(w + 0.7, 318.5, 1.6, 6, b2));
        }
      }
    }
    (y(327, 14), t.restore());
  }
  if (s.seen(500, 661, 503, 117)) {
    (g(661),
      b(661, 28),
      a(0, 633, 1e3, 56, "#655e52"),
      a(0, 635, 1e3, 52, "#828382"),
      a(0, 658, 1e3, 6, "#455748"),
      a(0, 659, 1e3, 4, "#a1b960"));
    for (let x of [-1, 1]) {
      let v = 661 + 14 * x;
      (a(0, v - 10 * x, 1e3, 0.9, "#ffcb63"),
        a(0, v + 9 * x, 1e3, 0.9, "#fff8e3"),
        t.setLineDash([6, 8]),
        h([0, v, 1e3, v], 0.85, "#fff8e5"),
        t.setLineDash([]),
        a(0, v + 12 * x, 1e3, 1.45, "#ede2cb"));
      for (let w = C7(0, Math.floor(r / 8) * 8); w < I7(l + 1, 1001); w += 8)
        a(w, v + 12 * x - 0.5, 1.2, 2.2, "#674f3e");
      for (let w = 0; w < 15; w++) {
        let k = w * 7 + x * 27,
          M = w * 69 + k1(k) * 30,
          P = v + (w % 3 ? 5 : -5);
        m(M, P, 15) &&
          d(
            M,
            P,
            1,
            () => {
              let T = w % 4 === 0,
                E = ["#dc6144", "#fff7d8", "#589ca7", "#faba45"][w % 4],
                O = T ? -10 : -6;
              if (
                (a(O + 0.8, -2, 7 - O, 6.8, "#342e2f6b"),
                a(O, -3, 6 - O, 6, b2),
                a(O + 0.6, -2.5, 4.9 - O, 5, E),
                a(2, -2.4, 2, 4.8, "#384c54"),
                a(4.6, -2.4, 0.9, 1.1, P7),
                a(4.6, 1.3, 0.9, 1.1, P7),
                T)
              ) {
                (a(-10, -3.3, 11, 6.6, "#ffe9b2"), a(-9, -2.5, 9, 5, "#d69d53"));
                for (let z = -8; z < 1; z += 2) a(z, -2.3, 0.6, 4.6, "#f4ce91");
              } else a(-4, -2, 1.4, 4, "#405862");
            },
            x === 1 ? 0 : O4,
          );
      }
    }
    (y(661, 28), t.restore());
  }
  t.restore();
}
var { min: F3, max: A7, abs: b3, cos: Ne, sin: n9, hypot: X0, atan2: e9, PI: Do } = Math,
  q2 = "#664433",
  Q0 = "#46595c",
  t9 = "#fff0c8",
  No = "#6b9696";
function Oe(t, n, e) {
  let { c: o, z: i, path: s, seen: r, oval: l, box: a } = t,
    c = e.flat(),
    h = -Math.sign(
      e.reduce((f, [d, u], p) => {
        let [g, m] = e[(p + 1) % e.length];
        return f + d * m - u * g;
      }, 0),
    );
  (o.save(), s(c, "", 2.8, "#617f422c"), o.clip());
  for (let f = 0; f < e.length; f++) {
    let [d, u] = e[f],
      [p, g] = e[(f + 1) % e.length],
      m = X0(p - d, g - u);
    if (!(m < 12))
      for (let b = 6; b < m - 4; b += 12 + k1(d + b) * 12) {
        let y = d + ((p - d) * b) / m,
          x = u + ((g - u) * b) / m;
        if (!r(y, x, 14)) continue;
        let v = y + x,
          w = y + ((g - u) * 5 * h) / m,
          k = x - ((p - d) * 5 * h) / m;
        if (k1(v) < 0.62) t5(t, n, w, k, 2, 2.3);
        else if (
          (l(w, k, 4.7, 2.9, "#7d9f61"), l(w - 0.2, k - 0.6, 4.45, 2.55, "#acc76c"), i > 1.5)
        ) {
          for (let M = 0; M < 7; M++) {
            let P = w - 3 + 6 * k1(v + M),
              T = k - 1.85 + 2.7 * k1(v + M + 9);
            l(P, T, 0.55, 0.45, M % 2 ? "#fc9772" : "#fff0b1");
          }
          k1(v + 8) < 0.34 &&
            (a(w - 1.7, k + 3, 3.4, 1.6, "#87523a"), a(w - 1.7, k + 3.2, 3.4, 0.77, "#efb167"));
        }
      }
  }
  o.restore();
}
var Oo = [
    ["#da8b63", "#bc6247", "#963e30"],
    ["#8aa99b", "#567f74", "#375c59"],
    ["#e2b273", "#ca8754", "#976445"],
    ["#899d9e", "#5e737d", "#3f505c"],
    ["#b3b8a3", "#899888", "#5e7069"],
  ],
  De = [
    [0, 2, 1, 0, 3],
    [2, 0, 2, 1, 4],
    [3, 0, 1, 4, 3],
    [3, 4, 3, 1, 3],
  ];
function Be(t, n, e, o, i, s, r, l) {
  let { c: a, z: c, path: h, line: f, box: d, oval: u } = t,
    p = 1 / 0,
    g = 0,
    m = 0;
  for (let S = 0; S < o.length; S++) {
    let [R, B] = o[S],
      [L, G] = o[(S + 1) % o.length],
      $ = L - R,
      Q = G - B,
      e1 = X0($, Q);
    if (e1 < 3) continue;
    let o1 = A7(0, F3(e1, ((i[0] - R) * $ + (i[1] - B) * Q) / e1)),
      a1 = X0(R + (o1 * $) / e1 - i[0], B + (o1 * Q) / e1 - i[1]);
    a1 < p && ((p = a1), (g = S), (m = o1));
  }
  let [b, y] = o[g],
    [x, v] = o[(g + 1) % o.length],
    w = x - b,
    k = v - y,
    M = X0(w, k);
  if (M * c < 3 || M < 3) return;
  let P = 0;
  for (let [S, R] of o) {
    let B = (w * (R - y) - k * (S - b)) / M;
    b3(B) > b3(P) && (P = B);
  }
  let T = b3(P);
  if (T * c < 3 || T < 4) return;
  let E = n === 6,
    O =
      (s === "office" && r !== "民俗工坊" && r !== "茶叶交易所") || s === "work" || s === "hospital",
    [z, Z, V] = Oo[O ? 3 : r === "茶叶交易所" ? 1 : (De[n - 3] ?? De[0])[e % 5]],
    _ = F3(3.3, T * 0.3),
    J = (_ + T) / 2,
    C = F3(M * 0.28, (T - _) * 0.48);
  if (
    (a.save(),
    a.clip(),
    a.translate(b, y),
    a.rotate(e9(k, w)),
    P < 0 && a.scale(1, -1),
    d(0, 0, M, T, E ? "#f5e9ce" : O ? "#cce0d9" : "#f9dda8"),
    c > 1.1)
  ) {
    let S = A7(1.2, F3(M - 1.2, m));
    (d(S - 1.1, 0, 2.2, _ * 0.83, q2),
      d(S - 0.79, 0, 1.58, _ * 0.74, E ? "#b24c30" : "#956146"),
      c > 2.1 && (d(S - 0.1, 0, 0.2, _ * 0.74, q2), d(S + 0.28, 0.82, 0.3, 0.29, "#f7d280")));
    for (let R = 1.65; R < M - 0.9; R += 3.2)
      b3(R - S) < 2.1 ||
        (d(R - 1, 0.47, 2, _ * 0.58, E ? q2 : V),
        d(R - 0.72, 0.68, 1.44, _ * 0.39, l ? "#ffcc65" : "#a8dbc9"),
        c > 2.2 && d(R - 0.09, 0.6, 0.18, _ * 0.48, V));
    if ((d(0, _ - 0.52, M, 0.52, "#47342580"), (E || s === "retail") && c > 1.5))
      for (let R of [S - 1.48, S + 1.48])
        (u(R, _ - 0.73, 0.43, 0.64, "#cc3823"), d(R - 0.31, _ - 0.45, 0.62, 0.17, "#ffe183"));
  }
  if (r === "稻香早市" || r === "鼓楼市集" || r === "滨江夜市") {
    let S = ["#dc5941", "#308c80", "#e7a43b", "#df7044"][e % 4];
    d(0, _, M, T - _, t9);
    for (let R = 0; R < 7; R++) {
      let B = (R * M) / 7;
      (R % 2 || d(B, _, M / 7, T - _, S), u(B + M / 14, _, M / 14, 0.82, R % 2 ? t9 : S));
    }
    if ((d(0, _, M, J - _, "#6b302633"), f([0, J, M, J], 0.48, "#fff4cde0"), c > 1))
      for (let R of [M * 0.18, M * 0.8]) {
        d(R - 1.97, 0.18, 3.94, 1.54, "#896832");
        for (let B = -1; B <= 1; B++)
          u(R + B * 1.19, 0.91, 0.51, 0.54, R < M * 0.5 ? "#9bc45c" : "#ee7b37");
      }
    if (r === "滨江夜市" && c > 0.85) {
      let R = l;
      f([0, _ - 0.3, M * 0.5, _ - 1.3, M, _ - 0.3], 0.24, q2);
      for (let B = 0; B < 5; B++) {
        let L = (M * (B + 0.5)) / 5,
          G = _ - 1.48 + (0.85 * b3(B - 2)) / 2;
        (R && u(L, G, 1.63, 1.63, "#ffcc6655"),
          u(L, G, 0.57, 0.69, R ? "#ffde6a" : "#d04f32", 0.14, q2),
          d(L - 0.22, G + 0.51, 0.44, 0.28, "#b23620"));
      }
    }
  } else if (r === "古城博物馆") {
    d(0, _, M, T - _, "#3f706c");
    for (let S of [0, 1.6]) {
      let R = S,
        B = M - S,
        L = _ + S * 0.77,
        G = T - S * 0.77,
        $ = R + F3((B - R) * 0.28, 2.6);
      (h([R, L, B, L, M - $, J, $, J], "#315254"),
        h([R, G, B, G, M - $, J, $, J], "#779b83"),
        f([R, L - 0.5, R + 0.68, L, B - 0.68, L, B, L - 0.5], 0.42, "#e8ac54"),
        f([R, G + 0.3, R + 0.72, G, B - 0.72, G, B, G + 0.3], 0.36, "#f3cc86"));
    }
    f([C * 0.7, J, M - C * 0.7, J], 0.68, "#eb9740");
    for (let S of [C * 0.7, M - C * 0.7]) u(S, J, 0.59, 0.59, "#ffe090");
  } else if (r === "稻谷合作社") {
    d(0, _, M, T - _, "#bf985e");
    let S = F3(M * 0.42, (T - _) * 0.46);
    u(M / 2, J, S, S, "#eec46d", 0.6, q2);
    for (let R = 0; R < 12; R++) {
      let B = (R * Do) / 6;
      f([M / 2, J, M / 2 + Ne(B) * S, J + n9(B) * S], 0.44, R % 2 ? "#d28a4d" : "#fff0a6");
    }
    u(M / 2, J, 1.09, 1.09, q2);
  } else if (r === "索道广场" || r.endsWith("客运站")) {
    let S = r === "索道广场" ? "#ca5742" : "#377c83";
    d(0, _, M, T - _, S);
    for (let R = 1; R < M - 1; R += 3.5)
      (d(R, _ + 0.75, 2.7, T - _ - 1.5, "#acd7bf"), f([R, J, R + 2.7, J], 0.42, "#fbeec2"));
    (h([0, _, M, _, M, J, 0, J], "#35454447"), f([0, J, M, J], 0.69, t9));
  } else if (O) {
    (d(0, _, M, T - _, Z), d(0.47, _ + 0.5, M - 0.94, T - _ - 1, "#cad4c9"));
    for (let S = 1; S < M - 1.8; S += 3)
      (d(S, _ + 0.8, 2, 0.95, No), d(S, _ + 0.8, 2, 0.28, "#cef0e6"));
    if (
      T > 7 &&
      M > 7 &&
      (d(M - 4, T - 3.7, 2.7, 2.6, "#8d9e96"),
      d(M - 4.3, T - 3.4, 2.55, 2.4, "#faf0cf"),
      u(M - 3, T - 2.2, 0.78, 0.78, "#91a59f"),
      s === "hospital")
    ) {
      let S = F3(1.25, (T - _) * 0.14, M * 0.08);
      (d(M * 0.4 - S * 1.5, J - S * 0.5, S * 3, S, "#db5947"),
        d(M * 0.4 - S * 0.5, J - S * 1.5, S, S * 3, "#db5947"));
    }
  } else {
    if (
      (d(0, _, M, T - _, z),
      h([0, _, M, _, M - C, J, C, J], Z),
      h([M, _, M, T, M - C, J], V),
      h([0, _, 0, T, C, J], "#ffefb930"),
      c > 1.35)
    ) {
      a.beginPath();
      for (let S = 0.8; S < M; S += E ? 0.93 : 1.45) {
        let R = A7(0, F3(1, S / C, (M - S) / C)) * (T - _) * 0.5;
        (a.moveTo(S, _), a.lineTo(S, _ + R), a.moveTo(S, T), a.lineTo(S, T - R));
      }
      ((a.strokeStyle = "#352d353d"),
        (a.lineWidth = 0.31),
        a.stroke(),
        f([0, T - 0.28, M, T - 0.28], 0.38, "#fff7ca98"),
        f([0, _, C, J, M - C, J, M, _], 0.56, V),
        f([0, T, C, J, M - C, J, M, T], 0.38, "#fff8d998"));
    }
    (f([0, _, M, _], 0.44, V),
      f([C * 0.74, J, M - C * 0.74, J], 0.75, V),
      c > 1.55 && f([C * 0.74, J + 0.18, M - C * 0.74, J + 0.18], 0.25, "#fff4ccca"));
  }
  (c < 1 && d(0, 0, M, T, "#fff0d35a"), a.restore(), f([...o.flat(), ...o[0]], 0.39, O ? Q0 : q2));
}
function He(t, n, e) {
  let { c: o, z: i, seen: s, path: r, line: l, box: a, oval: c, local: h } = t,
    f = n === "winter",
    d = n === "autumn",
    u = f ? "#a8c4b1" : d ? "#c6ab58" : "#88bb71";
  (o.save(), o.beginPath());
  for (let m of e) {
    o.moveTo(...m[0]);
    for (let b = 1; b < m.length; b++) o.lineTo(...m[b]);
    o.closePath();
  }
  (o.clip(),
    a(0, 0, 1e3, 1e3, u),
    (o.strokeStyle = f ? "#d4deb2" : "#bcd57c"),
    (o.lineWidth = 24),
    o.stroke());
  function p(m, b, y, x) {
    s(m, b + 77 * y, 205 * y, 134 * y) &&
      h(m, b, y, () => {
        o.transform(0.75 + k1(x + 81) * 0.47, 0, 0.42 * (k1(x + 26) - 0.5), 1, 0, 0);
        let v = ["#d79868", "#d6ac78", "#d6a271"][x % 3],
          w = ["#966753", "#986754", "#97584c"][x % 3];
        if (x % 3 === 1 || x % 7 === 0)
          for (let [k, M, P] of [
            [45, 42, 0.74],
            [-31, 0, 1],
          ])
            h(k, M, P, () => {
              (r(
                [
                  -74, 157, -49, 101, -45, 47, -36, 42, -32, 6, -22, -5, 14, -4, 35, 3, 40, 66, 54,
                  77, 58, 115, 86, 165,
                ],
                w,
                2.2,
                "#765044",
              ),
                r(
                  [
                    -74, 157, -49, 101, -45, 47, -36, 42, -32, 6, -20, -3, 11, 0, 2, 25, -6, 63, -9,
                    84, -21, 95, -22, 129,
                  ],
                  v,
                ),
                r([-36, 39, -32, 8, -15, 9, -14, 21, -23, 26, -28, 48], "#ffe9ad9a"),
                r([-42, 6, -29, -4, 6, -8, 37, 3, 18, 10, -10, 7], u, 1.5, "#775d37"),
                l([-48, 67, -16, 57, 14, 61, 38, 55], 2.65, "#724b4377"));
              for (let T = 0; T < 6; T++) {
                let E = -26 + 10 * T,
                  O = -4 - k1(T + x) * 8;
                (l([E, 3, E + 3, O], 1.8, q2), c(E, O, 8, 6, "#417452"), c(E - 2, O - 3, 6, 3.9, u));
              }
            });
        else
          (r(
            [
              -143, 159, -86, 85, -77, 51, -55, 37, -36, 6, -13, -1, 7, 0, 26, 21, 33, 47, 55, 49, 81,
              103, 138, 163, 10, 172,
            ],
            w,
            2.5,
            "#71574a",
          ),
            r(
              [
                -143, 159, -86, 85, -77, 51, -55, 37, -36, 6, -13, -1, 7, 0, -9, 24, -18, 66, -37, 72,
                -48, 103, -62, 108, -75, 143,
              ],
              v,
            ),
            r([-43, 138, -14, 72, 12, 45, 29, 55, 54, 50, 43, 69, 49, 78, 36, 92, 24, 90, 5, 137], v),
            r(
              [-82, 91, -72, 52, -51, 44, -48, 31, -28, 16, -17, 13, -39, 56, -65, 64],
              f ? "#f6ebd6" : "#f6d794",
            ),
            r([10, 7, 24, 23, 31, 49, 14, 42, 3, 51, 9, 29], w),
            r([56, 53, 66, 74, 73, 93, 106, 125, 62, 121, 43, 98, 54, 75], "#744d493f"),
            l([-91, 94, -62, 77, -42, 74, -26, 65], 2.6, "#ab7253"),
            l([-110, 127, -82, 109, -62, 106, -43, 94], 2.4, "#fad091"));
        if (i * y > 0.7) {
          for (let k = 0; k < 20; k++) {
            let M = -24 + k1(k + x * 24) * 39,
              P = 34 + k * 4.2;
            (l([M - P * 0.65, P, M - P * 0.65 - 4, P + 8 + k1(k) * 7], 1.4, "#70463746"),
              l([M + P * 0.4, P + 12, M + P * 0.4 + 2, P + 19], 1.2, "#ffe0a04f"));
          }
          for (let k = 0; k < 15; k++) {
            let M = -77 + k1(k + x) * 157,
              P = 126 + k1(k) * 30;
            (r([M, P + 6, M + 3, P - 3, M + 9, P, M + 10, P + 6], "#ae7855", 0.75, "#835542"),
              l([M + 2, P + 2, M + 4, P - 2, M + 7, P - 1], 1.25, "#ffdf98"));
          }
        }
        for (let [k, M] of [
          [-21, 4],
          [-57, 44],
          [26, 53],
          [-81, 94],
          [63, 103],
        ]) {
          if (k1(x + k) < 0.34 || x % 3 === 1 || x % 7 === 0) continue;
          let P = 0.72 + k1(k + x) * 0.5;
          h(k, M, P, () => {
            (r([-19, 1, -15, -3, -6, -2, 2, -5, 16, -2, 20, 1, 11, 5, -10, 4], u, 1.5, "#515b42"),
              l([-3, 1, -5, -9, 2, -14, 1, -19], 2.5, "#5d4432"),
              l([-5, -9, -12, -12], 1.9, "#5d4432"));
            for (let [T, E, O] of [
              [-11, -13, 9],
              [7, -16, 10],
              [1, -22, 9],
            ])
              (c(T, E, O, 4, f ? "#588371" : "#35634d"),
                c(T - 1, E - 2, O * 0.82, 3.3, f ? "#d1e4cb" : d ? "#e8a046" : "#86b351"));
          });
        }
        for (let k = 0; k < 21; k++) {
          let M = -126 + 12.5 * k,
            P = 151 + k1(k + x * 8) * 15 - 14 * n9(k * 0.39 + x),
            T = 11 + k1(k + 54) * 9;
          (c(M, P, T, T * 0.82, "#487555"),
            c(M - 2, P - 4, T * 0.92, T * 0.68, u),
            c(
              M - T * 0.26,
              P - T * 0.51,
              T * 0.57,
              T * 0.39,
              f ? "#d1dcbf" : d ? "#fac654" : "#b4d06d",
            ));
        }
      });
  }
  if (
    ([
      [98, -44, 1.18],
      [311, -72, 1.26],
      [564, -92, 1.4],
      [-8, 77, 1.43],
      [213, 45, 1.36],
      [428, 38, 1.11],
      [1008, 47, 1.08],
      [89, 188, 1.21],
      [321, 184, 0.88],
      [957, 198, 1.32],
      [-29, 340, 1.36],
      [159, 343, 0.94],
      [862, 351, 1.05],
      [1028, 382, 1.32],
      [34, 492, 1.08],
      [755, 514, 1.13],
      [957, 545, 1.28],
      [-47, 636, 0.94],
      [554, 670, 1.2],
      [828, 682, 1.27],
      [1020, 741, 1.11],
      [431, 815, 1.13],
      [693, 851, 1.51],
      [911, 918, 1.04],
    ].forEach(([m, b, y], x) => p(m, b, y, x)),
    s(336, 161, 94, 127))
  ) {
    (c(334, 225, 61, 24, "#597d59"), c(334, 225, 55, 20, "#9bdaca"), c(334, 225, 43, 15, "#399f9c"));
    for (let [m, b, y, x] of [
      [340, 66, 155, 24],
      [307, 117, 108, 12],
    ]) {
      r(
        [m - x * 0.36, b, m + x * 0.54, b, m + x * 0.95, b + y, m - x, b + y],
        "#a8eee2",
        1.5,
        "#3c918d",
      );
      for (let v = -2; v <= 2; v++) {
        let w = m + v * x * 0.13;
        l(
          [w, b + 4, w + v * 2, b + y * 0.55, w + v * 4, b + y - 5],
          v % 2 === 0 ? 2.6 : 1,
          "#f9fff1bf",
        );
      }
      for (let v = -3; v <= 3; v++)
        c(m + v * x * 0.32, b + y + k1(v) * 9, x * 0.5, 4 + k1(v + 9) * 7, "#e6fff0c9");
    }
    for (let [m, b] of [
      [293, 217],
      [361, 239],
      [310, 244],
      [373, 220],
      [369, 101],
      [323, 61],
    ])
      t5(t, n, m, b, 5, 8);
    l([307, 229, 320, 229, 326, 233, 356, 233], 1.8, "#fff6cb");
  }
  for (let m = 0; m < 450; m++) {
    let b = k1(3 * m + 5) * 1e3,
      y = k1(7 * m + 11) * 1e3,
      x = b3(b + y * 0.664 - 820);
    x < 115 || x > 244 || t5(t, n, b, y, 3, 7 + k1(m + 12) * 4);
  }
  for (let [m, b, y] of [
    [361, 49, 88],
    [122, 275, 106],
    [50, 513, 69],
    [924, 373, 91],
    [776, 744, 114],
    [493, 899, 71],
    [989, 960, 79],
  ])
    (c(m, b, y, 6, "#fff8d995"),
      c(m + y * 0.15, b - 7, y * 0.48, 6, "#fff7db9b"),
      c(m + y * 0.21, b - 16, y * 0.15, 8, "#fff7db96"),
      c(m + y * 0.79, b + 12, y * 0.28, 2, "#fff6db73"));
  o.restore();
  for (let m of e) {
    let b = Math.sign(
      m.reduce((y, [x, v], w) => {
        let [k, M] = m[(w + 1) % m.length];
        return y + x * M - v * k;
      }, 0),
    );
    for (let y = 0; y < m.length; y++) {
      let [x, v] = m[y],
        [w, k] = m[(y + 1) % m.length];
      if ((x === w && (x <= 0 || x >= 1e3)) || (v === k && (v <= 0 || v >= 1e3))) continue;
      let M = w - x,
        P = k - v,
        T = X0(M, P);
      for (let E = 0; E < T; E += 10) {
        let O = b * (7 + k1(E + x) * 4),
          z = x + (E * M - O * P) / T,
          Z = v + (E * P + O * M) / T;
        s(z, Z, 35) &&
          (t5(t, n, z, Z, 1, 11 + k1(v + E) * 3),
          E % 20 === 0 && t5(t, n, z - (1.75 * P * O) / T, Z + (1.75 * M * O) / T, 3, 9));
      }
    }
  }
}
function We(t, n) {
  let { box: e, seen: o, oval: i } = t,
    s = n === "winter" ? "#dbddbc" : "#cddb9f";
  (e(0, 0, 1e3, 95, s), e(0, 880, 1e3, 120, s), e(0, 0, 118, 1e3, s), e(880, 0, 120, 1e3, s));
  for (let r = 0; r < 330; r++) {
    let l = k1(9 * r + 61) * 1e3,
      a = k1(5 * r + 114) * 1e3;
    (l > 115 && l < 880 && a > 94 && a < 883) ||
      !o(l, a, 33) ||
      (i(l, a, 14, 9, "#b6c97d"),
      t5(t, n, l, a, 5, 6.1),
      r % 3 === 0 &&
        n === "spring" &&
        (i(l - 1, a - 2, 5.75, 4.2, "#ec9478"), i(l - 2, a - 3, 4.2, 3.2, "#ffd4aa")));
  }
}
function qe(t, n, e) {
  let { c: o, z: i, seen: s, line: r, local: l, box: a, path: c, oval: h } = t,
    f = (u, p, g, m, b) => {
      s(u, p, 36) &&
        l(
          u,
          p,
          m,
          () => {
            (a(-14, -13, 29, 29, "#3e3f3650"),
              a(-14, -14, 28, 28, Q0),
              a(-13, -13, 26, 26, "#afad89"),
              a(-12, -12, 24, 24, "#747458"));
            for (let x of [-11, 11])
              for (let v = -10; v <= 10; v += 5)
                (a(v - 1.5, x - 1.5, 3.2, 3, "#d7ceab"), a(x - 1.5, v - 1.5, 3.2, 3, "#d7ceab"));
            (a(-10, -3, 20, 13, q2), a(-9, -3, 18, 12, "#b84b32"));
            for (let x = -7; x <= 8; x += 3.5)
              (a(x - 1.2, 2.1, 2.4, 4, "#553c38"),
                a(x - 0.8, 2.5, 1.6, 2.6, "#ffc770"),
                a(x - 0.1, 2.4, 0.23, 3, "#8b4025"));
            let y = (x, v) => {
              l(0, x, v, () => {
                (c(
                  [-15, 2, -10, 1, -5, -4, -3, -7, 3, -7, 5, -4, 10, 1, 15, 2, 10, 4, -10, 4],
                  "#2c655e",
                  1.4,
                  q2,
                ),
                  c([-13, 2, -6, -1, -3, -6, 3, -6, 6, -1, 12, 2], "#568d7d"));
                for (let w = -4; w <= 4; w++) r([w * 0.8, -5.3, w * 2.5, 2.1], 0.52, "#a7c185");
                (r([-15, 1, -11, 3, 11, 3, 15, 1], 1.1, "#ffd36e"), r([-5, -7, 5, -7], 1, "#ffcd5d"));
                for (let w of [-5, 5]) h(w, -7.4, 0.9, 0.85, "#ffce78");
              });
            };
            (y(-2, 1),
              b &&
                (a(-5, -12, 10, 4, "#933729"),
                a(-2, -12, 4, 4, "#f7b55e"),
                y(-14, 0.68),
                r([0, -19, 0, -25], 0.75, q2),
                c([0.3, -24.8, 9, -23, 6, -21.7, 8, -20.1, 0.3, -21.2], "#d94a29", 0.45, q2)));
            for (let x of [-10, 10])
              (r([x, 1, x, 8], 0.7, "#ffd16f"),
                h(x, 4, 1.5, 2.2, "#ed532e", 0.45, q2),
                r([x - 1, 3, x + 1, 3], 0.48, "#fff2ad"));
          },
          g,
        );
    },
    d = [];
  (o.save(), (o.lineCap = "butt"));
  for (let u of n) {
    let p = u.flat();
    (o.save(),
      o.translate(1.7, 2),
      r(p, 25, "#5b4a365c"),
      o.restore(),
      r(p, 22, Q0),
      r(p, 19.8, "#aaa883"),
      r(p, 15.3, "#616b62"),
      r(p, 12.9, "#c7b98f"));
    for (let g = 1; g < u.length; g++) {
      let [m, b] = u[g - 1],
        [y, x] = u[g],
        v = y - m,
        w = x - b,
        k = X0(v, w);
      if (g < u.length - 1) {
        let [M, P] = u[g + 1],
          T = e9(v * (P - x) - w * (M - y), v * (M - y) + w * (P - x));
        b3(T) > 0.55 && d.push([y, x]);
      }
      s((m + y) / 2, (b + x) / 2, b3(v) / 2 + 17, b3(w) / 2 + 17) &&
        l(
          m,
          b,
          1,
          () => {
            let M = A7(1, Math.round(k / 6)),
              P = k / M;
            for (let T = 0; T < M; T++) {
              let E = (T + 0.5) * P;
              if (s(m + (v * E) / k, b + (w * E) / k, 16)) {
                for (let O of [-1, 1]) {
                  let z = O * 9.1;
                  (a(E - 1.85, z - 2, 3.7, 4.2, Q0),
                    a(E - 1.85, z - 2, 3.3, 3.1, "#dad3b2"),
                    i > 1.2 && a(E - 1.85, z - 2, 3.3, 0.61, "#fff1c1"));
                }
                if (i > 0.82)
                  for (let O = -1; O <= 1; O++) {
                    let z = E + (O === 0 ? -P / 2 : 0);
                    a(z, O * 4 - 1.87, P - 0.36, 3.7, T % 3 ? "#d7c99f" : "#cfbf96");
                  }
              }
            }
          },
          e9(w, v),
        );
    }
  }
  o.restore();
  for (let [u, p] of d) f(u, p, 0, 1.37, !0);
  for (let [, u, p, g] of e)
    if (s(u, p, 42)) {
      for (let m of [-1, 1]) f(u + m * 21 * Ne(g), p + m * 21 * n9(g), g, 0.74, !1);
      l(
        u,
        p,
        1,
        () => {
          for (let m of [-11.5, 11.5]) {
            (a(m - 1, -10, 2, 20, Q0), a(m - 0.65, -8, 1.3, 16, "#bd6240"));
            for (let b of [-9, 9]) a(m - 1.3, b - 1.2, 2.6, 2.4, "#e7ca87");
          }
          (a(-12, -7, 24, 4, q2),
            a(-11.6, -6.6, 23.2, 2.9, "#ba4430"),
            c([-14, -6, -8, -8, -5, -11, 5, -11, 8, -8, 14, -6, 9, -5, -9, -5], "#3d7a70", 0.8, q2),
            r([-14, -6, -9, -5, 9, -5, 14, -6], 0.65, "#ffda7e"));
          for (let m = -3; m <= 3; m++) r([m * 1.4, -10.5, m * 3, -6], 0.47, "#a8ca95");
          (a(-3.4, -6, 6.8, 3.8, "#e9c276"), a(-3, -5.6, 6, 3, Q0));
          for (let m = -1; m <= 1; m++) a(m * 1.6 - 0.43, -5, 0.86, 1.7, "#f8d985");
        },
        g,
      );
    }
}
var { cos: j5, sin: k5, abs: c0, PI: _2, atan2: B4, min: t2, max: e5, hypot: D5 } = Math,
  R7 = new WeakMap(),
  Ue = {
    village: ["#ead1b3", "#e7c6a6", "#f3dcc2"],
    home: ["#f2ddc3", "#f6e4cb", "#eed3bc"],
    school: ["#f1c2a1", "#f7ceab", "#f0bd96"],
    hospital: ["#f9d6ce", "#f4c3b8", "#f6d0c6"],
    park: ["#dde6c1", "#e1eac6", "#d5dfb9"],
    office: ["#c6d8d7", "#cfdfdc", "#bfd2d2"],
    work: ["#d8d6cb", "#dbdbd1", "#cfcfc6"],
    retail: ["#f4cb9b", "#f4d9ab", "#f0c695"],
  },
  Bo = {
    spring: ["#618660", "#98bd71", "#c5dc83", "#f8efaf"],
    summer: ["#48755c", "#76a963", "#a7ce74", "#e0ee99"],
    autumn: ["#a46542", "#d78647", "#f2b552", "#ffe197"],
    winter: ["#677c6f", "#90aa90", "#b3c5a3", "#e1e6ca"],
  },
  Ho = [
    ["澄  江", 686, 885],
    ["小河", 567, 147],
    ["镜  湖", 112, 633],
  ];
function o9(t, n, e, o) {
  let i = t.ctx,
    s = t.z,
    r = t.dx,
    l = t.dy,
    a = t.H,
    c = i2[e.city],
    h = H2(t.s.seed, t.s.mapId ?? 0, t.s.time),
    f = u5(t.s.time),
    d = d5(t.s.time),
    u = ([F, I]) => [F * s + r, I * s + l],
    p = e.city >= 3 ? Z0(i, s, r, l, a) : void 0,
    g = (F, I = 5) => {
      let A = R7.get(F);
      if (!A) {
        let j = F.map((W) => W[0]),
          N = F.map((W) => W[1]);
        ((A = [t2(...j), t2(...N), e5(...j), e5(...N)]), R7.set(F, A));
      }
      return (
        (A[0] - I) * s + r < 432 &&
        (A[1] - I) * s + l < a &&
        (A[2] + I) * s + r > 0 &&
        (A[3] + I) * s + l > 0
      );
    };
  function m(F, I, A, j = !1) {
    i.beginPath();
    for (let [N, W] of F) i.lineTo(N, W);
    (j && i.closePath(),
      A ? ((i.strokeStyle = I), (i.lineWidth = A), i.stroke()) : ((i.fillStyle = I), i.fill()));
  }
  function b(F, I, A, j, N, W = "") {
    ((i.fillStyle = N),
      i.fillRect(F, I, A, j),
      W && ((i.strokeStyle = W), (i.lineWidth = t2(0.38, 1 / s)), i.strokeRect(F, I, A, j)));
  }
  function y(F, I, A, j) {
    (i.beginPath(), i.arc(F, I, A, 0, _2 * 2), (i.fillStyle = j), i.fill());
  }
  let [x, v, w, k] = Bo[f];
  function M(F, I, A = 1.45) {
    if ((f === "winter" && (A *= 0.86), y(F + A * 0.31, I + A * 0.43, A, "#73643a43"), s * A < 3)) {
      y(F, I, A, v);
      return;
    }
    let j = k5(F * 3 + I) * A * 0.16;
    (y(F, I, A, x),
      y(F + A * 0.35, I + A * 0.17, A * 0.58, v),
      y(F - A * 0.39, I + j, A * 0.61, v),
      y(F + j, I - A * 0.42, A * 0.62, w),
      s * A > 5 &&
        (y(F - A * 0.47, I - A * 0.26, A * 0.39, w),
        y(F + j - A * 0.18, I - A * 0.71, A * 0.15, k),
        y(F + j + A * 0.16, I - A * 0.62, A * 0.1, k)));
  }
  function P(F, I, A, j, N) {
    if (j < 10) return;
    (i.save(), i.translate(I, A), N && i.rotate(_2), i.scale(j / (10 * s), j / (10 * s)));
    let W = "#67472f";
    if (/咖啡|茶饮/.test(F))
      (y(2.5, 0.2, 1.9, W),
        y(2.5, 0.2, 1, "#ffefcb"),
        m(
          [
            [-4, -2],
            [2, -2],
            [1.3, 3],
            [-3.2, 3],
          ],
          "#3f9082",
          0,
        ),
        b(-4.2, -2.5, 6.4, 1.1, W),
        b(-4.5, 3, 8.5, 0.9, W));
    else if (/药房/.test(F)) (b(-1.5, -4, 3, 8, "#247565"), b(-4, -1.5, 8, 3, "#247565"));
    else if (/花店/.test(F)) {
      for (let H = 0; H < 5; H++) {
        let Y = (2 * _2 * H) / 5;
        y(j5(Y) * 2.5, k5(Y) * 2.5, 2, "#da7061");
      }
      y(0, 0, 1.65, "#ffdc69");
    } else
      /洗衣/.test(F)
        ? (m(
            [
              [-4.2, -1.8],
              [-2, -3.2],
              [2, -3.2],
              [4.2, -1.8],
            ],
            "#427d91",
            2.2,
          ),
          b(-2.7, -3.6, 5.4, 7.6, "#427d91"),
          y(0, -3.6, 1.45, "#fff2d5"))
        : /水果|生鲜|超市|便利/.test(F)
          ? (y(-1.3, 0.9, 2.9, "#cd5340"),
            y(1.3, 0.9, 2.9, "#de653c"),
            m(
              [
                [0, -1],
                [-0.6, -3.5],
                [3.6, -4.4],
                [2.4, -2],
              ],
              "#378361",
              0,
            ),
            y(-2, 0, 0.84, "#fff3c0"))
          : /文具|书店|打印/.test(F)
            ? (m(
                [
                  [-4.5, -3],
                  [0, -2],
                  [4.5, -3],
                  [4.5, 2.7],
                  [0, 3.7],
                  [-4.5, 2.7],
                ],
                "#578285",
                0,
              ),
              b(-0.5, -2, 1, 5.5, "#fff3bd"))
            : /面馆|包子|小吃|米线|餐|火锅/.test(F) &&
              (m(
                [
                  [-4.5, -0.5],
                  [4.5, -0.5],
                  [2, 3.1],
                  [-2, 3.1],
                ],
                "#c65531",
                0,
              ),
              b(-4.5, -1, 9, 0.9, W),
              b(-2, 3, 4, 0.8, W),
              m(
                [
                  [-2, -1.4],
                  [2, -4],
                ],
                W,
                0.8,
              ),
              m(
                [
                  [0.4, -1.4],
                  [4, -3.2],
                ],
                W,
                0.8,
              ));
    i.restore();
  }
  function T(F, I, A, j, N = "#50352c", W = !0, H = 0) {
    F < -55 ||
      F > 487 ||
      I < -35 ||
      I > a + 40 ||
      (i.save(),
      i.setTransform(i.canvas.width / 432, 0, 0, i.canvas.height / a, 0, 0),
      i.translate(F, I),
      i.rotate(H),
      (i.font = "bold " + j + 'px "Microsoft YaHei", sans-serif'),
      (i.textAlign = "center"),
      (i.textBaseline = "middle"),
      W && ((i.lineWidth = 3), (i.strokeStyle = "#fffaf0f5"), i.strokeText(A, 0, 0)),
      (i.fillStyle = N),
      i.fillText(A, 0, 0),
      i.restore());
  }
  let E = (F) => B4(k5(F), j5(F)) + (j5(F) < 0 ? _2 : 0);
  if (
    (i.save(),
    (i.fillStyle = "#fff3dd"),
    i.fillRect(0, 0, 432, a),
    i.translate(r, l),
    i.scale(s, s),
    i.beginPath(),
    i.rect(0, 0, 1e3, 1e3),
    i.clip(),
    (i.lineJoin = "round"),
    (i.lineCap = "round"),
    b(
      0,
      0,
      1e3,
      1e3,
      d === "night"
        ? "#dcdedb"
        : d === "dusk"
          ? "#f5dfbd"
          : d === "dawn"
            ? "#f9ebd6"
            : f === "winter"
              ? "#f5ecd8"
              : "#fff2d8",
    ),
    p && c.highlands?.length && He(p, f, c.highlands),
    p && c.ramparts?.length && We(p, f),
    p)
  ) {
    e.city === 4 && Le(i, s, r, l, a, f);
    for (let [F, I, A] of c.avenues)
      !F || !g(A, 24) || (m(A, e.city === 4 ? "#b5c681" : "#d1dca6", I + 15), m(A, "#ede0b1", I + 8));
  }
  for (let [F, I] of c.patches) g(I) && m(I, ["#f5e6ce", "#e6eaca", "#ece5d3", "#efe7d0"][F], 0);
  for (let F of c.parks)
    g(F) && m(F, f === "autumn" ? "#e2d897" : f === "winter" ? "#d9dfbe" : "#c8dea3", 0);
  if (p) {
    Ee(i, s, r, l, a, f, c.water);
    for (let [, F] of c.houses) g(F, 8) && m(F, "#f2e1c5", 8, !0);
  }
  for (let F of c.water)
    if (g(F)) {
      (m(F, "#94d4d0", 0), i.save(), i.clip(), m(F, "#c7ead6", 13, !0), m(F, "#fff6d7", 3.2, !0));
      let [I, A, j, N] = R7.get(F),
        W = s < 1.4 ? 32 : 12,
        H = e5(I, -r / s - 2 * W),
        Y = t2(j, (432 - r) / s + W),
        U = e5(A, -l / s - W),
        t1 = t2(N, (a - l) / s + W);
      i.beginPath();
      for (let n1 = Math.floor(U / W) * W; n1 <= t1; n1 += W)
        for (let i1 = Math.floor(H / (W * 2)) * W * 2; i1 <= Y; i1 += W * 2) {
          let s1 = k5(i1 * 0.175 + n1 * 0.643) * 317,
            c1 = i1 + k5(s1) * W * 0.76,
            x1 = n1 + j5(s1) * W * 0.37,
            S1 = W * (0.5 + 0.2 * k5(s1 * 2));
          (i.moveTo(c1, x1),
            i.lineTo(c1 + S1, x1),
            i.moveTo(c1 + S1 * 0.65, x1 + W * 0.2),
            i.lineTo(c1 + S1 * 1.3, x1 + W * 0.2));
        }
      ((i.lineWidth = t2(2.4, 1.5 / s)),
        (i.strokeStyle = "#ecfff78f"),
        i.stroke(),
        i.restore(),
        m(F, "#619e91", 0.85, !0));
    }
  e.city === 3 && Fe(i, s, r, l, a, f);
  let O = t.cityData.places.filter((F) => F.estate && g(F.estate.ring)),
    z = (F) =>
      F === "home"
        ? ["#d7e7bf", "#397660"]
        : F === "school"
          ? ["#ffe4ac", "#a7622f"]
          : F === "hospital"
            ? ["#f9d6cd", "#af4e53"]
            : F === "park"
              ? ["#c6df9e", "#517736"]
              : ["#d2e5e4", "#416e82"];
  for (let F of O) {
    let { ring: I } = F.estate;
    (e.city !== 3 || F.name !== "云岚山景区") && (m(I, z(F.type)[0], 0), p && Oe(p, f, I));
    let A = I.map(u);
    t.hits.unshift([
      0,
      56,
      432,
      a - 108,
      () => t.source(F),
      (j, N) => {
        let W = !1;
        for (let H = 0, Y = A.length - 1; H < A.length; Y = H++) {
          let [U, t1] = A[H],
            [n1, i1] = A[Y];
          t1 > N != i1 > N && j < ((n1 - U) * (N - t1)) / (i1 - t1) + U && (W = !W);
        }
        return W;
      },
    ]);
  }
  let { edges: Z, points: V, doors: _ } = c.net,
    J = ([F, I], [A, j]) =>
      e5(F, A) * s + r > -8 &&
      t2(F, A) * s + r < 440 &&
      e5(I, j) * s + l > -8 &&
      t2(I, j) * s + l < a + 8;
  if (s > 0.6) {
    i.beginPath();
    for (let [F, I, A] of Z) {
      if (A < 0) continue;
      let j = V[F],
        N = V[I];
      J(j, N) && (i.moveTo(...j), i.lineTo(...N));
    }
    ((p || s > 1.6) &&
      ((i.strokeStyle = p ? "#96755355" : "#bf9e786e"), (i.lineWidth = p ? 2.35 : 1.96), i.stroke()),
      (i.strokeStyle = p ? "#fff6de" : "#fffdf2"),
      (i.lineWidth = p ? 1.83 : 1.55),
      i.stroke());
  }
  if (s > 0.76)
    for (let [F, I] of c.trees)
      F * s + r > -32 &&
        F * s + r < 465 &&
        I * s + l > -35 &&
        I * s + l < a + 35 &&
        M(F, I, 2 + k5(F) * 0.8);
  let C = c.avenues.filter((F) => g(F[2], 20)).sort((F, I) => F[1] - I[1]);
  for (let F = 0; F < 3; F++)
    for (let [I, A, j] of C) {
      if (F === 2) {
        if (s > 1.05 && A >= 12) {
          let N = A >= 16 ? A / 4 : 0;
          i.setLineDash([2.8, 3.5]);
          for (let W of N ? [-N, N] : [0]) {
            let H = j.map(([Y, U], t1) => {
              let n1 = j[e5(0, t1 - 1)],
                i1 = j[t2(j.length - 1, t1 + 1)],
                s1 = B4(i1[1] - n1[1], i1[0] - n1[0]);
              return [Y - k5(s1) * W, U + j5(s1) * W];
            });
            m(H, "#fff9e7", 0.28);
          }
          (i.setLineDash([]), N && m(j, "#ffebb9", 0.32));
        }
        continue;
      }
      if (!F) {
        m(j, A > 8 ? "#fffdf1" : "#dfc5a5", A + 3.7);
        continue;
      }
      m(j, I ? (A >= 17 ? "#b1ada8" : A >= 10 ? "#cfc4b6" : "#e3d3bb") : "#fffaf0", A);
    }
  (i.save(), i.setLineDash([5, 4]), (i.strokeStyle = "#bd4d3f"), (i.lineWidth = 2.2), i.beginPath());
  let S;
  for (let [F, I, A] of Z) {
    if (A !== -1) continue;
    let j = V[F],
      N = V[I];
    m0(c, t.s.seed, t.s.mapId ?? 0, t.s.time, j, N) &&
      (i.moveTo(j[0], j[1]),
      i.lineTo(N[0], N[1]),
      S ?? (S = u([(j[0] + N[0]) / 2, (j[1] + N[1]) / 2])));
  }
  (i.stroke(), i.setLineDash([]), i.restore());
  for (let [F, I, A] of C)
    if (!(!F || I < 11 || s < 0.93))
      for (let j = 1; j < A.length; j++) {
        let [N, W] = A[j - 1],
          [H, Y] = A[j],
          U = D5(H - N, Y - W);
        if (!g(A, 16)) continue;
        let t1 = (H - N) / U,
          n1 = (Y - W) / U;
        for (let i1 = 18; i1 < U - 16; i1 += 11.6) {
          let s1 = N + i1 * t1,
            c1 = W + i1 * n1;
          if (
            !(
              s1 * s + r < -50 ||
              s1 * s + r > 485 ||
              c1 * s + l < -50 ||
              c1 * s + l > a + 50 ||
              t.cityData.strips.some((x1) => D5(s1 - x1.cx, c1 - x1.cy) < -x1.start + 11)
            ) &&
            !c.avenues.some(([, x1, S1]) => S1.some(([b1, d1]) => D5(b1 - s1, d1 - c1) < 14))
          )
            for (let x1 of [I / 2 + 1.7, -I / 2 - 1.7]) M(s1 - n1 * x1, c1 + t1 * x1, 1.16);
        }
      }
  if (s > 0.8) {
    (i.save(), (i.lineCap = "butt"), i.beginPath());
    for (let [F, I, A] of Z) {
      if (A !== -1) continue;
      let j = V[F],
        N = V[I];
      J(j, N) && (i.moveTo(...j), i.lineTo(...N));
    }
    ((i.strokeStyle = "#fffef0"), (i.lineWidth = 1.56), i.stroke(), i.beginPath());
    for (let [F, I, A] of Z) {
      if (A !== -2) continue;
      let j = V[F],
        N = V[I];
      if (!J(j, N)) continue;
      let W = D5(N[0] - j[0], N[1] - j[1]),
        H = Math.max(2, Math.round((W - 2) / 1.44));
      for (let Y = 0; Y < H; Y++) {
        let U = (1 + ((Y + 0.5) * (W - 2)) / H) / W,
          t1 = j[0] + (N[0] - j[0]) * U,
          n1 = j[1] + (N[1] - j[1]) * U,
          i1 = ((j[1] - N[1]) * 1.7) / W,
          s1 = ((N[0] - j[0]) * 1.7) / W;
        (i.moveTo(t1 - i1, n1 - s1), i.lineTo(t1 + i1, n1 + s1));
      }
    }
    ((i.strokeStyle = "#fff"), (i.lineWidth = 0.72), i.stroke(), i.restore());
  }
  (e.city === 4 && je(i, s, r, l, a),
    p && c.ramparts?.length && qe(p, c.ramparts, c.cityGates ?? []));
  // 商场属于建筑底图。门牌、街铺、天气、街区标注依次叠加，避免再用楼体覆盖地名。
  const mall=t.s.mapId===12?mallStreetProjection(u(mallSite()),s):null;
  if(mall){
    i.save();i.scale(1/s,1/s);i.translate(-r,-l);
    drawMallPin(t,u(mallSite()),s,mall,d);
    i.restore();
  }
  let R = new Set(n.filter((F) => t.s.leases[F.id]?.patience === 0).map((F) => F.shop)),
    B = new Set(
      n
        .filter(
          (F) =>
            t.s.market?.shops[F.shop.networkId]?.phase !== "open" &&
            (R.has(F.shop) ||
              (t.s.deadlines[F.id] &&
                t.s.deadlines[F.id] <= t.s.time &&
                t.s.hold?.id !== F.id &&
                !(t.s.sign && F === e))),
        )
        .map((F) => F.shop),
    ),
    L = [];
  function G(F, I) {
    let [A, j] = F[0],
      N = F[1][0] - A,
      W = F[1][1] - j,
      H = D5(N, W);
    if (H * s < 13 || F.length < 3) return;
    let [Y, U] = F[F.length - 1],
      t1 = (N * (U - j) - W * (Y - A)) / H,
      n1 = c0(t1);
    if (n1 * s < 10) return;
    (i.save(), i.clip(), i.translate(A, j), i.rotate(B4(W, N)), t1 < 0 && i.scale(1, -1));
    let i1 = t2(1.3, n1 * 0.14, H * 0.14);
    if (I === "office" || I === "work" || I === "hospital") {
      if (
        (b(i1, i1, H - 2 * i1, n1 - 2 * i1, "#fff9e643", "#74645355"), s > 2.6 && H > 8 && n1 > 6)
      ) {
        (b(H - 5, 1.7, 3, 2, "#aaaca6", "#76665677"), b(H - 4.8, 1.9, 2.6, 1.3, "#fff6da"));
        for (let s1 = 2; s1 < H - 4; s1 += 3.5) b(s1, n1 - 2.2, 2.6, 0.9, "#689095a8");
      }
    } else {
      let s1 = t2(n1 * 0.46, H * 0.26);
      if (
        (m(
          [
            [0, n1],
            [s1, n1 / 2],
            [H - s1, n1 / 2],
            [H, n1],
          ],
          "#a356382f",
          0,
        ),
        m(
          [
            [H, 0],
            [H - s1, n1 / 2],
            [H, n1],
          ],
          "#87503724",
          0,
        ),
        m(
          [
            [0, 0],
            [s1, n1 / 2],
            [H - s1, n1 / 2],
            [H, 0],
          ],
          "#fff6d759",
          t2(0.7, 2 / s),
        ),
        s > 2.5)
      ) {
        i.beginPath();
        for (let c1 = s1 + 1; c1 < H - s1; c1 += 2.4) (i.moveTo(c1, 0.5), i.lineTo(c1, n1 - 0.5));
        ((i.lineWidth = 0.75 / s), (i.strokeStyle = "#ac684933"), i.stroke());
      }
    }
    i.restore();
  }
  for (let [F, [, I]] of c.houses.entries()) {
    if (!g(I)) continue;
    L.push(F);
    let A = R7.get(I);
    (t.hits.push([
      A[0] * s + r,
      A[1] * s + l,
      (A[2] - A[0]) * s,
      (A[3] - A[1]) * s,
      () => t.building(F),
      (N, W) => {
        let H = (N - r) / s,
          Y = (W - l) / s,
          U = !1;
        for (let t1 = 0, n1 = I.length - 1; t1 < I.length; n1 = t1++) {
          let [i1, s1] = I[t1],
            [c1, x1] = I[n1];
          s1 > Y != x1 > Y && H < i1 + ((c1 - i1) * (Y - s1)) / (x1 - s1) && (U = !U);
        }
        return U;
      },
    ]),
      s > 0.92 && (i.save(), i.translate(0.8, 1), m(I, "#88593836", 0), i.restore()));
    let j = t.cityData.buildings[F].use;
    if (
      (m(I, (Ue[j] ?? Ue.home)[F % 3], 0),
      m(I, s < 1 ? "#c5a789" : "#926f58", t2(0.5, 1.35 / s), !0),
      p
        ? Be(p, e.city, F, I, V[_[F]], j, t.cityData.buildings[F].group, d === "night")
        : s > 1.25 && G(I, j),
      !p && s > 2.25)
    ) {
      let [N, W] = I[0],
        H = I[1],
        Y = B4(H[1] - W, H[0] - N);
      (i.save(), i.translate(N, W), i.rotate(Y));
      for (let U = 2; U < D5(H[0] - N, H[1] - W) - 3; U += 7)
        b(U, -0.5, 2.6, 1, d === "night" ? "#ffe3a2" : "#fff2d0", "#9c785e");
      i.restore();
    }
  }
  if (s >= (t.walk.active ? 1.26 : 1.55))
    for (let F of L) {
      let [I, A] = V[_[F]],
        [j, N] = u([I, A]),
        W = t2(1.12, 4.6 / s);
      (y(I, A, W + 0.43, "#fff"),
        y(I, A, W, "#28786e"),
        s > 3 && y(I, A, W * 0.39, "#fff"),
        t.hits.push([j - 6, N - 6, 12, 12, () => t.building(F)]));
    }
  for (let F of O) {
    let { ring: I, gates: A } = F.estate,
      [j, N] = z(F.type);
    if ((m(I, N, e5(1.1, 1.2 / s), !0), s > 1.25)) {
      m(I, "#ffffff9a", 0.35, !0);
      for (let W = 0; W < I.length; W++) {
        let [H, Y] = I[W],
          [U, t1] = I[(W + 1) % I.length],
          n1 = D5(H - U, Y - t1);
        if (!(n1 < 9))
          for (let i1 = 0; i1 < n1; i1 += 9)
            b(H + ((U - H) * i1) / n1 - 0.65, Y + ((t1 - Y) * i1) / n1 - 0.65, 1.3, 1.3, N);
      }
    }
    for (let [W, H, Y, U, t1, n1, i1, s1] of A) {
      (m(
        [
          [W, H],
          [i1, s1],
        ],
        "#fffcf5",
        2.6,
      ),
        i.save(),
        i.translate(W, H),
        i.rotate(Y),
        b(-3, -1.2, 6, 2.4, "#fffcf5"));
      for (let c1 of [-3, 3]) b(c1 - 0.75, -0.95, 1.5, 1.9, N);
      i.restore();
    }
  }
  for (let F of t.cityData.strips) {
    let [I, A] = u([F.cx, F.cy]);
    if (!mall && (I < -160 * s || I > 432 + 160 * s || A < -160 * s || A > a + 160 * s)) continue;
    let j = (Y, U) => u(Z5(F, Y, U)),
      N = F.gap,
      W = F.start,
      H = -1;
    i.save();
    if(!mall){i.translate(F.cx,F.cy);i.rotate(F.a);}
    if (F.sid === 0 && e.city < 3) {
      let Y = F.city % 3;
      if (Y === 0) {
        (i.save(), i.translate(-35, -55));
        for (let U = 21; U >= 15; U--)
          (i.beginPath(),
            i.arc(0, -16, U, _2, _2 * 2),
            i.arc(0, 16, U, 0, _2),
            i.closePath(),
            (i.fillStyle = U === 15 ? "#8bbd77" : "#d37d5e"),
            i.fill(),
            (i.lineWidth = 0.25),
            (i.strokeStyle = "#fff7df"),
            i.stroke());
        if (s > 1.2) {
          (i.save(), i.clip());
          for (let U = -30; U < 30; U += 9.6) b(-15, U, 30, 4.8, "#8da74b46");
          i.restore();
        }
        ((i.lineWidth = 0.45),
          (i.strokeStyle = "white"),
          i.strokeRect(-11, -24, 22, 48),
          m(
            [
              [-11, 0],
              [11, 0],
            ],
            "#fff",
            0.45,
          ),
          i.beginPath(),
          i.arc(0, 0, 5, 0, _2 * 2),
          i.stroke(),
          i.restore());
      } else if (Y === 1) {
        if (
          (i.beginPath(),
          i.ellipse(-34, -56, 31, 43, 0.18, 0, _2 * 2),
          (i.fillStyle = "#b6d58e"),
          i.fill(),
          (i.lineWidth = 2),
          (i.strokeStyle = "#fffae5"),
          i.stroke(),
          i.beginPath(),
          i.ellipse(-37, -60, 17, 25, -0.38, 0, _2 * 2),
          (i.fillStyle = "#7ecac5"),
          i.fill(),
          s > 1.25)
        ) {
          ((i.strokeStyle = "#f7f1c8"), (i.lineWidth = 0.8), i.stroke());
          for (let U = 0; U < 12; U++) {
            let t1 = -37 + j5(U * 2.08) * (8 + U * 0.3),
              n1 = -60 + k5(U * 2.08) * (12 + U * 0.4);
            (y(t1, n1, 1.7, "#589776"),
              y(t1 + 1.5, n1 - 0.9, 1.3, "#93bc69"),
              U % 2 &&
                (y(t1 - 0.6, n1 + 0.7, 0.89, "#eb8192"), y(t1 - 0.9, n1 + 0.4, 0.54, "#fff0cc")));
          }
        }
        for (let U = 0; U < 24; U++) M(-34 + j5(U * 0.262) * 24, -56 + k5(U * 0.262) * 35, 2.3);
        T(...j(-35, -81), "荷花池", 12, "#21695e");
      } else
        (i.beginPath(),
          i.ellipse(-35, -58, 33, 44, 0, 0, _2 * 2),
          (i.fillStyle = "#e4d8bc"),
          i.fill(),
          (i.lineWidth = 4),
          (i.strokeStyle = "#fff"),
          i.stroke(),
          i.beginPath(),
          i.ellipse(-35, -58, 25, 33, 0, 0, _2 * 2),
          (i.fillStyle = "#a3c6c3"),
          i.fill(),
          (i.lineWidth = 0.8),
          (i.strokeStyle = "#668783"),
          i.stroke(),
          i.beginPath(),
          i.ellipse(-35, -58, 13, 17, 0, 0, _2 * 2),
          (i.fillStyle = "#fff5d8"),
          i.fill(),
          T(...j(-35, -58), "大剧院", 14, "#376969"));
      for (let U = -71; U < 62; U += 6) c0(U - F.gate) > 6 && M(U, -N - 8, 1.85);
      s > 2.1 &&
        Y !== 1 &&
        T(...j(28, -N - 20), ["教学楼", "听雨园", "展览厅"][Y], 13, "#624333", !1, E(F.a));
    }
    if (
      !mall && s >= 1.3 &&
      (F.pair < 0 || F.sid < F.pair) &&
      F.shops.length > 1 &&
      !F.shops.some((Y) => Y.corner) &&
      N >= 7.5
    ) {
      (b(W - 1.8, -0.42, -2 * W + 3.6, 0.84, "#746653"),
        b(W - 1.8, -0.2, -2 * W + 3.6, 0.4, "#fff6e5"));
      for (let Y = W - 1.6; Y < -W + 2; Y += 2.15) b(Y, -0.56, 0.38, 1.1, "#776853");
    }
    if (!mall && F.estate && s > 1.25) for (let Y of F.shops) b(Y.left, N + Y.rear, Y.width, 1, "#6ba489");
    for (let Y of F.shops) {
      if (Y.mall) continue;
      if(Y.streetMatrix){
        const [x,y]=u([Y.x,Y.y]);
        if(x< -60*s||x>432+60*s||y< -60*s||y>a+60*s)continue;
        const [xx,xy,yx,yy,dx,dy]=Y.streetMatrix;
        j=(a,b)=>u([xx*a+yx*b+dx,xy*a+yy*b+dy]);
        i.save();i.transform(...Y.streetMatrix);
      }
      let { shape: U, width: t1, depth: n1, doors: i1, u: s1, v: c1, corner: x1 } = Y,
        S1 = Y.vacant && !B.has(Y),
        b1 = o && Y === e.shop;
      s > 1.35 && (i.save(), i.translate(0.48, 0.65), m(U, "#7c4c3038", 0), i.restore());
      let d1 = S1
          ? b1
            ? "#ffecb2"
            : "#ffd294"
          : s < 1.7
            ? "#e1ac77"
            : /超市|生鲜店|便利店|药房|水果店/.test(Y.name)
              ? "#f1f3da"
              : /书店|理发店|洗衣店|打印店|手机维修/.test(Y.name)
                ? "#f3ead9"
                : "#fff2d5",
        z1 = S1 ? "#bc591e" : "#8c6549",
        w1 = S1 ? "#ec8246" : d1 === "#f1f3da" ? "#35846a" : d1 === "#f3ead9" ? "#51828e" : "#cb663f";
      if (
        (m(U, d1, 0), m(U, b1 ? "#275e9b" : z1, Math.min(b1 ? 0.5 : 0.28, 1.65 / s), !0), s > 1.45)
      ) {
        let N1 = (R1, I1, C1, P1, O1) => {
          (i.save(), i.translate(R1, I1), i.rotate(C1));
          for (let V1 of [-1, 1]) {
            let Y1 = P1 / 2 - 0.42 - (O1 === V1 ? Math.min(3.4, t1 * 0.27, n1 * 0.32) : 0);
            if (Y1 < 1) continue;
            let B1 = V1 < 0 ? -Y1 : 0.9;
            if ((b(B1, 0.15, Y1 - 0.9, 0.7, w1), s > 3.6)) {
              b(B1, 0.83, Y1 - 0.9, 0.16, "#7740266e");
              for (let g2 = 1.45; g2 < Y1 - 0.23; g2 += 1.4)
                b(V1 * g2 - 0.22, 0.15, 0.44, 0.7, "#fff1bc");
            }
          }
          (b(-0.83, -0.1, 1.66, 0.28, "#fdfbf7"),
            m(
              [
                [-0.57, 0.92],
                [0.57, 0.92],
                [0, 0.12],
              ],
              S1 ? "#a94714" : "#50352c",
              0,
            ),
            i.restore());
        };
        if (s > 2.6 && S1) {
          let R1 = n.find((P1) => P1.shop === Y),
            I1 = R1.site,
            C1 = i1[0][1];
          if (I1.steps)
            for (let P1 = 1; P1 < 4; P1++) b(s1 - 1.4, C1 - P1 * 0.38, 2.8, 0.21, "#8795a5");
          if (I1.bikes)
            for (let P1 = 0; P1 < 3; P1++) b(s1 - 1.6 + P1 * 1.2, C1 - 1.8, 0.8, 1.5, "#68869c");
          if (I1.rail && R1.side.crossing > 10)
            for (let P1 = 0; P1 < t1 - 1; P1 += 1.5) b(Y.left + P1, N + 0.1, 1.14, 0.24, "#667b8e");
          (I1.odor && b(Y.right - 1.4, C1 - 1.5, 1.2, 1.2, "#67824a"),
            I1.tree && M(s1, C1 - 1, 1.45));
        }
        if ((N1(i1[0][0], i1[0][1], 0, t1, x1), x1)) {
          let [R1, I1] = i1[1];
          N1(R1, I1, (x1 * _2) / 2, n1 * 0.66, 0);
        }
        if (s > 2.55) {
          let R1 = n.find((P1) => P1.shop === Y),
            I1 = R1?.site,
            C1 = i1[0][1];
          if (I1?.awning) {
            b(
              Y.left + 0.2,
              C1 - 1.05,
              Math.max(0.8, t1 - 0.4),
              0.62,
              S1 ? "#d9792e" : "#247565",
              "#ffffffb8",
            );
            for (let P1 = Y.left + 0.9; P1 < Y.right - 0.3; P1 += 1.35)
              b(P1 - 0.21, C1 - 1.05, 0.52, 0.62, "#fff9dfde");
          }
          if (I1?.outdoor && N >= 7.4 && !S1)
            for (let P1 = Y.left + 1.1; P1 < Y.right - 0.7; P1 += 2.4)
              (y(P1, C1 - 2.1, 0.56, "#f8efe1"),
                y(P1 - 0.72, C1 - 2.2, 0.3, "#537b78"),
                y(P1 + 0.72, C1 - 2.2, 0.3, "#537b78"));
        }
        if (Y.duplex) drawStreetStoreys(i,Y,s);
        if (B.has(Y))
          s >= 3 &&
            T(
              ...j(s1, c1),
              Y.preparing ? "筹备中" : R.has(Y) ? "不愿再谈" : "已租",
              11,
              "#715a4d",
              !1,
              E(F.a),
            );
        else if (!S1) {
          let R1 = t2(14, (s * (t1 - 0.3)) / Y.name.length);
          if (R1 >= 8.2) {
            if (s > 3.6 && !x1) {
              let I1 = (n1 / 2 - 0.24) * s - R1 / 2;
              P(Y.name, s1, c1 + 0.24 + (R1 + I1) / (2 * s), t2(17, t1 * s - 6, I1 - 4), j5(F.a) < 0);
            }
            T(...j(s1, c1 - H * 0.24), Y.name, R1, "#50352c", !1, E(F.a));
          } else {
            let I1 = Y.name.length === 2 ? 1 : 2,
              C1 = t2(12, ((t1 - 0.45) * s) / I1, ((n1 - 1.1) * s) / 2.2);
            if (C1 >= 7.6) {
              let [P1, O1] = j(s1, c1 - H * 0.3),
                V1 = E(F.a);
              for (let Y1 of [-1, 1])
                T(
                  P1 - k5(V1) * Y1 * C1 * 0.52,
                  O1 + j5(V1) * Y1 * C1 * 0.52,
                  Y1 === -1 ? Y.name.slice(0, I1) : Y.name.slice(I1),
                  C1,
                  "#50352c",
                  !1,
                  V1,
                );
            }
          }
        }
        if (t.walk.active || !S1 || s >= 2.9) {
          let R1 = U.map(([O1, V1]) => j(O1, V1)),
            I1 = R1.map((O1) => O1[0]),
            C1 = R1.map((O1) => O1[1]),
            P1 = (O1, V1) => {
              let Y1 = !1;
              for (let B1 = 0, g2 = R1.length - 1; B1 < R1.length; g2 = B1++) {
                let [N5, S5] = R1[B1],
                  [O5, $5] = R1[g2];
                S5 > V1 != $5 > V1 && O1 < ((O5 - N5) * (V1 - S5)) / ($5 - S5) + N5 && (Y1 = !Y1);
              }
              return Y1;
            };
          t.hits.push([
            t2(...I1),
            t2(...C1),
            e5(...I1) - t2(...I1),
            e5(...C1) - t2(...C1),
            () => {
              if (!B.has(Y)) {
                if (t.walk.active) return t.walk.shop(F, Y);
                if (S1) {
                  let O1 = n.find((V1) => V1.shop === Y);
                  O1 && t.locate(O1);
                } else
                  t.s.market?.shops[Y.networkId]?.sale ? t.owner(Y.networkId) : t.competitor(F, Y);
              }
            },
            P1,
          ]);
        }
      }
      if(Y.streetMatrix)i.restore();
    }
    i.restore();
  }
  if (s >= 0.4) {
    if (h.intensity > 0) {
      (i.save(),
        (i.strokeStyle = h.kind === "heavy" ? "#4f80a944" : "#668fae2e"),
        (i.lineWidth = h.kind === "heavy" ? 0.55 : 0.35));
      let F = h.kind === "heavy" ? 34 : 18;
      for (let I = 0; I < F; I++) {
        let A = ((I * 97 + Math.round(t.s.time) * 0.7) % 1040) - 20,
          j = ((I * 181 + Math.round(t.s.time) * 1.2) % 1040) - 20;
        (i.beginPath(), i.moveTo(A, j), i.lineTo(A - 7, j + 18), i.stroke());
      }
      i.restore();
    }
    for (let F = 100; F < 1e3; F += 145)
      for (let I = 90; I < 1e3; I += 145) {
        let A = K4(c, t.s.seed, t.s.mapId ?? 0, t.s.time, I, F);
        (!A.wading && !A.blocked) ||
          (i.beginPath(),
          i.ellipse(I, F, 9 + A.depth * 13, 5 + A.depth * 8, 0.2, 0, _2 * 2),
          (i.fillStyle = A.blocked ? "#357fae8c" : "#60a5ce66"),
          i.fill(),
          A.blocked && ((i.lineWidth = 1.2), (i.strokeStyle = "#b84b3f"), i.stroke()));
      }
  }
  if (
    (d === "night"
      ? ((i.fillStyle = "#16304b20"), i.fillRect(0, 0, 1e3, 1e3))
      : d === "dusk"
        ? ((i.fillStyle = "#d9864220"), i.fillRect(0, 0, 1e3, 1e3))
        : d === "dawn" && ((i.fillStyle = "#bfd9e92b"), i.fillRect(0, 0, 1e3, 1e3)),
    i.restore(),
    S &&
      s > 0.72 &&
      (t.box(S[0] - 30, S[1] - 10, 60, 20, 6, "#b84b3f", "white"),
      t.text("施工封闭", S[0], S[1] + 0.5, 11, "white")),
    s >= 1.6 && !t.walk.active)
  ) {
    let F = new Set();
    for (let I of t.cityData.strips) {
      let A = I.shops[0];
      if(A.mall)continue;
      let [j, N] = u([A.x, A.y]);
      if (j < -120 || j > 552 || N < -120 || N > a + 120 || I.gap < 7.5) continue;
      let W = I.streetFlow(A.networkId).side;
      if (!W.stop || F.has(W.node)) continue;
      F.add(W.node);
      let [H, Y] = u(c.net.points[W.node]);
      (t.box(H - 10, Y - 8, 20, 16, 5, "#316e7f"), t.text("站", H, Y, 11, "white"));
    }
  }
  let $ = [],
    Q = (F, I, A, j) =>
      F - A / 2 < 2 ||
      F + A / 2 > 430 ||
      I - j / 2 < 61 ||
      I + j / 2 > a - (t.walk.active ? 154 : o ? 212 : 60) ||
      (F > 346 && I < 280) ||
      mall?.overlaps(F,I,A,j) ||
      $.some(([N, W, H, Y]) => c0(F - N) < (A + H) / 2 + 3 && c0(I - W) < (j + Y) / 2 + 2)
        ? !1
        : ($.push([F, I, A, j]), !0);
  if (e.city < 3) {
    let [F, I, A] = Ho[e.city];
    T(...u([I, A]), F, s < 1 ? 12 : 16, "#2a6c73", !1, e.city === 1 ? 1.54 : 0);
  }
  let e1 = m5(c);
  function o1(F) {
    let [I, A] = u([F.x, F.y]),
      j = F.entrances.map((H) => {
        let [Y, U] = u([H.x, H.y]),
          t1 = Math.hypot(Y - I, U - A) || 1,
          n1 = Math.max(1, 34 / t1);
        return [I + (Y - I) * n1, A + (U - A) * n1];
      }),
      N = Math.min(...j.map((H) => H[1]), A) - 26,
      W =
        s < 1.15 ? (A < 90 ? A + 25 : A - 25) : N < 72 ? Math.max(...j.map((H) => H[1]), A) + 26 : N;
    return { pins: j, label: W };
  }
  let a1 = () => {
    for (let F of e1) {
      let [I, A] = u([F.x, F.y]),
        j = H3(F, t.s.time),
        N = {
          operating: "#246b76",
          planned: "#776b66",
          construction: "#ae621e",
          suspended: "#a6473e",
        }[j];
      if (I < -35 || I > 467 || A < -35 || A > a + 35) continue;
      if (s >= 1.15)
        for (let [t1, n1] of F.entrances.entries()) {
          let [i1, s1] = o1(F).pins[t1],
            c1 = J5(F, n1, t.s.time) === "open";
          (i.setLineDash([4, 3]),
            i.beginPath(),
            i.moveTo(I, A),
            i.lineTo(i1, s1),
            (i.strokeStyle = c1 ? "#246b76b2" : "#9c53538f"),
            (i.lineWidth = 1.4),
            i.stroke(),
            i.setLineDash([]),
            t.box(i1 - 13, s1 - 12, 26, 24, 7, c1 ? N : "#776b66", "#fff9e8"),
            t.text(c1 ? n1.label[0] : n1.label[0] + "\xD7", i1, s1 + 0.5, 12, "white"),
            t.hits.push([i1 - 16, s1 - 15, 32, 30, () => t.metro(F.id, n1.id)]));
        }
      (t.box(I - 14, A - 13, 28, 26, 8, N, "#fff9e8"), t.text("M", I, A + 0.5, 14, "white"));
      let W =
          F.name +
          (j === "operating"
            ? ""
            : j === "construction"
              ? " \xB7 施工"
              : j === "planned"
                ? " \xB7 规划"
                : " \xB7 停运"),
        H = W.length * 12 + 12,
        Y = Math.min(428 - H / 2, Math.max(H / 2 + 4, I)),
        preferred = o1(F).label,
        U = [preferred,2*A-preferred,preferred-25,preferred+25,A-54,A+54].find(row=>Q(Y,row,H,22));
      if (U!==undefined) {
        t.box(Y-H/2,U-10,H,20,6,"#fffaf0fa",N);
        t.text(W,Y,U,12,N);
        t.hits.push([Y-H/2,U-11,H,22,()=>t.metro(F.id)]);
      }
      t.hits.push([I-14,A-13,28,26,()=>t.metro(F.id)]);
    }
  };
  for (let F of e1) {
    let [I, A] = u([F.x, F.y]);
    if (($.push([I, A, 32, 28]), s >= 1.15))
      for (let j of o1(F).pins) $.push([...j, 32, 32]);
  }
  let h1 = s < 2.9,
    m1 = [];
  for (let F of t.walk.active ? [] : n) {
    if (F.shop.mall || B.has(F.shop) || t.s.market?.shops[F.shop.networkId]?.phase === "open") continue;
    let [I, A] = u([F.shop.x, F.shop.y]);
    if (I < -36 || I > 468 || A < -36 || A > a + 36 || (h1 && t.s.sign && F === e)) continue;
    let j = h1 && m1.find((N) => D5(I - N.x, A - N.y) < 26);
    if (j) {
      let N = j.items.length;
      ((j.x = (j.x * N + I) / (N + 1)), (j.y = (j.y * N + A) / (N + 1)), j.items.push(F));
    } else m1.push({ x: I, y: A, items: [F] });
  }
  if (h1 && e.city >= 3)
    for (let F of m1)
      for (let I = m1.indexOf(F) + 1; I < m1.length; I++) {
        let A = m1[I];
        if (D5(F.x - A.x, F.y - A.y) >= 24) continue;
        let j = A.items.length / (F.items.length + A.items.length);
        ((F.x += (A.x - F.x) * j),
          (F.y += (A.y - F.y) * j),
          F.items.push(...A.items),
          m1.splice(I--, 1));
      }
  for (let { x: F, y: I, items: A } of m1) {
    let j = A[0],
      N = A.length > 1,
      W = A.includes(e) && o,
      H = t.s.sign && A.includes(e),
      Y = A.every((t1) => !t1.shop.vacant),
      hasTransfer = !Y && A.some((t1) => !t1.shop.vacant),
      U = H ? "#76685b" : W ? "#235eaa" : Y ? "#8150a2" : "#d65a1c";
    if (h1) {
      let t1 = N ? 11.5 : 6.8;
      (y(F, I + 1.35, t1 + 0.9, "#6d3c2352"),
        y(F, I, t1, U),
        (i.lineWidth = 1.8),
        (i.strokeStyle = "#fff9e8"),
        i.stroke(),
        hasTransfer &&
          (y(F + t1 * 0.72, I - t1 * 0.72, 4.2, "#8150a2"),
          (i.lineWidth = 1.2),
          (i.strokeStyle = "#fff9e8"),
          i.stroke()),
        N || y(F - 1.6, I - 1.65, 1.45, "#fff4cd97"),
        N && t.text(String(A.length), F, I + 0.5, 13, "white"),
        $.push([F, I, 2 * t1, 2 * t1]),
        t.hits.push([
          F - 18,
          I - 18,
          36,
          36,
          () =>
            N
              ? t.pageLots(
                  0,
                  A.filter((n1) => !t.s.sign || n1 !== e),
                  !0,
                )
              : Y
                ? t.owner(j.shop.networkId)
                : t.locate(j),
        ]));
    } else {
      let t1 = E(j.a),
        n1 = t2(40, (j.shop.width - 0.45) * s),
        i1 = t2(20, (j.shop.depth - 1.8) * s),
        s1 = n1 > 24 && i1 >= 13,
        c1 = H ? (s1 ? "已租" : "占") : Y ? (s1 ? "转让" : "转") : j.shop.duplex ? (s1?"双层":"双") : j.shop.floor===2 ? "2F" : s1 ? "招租" : "租";
      (i.save(),
        i.translate(F, I),
        i.rotate(t1),
        j.shop.duplex && i.translate(0,Math.cos(j.a)<0?-i1*.47:i1*.47),
        t.box(-n1 / 2, -i1 / 2, n1, i1, t2(5, i1 * 0.22), U, "#fff9e8"),
        t.text(c1, 0, 0.3, t2(14, i1 * 0.77, n1 / (s1 ? 2.25 : 1.2)), "white"),
        i.restore(),
        $.push([F, I, n1, i1]));
    }
  }
  for (let [F, I, A, j] of c.cityGates ?? []) {
    let [N, W] = u([I, A]);
    if (N < -14 || N > 446 || W < 47 || W > a - 46) continue;
    let H = s < 0.82 ? 11 : 13,
      Y = H * F.length + 12,
      U = H + 8,
      t1 = t2(42, e5(15, 14 * s)),
      i1 = (c0(j5(j)) > 0.7 ? [-t1, t1, 0] : [0, -t1, t1]).find((s1) => Q(N, W + s1, Y, U));
    (i1 !== void 0 &&
      (t.box(N - Y / 2, W + i1 - U / 2, Y, U, 5, "#88462f", "#ffdf91"),
      t.text(F, N, W + i1 + 0.5, H, "#fff1c4"),
      t.hits.push([N - Y / 2 - 2, W + i1 - U / 2 - 2, Y + 4, U + 4, () => t.walk.cityGate(F, I, A)])),
      t.hits.push([N - 13, W - 13, 26, 26, () => t.walk.cityGate(F, I, A)]));
  }
  for (let F of t.cityData.places) {
    if (t.s.mapId === 12 && F.name === "星港汇商场") continue;
    let [I, A] = u([F.x, F.y]),
      N =
        e.city === 3 && F.name === "云岚山景区"
          ? s < 0.9
            ? 15
            : 18
          : s < 0.69
            ? 11
            : s < 1.5
              ? 13
              : 16,
      W = F.name.length * N,
      H = {
        hospital: "#a14149",
        park: "#2a704d",
        school: "#81401d",
        office: "#315e69",
        home: "#305a49",
        retail: "#854c23",
      }[F.type],
      Y = p && s < 1.2 && /早市|客运站|博物馆|鼓楼市集|索道广场/.test(F.name),
      U = Y ? [0, -14, 14, -21, 21, -29, 29, -38, 38] : [0, -16, 16];
    for (let t1 of U) {
      let n1 = (Y ? [0, -9, 9, -18, 18] : [0]).find((i1) => Q(I + i1, A + t1, W, N + 3));
      if (n1 !== void 0) {
        (Y &&
          D5(n1, t1) > 20 &&
          (i.save(),
          (i.strokeStyle = H),
          (i.lineWidth = 1),
          i.beginPath(),
          i.moveTo(I, A),
          i.lineTo(I + n1, A + t1),
          i.stroke(),
          i.restore()),
          T(I + n1, A + t1, F.name, N, H),
          t.hits.push([I + n1 - W / 2 - 4, A + t1 - 12, W + 8, 24, () => t.source(F)]));
        break;
      }
    }
  }
  if (s >= 0.91)
    for (let F of O) {
      let I = z(F.type)[1];
      for (let [A, j] of F.estate.gates.entries()) {
        let [N, W] = u([j[0], j[1]]);
        if (N < 0 || N > 432 || W < 53 || W > a - 55) continue;
        let H = s >= 1.28 || (e.city === 3 && F.name === "云岚山景区"),
          Y = H ? j[3] : j[3][0],
          U = H ? Math.max(36, 12 * Y.length + 10) : 19,
          t1 = 19,
          n1 = [0, -16, 16].find((s1) => Q(N, W + s1, U, t1)),
          i1 = W + (n1 ?? 0);
        (n1 !== void 0 &&
          (n1 &&
            (i.beginPath(),
            i.moveTo(N, W),
            i.lineTo(N, i1),
            (i.strokeStyle = I),
            (i.lineWidth = 1.6),
            i.stroke()),
          t.box(N - U / 2, i1 - t1 / 2, U, t1, 6, I, "#fff"),
          t.text(Y, N, i1 + 0.5, 12, "white")),
          n1 !== void 0 &&
            t.hits.push([N - e5(18, U / 2), i1 - 12, e5(36, U), 24, () => t.gate(F, A)]));
      }
    }
  if (e.city === 4)
    for (let F of [327, 661]) {
      let I = F === 327 ? "稻香铁路" : "稻香高速",
        A = s < 0.8 ? 11 : 13;
      for (let j of s < 0.95 ? [595] : [125, 363, 595, 878]) {
        let [N, W] = u([j, T7(j, F)]);
        Q(N, W, A * 4 + 6, A + 4) && T(N, W, I, A, F === 327 ? "#673e2a" : "#276247");
      }
      for (let j of [230, 750]) {
        let N = T7(j, F),
          [W, H] = u([j, N]),
          Y = s < 0.9 ? "下穿" : "下穿通道",
          U = Y.length * 11 + 8;
        Q(W, H, U, 16) &&
          (t.box(W - U / 2, H - 8, U, 16, 5, "#375355", "#fff7df"),
          t.text(Y, W, H + 0.5, 11, "#fff9e7"),
          t.hits.push([W - U / 2 - 5, H - 14, U + 10, 28, () => t.walk.underpass(j, N)]));
      }
    }
  let M1 = new Set(),
    u1 = t.cityData.buildings;
  for (let F of [0, 1])
    for (let I of L) {
      let A = u1[I];
      if ((F === 0) !== A.center || A.place) continue;
      let [j, N] = u([A.x, A.y]);
      if (M1.has(A.group) || (!A.center && s < 1.2)) continue;
      if(mall&&(A.group==="星港大道商办楼"||A.group==="星港艺术馆")){
        // 东侧两组建筑沿会展路排成窄列，分两行居中标注，不跨越整条道路。
        if(s<1.08)continue;
        const office=A.group==="星港大道商办楼";
        const rows=office?["星港大道","商办楼"]:["星港","艺术馆"];
        const size=s<1.6?10:s<2.4?11:12;
        const width=rows[0].length*size+(office?6:size+6),height=2*size+7;
        for(const dx of [0,4,8,12,16,20,24]){
          const x=j+dx;
          if(x+width/2>411||!Q(x,N,width,height))continue;
          for(const [row,text] of rows.entries())T(x,N+(row-.5)*(size+2),text,size,office?"#315e69":"#894220");
          t.hits.push([x-width/2,N-height/2,width,height,()=>t.building(I)]);
          M1.add(A.group);
          break;
        }
        continue;
      }
      let W = s < 0.67 ? 10 : s < 1.6 ? 12 : 14,
        H = A.group + (s >= 2.5 ? " " + A.code : ""),
        Y = H.length * W;
      Q(j, N, Y + 6, W + 5) &&
        (M1.add(A.group),
        T(
          j,
          N,
          H,
          W,
          A.use === "village"
            ? "#7a513b"
            : A.use === "retail"
              ? "#894220"
              : A.use === "office"
                ? "#315e69"
                : "#624434",
        ),
        t.hits.push([j - Y / 2, N - W * 0.65, Y, W * 1.3, () => t.building(I)]));
    }
  for (let [F, I, A] of C.reverse()) {
    if (!F || (s < 0.68 && I < 15) || (s < 1.5 && I < 9)) continue;
    let j = 0,
      N,
      W = 0;
    for (let H = 1; H < A.length; H++) {
      let [Y, U] = u(A[H - 1]),
        [t1, n1] = u(A[H]),
        i1 = D5(t1 - Y, n1 - U);
      if (!(i1 < e5(j, 60)))
        for (let s1 of [0.5, 0.25, 0.75, 0.125, 0.875]) {
          let c1 = Y + (t1 - Y) * s1,
            x1 = U + (n1 - U) * s1;
          if (c1 > 39 && c1 < 394 && x1 > 89 && x1 < a - (o ? 221 : 78)) {
            ((j = i1), (N = [c1, x1]), (W = B4(n1 - U, t1 - Y)));
            break;
          }
        }
    }
    if (N) {
      let [H, Y] = N,
        U = s < 1.4 ? 11 : t2(16, I * s * 0.45),
        t1 = F.length * U + 10;
      Q(H, Y, c0(j5(W)) * t1 + 12, c0(k5(W)) * t1 + 12) && T(H, Y, F, U, "#665344", !0, E(W));
    }
  }
  if (s >= 1.75)
    for (let F of L) {
      let I = u1[F],
        [A, j] = u([I.x, I.y]),
        N = s < 3 ? 10 : s < 5 ? 12 : 13,
        W = s >= 4.5 && !M1.has(I.group) ? I.label : I.code;
      for (let H of [W, I.code])
        if (Q(A, j, H.length * N, N + 4)) {
          (T(A, j, H, N, "#624434"),
            H === I.label && M1.add(I.group),
            t.hits.push([
              A - (H.length * N) / 2,
              j - N * 0.6,
              H.length * N,
              N * 1.2,
              () => t.building(F),
            ]));
          break;
        }
    }
  a1();
}

