var Lease = class extends Paper {
  constructor() {
    super(...arguments);
    this.inspect = (e = this.p.close) => {
      let o = this.p,
        i = o.lot,
        s = this.data,
        r = p2(i);
      if (!s.checked) {
        o.popup(
          "实地量房",
          i.title +
            " \xB7 招租信息写着约 " +
            r.advert +
            ` ㎡
测量面积、面宽、进深和层高，核对上下水、供电、排烟、明火及外摆条件。
实地量房约需 25 分钟。`,
          [
            "进店量房  \xB7  25 分钟",
            () => {
              o.pay(25, 0) &&
                ((s.checked = !0),
                this.note(
                  "实地量房",
                  "实测 " +
                    i.area +
                    " ㎡ \xB7 招租约 " +
                    r.advert +
                    ` ㎡
面宽 ` +
                    i.shop.width.toFixed(1) +
                    " 米 \xB7 进深 " +
                    i.shop.depth.toFixed(1) +
                    ` 米
` +
                    r.decor +
                    `
` +
                    r.exhaust +
                    `
` +
                    f6(r.info) +
                    `
` +
                    r.rule +
                    `
` +
                    o.guide.visible(i),
                  "看铺",
                  "实测 " + i.area + " ㎡ \xB7 " + r.decor,
                ),
                this.inspect(e));
            },
          ],
          ["返回", e],
        );
        return;
      }
      this.page(() => {
        (this.head("实地量房  /  " + y1(o.s.time), i.title, e, 131),
          this.box(15, 99, 402, 203, 18),
          this.text("实测面积", 34, 128, 14, q),
          this.text(i.area + " ㎡", 33, 163, 28, D),
          this.text("招租约 " + r.advert + " ㎡", 33, 195, 14, q),
          this.text(
            r.advert === i.area ? "与招租信息一致" : "少 " + (r.advert - i.area) + " ㎡",
            33,
            217,
            15,
            r.advert === i.area ? D : r1,
          ));
        let l = o.ctx,
          a = i.shop.shape,
          c = a.map((g) => g[0]),
          h = a.map((g) => g[1]),
          f = Math.min(
            142 / (Math.max(...c) - Math.min(...c)),
            100 / (Math.max(...h) - Math.min(...h)),
          ),
          d = 296 - ((Math.min(...c) + Math.max(...c)) * f) / 2,
          u = this.y + 191 - ((Math.min(...h) + Math.max(...h)) * f) / 2;
        (l.save(),
          l.beginPath(),
          a.forEach(([g, m], b) =>
            b ? l.lineTo(d + g * f, u + m * f) : l.moveTo(d + g * f, u + m * f),
          ),
          l.closePath(),
          (l.fillStyle = l1),
          l.fill(),
          (l.lineWidth = 2),
          (l.strokeStyle = D),
          l.stroke());
        for (let [g, m] of i.shop.doors)
          (l.beginPath(),
            l.arc(d + g * f, u + m * f, 5, 0, Math.PI * 2),
            (l.fillStyle = "#e1902c"),
            l.fill());
        (l.restore(), this.text((i.mall?"内廊面":"临街面")+" \xB7 橙点为门", 296, 123, 12, q, "center"));
        let p = r.info;
        (this.text((p.duplex ? "1–2" : p.floor) + " 层 \xB7 层高 " + p.height.toFixed(1) + " 米", 33, 244, 15, X),
          this.text(
            "面宽 " + i.shop.width.toFixed(1) + " 米 \xB7 进深 " + i.shop.depth.toFixed(1) + " 米",
            33,
            275,
            14,
            X,
          ),
          this.text(i.shop.kind, 312, 275, 14, D, "center"),
          this.box(15, 314, 402, 211, 16),
          this.text("现场记录", 32, 341, 17),
          this.button(274, 324, 130, 36, "整改预算", () => this.budget(o.s.kind), l1, D, 15),
          this.text(r.decor, 32, 375, 14, X, "left", !1, 365),
          this.text(p.water + " \xB7 电力 " + p.power + " kW", 32, 402, 15, D),
          this.text(r.exhaust + " \xB7 " + (p.fire ? "允许明火" : "禁用明火"), 32, 429, 14, X),
          this.text("营业 " + y0(p) + " \xB7 " + v0(p), 32, 456, 14, X),
          this.text(o.guide.visible(i), 32, 485, 13, r1, "left", !0, 362),
          this.text(s.asked.includes(0) ? c4(p) : "物业费是否另收，可联系房东询问", 32, 508, 13, q),
          this.button(15, 540, 193, 57, "联系房东", this.open),
          this.button(217, 540, 200, 57, "查铺与隐患", o.guide.study, U1),
          this.button(
            15,
            617,
            124,
            49,
            "看店内",
            () => seeInside(o, i, () => this.inspect(e)),
            l1,
            D,
          ),
          this.button(146, 617, 136, 49, "本店笔记", () => o.book.open(i.id, 5), "white", D),
          this.button(289, 617, 128, 49, "回到地图", o.close, "white", q));
      });
    };
    this.chatOffset = 0;
    this.chatLimit = 0;
    this.chatOpen = !1;
    this.scrollChat = (e, o) =>
      this.chatOpen
        ? ((this.chatOffset = Math.max(0, Math.min(this.chatLimit, this.chatOffset + o))),
          (this.p.dirty = !0),
          !0)
        : !1;
    this.open = (e = -1) => {
      let o = this.p,
        i = o.lot,
        s = o.s,
        r = this.data,
        l = p2(i);
      if (s.sign) return o.menu();
      if (o.lost()) return;
      ((this.chatOffset = 0), (this.chatOpen = !0));
      let a = !r.patience;
      this.page(() => {
        let c = Math.max(0, o.H - this.y - 707),
          h = (a ? 522 : 398) + c;
        (this.head(
          y1(s.time) + " " + f1(s.time) + " \xB7 余额 " + K1(s.cash),
          l.host + " \xB7 " + i.title,
          o.close,
          138,
        ),
          this.attitude(r, 108),
          this.box(15, 143, 402, h - 143 + 16, 17),
          K2(o.ctx, 45, this.y + 172, 42, /女士|姐|姨|太太/.test(l.host), i.id % 2 === 0),
          this.button(
            70,
            154,
            98,
            36,
            "看店内",
            () => seeInside(o, i, () => this.open(e)),
            l1,
            D,
            14,
          ));
        let f =
          s.hold?.id === i.id
            ? s.hold.until
            : Math.min(s.deadlines[i.id] || 1 / 0, r.offerUntil || 1 / 0);
        if (
          (this.text(
            isFinite(f)
              ? (s.hold?.id === i.id
                  ? "留铺至 "
                  : f === s.deadlines[i.id]
                    ? "抢租截止 "
                    : "报价至 ") +
                  y1(f) +
                  " " +
                  f1(f)
              : "上下滑动查看记录",
            397,
            172,
            13,
            q,
            "right",
            !1,
            240,
          ),
          this.box(27, 198, 372, 1, 0, "#ebdbc7"),
          this.drawMessages(r, 200, h),
          !r.history.length &&
            h >= 390 &&
            (this.text("点下方条件，逐项问房东", 216, h - 43, 14, q, "center", !1),
            this.text("问过的内容会自动记在本店笔记里", 216, h - 19, 13, q, "center", !1)),
          a)
        ) {
          (this.button(15, 566 + c, 402, 52, "看其他铺位", o.list),
            this.button(15, 630 + c, 402, 49, "回到地图", o.close, "white", q));
          return;
        }
        (this.text("租铺条件", 21, 432 + c, 16),
          this.text(r.asked.length + " / 6 已了解", 410, 432 + c, 13, q, "right"));
        let d = $1(s),
          u = [
            K1(s.rent) + "/月",
            "押" + d.deposit + (d.annual ? " \xB7 年付" : "付" + d.months),
            "水 " + d.water + " \xB7 电 " + d.power,
            s.years + " 年 \xB7 " + (d.rise ? "年涨 " + d.rise + "%" : "不涨租"),
            ["饮品和冷甜品", "低油烟", "不限品类"][l.level],
            d.fee ? K1(d.fee) : "免转让费",
          ];
        if (
          (k0.forEach((p, g) => {
            let m = 15 + (g % 2) * 205,
              b = 442 + c + Math.floor(g / 2) * 44,
              y = r.asked.includes(g);
            (this.box(m, b, 197, 39, 11, e === g ? l1 : "white", e === g ? D : ""),
              this.text(p, m + 12, b + 20, 14, X),
              this.text(
                y ? u[g] : A6[g] + " 分钟",
                m + 184,
                b + 20,
                12,
                y ? D : q,
                "right",
                !0,
                150 - p.length * 14,
              ),
              this.hit(m, b, 197, 39, () => this.ask(g)));
          }),
          this.button(
            15,
            574 + c,
            195,
            39,
            r.checked ? "查看量房" : "实地量房",
            () => this.inspect(() => this.open()),
            "white",
            D,
            14,
          ),
          this.button(
            219,
            574 + c,
            198,
            39,
            "查看本店笔记",
            () => o.book.open(i.id, 5, 0, !1, "", () => this.open()),
            "white",
            D,
            14,
          ),
          d2(r))
        )
          (s.hold?.id === i.id
            ? this.text("定金已锁价", 110, 654 + c, 16, q, "center")
            : this.button(15, 628 + c, 193, 52, "我要谈价", () => this.talk(), U1),
            this.button(
              217,
              628 + c,
              200,
              52,
              r.counter ? "接受还价 \xB7 看合同" : "查看合同",
              o.contract,
              r.counter ? D : "white",
              r.counter ? "white" : D,
            ));
        else {
          let p = k0.findIndex((g, m) => !r.asked.includes(m));
          this.button(15, 628 + c, 402, 52, "接着问" + k0[p], () => this.ask(p));
        }
      }, this.scrollChat);
    };
    this.reserve = () => {
      let e = this.p,
        o = e.s,
        i = e.lot.id,
        s = this.data,
        baseUntil = Math.max(o.deadlines[i] || 0, s?.offerUntil || 0);
      e.lost() ||
        !d2(s) ||
        o.hold ||
        baseUntil <= o.time ||
        e.popup(
          "留铺 72 小时",
          "定金 \xA52,000，签约可抵扣。至少为你留铺 72 小时（原截止更晚则按原时间），逾期不退。付定金后会锁定当前报价，期间不能签其他铺。",
          [
            "确认付定金",
            () => {
              e.pay(0, 2e3) &&
                ((o.hold = { id: i, paid: 2e3, until: Math.max(baseUntil, o.time + 4320) }),
                D2(o, "定金", e.lot.title + " 已交定金 \xA52,000"),
                this.archive(),
                e.contract());
            },
          ],
          ["暂不交", () => {}],
        );
    };
  }
  get data() {
    let e = this.p.s,
      o = this.p.lot.id,
      i = e.leases[o];
    return (
      i ||
        (i = e.leases[o] =
          {
            checked: !1,
            asked: [],
            history: [],
            patience: St(this.p.lot),
            initialRent: 0,
            initialFee: 0,
            version: 2,
          }),
      i.version === void 0 &&
        ((i.patience = i.patience <= 0 ? 0 : Math.round((i.patience / 5) * St(this.p.lot))),
        (i.version = 2)),
      i
    );
  }
  note(e, o, i, s) {
    let r = this.p,
      l = r.lot;
    r.field.commit({
      label: l.title,
      topic: e,
      body: o,
      key: i + "/" + l.id,
      rating: s,
      at: r.s.time,
      until: r.s.time,
    });
  }
  interviewRent() {
    let { s: e, lot: o } = this.p,
      i = this.data,
      s = Z3(e, o);
    if (s?.official)
      return (
        `
` +
        o.title +
        " \xB7 以" +
        s.source +
        " " +
        K1(s.month) +
        " 为准。"
      );
    let r = i.initialRent || Y3(e);
    return (
      (i.interview = { unit: o.shop.networkId, at: e.time, rent: r }),
      `
邻铺老板说「听说` +
        o.title +
        "现在月租 " +
        K1(r) +
        `。」
口述租金可用于附近比价，36 小时内有效，以房东答复为准。`
    );
  }
  answer(e) {
    let o = this.p,
      i = o.s,
      s = o.lot,
      r = this.data,
      l = r.initialRent || Y3(i),
      a = $1(i, s.id, l),
      { info: c, rule: h } = p2(s);
    return [
      "每月 " + K1(i.rent || l) + "，不含水电。" + c4(c) + "。",
      "押" +
        a.deposit +
        (a.annual ? "，每年预付 12 个月，月租已含年付优惠" : "付" + a.months) +
        "，押金按成交月租算。",
      "水费 \xA5" +
        a.water +
        "/吨，电费 \xA5" +
        a.power +
        "/度。" +
        (r.checked ? c.water + "，标称容量 " + c.power + " kW。" : "接管和供电容量请进店核对。"),
      "先签 " +
        i.years +
        " 年。" +
        (a.rise ? "第二年起每年涨 " + a.rise + "%。" : "租期内不涨租。") +
        "提前解约不退押金。约定营业 " +
        y0(c) +
        "。",
      h + "。" + (h.includes("明火") ? "" : c.fire ? "允许明火。" : "禁用明火。") + v0(c) + "。",
      i.market?.shops[s.shop.networkId]?.sale
        ? "已和店主核对，转让费 " + K1(a.fee) + "，存货另付 " + K1(a.inventory) + "。"
        : a.fee
          ? "转让费 " + K1(a.fee) + "，签约时一次结清。"
          : "免转让费，签约时不用额外付。",
    ][e];
  }
  archive() {
    let e = this.p,
      o = e.s,
      i = e.lot,
      s = this.data,
      r = k0.flatMap((l, a) => (s.asked.includes(a) ? [l + " \xB7 " + this.answer(a)] : []));
    (o.hold?.id === i.id &&
      r.push("定金 " + K1(o.hold.paid) + "，有效至 " + y1(o.hold.until) + " " + f1(o.hold.until)),
      d2(s) && r.push("按当前方案首期需付 " + K1($1(o).total)),
      s.cited?.nearby && r.push("议价参考 \xB7 " + s.cited.nearby),
      s.neighborLock &&
        r.push(
          "引用" +
            s.neighborLock.address +
            "后，房东认为邻铺折算后更贵，不再接受邻铺比价，后续更难谈价。",
        ),
      s.cited?.vacancy && r.push("议价参考 \xB7 " + s.cited.vacancy),
      s.walked && r.push("已试过假装离开。"),
      s.patience || r.push("房东已不愿继续沟通，本局无法签约。"),
      this.note(
        "租赁沟通",
        r.join(`
`),
        "房东沟通",
        s.patience
          ? "月租 " + (o.rent ? K1(o.rent) : "尚未问租") + " \xB7 " + Pt(s.patience)
          : "不愿再谈",
      ));
  }
  budget(e) {
    let o = this.p,
      i = o.lot,
      s = p2(i),
      r = s.info;
    if (!this.data.checked) return;
    (!D1[e] || !s.allowed(e)) && (e = 0);
    let l = D1[e][0],
      a = e3(r, e),
      c = [
        l + " \xB7 预计整改 " + K1(a.total),
        "标称供电 " + r.power + " kW，设备需 " + a.need + " kW。",
        d6(r, e) + "。",
        "不含基础装修、旧电表增容和渗水修缮。旧隐患可在查铺史与隐患中核对。",
      ].join(`
`),
      h = [];
    (D1.forEach(([f], d) => {
      if (!s.allowed(d)) return;
      let u = u6(r, d);
      h.push([f + " " + (u ? "\xA5" + u : "免改"), () => this.budget(d)]);
    }),
      o.popup(
        "整改预算 \xB7 " + l,
        c +
          `
下方可切换租约允许的品类。`,
        [
          "记下这份预算",
          () => {
            (this.note("整改预算", c, "整改预算/" + e, l + " \xB7 " + K1(a.total)),
              o.toast("已记入本店笔记", "ok"));
          },
        ],
        ...h,
      ));
  }
  wrapped(e, o, i, s = !1) {
    let r = this.p.ctx,
      l = [];
    r.font = (s ? "bold " : "") + o + 'px "Microsoft YaHei", sans-serif';
    for (let a of e.split(`
`)) {
      let c = "",
        h = a.match(/¥?\d[\d,.]*(?:元|万元|万|年|个月)?|[A-Za-z]+|./gu) || [];
      for (let f of h)
        if (
          (c && r.measureText(c + f).width > i
            ? (l.push(c.trimEnd()), (c = f.trimStart()))
            : (c += f),
          r.measureText(c).width > i)
        ) {
          let d = "";
          for (let u of c) d && r.measureText(d + u).width > i ? (l.push(d), (d = u)) : (d += u);
          c = d;
        }
      l.push(c.trimEnd());
    }
    return l;
  }
  attitude(e, o) {
    let i = Math.max(0, Math.min(100, e.patience)),
      s =
        i <= 0 ? "#ee9b91" : i < 28 ? "#ff8f70" : i < 50 ? "#ffc15a" : i < 72 ? "#9bdcc8" : "#6cd4b2";
    (this.text("房东态度", 21, o, 13, "#ffe7c0"),
      this.box(92, o - 5, 190, 9, 4, "#38271e"),
      i > 0 && this.box(92, o - 5, (190 * i) / 100, 9, 4, s),
      this.text(Pt(i), 410, o, 13, s, "right"));
  }
  drawMessages(e, o, i) {
    let s = this.p,
      r = s.ctx,
      l = [...e.history].reverse(),
      a = l.length ? l : [{ ask: "", reply: Bn.greet[this.p.lot.id % 4], at: s.s.time }],
      c = a.map((p) => {
        let g = p.ask ? this.wrapped(p.ask, 14, 292) : [],
          m = this.wrapped(p.reply, 15, 330),
          b = Math.min(316, Math.max(...g.map((w) => r.measureText(w).width), 0)),
          y = g.length ? g.length * 20 + 20 : 0,
          x = m.length * 22 + 22,
          v = 18 + y + (y ? 6 : 0) + x + 12;
        return { m: p, a: g, r: m, aw: Math.max(58, b + 24), aH: y, rH: x, total: v };
      }),
      h = c.reduce((p, g) => p + g.total, 0),
      f = i - o,
      d = Math.max(0, h - f);
    ((this.chatLimit = d), (this.chatOffset = Math.max(0, Math.min(d, this.chatOffset))));
    let u = Math.min(o + 8, i - h) + this.chatOffset;
    (r.save(), r.beginPath(), r.rect(26, o + this.y, 380, f), r.clip());
    for (let p of c) {
      let g = u + p.total;
      if (g >= o - 2 && u <= i + 2) {
        this.text(y1(p.m.at) + " " + f1(p.m.at), 397, u + 7, 11, q, "right", !1);
        let m = u + 18;
        if (p.aH) {
          let x = 398 - p.aw;
          (this.box(x, m, p.aw, p.aH, 13, D),
            p.a.forEach((v, w) =>
              this.text(v, Math.min(387, x + p.aw - 12), m + 20 + w * 20, 14, "white", "right", !1),
            ),
            (m += p.aH + 6));
        }
        let b = p.m.tone === "deal" ? "#ddf3e9" : p.m.tone === "stop" ? "#fde8e2" : "#f7e6ce",
          y = p.m.tone === "stop" ? "#8c3526" : X;
        (this.box(27, m, 358, p.rH, 13, b),
          p.r.forEach((x, v) => this.text(x, 41, m + 21 + v * 22, 15, y, "left", !1, 330)));
      }
      u = g;
    }
    if ((r.restore(), d > 0)) {
      let p = Math.max(26, (f * f) / h),
        g = o + (f - p) * ((d - this.chatOffset) / d);
      (this.box(408, o, 4, f, 2, "#edd9c1"), this.box(408, g, 4, p, 2, D));
    }
  }
  ask(e) {
    this.inquire(e) && this.open(e);
  }
  inquire(e) {
    let o = this.p,
      i = o.lot,
      s = o.s,
      r = this.data;
    if (!(r.patience === 0 || o.lost())) {
      if (!r.asked.includes(e)) {
        if (!o.pay(A6[e], 0) || o.lost()) return;
        (r.initialRent ||
          ((r.initialRent = s.rent || Y3(s)),
          (r.initialFee = $1(s, i.id, r.initialRent).fee),
          !s.market?.shops[i.shop.networkId]?.sale &&
            r.renewed &&
            i.site.bluff &&
            r.initialFee &&
            (r.initialFee += 800)),
          e === 5 && !r.offerUntil && (r.offerUntil = s.time + 2160),
          e === 0 && ((s.rent = r.initialRent), (r.offerUntil = s.time + 2160)),
          e === 5 && (s.fees[i.id] = r.initialFee),
          r.asked.push(e),
          r.history.unshift({ ask: Hn[e], reply: this.answer(e), at: s.time, tone: "ask" }),
          D2(s, "房东", i.title + " \xB7 " + this.answer(e)),
          this.archive(),
          (this.chatOffset = 0));
      }
      return !0;
    }
  }
  spendRound(e) {
    let o = this.p,
      i = o.s,
      s = o.lot.id;
    return o.lost() || i.sign || i.hold?.id === s || !d2(e) || i.leases[s] !== e
      ? !1
      : Math.min(i.deadlines[s] || 1 / 0, e.offerUntil || 1 / 0) <= i.time + 15
        ? (o.toast("谈价要 15 分钟，剩余时间不够了", "warn"), !1)
        : !o.pay(15, 0) || (o.refresh(), o.lost())
          ? !1
          : i.leases[s] !== e || !d2(e) || o.lot.id !== s
            ? (o.show(
                "挂牌有变",
                "这间铺的出租状态已经变了。",
                ["查看市场变化", o.guide.news],
                ["返回地图", o.close],
              ),
              !1)
            : !0;
  }
  recordRound(e, o, i, s) {
    let r = this.p,
      l = r.s;
    (e.history.unshift({ ask: o, reply: i, at: l.time, tone: s }),
      D2(l, "议价", r.lot.title + " " + o + " \xB7 " + i),
      this.archive(),
      this.open());
  }
  leave() {
    let e = this.p,
      o = e.s,
      i = this.data,
      s = e.lot,
      r = $1(o);
    if (i.walked) return e.toast("已经试过了", "warn");
    e.popup(
      "假装离开",
      `「这价有点高，我再去别家看看吧。」
按房东当前月租 ` +
        K1(o.rent) +
        (r.annual ? "（年付）" : "") +
        ` 试探，不会提交当前报价。房东可能挽留让价，也可能拒绝，态度差时甚至会终止洽谈。
每次挂牌限一次，耗时 15 分钟。` +
        (i.patience < 28
          ? `
房东已经很不耐烦，谈崩风险很高。`
          : ""),
      [
        "试探房东",
        () => {
          if (i.walked || !this.spendRound(i)) return;
          let l = Wn(i, l8(s), {
            rent: o.rent,
            fee: r.fee,
            years: o.years,
            ...(r.annual ? { annual: !0 } : {}),
          });
          if (!l) return;
          let a = "这个价我得再想想，先去看看别家的铺吧。";
          if (l === "counter" && i.counter)
            return (
              (o.rent = i.counter.rent),
              (i.offerUntil = o.time + 2160),
              this.recordRound(
                i,
                a,
                "先别走，月租再让到 " +
                  K1(o.rent) +
                  "，" +
                  (r.annual ? "还是年付，" : "") +
                  "其余条件照旧。你看能不能定下来？",
                "counter",
              )
            );
          if (l === "stop")
            return this.recordRound(
              i,
              a,
              "我实在没法再让了。我们就谈到这里，这铺我另找租客。",
              "stop",
            );
          this.recordRound(
            i,
            a,
            "那你再看看吧。月租还是 " + K1(o.rent) + "，之前说好的条件和时间不变。",
            "reply",
          );
        },
      ],
    );
  }
  gather(e, o, i, s) {
    let r = this.p,
      l = r.s,
      a = r.lot,
      c = this.data,
      h = e === "vacancy" ? r.guide.transferCheck() : void 0,
      f = h?.minutes ?? A6[0],
      d = Math.min(c.offerUntil || 1 / 0, l.deadlines[a.id] || 1 / 0),
      u = s + i.detail;
    if (h && (h.checked || !a.shop.vacant)) return r.popup(i.title, u);
    if (d <= l.time + f + 15)
      return r.toast("调查和谈价要 " + (f + 15) + " 分钟，剩余时间不够了", "warn");
    let p = (m = "") => {
      if ((r.refresh(), r.lost())) return;
      if (r.lot.id !== a.id || l.leases[a.id] !== c || !d2(c))
        return r.show("挂牌有变", "请重新确认本铺状态。", ["查看市场变化", r.guide.news]);
      let b = T6(l, r.lot, r.all, o.neighborId),
        y = { ...o, nearby: o.nearby && b.nearby.valid, vacancy: o.vacancy && b.vacancy.valid },
        x = y.nearby !== o.nearby || y.vacancy !== o.vacancy;
      if ((this.talk(y), e === "nearby")) return this.pickRent(y, m);
      this.useClue(
        e,
        y,
        b,
        (x
          ? `有调查记录已过期，请重新核对报价。
`
          : "") + (b[e].valid ? "" : m),
      );
    };
    if (h)
      return r.popup(i.title, u, [
        "核对转让记录 \xB7 " + f + " 分钟",
        () => {
          h.read() && p();
        },
      ]);
    let g = a8(l, a, r.rentals, f).map(({ l: m, meters: b }) => {
      let y = l.leases[m.id]?.checked ? "实测 " + m.area : "约 " + I6(m);
      return [
        m.title + "	" + Math.round(b) + " 米 \xB7 " + y + " ㎡ \xB7 询租 " + f + " 分钟",
        () => {
          r5(l, m);
          let x = "";
          try {
            if (!this.inquire(0)) return;
            x =
              m.title +
              " 报价 " +
              K1(l.rent) +
              `/月，已记入该店笔记。
`;
          } finally {
            r5(l, a);
          }
          p(x);
        },
      ];
    });
    r.popup(
      i.title,
      u +
        (g.length
          ? `
点下方铺面打电话询租，保留当前报价。`
          : ""),
      ...g,
    );
  }
  pickRent(e, o = "") {
    let i = this.p,
      { s, lot: r } = i;
    if (this.data.neighborLock) return;
    let l = C6(s, r, i.all),
      a = l.rows.map((h) => [
        h.address +
          "	" +
          (e.nearby && h.id === e.neighborId ? "已引用 \xB7 " : "") +
          Math.round(h.meters) +
          " 米 \xB7 " +
          h.source +
          " " +
          K1(h.month),
        () => this.useClue("nearby", e, T6(s, r, i.all, h.id), "", h.id),
      ]);
    (a8(s, r, i.rentals, A6[0]).length > 0 &&
      a.push([
        "去附近询租",
        () => this.gather("nearby", e, { ...l, detail: "选择 100 米内的空铺，向房东询问月租。" }, ""),
      ]),
      i.popup(
        "邻铺租金",
        o +
          (l.valid
            ? "直线 100 米内的调查记录，报价通常保留 36 小时。点一间核对。若按面积和客流折算后邻铺更贵，后续让价会减少，也不能再用邻铺比价。"
            : l.detail),
        ...a,
      ));
  }
  useClue(e, o, i, s = "", r) {
    let l = this.p,
      a = i[e],
      c = o[e] && (e !== "nearby" || o.neighborId === r);
    if (e === "nearby" && (!a.valid || this.data.neighborLock)) return this.pickRent(o);
    if (!a.valid) return this.gather(e, o, a, s);
    let h = Math.max(100, (o.unrounded ?? g4(o.rent, o.annual)) + (c ? a.cut : o[e] ? 0 : -a.cut)),
      f = Q3(h, !!o.annual);
    l.popup(
      a.title,
      s +
        a.detail +
        `

` +
        (c ? "撤下后" : "引用后") +
        "月租报价调为 " +
        K1(f) +
        `。
仍可改价，提交报价耗时 15 分钟。`,
      [
        c ? "撤下这条" : "用这条议价",
        () =>
          this.talk({
            ...o,
            [e]: !c,
            ...(e === "nearby" ? { neighborId: c ? void 0 : r } : {}),
            rent: f,
            unrounded: h,
          }),
      ],
    );
  }
  talk(e) {
    let o = this.p,
      i = o.s,
      s = this.data,
      r = o.lot;
    if (((this.chatOpen = !1), !d2(s) || i.hold?.id === r.id)) return this.open();
    let l = $1(i),
      a = e ? e.neighborId : s.cited?.neighborId,
      c = T6(i, r, o.all, a),
      h = e ?? {
        rent: i.rent,
        fee: l.fee,
        years: i.years,
        annual: l.annual,
        nearby: a !== void 0 && c.nearby.valid && c.nearby.short === s.cited?.nearby,
        neighborId: a,
        vacancy: c.vacancy.valid && c.vacancy.short === s.cited?.vacancy,
      },
      { rent: f, fee: d, years: u, annual: p = !1 } = h,
      g = $1(i, r.id, f, r.area, r.shop.networkId, !1),
      m = f * (l.deposit + (p ? 12 : g.months)) + d + l.inventory - l.held,
      b =
        f === i.rent &&
        d === l.fee &&
        u === i.years &&
        p === l.annual &&
        (!h.nearby || h.neighborId === s.cited?.neighborId),
      y = (k) => this.talk({ ...h, ...(k.rent !== void 0 ? { unrounded: void 0 } : {}), ...k }),
      x = h.unrounded ?? g4(f, p),
      v = i.cash - m - ((i.time % 1440) + (b ? 30 : 45) >= 1440 ? v2(i) : 0),
      w = (s.initialRent - f) * 12;
    this.page(() => {
      let k = Math.min(26, Math.max(0, Math.floor((o.H - this.y - 700) / 7)));
      (this.head("协商租约  /  " + r.title, "提出报价", () => this.open(), 137),
        this.attitude(s, 97),
        this.box(15, 116, 402, 83 + k, 15),
        this.text("按这份报价签约需付", 31, 138 + k / 3, 13, q),
        this.text(K1(m), 30, 172 + k / 2, 24, v < 0 ? r1 : D),
        this.text(
          (v < 0 ? "还差 " : "签完余 ") + K1(Math.abs(v)),
          401,
          139 + k / 3,
          14,
          v < 0 ? r1 : X,
          "right",
        ),
        this.text(
          w ? "首年租金" + (w > 0 ? "少 " : "多 ") + K1(Math.abs(w)) : "与挂牌月租相同",
          401,
          171 + k / 2,
          14,
          w < 0 ? r1 : D,
          "right",
        ));
      let M = (z, Z, V, _, J, C, S) => {
        let shortZ = Z === "月租" ? "月租" : "转让费";
        (this.box(15, z, 402, 81 + k, 14),
          this.text(Z, 29, z + 18 + k / 3, 15),
          this.text("点金额直接输入", 403, z + 18 + k / 3, 12, q, "right", !1));
        let R = z + 32 + k / 2,
          B = 40 + k / 3;
        (this.button(132, R, 168, B, K1(V), S, "#fff0cf", Q1, 19),
          this.button(
            24,
            R,
            104,
            B,
            shortZ + "减 " + J,
            () => C(Math.max(Z === "月租" ? 100 : 0, V - J)),
            l1,
            D,
            14,
          ),
          this.button(304, R, 104, B, shortZ + "加 " + J, () => C(Math.min(_, V + J)), "#ffe9bb", Q1, 14));
      };
      (M(
        208 + k,
        "月租",
        f,
        Math.max(f, Q3(s.initialRent, p)),
        100,
        (z) => y({ rent: z }),
        () =>
          w2("输入月租报价", f, p ? "年付折后月租（元）" : "每月租金（元）", 100, 99999, (z) => {
            let ask = Q3(s.initialRent, p);
            if (z > ask)
              return o.popup(
                "报价高于房东要价",
                "你输入的月租 " + j1(z) + " 高于房东要价 " + j1(ask) + "，提交后会直接按高价成交。",
                ["按要价 " + j1(ask) + " 填写", () => y({ rent: ask })],
                ["仍然报 " + j1(z), () => y({ rent: z })],
              );
            y({ rent: z });
          }),
      ),
        s.initialFee > 0
          ? s.ownerAgreedFee !== void 0
            ? (this.box(15, 298 + 2 * k, 402, 81 + k),
              this.text("原店主已议定转让费 " + j1(s.ownerAgreedFee), 216, 331 + 2.5 * k, 15, D, "center"),
              this.text("转让费归原店主，不再与房东重复砍价", 216, 357 + 2.5 * k, 12, q, "center"))
            : M(
                298 + 2 * k,
                i.market?.shops[r.shop.networkId]?.sale ? "店主转让费" : "转让费",
                d,
                Math.max(d, s.initialFee),
                500,
                (z) => y({ fee: z }),
                () =>
                  w2("输入转让费报价", d, "一次性转让费（元）", 0, 999999, (z) => {
                    if (z > s.initialFee)
                      return o.popup(
                        "报价高于当前转让费",
                        "你输入的转让费 " + j1(z) + " 高于要价 " + j1(s.initialFee) + "。",
                        ["按要价 " + j1(s.initialFee) + " 填写", () => y({ fee: s.initialFee })],
                        ["仍然报 " + j1(z), () => y({ fee: z })],
                      );
                    y({ fee: z });
                  }),
              )
          : (this.box(15, 298 + 2 * k, 402, 81 + k),
            this.text("本铺免转让费", 216, 339 + 2.5 * k, 16, D, "center")));
      let P = 401 + 3 * k;
      (this.text("租期", 22, P, 14),
        this.text("付款方式", 190, P, 14),
        this.tabs(15, P + 15, 157, 45, ["3 年", "5 年"], u === 5 ? 1 : 0, (z) =>
          y({ years: z ? 5 : 3 }),
        ),
        this.tabs(
          182,
          P + 15,
          235,
          45,
          ["押" + l.deposit + "付" + g.months, "年付省 5%"],
          p ? 1 : 0,
          (z) => {
            !!z !== p && y({ annual: !!z, rent: Q3(x, !!z), unrounded: x });
          },
        ));
      let T = 486 + 4 * k;
      (this.text("谈价策略", 21, T, 15),
        this.text(
          s.neighborLock ? "房东不再接受邻铺比价" : "两条调查记录可以一起用",
          410,
          T,
          12,
          q,
          "right",
          !1,
        ));
      let E = (z, Z, V, _, J, C, S = !1) => {
        let R = T + 16,
          B = 62 + k;
        (this.box(
          z,
          R,
          128,
          B,
          13,
          S ? "#e8e2d9" : _ ? D : "white",
          S ? "#c7bbac" : _ ? "#164d41" : "#c99c72",
        ),
          this.text(Z, z + 64, R + 20 + k / 3, 15, S ? "#786e65" : _ ? "white" : X, "center"),
          this.text(V, z + 64, R + 43 + (2 * k) / 3, 13, _ ? l1 : J, "center"),
          S || this.hit(z, R, 128, B, C));
      };
      (["nearby", "vacancy"].forEach((z, Z) => {
        let V = c[z],
          _ = z === "nearby" && !!s.neighborLock;
        E(
          15 + Z * 137,
          V.title,
          _ ? "邻铺更贵，已停用" : h[z] ? "\u2713 已引用" : V.valid ? "可引用 \u203A" : "查看 \u203A",
          h[z],
          V.valid ? D : q,
          () => (z === "nearby" ? this.pickRent(h) : this.useClue(z, h, c)),
          _,
        );
      }),
        E(289, "假装离开", s.walked ? "已试过" : "有风险 \u203A", !1, s.walked ? q : r1, () =>
          this.leave(),
        ));
      let O = 624 + 6 * k;
      (this.text(
        s.neighborLock
          ? s.neighborLock.address + "折算后更贵，房东更难让价了。"
          : s.patience < 28
            ? "房东已经很不耐烦，继续压价可能谈崩。"
            : p
              ? "月租已含优惠，签约预付 12 个月，押金另算。"
              : l.rise
                ? "签 5 年可多谈一点，第二年起每年涨租 " + l.rise + "%。"
                : "签 5 年可多谈一点，提前解约不退押金。",
        216,
        O - 43,
        13,
        s.patience < 28 ? r1 : q,
        "center",
        !1,
        398,
      ),
        this.text(
          b
            ? "查看合同可试算开业资金，确认付款才会签约。"
            : "提交报价用时 15 分钟，房东回复后报价保留 36 小时。",
          216,
          O - 21,
          12,
          q,
          "center",
          !1,
          398,
        ),
        this.button(15, O, 130, 52, "返回沟通", () => this.open(), "white", q),
        this.button(
          155,
          O,
          262,
          52,
          b
            ? s.counter
              ? "接受还价 \xB7 查看合同"
              : s.agreed
                ? "按成交价 \xB7 查看合同"
                : "按挂牌价 \xB7 查看合同"
            : "提交报价",
          () => (b ? o.contract() : this.submit(h, c)),
        ));
    });
  }
  submit(e, o) {
    let i = this.p,
      s = i.s,
      r = i.lot,
      l = this.data,
      { rent: a, fee: c, years: h, annual: f = !1 } = e,
      d = $1(s).annual,
      u = ["nearby", "vacancy"].filter((P) => e[P] && o[P].valid),
      p = e.nearby ? i.all.find((P) => P.shop.networkId === e.neighborId) : void 0,
      g = e.nearby ? C6(s, r, i.all).rows.find((P) => P.id === e.neighborId) : void 0;
    if (e.nearby && (!g || !p || g.short !== o.nearby.short || Z3(s, p)?.month !== g.month))
      return (
        this.talk({ ...e, nearby: !1, neighborId: void 0 }),
        i.toast("该邻铺报价已失效，请撤下或重选", "warn")
      );
    if (!this.spendRound(l)) return;
    if (l.ownerAgreedFee !== void 0) c = l.ownerAgreedFee;
    let m = p && i.all.find((P) => P.shop.networkId === p.shop.networkId),
      b = m && g && Z3(s, m)?.month === g.month ? kt(s, i.lot, m) : void 0;
    if (e.nearby && !b)
      return (
        this.talk({ ...e, nearby: !1, neighborId: void 0 }),
        i.toast("邻铺挂牌有变，未引用。请重新核对报价", "warn")
      );
    b?.adverse &&
      m &&
      ((l.neighborLock = { address: m.title, at: s.time }),
      (l.patience = Math.max(1, l.patience - 8)));
    let y = (b?.cut ?? 0) + (e.vacancy && o.vacancy.valid ? o.vacancy.cut : 0);
    l.cited = u.length ? {} : void 0;
    for (let P of u) {
      if (P === "nearby") {
        if (b?.adverse) continue;
        l.cited.neighborId = e.neighborId;
      }
      l.cited[P] = o[P].short;
    }
    let x = l8(r),
      v = qn(l, a, c, h, i.has("蹲点3"), x, f, y),
      w =
        (u.length
          ? u.map((P) => o[P].short).join("，") +
            `
`
          : "") +
        (f ? "年付 \xB7 " : d ? "改回原押付 \xB7 " : "") +
        "月租 " +
        K1(a) +
        " \xB7 转让费 " +
        (c ? K1(c) : "免") +
        " \xB7 签 " +
        h +
        " 年",
      k = "",
      M = "counter";
    if (v.status === "accept" && v.offer)
      ((s.rent = v.offer.rent),
        (s.fees[r.id] = v.offer.fee),
        (s.years = v.offer.years),
        (M = "deal"),
        (k =
          (x === "firm"
            ? "行，就按这个数。"
            : x === "easy"
              ? "你挺实在，我也不绕弯，成交。"
              : "可以，这个价我认了。") +
          "月租 " +
          K1(v.offer.rent) +
          "，转让费 " +
          (v.offer.fee ? K1(v.offer.fee) : "免") +
          "，签 " +
          v.offer.years +
          " 年。资料没问题的话，就可以来签合同了。"));
    else if (v.status === "stop")
      ((M = "stop"),
        (k =
          x === "firm"
            ? "不用再谈了。你开的价离我的底线太远，这铺不租给你。"
            : x === "easy"
              ? "你一直这样压价，我实在没法再让了。咱们先不聊了吧。"
              : "这个价我实在接不了，来回谈也累。这铺我先不租给你了。"));
    else if (v.offer) {
      let P = v.offer,
        T = P.rent !== a,
        E = P.fee !== c;
      ((s.rent = P.rent), (s.fees[r.id] = P.fee), (s.years = P.years));
      let O =
        (T ? "月租 " + K1(P.rent) : "月租按你报的 " + K1(P.rent)) +
        "，" +
        (E ? "转让费 " + K1(P.fee) : P.fee ? "转让费按你报的 " + K1(P.fee) : "免转让费") +
        "，签 " +
        P.years +
        " 年。";
      k =
        x === "easy"
          ? (v.severe ? "这个价确实让我有点为难，不过我还想再谈谈。" : "你有诚意，我也再让一点。") +
            O +
            "可以的话咱们就定。"
          : x === "firm"
            ? (v.severe ? "这个价不用想，离行情太远。" : "这个数做不了。") + "我最多退到这里：" + O
            : (v.severe ? "这个价离行情太远，我接不了。" : "还差一点意思。") +
              "这样吧，" +
              O +
              "你考虑一下。";
    }
    (v.status !== "stop" &&
      (f ? (k += "这是年付九五折的价，每年预付 12 个月。") : d && (k += "这次按原来的押付方式。"),
      u.length &&
        !b?.adverse &&
        (k =
          (u.length === 2
            ? "邻铺租金和空置记录我都看了。"
            : e.nearby
              ? "邻铺的租金我知道了。"
              : "这铺确实空置了一阵子。") + k),
      (l.offerUntil = s.time + 2160)),
      b?.adverse &&
        (k = "按面积和店前客流算，那间邻铺反而更贵。以后别再拿邻铺比价了，我也得少让些。" + k),
      this.recordRound(l, w, k, M));
  }
};
