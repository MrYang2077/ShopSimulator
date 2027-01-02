var Workshop = class extends PrepPage {
  constructor() {
    super(...arguments);
    this.editor = new FitEditor(this.p);
    this.menu = new PantryPage(this.p);
    this.crew = new TeamPage(this.p);
    this.report = () => K8(this.s, this.p.lot);
    this.teamTab = (e) => this.crew.open(this.open, () => this.report().site, e);
    this.stockTab = (e) => this.menu.open(this.open, this.report().capacity, e);
    this.design = () => this.editor.open(this.open, this.report().kinds);
    this.rename = () => {
      let { s: e, p: o } = this;
      if (this.v.active) return o.kitchen.license();
      V3(
        "给小店起名",
        r0(e),
        (i) => {
          let s = i.trim().slice(0, 12);
          if (!s) return o.toast("请填写店名", "warn");
          ((h3(e, o.lot).name = s), o.store(), (o.dirty = !0), o.toast("店名已保存", "ok"));
        },
        "name",
      );
    };
    this.open = () => {
      if (!this.s.sign) return this.p.close();
      openShopScene(this);
    };
    this.wait = (e) => {
      let { p: o, s: i } = this,
        s = (r) => {
          if (r <= i.time) return;
          let l = be(i, r);
          o.popup(
            "推进筹备时间",
            l +
              `
推进期间照常扣款、消耗保质期${canPlanOpening(i) ? "，活动预售也会计时" : ""}。`,
            [
              "确认快进",
              () => {
                if (s5(i, r - i.time).total > i.cash) return this.cash();
                o.pay(r - i.time, 0) && (this.open(), o.toast("已推进到 " + A1(i.time), "ok"));
              },
            ],
            ["再等等", () => {}],
          );
        };
      if (e > i.time) return s(e);
      o.popup(
        "安排时间",
        canPlanOpening(i) ? "可在施工、办证、到货和到岗期间同时处理其他事。" : "可在施工、到货和到岗期间同时处理其他事。",
        ...[60, 360, 1440, 4320].map((r) => [
          r < 1440 ? r / 60 + " 小时" : r / 1440 + " 天",
          () => s(i.time + r),
        ]),
      );
    };
    this.cash = () => {
      let { p: e, s: o } = this,
        i = o.relief,
        s = [
          ["合同与应付", () => this.contracts()],
          ["创业借款与还款", () => e.bank()],
          ["卖掉自购设备", this.resale],
          ["查看创业账本", e.wallet],
        ];
      (!i &&
        o.difficulty < 2 &&
        s.push([
          "申请免息周转金",
          () =>
            e.popup(
              "银行周转金",
              "一次可借 10 万元，按 36 期免息等额还款，最后一期结清零头。每期 30 天。",
              [
                "确认借款",
                () => {
                  o.relief ||
                    ((o.cash += 1e5),
                    (o.relief = { at: o.time, principal: 1e5, repaid: 0 }),
                    e.toast("免息周转金已到账", "ok"));
                },
              ],
            ),
        ]),
        s.push(
          o.ops?.active ? ["挂牌转让",()=>openStoreManageHub(this,2)] : ["退租结算", e.due.release],
          [
            "申请破产",
            () =>
              e.popup(
                "结束本局？",
                "破产后无法在这一局继续经营。已装修的资产和未还债务会留在结算记录中。",
                [
                  "确认破产",
                  () => {
                    if (o.ops) o.ops.active=false;
                    o.done="破产"; e.store(); this.bankrupt();
                  },
                  "#a54223",
                ],
                ["继续筹备", () => {}],
              ),
          ],
        ),
        e.popup(
          o.ops?.active?"经营资金":"筹备资金",
          "现金 " +
            K(o.cash) +
            " \xB7 已付工资 " +
            K(o.payroll || 0) +
            `
普通借款 ` +
            K(o.debt) +
            " \xB7 未结货款 " +
            K(X2(o)) +
            (i
              ? `
免息借款剩余 ` + K(i.principal - i.repaid)
              : "") +
            `
预售需退本金 ` +
            K(U2(o)),
          ...s,
        ));
    };
    this.bankrupt = () => {
      let e = this.s;
      this.p.show(
        "创业结束 \xB7 破产",
        r0(e) +
          `
剩余现金 ` +
          K(e.cash) +
          " \xB7 累计装修投入 " +
          K(e.room?.spent ?? 0) +
          `
借款余额 ` +
          K(e.debt + (e.relief ? e.relief.principal - e.relief.repaid : 0)) +
          " \xB7 未结货款 " +
          K(X2(e)) +
          `
预售未退本金 ` +
          K(U2(e)) +
          `
本局创业已结束。`,
        ["再开一局", this.p.restart],
        ["回到主菜单", this.p.title],
      );
    };
    this.resale = () => {
      let { p: e, s: o } = this,
        i = o.room;
      if (o.ops?.phase==="open") return e.toast("请在打烊后转卖设备","warn");
      if (h5(o)) return e.toast("施工中的物件暂时不能卖", "warn");
      let s = Object.entries(i.owned)
        .filter(([r, l]) => l >= 1 && !["wall", "water", "power", "door"].includes(r))
        .map(([r]) => {
          let l = Math.round(l2(r)[3] * 0.45);
          return [
            l2(r)[0] + " \xB7 " + K(l),
            () =>
              e.popup(
                "转卖" + l2(r)[0],
                "优先转卖闲置设备。若正在使用，会从布局中移除，缺少必备设施将影响开业。",
                [
                  "确认转卖",
                  () => {
                    if (o.ops?.phase==="open" || o.room!==i || h5(o) || i.owned[r] < 1) return;
                    (i.owned[r]--, (o.cash += l));
                    let a = i.owned[r] + (i.reused[r] || 0) + (V6(o).includes(r) ? 1 : 0);
                    for (let c of [i.built, i.draft])
                      if (c && O0(c)[r] > a) {
                        let h = c.pieces.findIndex((f) => f.id === r);
                        h >= 0 && c.pieces.splice(h, 1);
                      }
                    e.opsLive?.reset();
                    (q1(o, "施工/回收", "转卖" + l2(r)[0], "二手回收 " + K(l), -l),
                      e.toast("已收款 " + K(l), "ok"));
                  },
                ],
              ),
          ];
        });
      if (!s.length) return e.toast("暂无可转卖的自购设备");
      e.popup("转卖设备", "仅转卖自购物件，按购价的 45% 回收。", ...s);
    };
    this.resolve = (e) => {
      if (!this.v.dishes.length) return this.p.menu();
      if (e.includes("租约已到期")) return this.p.due.release();
      if (/审铺|加盟合同|停业|到期|违规/.test(e)) return this.p.kitchen.license();
      if (!canPlanOpening(this.s) && /证照|营业登记|许可|验收/.test(e)) return this.teamTab(2);
      if (e.includes("完工后核发经营许可")) return h5(this.s) ? this.wait(this.s.room.until) : this.design();
      if (e.includes("总部验收需要完工并上架餐品")) {
        let rep = this.report();
        return !rep.site.built ? (h5(this.s) ? this.wait(this.s.room.until) : this.design()) : this.stockTab(0);
      }
      if (/不匹配|制作人员、设备与食材/.test(e)) return openShopHub(this, 0);
      if (/活动|预售/.test(e)) return canPlanOpening(this.s) ? this.teamTab(3) : openShopHub(this, 1);
      if (/证照|营业登记|许可|验收/.test(e)) return this.teamTab(2);
      if (e.includes("技术费")) return openShopHub(this, 1);
      if (/上班|制作人员|厨师|手艺/.test(e)) return this.teamTab(1);
      if (/上架|菜单|售罄|租约限制/.test(e) && !e.includes("功率")) return this.stockTab(0);
      if (/缺|到货|在路上/.test(e) && !e.includes("空间")) return this.stockTab(1);
      if (h5(this.s)) return this.wait(this.s.room.until);
      this.design();
    };
    this.inspect = () => {
      let { p: e, s: o } = this;
      this.grid((i) => {
        let s = this.report(),
          r = s.blocked,
          l = s.warnings;
        (this.top("开业检查", this.open),
          this.box(15, 84, 402, 132, 14, r.length ? v1 : l1),
          this.text(
            r.length ? "还有 " + r.length + " 项需要处理" : "可以挂牌开业了",
            30,
            110,
            20,
            r.length ? r1 : D,
          ),
          this.text(
            s.menu.ready +
              " 款备料齐  \xB7  " +
              s.staff.people.length +
              " 人排班  \xB7  " +
              s.site.seats +
              " 个座位",
            30,
            140,
            15,
            X,
          ),
          this.text(
            s.staff.permit + "  \xB7  " + (o.brand || "自营") + "  \xB7  现金 " + K(o.cash),
            30,
            164,
            14,
            q,
          ),
          this.text("开业技术费 " + K(s.tech.total) + " · 扣后余额 " + K(o.cash - s.tech.total),
              30, 191, 14, o.cash < s.tech.total ? r1 : D, "left", true, 371),
            this.viewport(227, this.base - 7, r.length * 60 + l.length * 51 + 83, i, (a) => {
            r.forEach((h, f) => {
              let d = a + f * 60;
              (this.box(15, d, 400, 53, 12, "white"),
                this.text(h, 29, d + 27, 15, r1, "left", !0, 339),
                this.icon("arrow", 391, d + 27, 18, r1),
                this.hit(15, d, 400, 54, () => this.resolve(h)));
            });
            let c = a + r.length * 60 + 23;
            (this.text("经营提醒 \xB7 由你决定是否调整", 19, c, 15, D),
              l.forEach((h, f) => {
                let d = c + 23 + f * 51;
                (this.box(15, d, 400, 44, 10, "#f8e5c9"),
                  this.text(h, 29, d + 22, 14, q, "left", !1, 371),
                  this.hit(15, d, 400, 44, () => e.popup("开业提醒", h)));
              }),
              l.length || this.text("没有额外提醒", 22, c + 47, 14, q));
          }),
          this.footer(
            "回到店内",
            this.open,
            r.length ? "处理第一项" : "正式开业",
            () => {
              if (r.length) return this.resolve(r[0]);
              e.popup(
                "准备好开业了吗？",
                r0(o) +
                  " \xB7 " +
                  e.lot.title +
                  `
当前现金 ` + K(o.cash) +
                  "\n开业技术费 " + K(s.tech.total) + " · 扣后余额 " + K(o.cash - s.tech.total) +
                  "\n" + s.tech.items.map(({k}) => g1[k] + " " + techLabel(o, k)).join("、") +
                  `
` +
                  (l.length
                    ? "仍有 " +
                      l.length +
                      ` 条经营提醒。
`
                    : "") +
                  "剪彩后即可正式开门迎客，同时永久保留此刻的开业筹备账单。",
                [
                  "确认剪彩",
                  () => {
                    if (!pe(o, e.lot)) return e.toast("开业条件有变，请重新检查", "warn");
                    e.audio?.cue("launch", .38);
                    this.celebrate();
                    e.toast("开业大吉！点下方「正式开门迎客」开始经营", "ok");
                  },
                  N2,
                ],
                ["继续筹备", () => {}],
              );
            },
            r.length ? D : N2,
          ));
      });
    };
    this.celebrate = () => {
      let { p: e, s: o } = this,
        i = o.openingRecord;
      if (!i || !o.room?.built) return;
      let s = o.room.built;
      this.page(() => {
        let r = e.ctx;
        this.head(y1(i.at) + "  " + f1(i.at), "开业大吉", this.open, 102);
        let l = this.base - 315;
        (this.box(13, 82, 406, l + 76, 17, "white"),
          this.box(19, 88, 394, 49, 10, "#a94329", "#6f3620"),
          this.text(i.name, 216, 113, 23, "#fff3c1", "center", !0, 360),
          shopOpeningPicture(r, o, e.lot, s, {
            left: 19,
            top: 141 + this.y,
            width: 394,
            height: l,
          }));
        let a = l + 151;
        this.text(i.layout, 216, a + 19, 14, q, "center", !0, 395);
        let h = (i.people.includes("老板") ? i.people : ["老板", ...i.people]).slice(0, 9),
          f = Math.min(74, 368 / h.length),
          d = a + 83;
        this.box(14, a + 39, 404, 127, 15, "#ffdda0", "#dca367");
        for (let p = 0; p < 44; p++) {
          let g = 28 + ((p * 137) % 370),
            m = a + 46 + ((p * 61) % 107);
          this.box(g, m, 4 + (p % 3), 5, 1, [D, "#e76838", "#f9a831", "#fffbe2"][p % 4]);
        }
        h.forEach((p, g) => {
          let m = 216 + (g - (h.length - 1) / 2) * f;
          (K2(r, m, d + this.y, f * 0.92, g % 2 === 1, g % 3 === 0),
            this.text(p, m, d + 47, 12, U1, "center", !0, f - 2));
        });
        let u = d + 28;
        (this.box(12, u, 408, 9, 3, "#b62e1c"), this.box(14, u, 405, 3, 1, "#ef6240"));
        for (let p = 0; p < 10; p++) {
          let g = (p * Math.PI) / 5;
          this.box(
            209 + Math.cos(g) * 10,
            u - 2 + Math.sin(g) * 9,
            14,
            14,
            7,
            p % 2 ? "#dc3d27" : "#f47241",
            "#9a321c",
          );
        }
        (this.box(209, u - 3, 14, 14, 7, "#ffe393"),
          this.text(
            "筹备 " +
              Math.floor(i.elapsed / 1440) +
              " 天 " +
              Math.floor((i.elapsed % 1440) / 60) +
              " 小时 \xB7 余 " +
              K(i.cash),
            216,
            a + 149,
            15,
            X,
            "center",
          ),
          isOperating(o)
            ? this.footer("回到店内", this.open, "查看筹备账单", () => this.bill(0), D)
            : this.footer(
                "筹备账单",
                () => this.bill(0),
                "正式开门迎客",
                () => {
                  if (enterOperations(e)) {
                    this.open();
                    e.toast("第 1 天开张准备就绪！核对菜单与排班后，点下方横幅即可开门营业", "ok");
                  }
                },
                N2,
              ));
      });
    };
    this.bill = (e) => {
      let { p: o, s: i } = this,
        s = i.openingRecord;
      this.grid((r) => {
        (this.top("开业账单", this.celebrate),
          this.tabs(
            15,
            82,
            402,
            43,
            s.inventory && s.contracts
              ? ["筹备收支", "合同应付", "人手设备", "开业交接"]
              : ["筹备收支", "开业交接"],
            e,
            this.bill,
          ),
          this.box(15, 139, 402, 111, 14, U1),
          this.text("现金 " + K(s.cash), 32, 168, 22, "white"),
          this.text("待还 " + K(s.owing), 400, 168, 15, "#ffe2b0", "right"),
          this.text("初始 " + K(i.capital) + "  \xB7  筹备净开销 " + K(s.net), 32, 204, 15, "#b9ecd7"),
          this.text(
            "押金 " +
              (s.contracts ? K(s.contracts.withheld) : "¥0") +
              "（已计实付） \xB7 待核销 " +
              K(s.prepaid),
            32,
            229,
            13,
            "#ffe4ba",
          ),
          e
            ? this.cards(
                e === 1 && s.contracts
                  ? s.contracts.cards
                  : e === 2 && s.inventory
                    ? s.inventory.roster
                    : s.summaries,
                262,
                r,
              )
            : this.viewport(262, this.base - 6, s.breakdown.length * 41 + 65, r, (l) => {
                (this.box(15, l + 1, 402, s.breakdown.length * 41 + 9),
                  s.breakdown.forEach(([a, c], h) => {
                    (this.pair(l + 25 + h * 41, a, K(c), c < 0 ? D : X),
                      this.box(31, l + 44 + h * 41, 367, 1, 0, "#e6d8bc"));
                  }),
                  this.text(
                    "开业筹备账单已永久归档，日常营收可在营业日结中查看。",
                    216,
                    l + s.breakdown.length * 41 + 35,
                    14,
                    q,
                    "center",
                  ));
              }),
          this.footer(
            "返回剪彩",
            this.celebrate,
            isOperating(i) ? "回到店内" : "正式开门迎客",
            isOperating(i)
              ? this.open
              : () => {
                  if (enterOperations(o)) {
                    this.open();
                    o.toast("第 1 天开张准备就绪！核对菜单与排班后，点下方横幅即可开门营业", "ok");
                  }
                },
            N2,
          ));
      });
    };
  }
  contracts() {
    if (!this.s.contractRecord) return this.p.toast("暂无租约");
    let e = 0,
      o = r7(this.s);
    this.grid((i) => {
      (this.top("合同与应付", this.open),
        this.tabs(15, 82, 402, 43, ["实付与限制", "押金与应付"], e, (s) => {
          ((e = s), this.resetScroll());
        }),
        e ||
          (this.box(15, 136, 402, 49, 13, l1),
          this.text("租约已付 " + K(o.lease.paid), 29, 161, 14, D, "left", !0, 183),
          this.text("加盟已付 " + K(o.license?.paid ?? 0), 403, 161, 14, D, "right", !0, 183)),
        this.cards(e ? o.cards.slice(2) : o.cards.slice(0, 2), e ? 138 : 196, i),
        this.footer("回到店内", this.open, "资金安排", () => {
          (this.open(), this.cash());
        }));
    });
  }
  cards(e, o, i) {
    let s = this.p.ctx;
    s.font = '14px "Microsoft YaHei",sans-serif';
    let r = e.map(([l, a]) => {
      let c = 0;
      for (let h of a.split(`
`)) {
        let f = "";
        c++;
        for (let d of h) (f && s.measureText(f + d).width > 364 && (c++, (f = "")), (f += d));
      }
      return { title: l, detail: a, h: 61 + c * 22 };
    });
    this.viewport(
      o,
      this.base - 6,
      r.reduce((l, a) => l + a.h, 0),
      i,
      (l) => {
        for (let a of r)
          (this.box(15, l, 402, a.h - 9),
            this.text(a.title, 30, l + 22, 16, D, "left", !0, 365),
            this.paragraph(a.detail, 30, l + 48, 364, 14, q),
            (l += a.h));
      },
    );
  }
};
