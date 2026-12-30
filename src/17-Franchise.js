var M4 = (t) =>
    t.decor === "included"
      ? "含基础装修"
      : t.decor === "forced"
        ? "指定施工 " + K(t.decoration) + "/㎡"
        : "自主装修",
  so = (t) => Math.round(100 * t) + "%",
  Franchise = class extends PrepPage {
    showBrand(n, e, o, i, s = 0) {
      let { p: r, s: l } = this,
        a = x5(l, n, e),
        c = c5(l, a),
        h = (d) => this.showBrand(n, e, o, i, d),
        f = () => this.v.active?.brand.id === a.id;
      this.grid((d) => {
        let u = x5(l, n, e);
        if (u.id !== a.id) {
          (this.top(a.name, o),
            this.text("原品牌已停止招商，请回名录核对最新项目。", 216, 220, 15, q, "center"),
            this.footer("返回名录", o, "查看我的方案", i));
          return;
        }
        let p = r3(u, c.written);
        (this.top(a.name + " \xB7 " + g1[n], o),
          this.tabs(15, 82, 402, 43, ["招商", "核验", "谈条件", "合同"], s, h),
          s === 0
            ? this.intro(u, d, h)
            : s === 1
              ? this.evidence(u, d)
              : s === 2
                ? this.bargain(u, d)
                : this.contract(p, c.written, d),
          f()
            ? this.footer("返回品牌", o, "已签 \xB7 管理加盟", () => this.manage(this.v.active, i))
            : s === 0
              ? this.footer(
                  "查合同",
                  () => h(3),
                  "开始核验",
                  () => h(1),
                )
              : s === 1
                ? this.footer(
                    "请顾问看线索",
                    () => this.adviser(u),
                    "带证据谈条件",
                    () => h(2),
                  )
                : s === 2
                  ? this.footer(
                      "继续核验",
                      () => h(1),
                      "查看合同",
                      () => h(3),
                    )
                  : this.footer(
                      "谈条件",
                      () => h(2),
                      p.status === "招商中" ? "核对并付款" : p.status,
                      () => this.checkout(u, i),
                      p.status === "招商中" ? N2 : q,
                    ));
      });
    }
    intro(n, e, o) {
      let { p: i, s } = this;
      this.viewport(137, this.base - 7, 526, e, (r) => {
        (this.box(15, r + 2, 402, 118, 16, U1),
          L0(i.ctx, n.name, 76, this.y + r + 61, 91),
          this.text(n.name, 140, r + 29, 21, "white"),
          this.text(n.channel + " \xB7 " + n.agent, 140, r + 60, 14, "#ffe8bb", "left", !0, 261),
          this.text(n.status + "   /   加盟费 " + K(n.fee), 140, r + 89, 15, "#bff2d4"),
          this.box(15, r + 132, 402, 139),
          this.text("招商原话", 31, r + 157, 15, r1),
          this.paragraph("\u201C" + n.pitch + "\u201D", 31, r + 187, 363, 15),
          this.box(15, r + 282, 402, 166),
          this.pair(r + 307, "总部要求", n.area + "㎡ 起 \xB7 面宽 " + n.width + " 米"),
          this.pair(r + 342, "施工方式", M4(n)),
          this.pair(r + 377, "合同期限", n.term + " 年 \xB7 限 " + n.city),
          this.text("承诺支持", 30, r + 413, 14, q),
          this.text(n.support, 399, r + 413, 14, X, "right", !0, 289),
          this.button(15, r + 463, 193, 43, "索取完整报价", () => o(3), v1, r1),
          this.button(218, r + 463, 199, 43, "问" + n.agent, () => this.questions(n), l1, D));
      });
    }
    questions(n) {
      let e = c5(this.s, n),
        o = (i, s) => [
          i,
          () => {
            this.p.pay(10, 0) &&
              (e.chats.unshift(i + " \xB7 " + s),
              this.p.popup(
                n.agent + "的答复",
                s +
                  `
这是口头答复，签约前可以要求写入补充协议。`,
                ["继续问", () => this.questions(n)],
              ));
          },
        ];
      this.p.popup(
        "联系" + n.agent,
        "每个问题用时 10 分钟。你可以再查原始单据。",
        o(
          "这笔钱包含什么",
          n.trap === 1
            ? "三万就能签，后面设备、场地的款项到交付再说。"
            : "首付里有授权和培训，设备和第一批原料另算。" + M4(n) + "。",
        ),
        o(
          "经营数据能保证吗",
          n.trap === 2 || n.trap === 4
            ? "样板店成绩摆在那儿，照着做就行。"
            : "不同位置、促销和人员安排差别很大，不能保流水。",
        ),
        o(
          "保护哪些门店",
          n.trap === 6
            ? "您放心，方圆一公里都是您的市场。"
            : "按店址周边 " + n.radius + " 米，保护" + n.scope + "。",
        ),
        o("能退多少钱", n.trap === 12 ? "没合适的铺面可以找我申请全退。" : n.refund + "。"),
        o(
          "帮忙带店收钱吗",
          n.trap === 8 ? "说好了全程免费扶持，您先把名额定了。" : n.support + "。",
        ),
        ["查看聊天记录", () => this.chat(n)],
      );
    }
    chat(n) {
      let e = c5(this.s, n).chats;
      this.p.popup(
        "招商聊天记录",
        e.length
          ? e.join(`

`)
          : "还没有提问或谈判记录。",
      );
    }
    evidence(n, e) {
      let { s: o } = this,
        i = U5.filter((s, r) => C2(o, y5(o, n, r))).length;
      this.viewport(138, this.base - 7, 461, e, (s) => {
        (this.text(
          "已核验 " + i + " / " + U5.length + "   \xB7   已查记录可免费重看",
          21,
          s + 20,
          14,
          q,
        ),
          U5.forEach((r, l) => {
            let a = 15 + 205 * (l % 2),
              c = s + 44 + 83 * Math.floor(l / 2),
              h = C2(o, y5(o, n, l));
            (this.box(a, c, 196, 74, 13, h ? l1 : "white", h ? "#82ac8c" : ""),
              this.text(r, a + 14, c + 23, 16, h ? D : X),
              this.icon(h ? "book" : "arrow", a + 171, c + 24, 18, D),
              this.text(
                h ? A1(h.at) + " \xB7 已查" : $2(...I3[l]),
                a + 14,
                c + 51,
                14,
                q,
                "left",
                !1,
                171,
              ),
              this.hit(a, c, 196, 74, () => this.inspect(n, l, h)));
          }));
      });
    }
    inspect(n, e, o) {
      let { s: i, p: s } = this,
        r = () => {
          let c = Bt(i, n, e);
          if (!c) return s.toast("余额不足，未扣款", "warn");
          (i.sign &&
            s.field.commit({
              label: n.name,
              topic: "加盟考察",
              key: c.key,
              at: c.at - I3[e][0],
              until: c.at,
              body:
                U5[e] +
                `
` +
                c.detail,
            }),
            this.inspect(n, e, c));
        };
      if (!o) return r();
      let l = c5(i, n),
        a = [];
      if (e === 3)
        for (let c of [0, 1]) {
          let h = C2(i, w4(i, n, c)),
            f = v8(i, c);
          a.push([
            (c ? "核对工资单" : "不预约回访") +
              (h ? " \xB7 已查" : c ? " \xB7 30分钟" : " \xB7 次日午市"),
            () => {
              let d = () => {
                let u = Yt(i, n, c);
                if (!u) return s.toast("余额不足或项目已变更，未扣款", "warn");
                let p = [];
                (!c &&
                  !C2(i, y5(i, n, 4)) &&
                  p.push(["私访老店 \xB7 " + $2(...I3[4]), () => this.inspect(n, 4)]),
                  c &&
                    D0(n).unpaid &&
                    p.push([
                      "按时薪折算顶班成本",
                      () =>
                        w2(
                          "替班时薪",
                          20,
                          "每小时 1～999 元",
                          1,
                          999,
                          (g) =>
                            s.popup(
                              "雇人替班",
                              u.detail +
                                `

每天按 ` +
                                D0(n).unpaid +
                                " 工时 \xD7 " +
                                K(g) +
                                "，需 " +
                                K(g * D0(n).unpaid) +
                                `。
仅作人力对照，未雇人或扣款。`,
                            ),
                          "amount",
                        ),
                    ]),
                  s.popup(
                    u.title,
                    (c ? u.detail : k4(i, n)) +
                      `

` +
                      A1(u.at) +
                      " \xB7 已记入筹备手账",
                    ...p,
                  ));
              };
              !h && !c
                ? s.popup(
                    "不预约回访 \xB7 " + n.name,
                    "次日 " +
                      A1(f.at) +
                      ` 到店，观察一小时。
含等待 ` +
                      $2(f.minutes, f.fee) +
                      "，另计期间日常开销。",
                    ["确认回访", d],
                  )
                : d();
            },
          ]);
        }
      (e === 5 && a.push(["按份算原料差价", () => this.gap(n)]),
        l.challenged.includes(e) ||
          a.push([
            "向招商对质 \xB7 15 分钟",
            () => {
              let c = Ht(i, n, e);
              if (!c) return s.toast("未完成对质，请核对余额", "warn");
              s.popup(
                n.agent + "回复",
                c +
                  `
已记入聊天记录。可到「谈条件」争取书面让步。`,
              );
            },
          ]),
        a.push(["重新核验 \xB7 " + $2(...I3[e]), r]),
        s.popup(
          U5[e] + " \xB7 " + n.name,
          o.detail +
            (e === 4 && k4(i, n)
              ? `

` + k4(i, n)
              : "") +
            `

` +
            A1(o.at) +
            " \xB7 " +
            L1(o.city).title +
            " \xB7 " +
            K(o.cost),
          ...a,
        ));
    }
    gap(n) {
      let { p: e } = this;
      n = this.v.active?.brand.id === n.id ? this.v.active.brand : r3(n, c5(this.s, n).written);
      let o = 30,
        i = 0,
        s = () => {
          let r = $t(n, i || 1, o),
            l = i
              ? "按每天 " +
                i +
                " 份 \xD7 " +
                o +
                ` 天
每月` +
                (r.total >= 0 ? "多付 " : "少付 ") +
                K(Math.abs(r.total))
              : "请填自己的假设单量。";
          e.popup(
            "原料差价 \xB7 " + n.name,
            "加盟费 " +
              K(n.fee) +
              ` \xB7 同配方标准份
批发 ` +
              K(r.base) +
              " / 总部 " +
              K(r.contract) +
              `
每份` +
              (r.unit >= 0 ? "贵 " : "便宜 ") +
              K(Math.abs(r.unit)) +
              `

` +
              l +
              `
只算用料，不含起订、运费和损耗。`,
            [
              "自填日售份数",
              () =>
                w2(
                  "每天卖多少份",
                  i || 100,
                  "1～9999 份",
                  1,
                  9999,
                  (a) => {
                    ((i = a), s());
                  },
                  "orders",
                ),
            ],
            [
              "营业天数 \xB7 " + o + " 天",
              () =>
                w2(
                  "每月营业天数",
                  o,
                  "1～31 天",
                  1,
                  31,
                  (a) => {
                    ((o = a), s());
                  },
                  "amount",
                ),
            ],
          );
        };
      s();
    }
    adviser(n) {
      let e = [];
      for (let o of [5, 3, 4, 6]) {
        let i = C2(this.s, y5(this.s, n, o));
        if (
          ((!i || o === 3 || o === 5) &&
            e.push([
              U5[o] + (i ? " \xB7 重看" : " \xB7 " + $2(...I3[o])),
              () => this.inspect(n, o, i),
            ]),
          e.length >= 2)
        )
          break;
      }
      this.p.popup("顾问连麦 \xB7 " + n.name, Gt(this.s, n), ...e);
    }
    bargain(n, e) {
      let { s: o, p: i } = this,
        s = c5(o, n),
        r = r3(n, s.written),
        l = b8.map((a, c) => ({ label: a, i: c })).filter((a) => g8(n, a.i));
      this.viewport(137, this.base - 5, 115 + 67 * l.length, e, (a) => {
        (this.text("每项 20 分钟  \xB7  书面同意 " + s.written.length + " 项", 21, a + 23, 15),
          this.button(306, a + 5, 109, 36, "聊天记录", () => this.chat(n), l1, D, 13),
          this.paragraph(
            "核验后可拿记录对质。只有写进补充协议的条件才会改变付款和履约规则。",
            22,
            a + 64,
            386,
            14,
            q,
          ),
          l.forEach(({ label: c, i: h }, f) => {
            let d = a + 109 + f * 67,
              u = s.written.includes(h),
              p = s.refused.includes(h);
            (this.box(15, d, 402, 60, 12, u ? l1 : "white"),
              this.text(c, 29, d + 18, 15),
              this.text(B6[h], 29, d + 42, 13, q, "left", !1, 252),
              this.button(
                287,
                d + 10,
                117,
                39,
                u ? "已写入" : p ? "暂未同意" : "提出要求",
                () => {
                  if (u) return i.toast("已列入书面条款", "ok");
                  if (p) return i.toast("拿新材料对质后可以再谈");
                  if (this.v.active?.brand.id === n.id) return i.toast("已签约，条款已锁定");
                  if (n.status !== "招商中") return i.toast("当前未开放招商");
                  let g = Wt(o, n, h);
                  if (!g) return i.toast("无法谈判，请检查余额", "warn");
                  let m = r3(n, s.written),
                    b = (y) => a3(y, o.sign ? i.lot.area : void 0).total;
                  i.popup(
                    n.agent + "回复",
                    g +
                      (b(m) !== b(r)
                        ? `
合同报价减少 ` +
                          K(b(r) - b(m)) +
                          "。"
                        : ""),
                  );
                },
                u || p ? "white" : D,
                u ? D : p ? q : "white",
                14,
              ));
          }));
      });
    }
    terms(n, e, o) {
      let i = a3(n, o);
      return [
        "签约收款方  " +
          n.subject +
          `
授权地  ` +
          n.city +
          " \xB7 " +
          n.term +
          " 年",
        "签约首款 " +
          K(i.initial) +
          `
加盟费 ` +
          K(n.fee) +
          " \xB7 授权费 " +
          K(n.license) +
          `
保证金 ` +
          K(n.deposit) +
          " \xB7 培训费 " +
          K(n.training) +
          `
设计费 ` +
          K(n.design) +
          " \xB7 系统费 " +
          K(n.system),
        `交付款 \xB7 审铺后支付
指定设备 ` +
          K(n.equipment) +
          " \xB7 首批料 " +
          K(n.materials) +
          `
` +
          M4(n) +
          (n.decor === "forced"
            ? o === void 0
              ? "，定铺后结算"
              : " \xD7 " + o + "㎡ = " + K(i.renovation)
            : ""),
        "开业后管理费 " +
          K(n.monthly) +
          "/月，营业额抽成 " +
          so(n.royalty) +
          "。" +
          (n.supply ? "指定采购，每月最低 " + K(n.minimum) + "。" : "后续可自行进货。") +
          (n.coaching ? "驻店督导另收 " + K(n.coaching) + "。" : ""),
        "保护半径 " +
          n.radius +
          " 米，" +
          n.scope +
          `。不含副牌及外卖专门店。
` +
          (e.includes(8) ? "允许其他品类。" : "菜单统一，未经许可不得加品。") +
          "首次违规罚 \xA51,000，再犯罚 \xA52,000 并解约没收保证金。",
        n.refund + "。原总部停业或授权过期后无法办理退款。",
        `书面补充协议
` +
          (e.map((s) => "\xB7 " + B6[s]).join(`
`) || "暂无。招商口头承诺未列入合同。"),
      ].join(`

`);
    }
    contract(n, e, o) {
      let { p: i, s } = this,
        r = a3(n, s.sign ? i.lot.area : void 0),
        l = this.terms(n, e, s.sign ? i.lot.area : void 0),
        a = l
          .split(
            `
`,
          )
          .reduce((c, h) => c + Math.max(1, Math.ceil(h.length / 23)), 0);
      this.viewport(137, this.base - 6, 145 + a * 22, o, (c) => {
        (this.box(15, c + 2, 402, 94, 15, U1),
          this.text(s.sign ? "本次合计" : "未定铺 \xB7 本次签约首款", 30, c + 25, 14, "#ffd6a0"),
          this.text(K(s.sign ? r.total : r.initial), 30, c + 62, 25, "white"),
          this.text("现有现金 " + K(s.cash), 399, c + 62, 14, "#c8f5da", "right"),
          this.box(15, c + 107, 402, a * 22 + 30));
        let h = c + 132;
        for (let f of l.split(`
`))
          h = f ? this.paragraph(f, 30, h, 369, 15, X) : h + 14;
      });
    }
    checkout(n, e, o) {
      let { p: i, s, v: r } = this,
        l = o?.brand ?? r3(n, c5(s, n).written),
        a = i.lot;
      if (!o && r.active) return i.toast("请先在我的方案里处理现有加盟合同", "warn");
      if (!o && n.status !== "招商中") return i.toast(n.status + "，目前不能签约", "warn");
      if (o && o.city !== s.mapId) return i.toast("仅限" + L1(o.city).title + "的铺位", "warn");
      let c = x8(s, l, a);
      if (c)
        return i.popup(
          "总部审铺",
          c +
            "。" +
            (s.sign
              ? `
实测 ` +
                a.area +
                "㎡，面宽 " +
                a.shop.width.toFixed(1) +
                " 米。"
              : ""),
        );
      let h = a3(l, s.sign ? a.area : void 0),
        f = o?.priorSites?.length ? h.renovation : h.delivery,
        d = (o ? 0 : h.initial) + (s.sign ? f : 0),
        u = qt(s, d, 30),
        p = s.cash - u,
        g = [
          l.name + " \xB7 " + l.subject,
          s.sign
            ? a.title + "  " + a.area + "㎡ \xB7 " + M4(l)
            : "尚未签铺，只授权" + l.city + "。若找不到合格店铺，仍按合同承担损失。",
          o ? "累计已付 " + K(o.paid) : "签约首款 " + K(h.initial) + "，含保证金 " + K(l.deposit),
          o?.priorSites?.length ? "沿用已付设备和首批原料，本次仅结新铺装修。" : "",
          s.sign
            ? "交付款 " + K(f) + "，含装修款 " + K(h.renovation)
            : "定铺另付 " +
              K(h.delivery) +
              (l.decor === "forced" ? "，另加装修 " + K(l.decoration) + "/㎡" : ""),
          l.refund + "。",
          !o && r.dishes.length ? "签约后改用总部品类，主营技术费已含。" : "",
          "手续 30 分钟" +
            (u > d ? "，跨日开支 " + K(u - d) : "") +
            `
本次 ` +
            K(d) +
            "，余 " +
            K(p),
        ];
      i.popup(
        o ? "核对交付尾款" : "核对加盟付款",
        g.filter(Boolean).join(`
`),
        [
          o ? "确认交付" : "确认签约付款",
          () => {
            let m = Ut(s, n, a, !!o);
            if (m) return i.toast(m, "warn");
            (s.sign &&
              i.field.commit({
                topic: "加盟合同",
                label: n.name,
                key: "加盟合同/" + n.id + "/" + s.time,
                at: s.time - 30,
                until: s.time,
                body: g.filter(Boolean).join(`
`),
              }),
              e(),
              i.toast(o ? "已结清交付款" : "已签约，合同已保存", "ok"));
          },
          N2,
        ],
        ["再考虑一下", () => {}],
      );
    }
    manage(n, e) {
      let { p: o, s: i } = this,
        s = n.brand;
      this.grid((r) => {
        this.top("加盟履约 \xB7 " + s.name, e);
        let l = k2(i, n);
        (this.viewport(91, this.base - 6, 528, r, (a) => {
          (this.box(15, a + 1, 402, 137),
            L0(o.ctx, s.name, 62, this.y + a + 48, 72),
            this.text(s.name, 110, a + 29, 20),
            this.text(A1(n.at) + " \xB7 " + s.city + " \xB7 " + s.term + " 年", 110, a + 60, 14, q),
            this.text(
              l ? (n.site?.title ?? "尚未交付") : "原总部停业或授权到期",
              30,
              a + 102,
              15,
              l ? D : r1,
            ),
            this.text("已付 " + K(n.paid), 398, a + 102, 15, X, "right"),
            this.box(15, a + 150, 402, 135),
            this.pair(a + 174, "装修约定", M4(s)),
            this.pair(a + 203, "月采购", s.supply ? "至少 " + K(s.minimum) : "自由采购"),
            this.pair(a + 233, "巡查记录", n.warnings + " 次违规 \xB7 扣款 " + K(n.penalty)),
            this.pair(a + 261, "下次巡查", n.schedule ? A1(n.nextCheck) : "尚未打听"),
            [
              ["招商聊天记录", () => this.chat(s)],
              ["联系加盟商", () => this.group(n)],
              ["总部带店", () => this.coach(n)],
              ["采购与整改", () => this.compliance(n)],
              ["查看签约记录", () => this.log(() => this.manage(n, e), 3)],
              ["脱牌与转让", () => this.exit(n, e)],
            ].forEach(([h, f], d) =>
              this.button(
                15 + 205 * (d % 2),
                a + 302 + 58 * Math.floor(d / 2),
                196,
                46,
                h,
                f,
                d === 5 ? v1 : "white",
                d === 5 ? r1 : D,
              ),
            ),
            this.button(
              15,
              a + 475,
              402,
              44,
              n.violations.length
                ? "未授权 \xB7 " + n.violations.join("、")
                : "查看已签合同与补充协议",
              () => o.popup("已签合同 \xB7 " + s.name, this.terms(s, n.written, n.site?.area)),
              n.violations.length ? v1 : l1,
              n.violations.length ? r1 : D,
            ));
        }),
          this.footer(
            "回到方案",
            e,
            n.site ? "去地图看铺" : i.sign ? "提交审铺与交付" : "去地图选铺",
            () => {
              if (n.site || !i.sign) return o.close();
              this.checkout(s, e, n);
            },
          ));
      });
    }
    group(n) {
      let { p: e, s: o } = this;
      e.popup(
        "加盟商互助群",
        n.group
          ? "已加入。大家可以互通巡查排期，联系愿意接手的同行。"
          : "找其他店主一起核对进货和退费条款。若原合同有退费，联合协商可多退保证金的 10%。",
        n.group
          ? [
              "打听下次巡查 \xB7 30 分钟",
              () => {
                e.pay(30, 0) && ((n.schedule = !0), e.toast("下次巡查 " + A1(n.nextCheck)));
              },
            ]
          : [
              "联络并入群 \xB7 90 分钟",
              () => {
                e.pay(90, 0) &&
                  ((n.group = !0),
                  q1(
                    o,
                    "互助/" + n.brand.id,
                    n.brand.name + " \xB7 加盟商互助群",
                    "已联络老店，可查询巡查排期或协商转让。",
                  ),
                  this.group(n));
              },
            ],
      );
    }
    coach(n) {
      let { s: e, p: o } = this,
        i = n.brand;
      if (n.coached) return o.toast("已预约督导，费用已结清");
      if (!k2(e, n)) return o.toast("总部已停止服务", "warn");
      o.popup(
        "预约带店",
        i.support +
          `
总部答复 \xB7 ` +
          (i.coaching
            ? "驻店另收 " + K(i.coaching)
            : i.strong || i.support.includes("带店")
              ? "合同内带店，不另收费"
              : "仅安排线上答疑") +
          "，对接用时 30 分钟。",
        [
          "确认预约",
          () => {
            o.pay(30, i.coaching) &&
              ((n.coached = !0),
              (n.paid += i.coaching),
              (e.brandCost = n.paid),
              this.receipt(
                q1(
                  e,
                  "带店/" + i.id,
                  i.name + " \xB7 督导预约",
                  i.coaching || i.support.includes("带店") || i.strong
                    ? "已预订驻店名额。"
                    : "仅确认线上支持。",
                  i.coaching,
                ),
              ));
          },
        ],
      );
    }
    compliance(n) {
      let { s: e, p: o } = this,
        i = n.brand;
      if (!k2(e, n)) return o.toast("授权已经失效", "warn");
      let s = [];
      (i.supply &&
        s.push([
          "去菜单采购页进货",
          () => o.workshop.stockTab(1),
        ]),
        n.violations.length &&
          s.push([
            "撤下违规品项并整改",
            () => {
              o.pay(20, 0) &&
                (n.written.includes(8) || (this.v.dishes = [i.k]),
                (n.violations = []),
                o.toast("已撤下未授权品项，已付货款不退"));
            },
          ]),
        o.popup(
          "采购与整改",
          i.supply
            ? "合同要求指定采购。违规会被总部罚款，再犯解约。"
            : "允许自购原料。" +
                (n.written.includes(8) ? "允许自主加品。" : "新增品类仍需总部许可。"),
          ...s,
        ));
    }
    exit(n, e) {
      let { s: o, p: i } = this,
        s = (l) => {
          let a = o0(o, n, l);
          i.popup(
            l ? "转让加盟资格" : "确认脱牌转自营",
            "加盟已付 " +
              K(n.paid) +
              "，本次收回 " +
              K(a) +
              `。
租约不变。停止品牌授权，开业时按自营品类核算技术费。`,
            [
              "确认退出",
              () => {
                y8(o, n, l ? "协商转让" : "脱牌自营", l) &&
                  (e(), i.toast("已退出加盟，收回 " + K(a), "ok"));
              },
              "#a34a32",
            ],
            ["再考虑一下", () => {}],
          );
        },
        r = [["脱牌 \xB7 收回 " + K(o0(o, n)), () => s(!1)]];
      (H6(o, n) && r.push(["转让 \xB7 收回 " + K(o0(o, n, !0)), () => s(!0)]),
        i.popup(
          "退出加盟",
          n.brand.refund +
            `。
` +
            (k2(o, n)
              ? H6(o, n)
                ? "已联系接手人，愿另付加盟和授权费的 35%。"
                : "联络老店后，有退款条款且无处罚记录的合同可尝试转让。"
              : "授权过期或总部停业，无法追回款项。"),
          ...r,
        ));
    }
  };
var S4 = ["同行老板", "设备商", "原料商"],
  w8 = [
    [35, 25],
    [30, 0],
    [25, 0],
  ];
function _t(t, n, e) {
  if (!S4[e]) return;
  let [o, i] = w8[e];
  if (!y2(t, o, i)) return;
  let s = c2(n),
    r = n2(t.seed + n * 19 + t.mapId * 5 + Math.floor(t.time / 10080), 7),
    l = [50, 500, 200][e],
    a = Math.round((0.62 * D1[n][2] + 1) * [1.08, 0.76, 0.95][e] * (96 + r)) / 100,
    c = [
      "按店内上周小票，含零买运费和备料损耗。老板不愿透露进货渠道。",
      "搭配" + s.gear.split("、")[0] + "整套购买才给这个价，按满负荷出品算，未含损耗。",
      "整批起订，需另付冷链或配送费。业务员有提成，报价保留七天。",
    ][e],
    h = q1(
      t,
      K5(t, n, 3 + e),
      g1[n] + " \xB7 " + S4[e],
      y1(t.time).split(" ")[0] +
        " \xB7 " +
        S4[e] +
        `口述
` +
        s.items[0] +
        "原料包 \xB7 " +
        l +
        `份/批
每份 ` +
        K(a) +
        " \xB7 每批 " +
        K(Math.round(a * l * 100) / 100) +
        `
` +
        c,
      i,
    );
  return ((h.offer = a), h);
}
var Jt = ["早间 8时", "午间12时", "傍晚18时"],
  k8 = [20, 50, 100];
function M8(t) {
  let n = ["校门口", "住宅巷", "办公区", "景区入口", "镇中心", "车站旁", "古城街口"][
    L1(t.mapId).plan
  ];
  return [t.local?.title ?? "街口", n, "居民区"];
}
function S8(t, n, e, o) {
  let i = k8[o],
    s = n2([480, 720, 1080][e] - t.time, 1440);
  return { asked: i, wait: s, at: t.time + s, minutes: s + i, fee: i * 2, location: M8(t)[n] };
}
function q6(t, n) {
  return _1(t).log.find((e) => e.city === t.mapId && e.key === "试做/" + n && !!e.sale);
}
function Vt(t, n, e, o, i) {
  if (![e, o, i].every((p) => Number.isInteger(p) && p >= 0 && p <= 2)) return;
  let s = S8(t, e, o, i),
    r = q6(t, n),
    l = r?.sale?.price ?? n0(t, n, !1).price;
  if (!y2(t, s.minutes, s.fee)) return;
  let a = c2(n),
    c = a.period.includes(["早", "午", "晚"][o]),
    h =
      e === 0
        ? ["路过的上班族", "午休食客", "下班路人"][o]
        : e === 2
          ? "附近住户"
          : ["学生和家长", "附近住户", "园区职员", "游客", "镇上居民", "旅客", "逛街游客"][
              L1(t.mapId).plan
            ],
    f = Math.min(
      0.96,
      (c ? 0.67 : 0.45) * [1, 1.09, 0.94][e] * Math.sqrt((N6(t, n, s.at) * n0(t, n, !1).price) / l),
    ),
    d = 0;
  for (let p = 0; p < s.asked; p++) {
    let g = Math.sin((s.at + 1) * 0.071 + p * 71 + e * 11 + n * 3 + t.seed) * 43758.5453;
    g - Math.floor(g) < f && d++;
  }
  let u = q1(
    t,
    K5(t, n, 6),
    g1[n] + " \xB7 街访问卷",
    s.location +
      " \xB7 " +
      y1(s.at).split(" ")[0] +
      " " +
      f1(s.at) +
      `
以` +
      h +
      "为主 \xB7 访问" +
      s.asked +
      `人
` +
      a.items[0] +
      " 每份" +
      K(l) +
      "，" +
      d +
      `人表示愿买。
问卷未收款。

` +
      (r?.sale
        ? "另一次本地试卖 \xB7 " +
          y1(r.at).split(" ")[0] +
          `
备` +
          r.sale.count +
          "份，实际付款" +
          r.sale.sold +
          "份。两批人不同。"
        : "可结合本地行情和街访问卷核对需求。"),
    s.fee,
  );
  return ((u.poll = { asked: s.asked, willing: d, price: l }), u);
}
function Zt(t, n) {
  let e = (f) => C2(t, K5(t, n, f)),
    o = e(0)?.report,
    i = e(1)?.report,
    s = e(6)?.poll,
    r = q6(t, n)?.sale,
    l = [];
  if (o?.local && o.national) {
    let f = (d) => Math.sign(d[2] - d[1]);
    l.push(
      f(o.local) !== f(o.national)
        ? "全国和本地搜索走势不同。附近同行的收款也有变化吗？"
        : "本地最近一期有" + o.local[2] + "次搜索。哪一时段能看到有人掏钱？",
    );
  } else l.push("先查本地行情。全国都在看，你这条街也有人搜吗？");
  i &&
    l.push(
      i.suspicious
        ? "平台有重复晒图。去门店看看午市取餐和排队情况。"
        : "平台用券占" + i.coupons + "%。满减里店家承担多少？",
    );
  let a = e(3)?.offer,
    c = e(4)?.offer,
    h = e(5)?.offer;
  return (
    a &&
      c &&
      l.push(
        "老板和设备商每份相差" + K(Math.abs(a - c)) + "，满负荷、零买和损耗算在同一口径了吗？",
      ),
    h
      ? (!a || !c) &&
        l.push(
          "整批价每份" + K(h) + "。再问" + (a ? "设备商" : "同行老板") + "，小批进货也是这个价吗？",
        )
      : l.push("还缺" + c2(n).stock.split("、")[0] + "等原料的报价。找原料商问起订量和运费。"),
    s
      ? l.push(
          s.asked +
            "人里" +
            s.willing +
            "人愿付" +
            K(s.price) +
            "。" +
            (r
              ? (r.price !== s.price ? "试卖定价不同。" : "") +
                "实际卖了" +
                r.sold +
                "份，客群和时段一致吗？"
              : "问卷只反映购买意愿。"),
        )
      : r && l.push("试卖收款" + r.sold + "份，换个时段问问路人愿付多少。"),
    l.join(`

`)
  );
}
