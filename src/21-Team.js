var j4 = (t, n) => K(n) + (t.part ? "/时" : "/月"),
  D4 = (t) => t.map((n) => g1[n]).join("、"),
  ve = ["适合站灶和带新人", "能做备料、切配和洗消", "适合接单、收款和打包", "负责上菜、清桌和跑堂"],
  we = ["一", "二", "三", "四", "五", "六", "日"],
  TeamPage = class extends PrepPage {
    constructor() {
      super(...arguments);
      this.job = 0;
      this.part = !1;
      this.food = -1;
      this.detailSchedule = !1;
    }
    open(e, o, i = 0) {
      let s = this.s,
        r = this.p,
        l = s2(s),
        a = r.lot,
        c = e2(a.seed, a.shop.networkId, a.area, a.mapId);
      const tabs = canPlanOpening(s) ? ["招聘", "排班", "证照", "开业活动"] : ["招聘", "排班", "证照"];
      if (i >= tabs.length) i = 0;
      if (i === 1 && learningShop(r)) s.firstRosterSeen = true;
      l.hours = a6(c.open, c.close);
      if (typeof ensureAutoPlan === "function") ensureAutoPlan(s);
      let h = Math.floor(s.time / 1440) % 7,
        f = (p) => this.open(e, o, p),
        d,
        u = "";
      this.grid((p) => {
        let sk = [s.time, s.room?.until, s.room?.built?.pieces?.length, this.v.dishes.length].join();
        (!d || u !== sk) && ((d = typeof o == "function" ? o() : o), (u = sk));
        let g = d;
        (this.top(["小店招人", "一周排班", "证照与验收", "开业活动"][i], e),
          this.tabs(15, 82, 402, 43, tabs, i, f),
          i || this.recruit(g, p, f, e),
          i === 1 &&
            this.schedule(g, p, f, h, (m) => {
              h = m;
            }),
          i === 2 && this.permits(g, p, e, () => f(3)),
          i === 3 && this.campaigns(g, p, e));
      });
    }
    kinds(e) {
      return e.kinds.length ? e.kinds : this.v.dishes;
    }
    wait(e) {
      let { p: o, s: i } = this,
        s = e - i.time;
      if (i.ops?.phase==="open") return o.toast("营业中请回店等待","info");
      s <= 0 || (o.pay(s, 0) && o.toast("已到 " + A1(i.time), "ok"));
    }
    recruit(e, o, i, s) {
      let { p: r, s: l } = this,
        a = s2(l),
        c = M3(l),
        h = b0(l, e),
        f = this.kinds(e);
      f.includes(this.food) || (this.food = f[0] ?? l.kind);
      if (!f.length) {
        this.box(15, 143, 402, 172, 15, "white");
        shopChibi(r.ctx, 82, this.y + 282, 116, { id: 1, role: 0, face: 1 }, 180);
        this.text("想招什么样的帮手？", 155, 181, 18, X);
        this.text("选好经营品类，就能按岗位找人。", 155, 217, 14, q);
        this.text("饮品店还可以安排收银兼服务。", 155, 245, 14, q);
        this.button(15, 330, 402, 44, "去选品", r.menu, D, "white");
        this.footer("回到店内", s, "查看排班", () => i(1));
        return;
      }
      const jobs = positionList(l, this.food);
      if (!jobs.some(([id]) => id === this.job)) this.job = 0;
      let d = B9(l, this.job, this.part, this.food),
        u = d.inbox;
      (this.tabs(
        15,
        134,
        402,
        36,
        jobs.map((j) => j[1]),
        jobs.findIndex((j) => j[0] === this.job),
        (m) => {
          ((this.job = jobs[m][0]), this.resetScroll());
        },
      ),
        this.tabs(15, 177, 187, 34, ["全职", "兼职"], +this.part, (m) => {
          ((this.part = !!m), this.resetScroll());
        }),
        this.job < 2 && f.length > 1
          ? this.button(
              211,
              177,
              206,
              34,
              g1[this.food] + " \xB7 换手艺",
              () =>
                r.popup(
                  "挑选手艺",
                  "按制作手艺找人",
                  ...f.map((m) => [
                    g1[m],
                    () => {
                      ((this.food = m), this.resetScroll());
                    },
                  ]),
                ),
              l1,
              D,
              14,
            )
          : this.text(
              counterOnly(f)
                ? "收银和服务可由一人兼任"
                : this.job < 2
                  ? g1[this.food] + " \xB7 到岗计薪"
                  : "到岗计薪",
              402,
              194,
              14,
              D,
              "right",
              !0,
              185,
            ));
      let p = l6(l),
        g = a.members.filter((m) => m.leaveAt && m.leaveAt <= l.time).length;
      (this.viewport(
        219,
        this.base - 10,
        185 + p.length * 90 + (u.length ? u.length * 116 : 136) + c.length * 85,
        o,
        (m) => {
          (this.text(
            "已到岗 " + h.hired + " 人 \xB7 月薪 " + K(h.monthly),
            18,
            m + 17,
            13,
            q,
            "left",
            !0,
            225,
          ),
            this.text(A1(d.until) + " 换一批", 409, m + 17, 12, q, "right"),
            (m += 38));
          for (let b of p)
            (this.box(15, m, 402, 81, 12, v1),
              this.text(
                "已预约 \xB7 " + g1[b] + " · " + makerName(b),
                30,
                m + 23,
                16,
                X,
                "left",
                !0,
                222,
              ),
              this.text(
                "预约金已付  \xB7  月薪 " + K(this.v.skills[b].retainer),
                30,
                m + 52,
                13,
                q,
              ),
              this.button(278, m + 18, 123, 43, "通知到岗", () =>
                r.popup(
                  "预约" + makerName(b) + "到岗",
                  g1[b] +
                    " \xB7 月薪 " +
                    K(this.v.skills[b].retainer) +
                    `。
对接 30 分钟，完成后即开始计薪。`,
                  [
                    "确认到岗",
                    () => {
                      if (!l6(l).includes(b) || !r.pay(30, 0)) return;
                      let y = W9(l, b);
                      y && this.joined(y);
                    },
                  ],
                ),
              ),
              (m += 90));
          u.length ||
            (this.box(15, m, 402, 108),
            this.text("这批求职者都已联系过", 216, m + 35, 17, X, "center"),
            this.text("可切换用工方式、岗位或等待名单更新", 216, m + 73, 14, q, "center"),
            (m += 120));
          for (let b of u)
            (this.box(15, m, 402, 107),
              K2(r.ctx, 59, this.y + m + 49, 65, !!(b.face & 1), b.face > 1),
              this.text(
                b.name + " \xB7 " + dutyName(this.s, b),
                104,
                m + 23,
                16,
                X,
                "left",
                !0,
                178,
              ),
              this.text(j4(b, b.ask), 400, m + 23, 15, D, "right"),
              this.text(
                (b.part ? "兼职" : "全职") +
                  " \xB7 " +
                  b.years +
                  " 年经验 \xB7 " +
                  (b.wait ? l3(b.wait) + "后" : "可立即") +
                  "到岗",
                104,
                m + 49,
                13,
                q,
                "left",
                !1,
                297,
              ),
              this.text(dutyText(l, b), 104, m + 80, 14, X, "left", !0, 167),
              this.button(
                278,
                m + 61,
                125,
                36,
                b.attempts ? "再次谈薪" : "查看与谈薪",
                () => this.salary(b),
                l1,
                D,
                14,
              ),
              this.hit(15, m, 260, 104, () => this.salary(b)),
              (m += 116));
          (this.text(
            "当前团队 \xB7 " + c.length + " 人" + (g ? "  /  已离职 " + g + " 人" : ""),
            21,
            m + 17,
            16,
          ),
            (m += 39));
          for (let b of c) {
            (this.box(15, m, 402, 76),
              K2(r.ctx, 54, this.y + m + 38, 54, !!(b.face & 1), b.face > 1),
              this.text(
                b.name + " \xB7 " + dutyName(this.s, b),
                94,
                m + 24,
                16,
                X,
                "left",
                !0,
                191,
              ));
            let y = b.id
              ? X5(b, l.time)
                ? b.leaveAt
                  ? "已提离职"
                  : j4(b, b.pay) +
                    (!b.part && a4(b, a.hours) > b.pay ? " · 预计月薪 " + K(a4(b, a.hours)) + "（含加班）" : "")
                : A1(b.at) + " 到岗"
              : "不计工资";
            (this.text(y, 94, m + 51, 14, b.leaveAt ? r1 : q),
              this.button(
                292,
                m + 17,
                109,
                41,
                b.id ? "管理" : "安排顶岗",
                () => this.employee(b, e),
                l1,
                D,
                14,
              ),
              (m += 85));
          }
        },
      ),
        this.footer("回到店内", s, "去排班", () => i(1)));
    }
    joined(e) {
      this.p.audio?.cue("hire");
      const replanned = typeof ensureAutoPlan === "function" && ensureAutoPlan(this.s);
      (q1(
        this.s,
        "招聘/" + e.id,
        e.name + " \xB7 " + dutyName(this.s, e),
        j4(e, e.pay) + "，" + A1(e.at) + " 到岗。",
      ),
        this.p.toast(
          e.name + " 已录用 \xB7 " + A1(e.at) + " 到岗" + (replanned ? "（已自动重排班表）" : ""),
          "ok",
        ));
    }
    salary(e) {
      let { p: o, s: i } = this,
        s = s2(i),
        r = (a) => {
          if (
            !Object.values(s.candidates ?? {}).some(
              (h) => h.inbox.includes(e) && h.until > i.time + 15,
            )
          )
            return o.toast("简历已过期或剩余时间不足", "warn");
          if (!o.pay(15, 0)) return;
          let c = q9(i, e, a);
          c
            ? this.joined(c)
            : o.toast(
                e.attempts > 1 ? "对方已接受其他工作" : "对方觉得薪资偏低，还可再谈一次",
                "warn",
              );
        },
        l = () =>
          w2(
            e.name + " \xB7 " + (e.part ? "时薪" : "月薪"),
            e.ask,
            "填写工资报价，对方同意即录用。",
            1,
            e.part ? 500 : 5e4,
            (a) => {
              i === o.s && (r(a), o.store(), (o.dirty = !0));
            },
          );
      o.popup(
        e.name + " \xB7 " + dutyName(this.s, e),
        (e.part ? "兼职" : "全职") +
          "，" +
          e.years +
          " 年经验。" +
          dutyText(i, e) +
          "。" +
          `
要求 ` +
          j4(e, e.ask) +
          "，" +
          (e.wait ? l3(e.wait) + "后" : "立即") +
          `到岗。
每轮沟通 15 分钟，谈妥即录用。` +
          (e.attempts ? "还能再谈一次。" : ""),
        ["按期望录用", () => r(e.ask)],
        ["另报工资", l],
      );
    }
    employee(e, o) {
      let { p: i, s } = this,
        r = s2(s);
      if (!e.id) {
        const [ws, we2] = shopWorkWindow(r);
        return i.popup(
          "店长排班模式",
          "店长可制作选定品类，兼顾收款和服务且不领工资。切换模式后将自动重排全周班表。",
          [
            "店长主力（全程顶岗）",
            () => {
              r.autoModeUser = true;
              autoWeek(s, ws, we2, "lead");
              i.toast("已设为店长主力并自动重排全周", "ok");
            },
          ],
          [
            "店长补缺（缺人时顶上）",
            () => {
              r.autoModeUser = true;
              r.owner.autoReserve = true;
              autoWeek(s, ws, we2, "cover");
              i.toast("已设为店长补缺并自动重排全周", "ok");
            },
          ],
          [
            "店长休息（全交员工）",
            () => {
              r.autoModeUser = true;
              delete e.autoReserve;
              autoWeek(s, ws, we2, "off");
              i.toast("已设为店长休息并自动重排全周", "ok");
            },
          ],
        );
      }
      let l = this.kinds(o).filter((c) => !e.skills.includes(c)),
        a = [["安排兼岗 · " + frontLabels[frontDuties(s, e)], () => changeDuties(this, e)]];
      (X5(e, s.time) &&
        l.length &&
        a.push([
          "专项培训",
          () =>
            i.popup(
              "安排培训",
              "每项用时 2 小时，培训费 \xA5260。完成后可负责该品类。",
              ...l.map((c) => [
                g1[c],
                () => {
                  if (e.skills.includes(c) || (e.leaveAt && e.leaveAt <= s.time + 120))
                    return i.toast("培训条件已变化", "warn");
                  i.pay(120, 260) &&
                    (e.skills.push(c),
                    typeof ensureAutoPlan === "function" && ensureAutoPlan(s),
                    q1(
                      s,
                      "培训/" + e.id + "/" + c,
                      e.name + " \xB7 " + g1[c] + "培训",
                      "已完成专项培训。",
                      260,
                    ),
                    i.toast("已学会制作" + g1[c], "ok"));
                },
              ]),
            ),
        ]),
        X5(e, s.time) || a.push(["等待到岗", () => this.wait(e.at)]),
        a.push([
          "调岗",
          () =>
            i.popup(
              "调整岗位",
              "保留已有技能和原定工资。",
              ...positionList(s, e.skills[0] ?? s.kind).map(([h, c]) => [
                c,
                () => {
                  if (h === 0 && !e.skills.length) return i.toast("请先完成专项培训", "warn");
                  e.role = h;
                  e.frontDuties = counterOnly(shopKinds(s)) || h >= 2 ? 3 : 0;
                  const replanned = typeof ensureAutoPlan === "function" && ensureAutoPlan(s);
                  i.toast(e.name + " 调至" + c + (replanned ? "（已自动重排）" : ""));
                },
              ]),
            ),
        ]),
        a.push([
          "解除聘用",
          () => {
            let c = X5(e, s.time) && !e.part ? Math.ceil(e.pay / 30) : 0;
            i.popup(
              "确认解除聘用",
              e.name + " 将离开，已计工资不退。交接 15 分钟，另付补偿 " + K(c) + "。",
              [
                "确认解聘",
                () => {
                  !r.members.includes(e) ||
                    !i.pay(15, c) ||
                    ((r.members = r.members.filter((h) => h !== e)),
                    typeof ensureAutoPlan === "function" && ensureAutoPlan(s),
                    q1(s, "解聘/" + e.id, e.name + " \xB7 解聘", "已办理离职。", c),
                    i.toast("已解除聘用，班表已自动调整"));
                },
                "#a34a32",
              ],
            );
          },
          "#a34a32",
        ]),
        i.popup(
          e.name + " \xB7 " + dutyName(this.s, e),
          A1(e.at) +
            " 到岗 \xB7 " +
            j4(e, e.pay) +
            `
本周 ` +
            t3(e, r.hours) +
            " 小时，预计月薪 " +
            K(a4(e, r.hours)) +
            `。
` +
            (e.skills.length ? "能做 " + D4(e.skills) : "尚未掌握专项技术。") +
            (e.leaveAt
              ? `
计划于 ` +
                A1(e.leaveAt) +
                " 离职，减少工时可挽留。"
              : ""),
          ...a,
        ));
    }
    schedule(e, o, i, s, r) {
      drawHourly(this, e, o, i, s, r);
    }
    permits(e, o, i, s) {
      let { s: r, p: l } = this,
        a = s2(r),
        c = this.v.active,
        h = b0(r, e),
        f = c6(r, e),
        d = h.permit === "已核发",
        u = f && a.permit.readyAt > r.time,
        p = () => {
          if (!r.sign || !this.kinds(e).length) return l.toast("请先签约并确定经营品类", "warn");
          if (d) return l.toast("经营许可已核发", "ok");
          if (r.ops?.phase==="open") return l.toast("请打烊后办理增补","warn");
          if (u) return this.wait(a.permit.readyAt);
          if (f) return l.toast("完工并留出操作空间后自动核发");
          let y = a.permit ? 100 : 300;
          l.popup(
            "联办证照",
            l.lot.title +
              `
申报 ` +
              D4(this.kinds(e)) +
              `
办理 90 分钟，费用 ` +
              K(y) +
              `。
材料审核 6 小时，装修完成并通行后核发经营许可。`,
            [
              "确认提交",
              () => {
                l.pay(90, y) &&
                  U9(r, e) &&
                  (q1(
                    r,
                    "证照/" + r.time,
                    "联办证照",
                    D4(this.kinds(e)) + " \xB7 " + A1(a.permit.readyAt) + " 材料审核完成。",
                    y,
                  ),
                  l.toast("已提交，审核期间可继续其他筹备", "ok"));
              },
            ],
          );
        },
        g = h6(r, e),
        m = g === "总部开业验收中",
        b = () => {
          if (c) {
            if (r.ops?.phase==="open") return l.toast("请打烊后办理验收");
            if (!k2(r, c)) return l.toast("总部无法联系或授权已失效", "warn");
            if (m) return this.wait(a.approval.readyAt);
            if (g !== "待提交总部开业验收") return l.toast(g || "已通过总部验收");
            l.pay(30, 0) &&
              Y9(r, e) &&
              (q1(
                r,
                "验收/" + r.time,
                "总部开业验收",
                c.brand.name + " \xB7 " + A1(a.approval.readyAt) + " 反馈结果。",
              ),
              l.toast("已提交总部，等待验收", "ok"));
          }
        };
      (this.viewport(137, this.base - 7, 477, o, (y) => {
        (this.box(15, y + 2, 402, 151, 13, "#fffdf6", "#b89569"),
          this.box(22, y + 9, 388, 137, 10, "#fff8de", "#d6ba91"),
          this.text("餐饮经营许可", 39, y + 41, 21, X),
          this.text(l.lot.title, 39, y + 76, 15, q, "left", !0, 234),
          this.text(
            "登记范围  " +
              (a.permit?.scope.map((x) => ["饮品甜品", "早餐轻食", "主食快餐"][x]).join("、") ||
                "尚未登记"),
            39,
            y + 113,
            13,
            X,
            "left",
            !0,
            350,
          ),
          this.box(302, y + 28, 85, 56, 6, d ? "#f8e5d4" : "#eadac2", d ? r1 : q),
          this.text(
            d ? "已核发" : u ? "审核中" : f ? "待完工" : "待申报",
            344,
            y + 56,
            17,
            d ? r1 : q,
            "center",
          ),
          this.box(15, y + 168, 402, 134),
          this.text(h.permit, 30, y + 193, 17, d ? D : X),
          this.text(
            u
              ? A1(a.permit.readyAt) + " 完成审核"
              : f
                ? e.built
                  ? "登记与许可已齐全"
                  : "完工并留出操作空间后核发"
                : "可在施工期间提交材料",
            30,
            y + 223,
            14,
            q,
          ),
          this.button(
            29,
            y + 247,
            373,
            41,
            u ? "等待审核" : f ? "查看办理状态" : a.permit ? "增补经营范围" : "办理证照",
            p,
            f && !u ? l1 : D,
            f && !u ? D : "white",
          ),
          this.box(15, y + 316, 402, 147, 13, c ? "white" : l1),
          this.text(c ? c.brand.name + " \xB7 总部验收" : "自营门店", 30, y + 342, 17),
          c
            ? (this.text(
                m ? A1(a.approval.readyAt) + " 反馈结果" : g || "已通过验收",
                30,
                y + 372,
                14,
                q,
              ),
              this.button(
                29,
                y + 401,
                373,
                44,
                m ? "等待验收" : g ? "提交验收" : "验收已通过",
                b,
                g ? D : l1,
                g ? "white" : D,
              ))
            : this.paragraph(
                "无需加盟验收。开业前再核对设备是否能正常出品，备货和排班是否够用。",
                30,
                y + 383,
                351,
                15,
                q,
              ));
      }),
        canPlanOpening(r) ? this.footer("回到店内", i, "选开业活动", s) : this.footer("回到店内",i,"查看菜单",()=>l.workshop.stockTab(0)));
    }
    campaigns(e, o, i) {
      if (!canPlanOpening(this.s)) return;
      let { p: s, s: r } = this,
        l = s2(r),
        a = Math.min(132, Math.max(113, Math.floor((this.base - 7 - 137 - 40) / 4)));
      (this.viewport(137, this.base - 7, 40 + a * 4, o, (c) => {
        (this.text("活动都可不选  \xB7  已安排 " + l.promos.length + " 项", 21, c + 20, 15, q),
          k3.forEach((h, f) => {
            let d = c + 40 + a * f,
              u = l.promos.includes(f),
              p = f === 3 && u && l.presale.until <= r.time;
            (this.box(15, d, 402, a - 8, 14, u ? l1 : "white"),
              this.box(29, d + 15, 39, 39, 12, u ? "white" : v1),
              this.icon(["heart", "shop", "star", "coin"][f], 49, d + 34, 25, u ? D : r1),
              this.text(h.name, 80, d + 23, 16),
              this.text(
                f === 3 && u ? "已收 " + K(U2(r)) : $2(h.minutes, h.fee),
                80,
                d + 47,
                13,
                q,
              ),
              this.button(
                277,
                d + 14,
                124,
                42,
                u
                  ? f === 3
                    ? "办理退款"
                    : "取消活动"
                  : f === 3 && l.presale
                    ? "已退款"
                    : "安排活动",
                () => this.choose(e, f),
                u ? v1 : D,
                u ? r1 : "white",
                14,
              ));
            let g =
              u && f === 3
                ? "待核销 " +
                  K(p5(r)) +
                  "，" +
                  (p ? "已逾期，开业前需退还本金。" : "请于 " + A1(l.presale.until) + " 前开业。")
                : h.detail;
            this.paragraph(g, 30, d + (a < 120 ? 71 : 78), 361, 14, p ? r1 : q);
          }));
      }),
        this.footer("回到店内", i, "活动明细", () => {
          let c = l.promos.map((h) => k3[h].name + " \xB7 " + K(k3[h].fee));
          if (!c.length) return s.toast("未安排活动也能开业");
          s.popup(
            "开业活动明细",
            c.join(`
`) +
              (p5(r)
                ? `

预售已收 ` +
                  K(U2(r)) +
                  "，消费时抵扣 " +
                  K(p5(r)) +
                  "。券可叠加门店折扣。"
                : ""),
          );
        }));
    }
    choose(e, o) {
      let { s: i, p: s } = this,
        r = s2(i),
        l = k3[o],
        a = r.promos.includes(o);
      if (!i.sign) return s.toast("请先签约铺面", "warn");
      if (a) {
        let h = o === 3 ? U2(i) : 0;
        return s.popup(
          "取消" + l.name,
          o === 3 ? "立即扣回实收 " + K(h) + "，本次筹备不能再预售。" : "已付费用不退。",
          [
            "确认取消",
            () => {
              G9(i, o)
                ? (q1(
                    i,
                    "取消活动/" + o,
                    "取消" + l.name,
                    h ? "已退还预售款。" : "已取消活动。",
                    h,
                  ),
                  s.toast("已取消活动"))
                : s.toast("现金不足，无法完成退款", "warn");
            },
            "#a34a32",
          ],
        );
      }
      if (o === 3 && r.presale) return s.toast("本次筹备已经办理过退款");
      let c = G7(i, e);
      s.popup(
        l.name,
        l.detail +
          `
` +
          $2(l.minutes, l.fee) +
          (o === 3
            ? `
已有 ` +
              c +
              " 张预约，实收 " +
              K(c * 29) +
              "，面值 " +
              K(c * 50) +
              "。可叠加门店折扣。"
            : ""),
        [
          "确认安排",
          () => {
            canPlanOpening(i) && s.pay(l.minutes, l.fee) &&
              $9(i, e, o) &&
              (q1(
                i,
                "活动/" + o,
                l.name,
                l.detail + (o === 3 ? "售出 " + c + " 张。" : ""),
                o === 3 ? -U2(i) : l.fee,
              ),
              s.toast(o === 3 ? "预售到账 " + K(U2(i)) : "开业活动已安排", "ok"));
          },
        ],
      );
    }
  };
