var Guide = class extends Paper {
  constructor() {
    super(...arguments);
    this.study = (back = this.p.close) => {
      let e = this.p,
        o = e.lot,
        i = e.s,
        s = o.id,
        r = this.research(),
        { d: l, reports: a } = r,
        c = i.hold?.id === s ? i.hold.until : i.deadlines[s];
      this.page(() => {
        (this.head("选址调查   /   " + R0(i.time), o.title, back, 149),
          this.text(this.visible(o), 22, 96, 13, "#c3e4df", "left", !0, 390),
          this.box(15, 122, 402, 111),
          this.text("房东口述", 30, 144, 13, r1),
          this.text(
            c
              ? c <= i.time
                ? "已被租走"
                : (i.hold?.id === s ? "留铺至 " : "抢租截止 ") + R0(c)
              : "尚无明确截止时间",
            401,
            144,
            12,
            q,
            "right",
          ),
          this.text(l.claim.split("，").slice(0, 2).join("，"), 30, 176, 15),
          this.text(
            l.claim.split("，").slice(2).join("，") || "可以找邻铺交叉核实。",
            30,
            205,
            14,
            q,
          ),
          i3.forEach((h, f) => {
            let d = 246 + f * 70,
              u = a[f],
              p = c8[f];
            (this.box(15, d, 402, 63),
              this.box(28, d + 11, 40, 40, 11, u ? l1 : a5),
              this.text(u ? "已查" : "0" + (f + 1), 48, d + 32, 13, u ? D : Q1, "center"),
              this.text(h, 80, d + 20, 16),
              this.text(u ? "详情  \u203A" : p + " 分钟", 398, d + 21, 13, u ? D : Q1, "right"),
              this.text(
                u
                  ? u.body.split(`
`)[0]
                  : [
                      "上家为何搬走，有没有其他人来看铺",
                      "核实经营时长和空置天数",
                      "检查漏水、增容和设备老化",
                      "施工、住宅交付和同行筹备情况",
                    ][f],
                80,
                d + 44,
                13,
                q,
                "left",
                !1,
                313,
              ),
              this.hit(15, d, 402, 63, () => {
                let g = this.checkItem(f, r);
                g &&
                  (u || this.study(back),
                  e.popup(
                    h,
                    o.title +
                      " \xB7 " +
                      R0(g.at) +
                      `
` +
                      (g.body ?? l.answers[f]),
                  ));
              }));
          }),
          this.box(15, 533, 402, 42, 12, l1),
          this.icon("book", 42, 554, 21, D),
          this.text("已查 " + a.filter(Boolean).length + " / " + i3.length + " 项", 63, 555, 14, D),
          this.text("结果自动记入本店笔记", 398, 555, 14, D, "right", !1),
          this.button(15, 587, 197, 44, "实地量房", () => e.lease.inspect(() => this.study(back))),
          this.button(
            220,
            587,
            197,
            44,
            "查看本店笔记",
            () => e.book.open(s, 0, 0, !1, "", () => this.study(back)),
            "white",
            D,
          ),
          this.button(15, 643, 402, 41, "返回", back, "white", q));
      });
    };
    this.news = () => {
      let e = this.p,
        o = e.s,
        i = e.all.filter(
          (r) => y4(o, r.id).some((l) => l.topic === i3[3]) && E6(r, this.p.s.time).notice.length,
        ),
        s = o.openings
          .map((r) => e.all.find((l) => l.shop.networkId === r))
          .filter((r) => !!r && e.available.includes(r));
      e.show(
        "街区动态",
        R0(o.time) +
          "   \xB7   空铺 " +
          e.rentals.length +
          "   营业中转让 " +
          e.transfers.length +
          `
` +
          (o.market?.events.slice(0, 4).join(`
`) || "暂无挂牌变化") +
          `
` +
          (i
            .slice(0, 1)
            .map((r) => r.title + " \xB7 " + E6(r, this.p.s.time).answers[3])
            .join("") || "紫色为营业中转让，橙色为招租空铺。"),
        ["查看营业中转让", e.saleList],
        ["查看空铺", e.vacancyList],
        ...s.slice(-3).map((r) => ["新挂牌 \xB7 " + r.title, () => e.locate(r)]),
        ["安排时间", e.time],
        ["回到地图", e.close],
      );
    };
    this.live = (e = 0) => {
      let o = this.p,
        i = o.s,
        s = o.lot,
        r = i.calls ? 200 : 0,
        l = ["老周 \xB7 实地选址", "夏姐 \xB7 现金规划"],
        a = (h) =>
          o.show(
            "街坊案例  \xB7  " + l[e].split(" \xB7 ")[0] + "  " + (h + 1) + " / " + h8[e].length,
            h8[e][h],
            ["下一个案例", () => a((h + 1) % h8[e].length)],
            ["返回", () => this.live(e)],
          );
      o.coach = e;
      let c = () => {
        if (!o.pay(30, r)) return;
        i.calls = (i.calls ?? 0) + 1;
        let h = y4(i, s.id),
          f = h.find((k) => k.street)?.street,
          d = i.leases[s.id],
          u = h.find((k) => k.topic === i3[1]),
          p = h.find((k) => k.topic === i3[2]),
          g = o.cityData.places.find((k) => k.type === "school" && s.nearby.some((M) => M.p === k)),
          m = g && i.findings["走访/" + g.name + "/3"],
          b = i.archive.find((k) => k.links?.[s.id] !== void 0 && k.topic === "竞品调查"),
          y = d2(d) ? i.cash - $1(i).total : void 0,
          x = [
            [
              "你数的是店前，还是整条街？",
              f
                ? "本侧 " +
                  f.n +
                  " 人次，" +
                  (f.opposite === null ? "对面没测到" : "对侧 " + f.opposite + " 人次")
                : void 0,
              f?.label.startsWith("阴")
                ? "热闹在对面。别隔着马路猜，绕一圈看看客人愿不愿过来。"
                : "早上往东，晚上可能就往西了。换个饭点再数一次。",
              "先蹲在自家门口数。对街再热闹，也得有人肯过来。",
              X3.frontage,
            ],
            g
              ? [
                  "学校午休能出门吗？",
                  m?.body,
                  "放行时段对上出餐高峰才有用，住宿生不能全天算。",
                  "去校门口核实午间放行，别只听口述。",
                  X3.school,
                ]
              : [
                  "附近同行查过吗？",
                  b?.label,
                  "看看他们排队多久，熟客有多少。两家店也可能一起吸客。",
                  "挑附近同行数一次进店，再问熟客。",
                  X3.rivals,
                ],
            [
              "上一任撑了多久？",
              u?.body?.split(`
`)[1],
              "拿记录跟房东的说法对一对。要是换手快，再查铺子和街区。",
              "招牌能换，邻居还在。问问隔壁，再核对转让记录。",
              X3.history,
            ],
            [
              "签完手里还有多少？",
              y === void 0 ? void 0 : G1(y),
              y !== void 0 && y <= 0
                ? y < 0
                  ? "签约款还差 " + G1(-y) + "。先暂停签约，重新核算预算。"
                  : "签完就没现金了。先留出装修、进货和生活费，再谈签约。"
                : "先扣装修、设备和首批货款，再看余款能付几个月房租和生活费。",
              "问清押付和转让费，先把首付款算全。",
              X3.cash,
            ],
            [
              "合同第二年会涨吗？",
              d?.asked.includes(3) ? "年涨 " + $1(i).rise + "%" : void 0,
              "长租能砍价，后几年的涨租和解约损失也得一起进账。",
              "把涨租条款问清再决定租期。",
              X3.rent,
            ],
            [
              "电表、漏水和旧设备查过吗？",
              p?.body,
              "拿查验结果去谈转让费，别替报废设备付第二遍钱。",
              "先到「查铺与隐患」里验电试机。",
              X3.equipment,
            ],
          ],
          v = [],
          w = (k, M = !1) => {
            let [P, T, E, O, z] = x[k + e * 3],
              Z = z[(i.calls - 1) % z.length],
              V = T ? E : O,
              _ = (T || "还没查过").match(/.{1,21}(?![。，、？！])/gu) || [];
            (M &&
              (v.push(
                P +
                  " " +
                  (T || "还没查") +
                  `
` +
                  V,
              ),
              o.field.commit({
                label: l[e],
                topic: "连麦",
                at: i.time - 30,
                until: i.time,
                key: "连麦/" + i.calls,
                body: v.join(`
`),
              })),
              this.page(() => {
                if (
                  (this.head(
                    "连麦中  \xB7  " + (k + 1) + " / 3     " + f1(i.time),
                    l[e],
                    o.close,
                    145,
                  ),
                  this.text("\u25CF  连线中     " + s.title, 23, 97, 14, "#ffe3b2", "left", !0, 255),
                  !i.sign)
                ) {
                  let C = o.overlay;
                  this.button(
                    289,
                    77,
                    126,
                    37,
                    "换店重新咨询",
                    () =>
                      o.pickShop("live", () => {
                        (o.show("", ""), (o.overlay = C));
                      }),
                    v1,
                    X,
                    14,
                  );
                }
                (this.box(16, 125, 400, 64),
                  this.text("观众   " + Z, 32, 157, 14, q),
                  K2(o.ctx, 49, this.y + 245, 62, e === 1, e === 0),
                  this.box(89, 211, 327, 67),
                  this.text(P, 106, 245, 17, X, "left", !0, 294));
                let J = (C, S, R) => {
                  (this.box(C, S, R, 76, 14, D),
                    _.forEach((B, L) =>
                      this.text(
                        B,
                        M ? 396 : 216,
                        S + 38 + (L - (_.length - 1) / 2) * 21,
                        14,
                        "white",
                        M ? "right" : "center",
                      ),
                    ));
                };
                if (M) {
                  (J(70, 297, 346), this.box(16, 382, 372, 109));
                  let C = V.match(/.{1,21}(?![。，、？！])/gu) || [];
                  (C.forEach((S, R) => this.text(S, 32, 436 + (R - (C.length - 1) / 2) * 29, 15)),
                    k < 2 && this.button(16, 532, 400, 57, "接着聊", () => w(k + 1)));
                } else
                  (this.text("按已有线索回答", 22, 437, 14, q),
                    J(16, 464, 400),
                    this.hit(16, 464, 400, 76, () => w(k, !0)));
                this.button(16, 621, 400, 55, "结束连麦", o.close, "white", q);
              }));
          };
        w(0);
      };
      this.page(() => {
        (this.head("街坊电台   /   " + R0(i.time), "街坊连麦", o.close, 132),
          this.box(15, 91, 402, 81, 16),
          this.icon("shop", 43, 132, 30, D),
          this.text("本次咨询的店铺", 69, 114, 13, q),
          this.text(s.title, 69, 143, 18, X, "left", !0, 221),
          i.sign ||
            this.button(
              302,
              108,
              100,
              45,
              "切换店铺",
              () => o.pickShop("live", () => this.live(e)),
              l1,
              D,
              15,
            ),
          this.text("选一位顾问", 19, 202, 17));
        for (let p = 0; p < 2; p++) {
          let g = 15 + p * 206,
            m = p === e;
          (this.box(g, 222, 196, 151, 16, m ? l1 : "white", m ? D : ""),
            K2(o.ctx, g + 98, this.y + 281, 88, p === 1, p === 0),
            m &&
              (this.box(g + 156, 233, 26, 26, 13, D), this.icon("check", g + 169, 246, 17, "white")),
            this.text(l[p], g + 98, 348, 16, m ? D : X, "center"),
            this.hit(g, 222, 196, 151, () => this.live(p)));
        }
        let h = e
          ? ["先算签约后还剩多少钱，再估这笔钱", "能扛几个冷清月。"]
          : ["隔着马路看，家家都像旺铺。来，", "咱站到你店门口瞧瞧。"];
        this.box(15, 392, 402, 92, 15);
        let f = o.ctx,
          d = 113 + e * 206,
          u = this.y + 393;
        (f.beginPath(),
          f.moveTo(d - 11, u),
          f.lineTo(d, u - 11),
          f.lineTo(d + 11, u),
          (f.fillStyle = "#fffcf2"),
          f.fill(),
          (f.strokeStyle = "#cca67e"),
          (f.lineWidth = 1.5),
          f.stroke(),
          h.forEach((p, g) => this.text(p, 38, 422 + g * 28, 16, X, "left", !1)),
          this.button(
            15,
            506,
            402,
            57,
            "连麦咨询 \xB7 30 分钟 \xB7 " + (r ? "服务费 \xA5200" : "首次免费"),
            c,
          ),
          this.button(15, 581, 196, 51, "听创业案例", () => a(0), v1, r1),
          this.button(221, 581, 196, 51, "返回地图", o.close, "white", q),
          this.text("回答会自动记入这间店的笔记", 216, 662, 14, q, "center", !1));
      });
    };
  }
  visible(e) {
    let o = e.site;
    return [
      o.tree ? "树遮招牌" : "",
      e.side.stop ? "公交站" : "",
      o.rail && e.side.crossing > 10 ? "护栏" : "",
      o.steps ? "三级台阶" : "",
      o.narrow ? "窄面宽" : "",
      o.bikes ? "电动车占道" : "",
      o.odor ? "清运点" : "",
      o.slope ? "上坡" : "",
      o.parking ? "可短停" : "禁停",
    ]
      .filter(Boolean)
      .join(" \xB7 ");
  }
  research() {
    let e = this.p,
      o = e.lot,
      i = e.s,
      s = o.id,
      r = E6(o, this.p.s.time),
      l = y4(i, s),
      a = i3.map((h) => l.find((f) => f.topic === h && f.rating !== "上次挂牌")),
      c = i.market?.shops[o.shop.networkId];
    return (
      c?.history.length &&
        ((r.answers[1] = c.history.slice(0, 3).join(`
`)),
        c.sale &&
          ((r.claim = "店还在营业，转让清单要向原店主核实。"),
          (r.answers[0] = "隔壁说「" + c.name + "还在营业，老板正找人接手。」"))),
      { d: r, reports: a }
    );
  }
  checkItem(e, o = this.research()) {
    let i = this.p,
      s = i.s,
      r = i.lot,
      l = o.reports[e],
      a = i3[e],
      c = c8[e];
    if (l) return l;
    if (!i.pay(c, 0)) return;
    let h = {
      topic: a,
      label: r.title,
      at: s.time - c,
      until: s.time,
      key: a + "/" + r.id,
      body: o.d.answers[e] + (e === 0 ? i.lease.interviewRent() : ""),
    };
    return (i.field.commit(h), h);
  }
  transferCheck() {
    let e = this.research();
    return { checked: !!e.reports[1], minutes: c8[1], read: () => this.checkItem(1, e) };
  }
  budgetSummary(e) {
    let { s: o, lot: i } = this.p,
      s = o.leases[i.id],
      r = d2(s),
      l = y4(o, i.id).some((x) => x.topic === i3[2] && x.rating !== "上次挂牌"),
      a = s?.asked.includes(4)
        ? p2(i).allowed(e)
          ? "租约允许"
          : "租约禁止此品类"
        : "未核实餐饮限制",
      [, , c, h] = D1[e],
      f = M0(o, e),
      d = r ? $1(o) : void 0,
      u = d?.total ?? 0,
      p = o.rent + h + (d?.management ?? 0),
      g = p + 30 * v2(o),
      m = o.time % 1440 >= 1410 ? v2(o) : 0,
      b = f.kit + f.stock + f.decor + (l ? f.repair : 0) + (s?.checked ? f.upgrades : 0),
      y = o.cash - u - m - b - g;
    return [
      g1[e] + " \xB7 自营试算 \xB7 " + a,
      "可用现金 " + G1(o.cash) + " \xB7 暂不扣款",
      "签约实付 " + (r ? G1(u) : "待问齐条款"),
      ...(m ? ["签约跨日生活费和利息 " + G1(m)] : []),
      ...(d?.annual ? ["已含首年租金 " + G1(o.rent * 12)] : []),
      "基础装修 " + (s?.checked ? G1(f.decor) : "待量房"),
      "设备采购 " + G1(f.kit),
      "首批原料 " + G1(f.stock),
      "隐患修缮 " + (l ? G1(f.repair) : "待验设备"),
      "场地整改 " + (s?.checked ? G1(f.upgrades) : "待量房"),
      "月付物业 " + (d ? (d.management ? G1(d.management) : "已含租") : "待问齐条款"),
      (d?.annual ? "另留一个月周转金 " : "一个月周转金 ") + (o.rent ? G1(g) : "待询租"),
      r && s?.checked ? (l ? "预留后结余 " : "未计修缮，暂余 ") + G1(y) : "先补齐面积和租赁条件",
      o.rent
        ? "每单贡献 " + G1(c) + "，覆盖租金和固定开支需 " + Math.ceil(p / (30 * c)) + " 单/天"
        : "周转金含房租、固定开支、生活费和利息",
      ...(s?.checked && f.upgrades ? [d6(e2(o.seed, i.shop.networkId, i.area, o.mapId), e)] : []),
    ].join(`
`);
  }
  review(e = 0) {
    if (e === 2) return this.p.withLoading("正在比较选址和品类", () => this.reviewPage(e));
    this.reviewPage(e);
  }
  reviewPage(e) {
    let o = this.p,
      i = o.s,
      s = o.lot,
      r = i.kind,
      l = y4(i, s.id),
      a = i.sign,
      c = i.rent || Y3(i),
      h = D1.map((E, O) => O).filter((E) => p2(s).allowed(E)),
      f = { ...i, brand: "", brandCost: 0, boost: 1, royalty: 0 },
      d = S0(i, r),
      u = E6(s, this.p.s.time),
      p = M0(i, r),
      g = n6(i.local, Math.floor(i.time / 1440) * 1440 + 420, Math.floor(i.time / 1440) * 1440 + 540),
      m = i.leases[s.id],
      b = m?.initialRent ? m.initialRent - c : 0,
      y =
        e === 2
          ? h.map((E) => ({ name: g1[E], ...S0(f, E) })).sort((E, O) => O.profit - E.profit)
          : [],
      x =
        e === 2
          ? i.folders
              .filter((E) => E.entries.length > 0)
              .map((E) => E.lot)
              .filter((E) => E !== s.id && o.all[E] && i.deals[E]?.[0])
              .slice(0, 2)
              .map((E) => {
                let O = o.all[E],
                  z = { ...f, deals: { ...i.deals } };
                return (
                  r5(z, O),
                  { title: O.title, result: p2(O).allowed(r) ? G1(S0(z, r).profit) : "租约不允许" }
                );
              })
          : [],
      v = () => this.review((e + 1) % 3),
      w = i.cash - p.total - (a ? 0 : $1(i).total),
      k = w < 0,
      M = () => {
        let E = d.sharedBefore,
          O = d.sharedAfter,
          z = O + d.counter;
        this.page(() => {
          (this.head("假设开店   /   " + s.title, "这批客人从哪来", () => this.review(1), 151),
            this.text("仅看重叠商圈的到店消费 \xB7 单 / 天", 22, 98, 14, "#c3e4df"),
            this.box(15, 124, 402, 218),
            this.text("开店前", 31, 155, 15),
            this.text("同行 " + E + " 单", 396, 155, 16, Q1, "right"),
            this.stack(31, 179, 365, 18, [E, d.converted], [Q1, "#e6effd"]),
            this.text("开店后", 31, 235, 15),
            this.text(
              "同行 " + O + "    本店 " + d.counter + "    合计 " + z,
              396,
              235,
              15,
              X,
              "right",
            ),
            this.stack(31, 257, 365, 18, [O, d.counter], [Q1, D]),
            this.text("蓝色为周边同行，绿色为你的新店", 31, 308, 13, q),
            this.box(15, 358, 402, 171),
            T("原本会去同行的订单", d.diverted + " 单", 390),
            T("原本不消费的新增订单", "+" + d.converted + " 单", 436, D),
            T("本店日均到店合计", d.counter + " 单", 485),
            this.text("按步行距离、品类重合度、口碑和吸引力折算。", 25, 555, 13, q),
            this.text("仅估计与本店重合的需求，不代表同行全天营业额。", 25, 580, 13, q),
            this.button(15, 628, 402, 52, "返回原因分析", () => this.review(1)));
        });
      },
      P = () => {
        let E = [
          i.market?.shops[s.shop.networkId]?.history[0] ||
            (u.short ? "上家经营不足半年，房东口述有出入。" : "实际转让记录未见短期倒手。"),
          u.risk || "无额外修缮支出。",
          ...u.notice,
        ];
        o.popup(
          "证据核对",
          s.title +
            " \xB7 " +
            (a ? "已签" : "未签") +
            `
` +
            E.join(`
`) +
            `
现场 \xB7 ` +
            this.visible(s) +
            `
` +
            (i.brand
              ? "加盟首付 " +
                G1(i.brandCost) +
                "，引流变化 " +
                Math.round(100 * (i.boost - 1)) +
                "%，抽成 " +
                Math.round(i.royalty * 100) +
                "%。"
              : "自营方案不计加盟费。") +
            `
` +
            (k
              ? "预算缺口 " + G1(-w) + "，补足资金后才有开业条件。"
              : "扣除开业预算后可用 " + G1(w) + "。"),
        );
      },
      T = (E, O, z, Z = X) => {
        (this.text(E, 31, z, 14, q), this.text(O, 398, z, 15, Z, "right", !0, 232));
      };
    this.page(() => {
      if (
        (this.head(
          "选址复盘   /   " + s.title,
          a ? g1[r] + " \xB7 " + (i.brand || "自营") : "放弃签约 \xB7 假设做" + g1[r],
          o.close,
          160,
        ),
        this.tabs(16, 92, 400, 46, ["经营测算", "原因分析", "换个选择"], e, (E) => this.review(E)),
        e === 0)
      )
        (this.box(15, 150, 402, 151),
          this.text(
            k ? "资金有缺口 \xB7 假设开业后月利" : "按首年租金估算月利",
            32,
            178,
            14,
            k ? r1 : q,
          ),
          this.text(G1(d.profit), 30, 217, 30, d.profit < 0 ? r1 : D),
          this.text(
            d.margin > 0 ? "保本 " + d.threshold + " 单 / 天" : "每单毛利不足，无法保本",
            398,
            217,
            15,
            X,
            "right",
          ),
          this.stack(30, 248, 369, 10, [d.counter, d.delivery], [D, Q1]),
          this.text("日均到店 " + d.counter + " 单", 30, 278, 13, D),
          this.text("外卖 " + d.delivery + " 单", 398, 278, 13, Q1, "right"),
          this.box(15, 314, 402, 209),
          T("店前日均经过", d.pass + " 人次", 340),
          T("每单毛利 \xB7 含外卖折减", "\xA5" + d.margin, 378),
          T("月固定支出", G1(d.fixed), 415),
          T(
            "水电 / 物业 / 分摊",
            G1(d.utilities) + " / " + G1(d.management) + " / " + G1(d.monthly),
            452,
          ),
          T("预留开业款后余额", G1(w), 490, k ? r1 : D),
          this.text(
            "按未来七天折算，装修设备、修缮、转让与加盟按租期分摊。",
            216,
            545,
            12,
            q,
            "center",
          ),
          this.text(
            i.brand && i.venture?.active
              ? "已付加盟项目不重复预留，抽成按参考售价估算。"
              : "开业款仅作预算，未扣除。未计税费及个人生活费。",
            216,
            564,
            12,
            q,
            "center",
          ));
      else if (e === 1)
        [
          [
            "早高峰 \xB7 " + g.label,
            "本侧 " +
              g.n +
              " 人次" +
              (g.opposite === null ? "" : "，对侧 " + g.opposite + " 人次") +
              "。主去向 " +
              g.near,
          ],
          [
            "到店订单来源 \xB7 点此看开店前后  \u203A",
            "约 " +
              d.diverted +
              " 单来自周边分流，" +
              d.converted +
              " 单来自新增消费。" +
              (d.strong ? "主要同行为" + d.strong + "。" : ""),
          ],
          ["房屋与合同", (u.risk || "检查未发现额外修缮") + "，次年月利 " + G1(d.second)],
          [
            "谈判结果",
            "每月谈下 " + G1(b) + "，转让费节省 " + G1((m?.initialFee ?? 0) - $1(i).fee) + "。",
          ],
          [
            "漏查的线索",
            [
              ...i3.filter((O) => !l.some((z) => z.topic === O)),
              ...(l.some((O) => O.street) ? [] : ["两侧客流"]),
              ...(o.has("竞品") ? [] : ["竞品"]),
            ].join("、") || "主要项目都查过了。",
          ],
        ].forEach(([O, z], Z) => {
          let V = 151 + Z * 84;
          (Z === 1 && this.hit(15, V, 402, 77, M),
            this.box(15, V, 402, 77),
            this.text(O, 30, V + 19, 14, D));
          let _ =
              z.length <= 27
                ? z.length
                : Math.max(
                    1,
                    z.slice(0, 27).lastIndexOf("，") + 1,
                    z.slice(0, 27).lastIndexOf("。") + 1,
                  ),
            J = _ < 12 ? 26 : _;
          (this.text(z.slice(0, J), 30, V + 42, 13),
            this.text(z.slice(J), 30, V + 61, 13, X, "left", !0, 370));
        });
      else {
        (this.box(15, 151, 402, 234), this.text("同铺自营 \xB7 月利测算", 31, 177, 16));
        let cur = y.find((z) => z.name === g1[r]),
          E = [...(cur ? [cur] : []), ...y.filter((z) => z !== cur)].slice(0, 4),
          O = Math.max(1, ...E.map((z) => Math.abs(z.profit)));
        (E.forEach((z, Z) => {
          let V = 215 + Z * 44;
          (this.text(z.name, 30, V, 14), this.box(198, V - 12, 1, 24, 0, q));
          let _ = (Math.abs(z.profit) * 91) / O;
          (_ &&
            this.box(z.profit >= 0 ? 199 : 198 - _, V - 6, _, 12, 3, z.profit >= 0 ? D : "#dc8658"),
            this.text(G1(z.profit), 401, V, 14, X, "right"));
        }),
          this.box(15, 399, 402, 169),
          this.text("同品类换铺 \xB7 自营假设", 31, 423, 15),
          x.length || this.text("未询过其他店租金，暂无法横向对比。", 31, 458, 14, q),
          x.forEach((z, Z) => T(z.title, z.result, 454 + Z * 35)),
          this.text(
            d.profit < 0
              ? "单靠降租扭亏需每月少付 " + G1(-d.profit) + (c <= -d.profit ? "，免租也不够。" : "。")
              : "当前订单比保本线多 " + (d.orders - d.threshold) + " 单 / 天。",
            31,
            538,
            13,
            q,
          ));
      }
      (this.button(
        15,
        580,
        195,
        45,
        e === 1 ? "查看隐患与明细" : "查看笔记",
        e === 1 ? P : () => o.notes(0),
        "white",
        D,
      ),
        this.button(220, 580, 197, 45, ["看原因分析", "换个选择", "经营测算"][e], v, U1),
        this.button(15, 636, 402, 49, "再开一局", o.restart));
    });
  }
};

