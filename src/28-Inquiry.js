var Inquiry = class extends Paper {
  area(n, e) {
    if (n.closed)
      return this.p.toast(
        n.type === "home"
          ? n.name + "尚未交付，暂无住户"
          : n.type === "school"
            ? "学校已迁往新禾中学"
            : n.name + "尚未开业",
        "warn",
      );
    let o = this.p,
      i = e ?? o.s.findings["走访/" + n.name + "/2"]?.source === "临街亮灯抽样",
      s = To(n, i),
      r =
        n.type === "home"
          ? s.clues
          : n.type === "school"
            ? [
                {
                  title: "询问门卫",
                  hint: "打听中午校门管理",
                  minutes: 10,
                  fee: 0,
                  weak: !0,
                  source: "门卫口述",
                  value: n.open !== (n.pop % 30 === 0) ? "门卫说午间允许出校" : "门卫说午间不放行",
                },
                {
                  title: "查招生与班级公示",
                  hint: "从班级规模估计在校人数",
                  minutes: 20,
                  fee: 0,
                  source: "招生公示",
                  value: "在校规模约 " + _0(n.pop, 80) + " 人",
                },
                {
                  title: "放学时访谈家长",
                  hint: "工作日抽样了解走读比例",
                  minutes: 35,
                  fee: 0,
                  time: 1010,
                  schoolDay: !0,
                  weekday: !0,
                  source: "家长访谈",
                  bar: [X1(n.day * 40), 40 - X1(n.day * 40)],
                  value: "40 人中约 " + X1(n.day * 40) + " 人走读",
                },
                {
                  title: "午间守校门",
                  hint: "工作日现场核对放行情况",
                  minutes: 45,
                  fee: 0,
                  time: 720,
                  schoolDay: !0,
                  weekday: !0,
                  source: "午间实测",
                  value: n.open ? "午休允许外出，有学生离校" : "午间封闭，未见学生外出",
                },
              ]
            : n.type === "office"
              ? [
                  {
                    title: "抄录大堂水牌",
                    hint: "了解办公楼的可租容量",
                    minutes: 15,
                    fee: 0,
                    source: "大堂水牌",
                    value: "工位容量约 " + _0(n.pop / n.occupancy, 90) + " 个",
                  },
                  {
                    title: "询问招租人员",
                    hint: "口头出租率可能含预租",
                    minutes: 10,
                    fee: 0,
                    weak: !0,
                    source: "招商口述",
                    bar: [Math.min(0.99, n.occupancy + 0.13), 1 - Math.min(0.99, n.occupancy + 0.13)],
                    value: "招商称租出 " + Z8(Math.min(0.99, n.occupancy + 0.13)),
                  },
                  {
                    title: "工作日抽查楼层",
                    hint: "在工作时间核实空置情况",
                    minutes: 35,
                    fee: 0,
                    time: 600,
                    weekday: !0,
                    source: "实地抽样",
                    bar: [X1(n.occupancy * 30), 30 - X1(n.occupancy * 30)],
                    value: "抽查 30 间，约 " + X1(n.occupancy * 30) + " 间有人办公",
                  },
                  {
                    title: "中午访谈白领",
                    hint: "了解集中就餐时段",
                    minutes: 25,
                    fee: 0,
                    time: 720,
                    weekday: !0,
                    source: "员工访谈",
                    value: "午休集中在 12:00\u201313:00",
                  },
                ]
              : [
                  {
                    title: "询问周边摊主",
                    hint: "了解忙碌时段，留意口述偏差",
                    minutes: 15,
                    fee: 0,
                    weak: !0,
                    source: "商户口述",
                    value:
                      n.type === "hospital"
                        ? "上午挂号、下午探视较多"
                        : n.type === "park"
                          ? "晨练和傍晚遛弯的人多"
                          : "上午和下午各有一波客人",
                  },
                  {
                    title: "核对接待记录",
                    hint: "估计日常到访量",
                    minutes: 35,
                    fee: 0,
                    source: "接待抽样",
                    value: "日均到访约 " + _0(n.pop, X1(n.pop * 0.15)) + " 人",
                  },
                ];
    this.panel(
      n.name,
      "附近调查",
      r,
      () => o.source(n),
      (l) =>
        n.type === "home"
          ? s.summary(l)
          : n.type === "school" && l[3]
            ? (l[0] && n.pop % 30 === 0 ? "口述与现场不符 \xB7 " : "") +
              (n.open ? "午间可出校" : "午间封闭")
            : n.type === "office" && l[0] && l[2]
              ? "估算在岗约 " + _0(n.pop, n.pop * 0.12) + " 人 \xB7 按抽样折算"
              : l.some(Boolean)
                ? "口述可作线索，建议再到出入口蹲点"
                : "点选即开始，定时调查会等到标注的时段",
      n.type === "home" ? n : void 0,
      e,
      () => this.area(n),
      { place: n },
    );
  }
  rival(n, e) {
    this.p.withLoading("正在整理竞品数据", () => this.rivalReport(n, e));
  }
  rivalReport(n, e) {
    let o = this.p,
      i = q3(n, e, o.cityData.strips),
      s = K3(o.s.seed, o.s.mapId);
    r5(s, i);
    let r = s4(s.seed, e),
      l = C5(e.name),
      a = l < 0 ? -1 : D1[l][1],
      c = i.same;
    s.time = o.s.time;
    let h = e.mall?[600,720,1080]:[480, 720, 1080],
      f = e.title + " \xB7 " + e.name,
      d = h.map((g, m) => {
        let b = J0(o.s, { time: g }),
          y = p6(s, b, 60, 3)[0],
          x = 0;
        if (l >= 0) {
          let [, w, , , k, M] = D1[l],
            P = r4(s.local, l, D1, b).walk;
          for (let T = b + 0.5; T < b + 60; T++)
            x += i6(s.local, l, (T % 1440) / 60, w3(s.local, T), w, k, M, r.quality, P) / 60;
        } else x = (y * [0.04, 0.055, 0.04][m] * r.quality) / (c + 1.6);
        let v = Math.min(y, X1(e.mall?Math.min(x*.56,e.area/3,56):x));
        return {
          title: [e.mall?"开门数进店":"早高峰数进店", "午市数进店", "晚市数进店"][m],
          hint: "记录一小时经过与进店人次",
          minutes: 60,
          fee: 0,
          time: g,
          source: "门前计数",
          bar: [v, Math.max(0, y - v)],
          value: f1(g) + " 路过 " + y + " \xB7 进店 " + v + " 人次",
        };
      }),
      u = e.mall?mallCoverPrice(e):X1(
        ([17, 9, 24][a] || 22) *
          (1 + Math.min(0.26, i.area / 680)) *
          (n.zone === "high" ? 1.1 : 1) *
          (r.promo ? 0.86 : 1) *
          (r.chain ? 1.12 : 1),
      ),
      p = l < 0 ? 0 : S0(s, l, r.quality, Math.floor(J0(o.s, { time: 1050 }) / 1440)).delivery;
    (d.push(
      {
        title: a < 0 ? "进店查价格" : "进店看菜单",
        hint: "体验一单，观察价格和消费习惯",
        minutes: 20,
        fee: u,
        spend: "体验消费",
        source: "消费抽样",
        value: "估计客单价 \xA5" + _0(u, Math.max(2, X1(u * 0.18))),
      },
      {
        title: "核对骑手取单",
        hint: "从晚餐取单量估算日单量",
        minutes: 45,
        fee: 0,
        time: 1050,
        source: "外卖抽样",
        value: a < 0 ? "暂未观察到餐饮外卖" : "日外卖约 " + _0(p, Math.ceil(p * 0.2)) + " 单",
      },
    ),
      a < 0 && d.pop(),
      d.push({
        title: "访谈熟客与店员",
        minutes: 25,
        fee: 0,
        hint: "店龄、回头客、出餐与服务",
        source: "店员与顾客访谈",
        value:
          (r.chain ? "连锁" : "独立") +
          " \xB7 " +
          r.age +
          " 年 \xB7 熟客约 " +
          r.loyalty +
          "% \xB7 " +
          (l < 0
            ? "服务 " + r.service + "/5 \xB7 " + r.rating + " 分" + (r.promo ? " \xB7 促销中" : "") + " \xB7 " + (e.area > 65 ? "门面宽敞" : "店面紧凑")
            : "出餐 " +
              r.speed +
              " 分钟 \xB7 " +
              r.rating +
              " 分" +
              (r.promo ? " \xB7 促销中" : "") +
              " \xB7 " +
              (r.rating >= 4.2 ? "口味好" : "口味一般") +
              " \xB7 服务 " +
              r.service +
              "/5 \xB7 " +
              (e.area > 65 ? "座位多" : "店面紧凑")),
      }),
      this.panel(
        f,
        "竞品调查",
        d,
        o.close,
        (g) =>
          g.slice(0, 3).filter(Boolean).length >= 2
            ? "可对照各时段进店率，留意工作日与周末"
            : a < 0
              ? "各时段独立计数，进店可调查客单价"
              : "各时段独立计数，客单价与外卖需另查",
        void 0,
        void 0,
        () => this.rivalReport(n, e),
        { shop: e.networkId },
      ));
  }
  panel(n, e, o, i, s, r, l, a = void 0, c = {}) {
    let h = this.p,
      f = h.s,
      d = "走访/" + n,
      u = o.map((v, w) => f.findings[d + "/" + w]),
      p = u.map(Boolean),
      g = p.filter(Boolean).length,
      m = a || (() => (r ? this.area(r) : this.panel(n, e, o, i, s))),
      b = s(p),
      y = () => {
        let v = o.map((k, M) => f.findings[d + "/" + M]),
          w = v.filter(Boolean);
        return {
          key: d,
          label: n,
          topic: e,
          at: Math.min(...w.map((k) => k.at)),
          until: Math.max(...w.map((k) => k.until)),
          rating: w.length + " 条记录",
          body:
            s(v.map(Boolean)) +
            `
` +
            w.map((k) => y1(k.at) + " " + f1(k.at) + " " + k.source + " \xB7 " + k.body).join(`
`),
        };
      },
      x = (v, w, confirmed = !1) => {
        let k = J0(f, v),
          M = k + v.minutes,
          P = P5(f.seed, f.mapId).find((z) => z.kind === "school-move");
        if (P && n.includes("青禾中学") && M > P.startAt)
          return h.toast("该时段学校已迁往新禾中学", "warn");
        let waitSpan = M - f.time,
          crossDays = Math.floor(M / 1440) - Math.floor(f.time / 1440);
        if (!confirmed && (crossDays > 0 || waitSpan >= 360)) {
          let cost = s5(f, waitSpan).total,
            expNotes = [];
          if (f.hold && M >= f.hold.until) expNotes.push("当前留铺定金将到期");
          if (Object.values(f.leases).some((ls) => ls.offerUntil && ls.offerUntil > f.time && M >= ls.offerUntil))
            expNotes.push("部分房东报价将过期");
          if (Object.values(f.deadlines).some((dl) => dl > f.time && M >= dl))
            expNotes.push("部分热门铺位即将被抢租");
          return h.popup(
            "确认等待并调查",
            "该项调查将在 " +
              y1(k) +
              " " +
              f1(k) +
              " 开始" +
              (crossDays > 0 ? "（跨 " + crossDays + " 天）" : "（等待 " + Math.round(waitSpan / 60) + " 小时）") +
              "，预计期间固定支出 " +
              j1(cost) +
              (v.fee ? "，另付调查费 " + j1(v.fee) : "") +
              "。" +
              (expNotes.length ? "\n注意：" + expNotes.join("、") + "。" : ""),
            ["确认前往", () => x(v, w, !0)],
            ["取消", m],
          );
        }
        if (!h.pay(waitSpan, v.fee)) return;
        let T = {
          label: n,
          topic: v.title,
          source: v.source,
          body: v.value,
          rating: v.weak
            ? "口述未经核实，可能存在夸大。"
            : v.source.includes("亮灯抽样")
              ? "假设入住家庭亮灯率约 82%，亮灯仅供估算。"
              : "已实地核对并记入全区笔记。",
          at: k,
          until: M,
        };
        f.findings[d + "/" + w] = T;
        let E = y(),
          O = h.field.nearby(E, c);
        f.seen.includes("地点/" + n) || f.seen.push("地点/" + n);
        for (let z of Object.keys(E.links ?? {})) {
          let Z = e === "竞品调查" ? "竞品:" + z : "客源/门牌" + z;
          (e !== "竞品调查" || w < 3) && !f.seen.includes(Z) && f.seen.push(Z);
        }
        (m(),
          h.popup(
            v.title,
            T.source +
              " \xB7 " +
              y1(k) +
              " " +
              f1(k) +
              `
` +
              v.value +
              `
` +
              T.rating +
              `
` +
              O,
            ["继续调查", m],
            ["查看全区笔记", () => h.book.open(h.lot.id, 2, 0, !0)],
            ["回到地图", h.close],
          ));
      };
    if (l !== void 0 && r) return x(o[2], 2);
    this.page(() => {
      (this.head(e + "    /    " + g + " 项已查", n, i, 150),
        this.text(
          y1(f.time) + "  " + f1(f.time) + "      余额 \xA5" + f.cash.toLocaleString("en-US"),
          21,
          97,
          14,
          "#d1e6e7",
        ),
        this.box(15, 121, 402, 67, 14),
        this.text("调查判断", 29, 141, 12, D));
      let v = 160 / o.length;
      if (
        (o.forEach((w, k) =>
          this.box(238 + v * k, 137, v - 4, 7, 3, p[k] ? (w.weak ? "#e2a252" : D) : "#e4ebee"),
        ),
        this.text(b, 29, 166, 15, X, "left", !0, 372),
        o.forEach((w, k) => {
          let M = u[k],
            P = 198 + k * (o.length > 5 ? 70 : 77);
          if (
            (this.box(15, P, 402, o.length > 5 ? 65 : 69, 13),
            this.box(26, P + 14, 38, 40, 10, M ? (w.weak ? v1 : l1) : a5),
            this.text(
              M ? (w.weak ? "听说" : "已查") : String(k + 1).padStart(2, "0"),
              45,
              P + 35,
              13,
              M ? (w.weak ? r1 : D) : Q1,
              "center",
            ),
            this.text(w.title, 76, P + (M && w.bar ? 17 : 22), 16),
            M && w.bar)
          ) {
            let E = w.source.includes("亮灯")
              ? [D, "#8dd2bd", "#e1e9ef"]
              : w.bar.length === 3
                ? [D, "#4878bf", "#efac52"]
                : [w.weak ? "#e4a047" : D, "#e1e9ef"];
            this.stack(76, P + 54, 320, 6, w.bar, E);
          }
          if (
            (this.text(
              M ? M.body : w.hint,
              76,
              P + (M && w.bar ? 39 : 48),
              13,
              M ? X : q,
              "left",
              !1,
              M ? 317 : 222,
            ),
            this.text(
              M
                ? w.source.includes("亮灯")
                  ? "浅绿为估算范围"
                  : w.bar && e === "竞品调查"
                    ? "进店 " +
                      (w.bar[0] + w.bar[1] ? Z8(w.bar[0] / (w.bar[0] + w.bar[1])) : "\u2014") +
                      "  \u203A"
                    : "详情  \u203A"
                : r && k === 2
                  ? "选样本  \u203A"
                  : w.minutes +
                    " 分钟" +
                    (w.fee ? " \xB7 " + (w.spend || "礼品") + " \xA5" + w.fee : ""),
              402,
              P + 22,
              13,
              M ? D : Q1,
              "right",
            ),
            !M && w.time !== void 0)
          ) {
            let E = J0(f, w),
              far = Math.floor(E / 1440) - Math.floor(f.time / 1440) >= 1;
            this.text(
              (far ? y1(E) : y1(E).split(" ")[1]) + " " + f1(E) + " 开始",
              402,
              P + 48,
              12,
              r1,
              "right",
            );
          }
          let T = () => {
            let E = (O) => this.area(r, O);
            if (r && k === 2 && l === void 0 && !M)
              return h.popup(
                "选择亮灯样本",
                "临街一侧可能比内院更早熄灯。分区多走几处，估算范围更窄。",
                ["临街快看  \xB7  12 分钟", () => E(!0)],
                ["分区抽查  \xB7  35 分钟", () => E(!1)],
                ["取消", m],
              );
            if (M && l === void 0)
              return h.popup(
                w.title,
                M.source +
                  " \xB7 " +
                  y1(M.at) +
                  " " +
                  f1(M.at) +
                  `
` +
                  M.body +
                  `
` +
                  (M.rating || ""),
                ["继续调查", m],
                ...(e === "竞品调查" && k < 3
                  ? [["重测 " + y1(J0(f, w)) + " " + f1(J0(f, w)) + " \xB7 60 分钟", () => x(w, k)]]
                  : []),
                ...(r && k === 2 && M.source === "临街亮灯抽样"
                  ? [["补做分区抽查", () => E(!1)]]
                  : []),
                ["回到地图", h.close],
              );
            x(w, k);
          };
          this.hit(15, P, 402, 69, T);
        }),
        o.length < 6 &&
          this.text(
            e === "竞品调查"
              ? "绿色为进店占比，灰色为其余经过人次"
              : r && p[4]
                ? "问卷分布从左至右为未成年、中青年、老人"
                : "点已调查的项目可查看当时的记录",
            216,
            603,
            13,
            q,
            "center",
            !1,
          ),
        this.button(15, 631, 137, 50, "回到地图", h.close, "white", q),
        c.shop !== void 0)
      ) {
        let w = c.shop;
        (this.button(
          161,
          631,
          108,
          50,
          "店前蹲点",
          () => h.field.picker({ label: n, loc: 3, shop: w }),
          l1,
          D,
        ),
          this.button(
            276,
            631,
            141,
            50,
            h.s.market?.shops[w]?.sale ? "向店主问转让" : "问能否接手",
            () => h.owner(w, m),
            D,
          ));
        return;
      }
      this.button(161, 631, 256, 50, "查看全区笔记", () => h.book.open(h.lot.id, 2, 0, !0), D);
    });
  }
};

