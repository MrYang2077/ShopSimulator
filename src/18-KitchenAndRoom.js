var Kitchen = class extends PrepPage {
  constructor() {
    super(...arguments);
    this.franchise = new Franchise(this.p);
    this.open = () =>
      this.s.sign
        ? this.v.dishes.length
          ? this.plan()
          : this.catalog(0)
        : this.p.toast("先签下铺面，再选经营品类", "warn");
    this.license = () => {
      let e = this.v.active;
      e ? this.franchise.manage(e, this.p.workshop.open) : this.open();
    };
    this.ledger = (e) => this.log(e);
    this.plan = () => {
      if (!this.s.sign) return this.open();
      let e = 1,
        o = 0,
        i = [0, 0, 0],
        { p: s, s: r, v: l } = this,
        a = l.active,
        c = D1[r.kind]?.[1] ?? 0,
        h = () => this.catalog(c),
        f = () => {
          a && this.franchise.manage(a, this.plan);
        };
      this.grid((d) => {
        if (
          (this.top(l.service ? serviceName(l.service)+" · 开店方案" : "我的开店方案", r.sign ? s.workshop.open : s.close),
          this.tabs(15, 82, 402, 44, ["餐饮选品", "我的方案", "筹备手账"], e, (u) => {
            if (!u) return h();
            ((i[e] = d), (e = u), this.resetScroll(i[u]));
          }),
          e === 2)
        )
          this.logContent(
            d,
            o,
            (u) => {
              ((o = u), this.resetScroll());
            },
            134,
          );
        else {
          let u = a ? 255 : 167;
          this.viewport(138, this.base - 5, u + l.dishes.length * 80 + 162, d, (p) => {
            (this.box(15, p + 1, 402, 150, 15, U1),
              this.text(
                r.sign ? s.lot.title : "尚未租铺 \xB7 " + L1(r.mapId).title,
                31,
                p + 25,
                14,
                "#ffe3b2",
              ),
              this.text(
                a
                  ? a.brand.name + " \xB7 加盟"
                  : l.dishes.length
                    ? (l.service==="buffet"?buffetTypes[buffetType(r)].name:l.service?serviceName(l.service):g1[r.kind]) + " \xB7 自营"
                    : "还没确定做什么",
                31,
                p + 60,
                22,
                "white",
                "left",
                !0,
                293,
              ),
              a
                ? L0(s.ctx, a.brand.name, 363, this.y + p + 50, 71)
                : l.dishes.length && R5(s.ctx, g1[r.kind], c, 363, this.y + p + 51, 73),
              this.text(
                a
                  ? "加盟实付 " + K(a.paid) + "   \xB7   " + (a.site ? "已定铺" : "未交付")
                  : l.service==="buffet" ? K(diningRate(r))+" / 位 · 可配菜品、饮料和甜品" : l.service ? K(diningRate(r))+" / 桌 · 按上架餐品配套餐" : "已选 " + l.dishes.length + " 个品类  \xB7  可多品类组合经营",
                31,
                p + 98,
                15,
                "#b7f0d2",
              ),
              this.text(
                "当前现金 " + K(r.cash) + "   \xB7   " + l.log.length + " 笔筹备记录",
                31,
                p + 126,
                14,
                "#ffe3b2",
              ),
              a &&
                (this.box(15, p + 162, 402, 76, 12, v1),
                this.text(
                  k2(r, a)
                    ? a.site
                      ? "加盟合同与履约"
                      : a.city !== r.mapId
                        ? "授权地在" + L1(a.city).title
                        : r.sign
                          ? "已租铺 \xB7 待总部审铺交付"
                          : "待选铺 \xB7 交付前需总部审核"
                    : "原总部停业或合同到期",
                  29,
                  p + 184,
                  16,
                ),
                this.text(
                  a.violations.length
                    ? "有 " + a.violations.length + " 项未获授权的变更"
                    : "审铺、采购、巡查和解约",
                  29,
                  p + 212,
                  13,
                  q,
                ),
                this.icon("arrow", 390, p + 200, 22, r1),
                this.hit(15, p + 162, 402, 76, f)),
              l.dishes.forEach((m, b) => {
                let y = p + u + b * 80,
                  x = !r.sign || p2(s.lot).allowed(m);
                (this.box(15, y, 402, 72),
                  R5(s.ctx, g1[m], D1[m][1], 54, this.y + y + 36, 62),
                  this.text(g1[m] + (b ? "" : " \xB7 主营"), 96, y + 23, 16),
                  this.text(
                    x ? techLabel(r, m) : "租约受限",
                    96,
                    y + 50,
                    14,
                    x ? q : r1,
                    "left",
                    true,
                    145,
                  ),
                  this.button(
                    246,
                    y + 14,
                    85,
                    42,
                    "详情",
                    () => this.product(m, 0, 0, this.plan),
                    l1,
                    D,
                  ),
                  this.button(336, y + 14, 68, 42, "调整", () => this.modify(m, b), "white", X));
              }));
            let g = p + u + l.dishes.length * 80;
            if(l.service) this.button(15,g,195,43,l.service==="buffet"?"＋ 自助加品":"＋ 酒席加品",()=>diningExtras(this));
            (this.button(l.service?220:15, g, l.service?197:402, 43, l.service?"查看大店模式":"＋ 继续选品", l.service?()=>largeDiningPage(this):h, "white", D),
              this.text(canPlanOpening(r)?"技术费按上架品类结算，确认剪彩时一次扣款。":"加品后请核对装修设备、人员和食材。", 18, g + 73, 14, q),
              this.button(
                15,
                g + 94,
                402,
                42,
                "筹备时间表",
                () => openShopTimeline(s.workshop, this.plan),
                l1,
                D,
              ));
          });
        }
        this.footer(
          "回到街区",
          () => focusShopDistrict(s),
          l.dishes.length ? "开业筹备" : a ? "管理加盟" : "去选品",
          l.dishes.length ? s.workshop.open : a ? f : h,
        );
      });
    };
  }
  revisit(e) {
    let o = e.split("/");
    if (o[0] === "核验") {
      let [i, s] = o[1].split("-").map(Number);
      if (D1[i] && s >= 0 && s < E0(i)) {
        let r = x5(this.s, i, s);
        return [
          [
            r.id === o[1] ? "回到品牌核验" : "查看现用招牌",
            () =>
              this.franchise.showBrand(
                i,
                s,
                () => this.product(i, 2, 0),
                this.plan,
                r.id === o[1] ? 1 : 0,
              ),
          ],
        ];
      }
    }
    if (["市场", "学习", "试做", "选品"].includes(o[0])) {
      let i = Number(o[o[0] === "市场" ? 2 : 1]);
      if (D1[i]) return [["回到" + g1[i], () => this.product(i, o[0] === "市场" ? 1 : 0, 0)]];
    }
    return [];
  }
  catalog(e, o = 0) {
    if (!this.s.sign) return this.open();
    let i = this.p,
      s = this.s,
      r = this.v,
      l = s.sign ? p2(i.lot) : void 0;
    this.grid((a) => {
      (this.top("餐饮选品", s.sign ? i.workshop.open : i.close),
        this.tabs(15, 82, 402, 44, ["饮品甜品", "早餐轻食", "主食快餐","大店模式"], e, (u) => u===3 ? largeDiningPage(this) : this.catalog(u)),
        this.box(15, 137, 402, 48, 12, "#ffe4b9", "#dcb47f"),
        this.text(l ? l.rule : L1(s.mapId).title + " · 已签约", 28, 161, 14, X, "left", !0, 376));
      let c = D1.map((u, p) => p).filter((u) => D1[u][1] === e),
        h = Math.max(73, Math.min(96, Math.floor((this.base - 204) / 6)));
      this.viewport(194, this.base - 8, Math.ceil(c.length / 3) * h, a, (u) => {
        c.forEach((p, g) => {
          let m = 15 + (g % 3) * 136,
            b = u + Math.floor(g / 3) * h + 1;
          if (b + h < 194 || b >= this.base) return;
          let y = r.dishes.includes(p),
            x = !l || l.allowed(p);
          (this.box(m, b, 129, h - 7, 13, y ? l1 : x ? "white" : "#e8d9c6", y ? D : ""),
            R5(i.ctx, g1[p], e, m + 64, this.y + b + h * 0.33, Math.min(h * 0.57, 53)),
            this.text(g1[p], m + 64, b + h - 23, 15, x ? X : q, "center"),
            (!x || y) &&
              (this.box(m + 72, b + 3, 54, 19, 7, x ? l1 : v1),
              this.text(
                x ? "已选" : "受限",
                m + 99,
                b + 13,
                11,
                x ? D : r1,
                "center",
              )),
            this.hit(m, b, 129, h - 7, () => this.product(p, 0, a)));
        });
      });
      let f = () => this.catalog(e, a);
      (s.sign && this.button(15, this.base, 115, 44, "退租结算", i.due.release, v1, r1),
        this.button(
          s.sign ? 138 : 15,
          this.base,
          s.sign ? 125 : 190,
          44,
          "筹备手账",
          () => this.log(f),
          "white",
          X,
        ));
      let d = s.sign ? 271 : 214;
      this.button(
        d,
        this.base,
        417 - d,
        44,
        r.dishes.length ? "我的方案" : s.sign ? "回到店内" : "回到地图",
        r.dishes.length ? this.plan : s.sign ? i.workshop.open : i.close,
      );
    }, o);
  }
  product(e, o, i, s) {
    if (!this.s.sign) return this.open();
    let { p: r, s: l, v: a } = this,
      c = c2(e),
      h = D1[e][1],
      f = !l.sign || p2(r.lot).allowed(e),
      d = s ?? (() => this.catalog(h, i)),
      u = (x) => this.product(e, x, i, s),
      p = () => u(o),
      g = 0,
      m = 0,
      b = 1,
      y = 0;
    this.grid((x) => {
      (this.top(g1[e] + " \xB7 " + c.period, d),
        this.tabs(15, 82, 402, 43, ["产品", "查市场", "看加盟"], o, u));
      if (o === 0)
        this.viewport(138, this.base - 6, 469, x, (w) => {
          (this.box(15, w + 1, 402, 156),
            this.box(28, w + 15, 112, 125, 15, "#ffedc9"),
            R5(r.ctx, g1[e], h, 84, w + this.y + 77, 102),
            this.text("代表餐品", 161, w + 25, 13, q),
            this.button(294, w + 8, 111, 31, "全部 " + c.items.length + " 款", () =>
              r.popup(g1[e] + " · 可选餐品", c.items.map((item, slot) =>
                item + "  " + K(menuDefaultPrice(e, slot))).join("\n") + "\n选品后可在菜单调整定价和套餐。"), l1, D, 13),
            c.items.slice(0, 3).forEach((k, M) =>
              this.text(k, 161, w + 55 + M * 33, M ? 16 : 19, M ? X : D, "left", !0, 237),
            ),
            this.box(15, w + 170, 402, 160),
            this.pair(w + 195, "核心技术", c.skill),
            this.pair(w + 231, "必备设备", c.gear),
            this.pair(w + 267, "主要食材", c.stock),
            this.pair(
              w + 303,
              "开业费用", techLabel(l, e),
              D,
            ),
            this.box(15, w + 342, 402, 117, 13, f ? l1 : v1),
            this.text(
              f ? "选品时无需付款" : "该铺租约限制了这一品类",
              30,
              w + 364,
              15,
              f ? D : r1,
            ),
            this.text(
              f ? "剪彩时按上架品类收费，同品类多款只算一次。" : "请核对合同，选择允许经营的品类。",
              30,
              w + 389,
              14,
              q,
              "left",
              false,
              365,
            ),
            this.button(28, w + 407, 176, 39, "费用明细", () => {
              const kinds = Array.from(new Set([...a.dishes, e]));
              const fees = techQuote(l, kinds);
              r.popup("技术费估算", kinds.map(k => g1[k] + " · " + techLabel(l, k)).join("\n") +
                "\n\n全部上架预计 " + K(fees.total) + "。仅在确认剪彩时扣款，同品类只收一次。");
            }, "white", X),
            this.button(214, w + 407, 190, 39, "查本地行情", () => u(1)));
        });
      else if (o === 1)
        if (
          (this.tabs(15, 134, 402, 39, ["看行情", "问行家", "街访问卷"], g, (w) => {
            ((g = w), this.resetScroll());
          }),
          this.text(L1(l.mapId).title + " \xB7 " + g1[e], 20, 200, 15, q, "left", !0, 247),
          this.button(
            285,
            181,
            132,
            36,
            "请顾问追问",
            () => r.popup(g1[e] + " \xB7 顾问追问", Zt(l, e)),
            v1,
            r1,
            14,
          ),
          g === 2)
        ) {
          let w = S8(l, m, b, y),
            k = C2(l, K5(l, e, 6)),
            M = q6(l, e)?.sale;
          this.viewport(225, this.base - 6, 458, x, (P) => {
            (this.box(15, P, 402, 260),
              [M8(l), Jt, k8.map((T) => T + "人")].forEach((T, E) => {
                (this.text(["访问地点", "开访时间", "样本人数"][E], 29, P + 21 + E * 82, 14, q),
                  this.tabs(26, P + 38 + E * 82, 380, 39, T, [m, b, y][E], (O) => {
                    (E ? (E === 1 ? (b = O) : (y = O)) : (m = O), (r.dirty = !0));
                  }));
              }),
              this.text(
                A1(w.at) + " 开始 \xB7 按每份 " + K(M?.price ?? n0(l, e, !1).price) + " 提问",
                24,
                P + 284,
                14,
                X,
              ),
              this.button(
                15,
                P + 304,
                402,
                44,
                "发问卷 \xB7 " + $2(w.minutes, w.fee) + "（含等待）",
                () => {
                  let T = l.time + w.minutes;
                  r.popup(
                    "确认街访",
                    w.location +
                      " \xB7 " +
                      A1(w.at) +
                      ` 开始
预计 ` +
                      A1(T) +
                      ` 完成，含等待。
问卷费用 ` +
                      K(w.fee) +
                      "，另结算期间日常开销。",
                    ["开始访问", () => this.receipt(Vt(l, e, m, b, y), "选品调查")],
                  );
                },
              ),
              k?.poll
                ? (this.box(15, P + 359, 402, 89, 12, l1),
                  this.text(
                    "最近问卷 \xB7 " + k.poll.willing + "/" + k.poll.asked + " 人愿买",
                    29,
                    P + 385,
                    15,
                    D,
                  ),
                  this.text(
                    M
                      ? "最近试卖 \xB7 实付 " + M.sold + " 份，备货 " + M.count + " 份"
                      : "问卷反映购买意愿，实际需求可能不同",
                    29,
                    P + 418,
                    14,
                    q,
                  ),
                  this.button(
                    312,
                    P + 381,
                    91,
                    41,
                    "看记录",
                    () => r.popup(k.title, k.detail),
                    "white",
                    D,
                    14,
                  ))
                : this.text("完成街访问卷后可查看购买意愿。", 21, P + 385, 14, q));
          });
        } else
          this.viewport(225, this.base - 6, 416, x, (w) => {
            for (let k = 0; k < 3; k++) {
              let M = g * 3 + k,
                P = w + 138 * k,
                T = C2(l, K5(l, e, M)),
                E = g ? S4[k] : O6[k][0],
                [O, z] = g ? w8[k] : O6[k].slice(1);
              if (
                (this.box(15, P, 402, 129),
                this.text(E, 29, P + 26, 17),
                this.button(
                  237,
                  P + 9,
                  166,
                  37,
                  (T ? "重查 \xB7 " : "") + $2(O, z),
                  () => {
                    this.receipt(g ? _t(l, e, k) : Nt(l, e, k), "选品调查");
                  },
                  T ? l1 : D,
                  T ? D : "white",
                  13,
                ),
                T)
              ) {
                if (T.report?.local) {
                  let Z = T.report.local,
                    V = Math.max(1, ...Z);
                  (this.text("本地搜索 \xB7 每30天", 29, P + 62, 13, q),
                    Z.forEach((_, J) => {
                      let C = Math.max(2, (22 * _) / V);
                      (this.box(29 + J * 74, P + 115 - C, 64, C, 3, D),
                        this.text(String(_), 61 + J * 74, P + 107 - C, 12, X, "center"));
                    }));
                } else
                  (T.offer !== void 0
                    ? [
                        T.detail.split(`
`)[1],
                        "每份 " + K(T.offer),
                      ]
                    : T.detail
                        .split(
                          `
`,
                        )
                        .slice(1, 3)
                  ).forEach((V, _) => this.text(V, 29, P + 68 + _ * 30, 14, q, "left", !1, 249));
                this.button(
                  286,
                  P + 65,
                  116,
                  44,
                  "查看明细",
                  () =>
                    r.popup(
                      T.title,
                      T.detail +
                        `

` +
                        A1(T.at),
                    ),
                  v1,
                  r1,
                  14,
                );
              } else
                this.paragraph(
                  [
                    "对照全国搜索、本地短视频和开闭店变化。",
                    "拆开满减和补贴，查差评、骑手取餐记录。",
                    "到附近同行店里尝一份，看看顾客点了什么。",
                    "问小批进货价，核对损耗和运费。",
                    "设备商说能省料，问清开机量和附带条件。",
                    "拿同一款产品询价，问清批量和配送条件。",
                  ][M],
                  29,
                  P + 70,
                  366,
                  14,
                  q,
                );
            }
          });
      else
        this.viewport(137, this.base - 6, 40 + E0(e) * 96, x, (w) => {
              this.text("招商方报价  \xB7  点品牌核对合同和其他费用", 20, w + 18, 14, q);
              for (let k = 0; k < E0(e); k++) {
                let M = x5(l, e, k),
                  P = w + 40 + k * 96;
                P + 92 < 137 ||
                  P >= this.base ||
                  (this.box(15, P, 401, 88),
                  L0(r.ctx, M.name, 58, this.y + P + 44, 65),
                  this.text(M.name, 101, P + 23, 17, X, "left", !0, 165),
                  this.text(
                    M.status === "招商中" ? "加盟费 " + K(M.fee) : M.status,
                    399,
                    P + 23,
                    14,
                    r1,
                    "right",
                  ),
                  this.text(M.pitch.replace(/\n/g, " "), 101, P + 49, 13, q, "left", !1, 292),
                  this.text(
                    M.agent +
                      "   \xB7   " +
                      (M.decor === "forced"
                        ? "总部装修"
                        : M.decor === "included"
                          ? "含装修"
                          : "自主装修"),
                    101,
                    P + 70,
                    13,
                    D,
                  ),
                  this.icon("arrow", 394, P + 69, 14, D),
                  this.hit(15, P, 401, 88, () =>
                    this.franchise.showBrand(e, k, () => this.product(e, 2, i), this.plan),
                  ));
              }
            });
      o === 2
        ? this.footer("筹备手账", () => this.log(p), "看我的方案", this.plan)
        : this.footer(
              a.active ? "加入菜单" : a.dishes.includes(e) ? "已选 \xB7 看方案" : a.service==="banquet" ? "加入酒席" : a.service==="buffet" ? "加入自助" : "选自营",
              () => {
                if (!f) return r.toast("租约不允许，可继续考察", "warn");
                if (a.dishes.includes(e)) return this.plan();
                if (a.service) return diningAdd(this,e);
                let w = () => {
                  (a.active &&
                    !a.active.written.includes(8) &&
                    a.active.violations.push("私加" + g1[e]),
                    a.dishes.push(e),
                    j0(l),
                    q1(l, "选品/" + e, "选定" + g1[e], c.items.join("、")),
                    this.plan());
                };
                a.active && !a.active.written.includes(8)
                  ? r.popup(
                      "总部未授权加品",
                      "仍可将" + g1[e] + "加入菜单。巡查发现后会被罚款，重复违规会被解约。",
                      ["仍然加品", w],
                      ["先不加", () => {}],
                    )
                  : w();
              },
              "考察加盟 \xB7 " + E0(e) + " 家",
              () => u(2),
              N2,
            );
    });
  }
  modify(e, o) {
    if(this.s.ops?.phase==="open" && this.v.service)return this.p.toast("请在打烊后调整品类","warn");
    let { p: i, v: s, s: r } = this,
      l = [
        ["查看产品", () => this.product(e, 0, 0)],
      ];
    (o && !s.service &&
      !s.active &&
      l.push([
        "改为主营",
        () => {
          (s.dishes.splice(o, 1), s.dishes.unshift(e), j0(r));
        },
      ]),
      (o || (!s.active && !s.service)) &&
        l.push([
          "移出方案",
          () => {
            (s.dishes.splice(o, 1),
              j0(r),
              s.active &&
                (s.active.violations = s.active.violations.filter((a) => a !== "私加" + g1[e])),
              s.dishes.length || this.open());
          },
        ]),
      i.popup(
        g1[e] + " \xB7 调整",
        c2(e).items.join("、") +
          `
技术费仅按剪彩时上架的品类计算。`,
        ...l,
      ));
  }
};
var N0 = ["暖木小馆", "薄荷花园", "砖巷老店", "奶油轻奢"],
  Y6 = ["前厅", "后厨", "仓库"];
var P8 = ["#e8bd86", "#77b29a", "#be9474"],
  Xt = ["必备", "后厨", "桌椅", "房间", "建材", "装饰"],
  Qt = {
    counter: ["收银台", 1.5, 0.7, 1160],
    pass: ["出餐台", 1.4, 0.65, 720],
    prep: ["操作台", 1.2, 0.7, 690],
    sink: ["水槽", 1.1, 0.65, 560],
    fridge: ["冷藏冷冻柜", 1.2, 0.8, 2650],
    rack: ["货架", 1.2, 0.55, 280],
    table: ["方桌", 0.9, 0.8, 250],
    round: ["圆桌", 1.35, 1.35, 480],
    chair: ["餐椅", 0.5, 0.5, 85, 1],
    bench: ["长椅", 1.4, 0.6, 260, 2],
    booth: ["卡座", 1.7, 0.65, 590, 3],
    stool: ["圆凳", 0.43, 0.43, 58, 1],
    set2: ["双人桌组", 1.85, 0.9, 425, 2],
    set4: ["四人桌组", 1.65, 1.95, 880, 4],
    plant: ["绿植", 0.6, 0.6, 78],
    screen: ["屏风", 1.4, 0.25, 480],
    lamp: ["落地灯", 0.45, 0.45, 190],
    mat: ["迎宾垫", 1.4, 0.75, 68],
    barShort: ["短空吧台", 0.75, 0.7, 230],
    barLong: ["长空吧台", 1.5, 0.7, 420],
    bin: ["垃圾桶", 0.5, 0.5, 55],
    wall: ["隔断", 1, 0.16, 140],
    door: ["内门", 1, 0.16, 350],
    water: ["上下水口", 0.45, 0.35, 150],
    power: ["配电箱", 0.45, 0.35, 220],
  };
function isBareBar(id) { return id === "barShort" || id === "barLong"; }
function l2(t) {
  if (Qt[t]) return Qt[t];
  let n = t.slice(5);
  return /炒灶|烤炉|蒸柜|烤箱|烤肉|双眼灶|排烟|扒炉|冰柜/.test(n)
    ? [n, 1.25, 0.8, 3100]
    : /封口|磨豆|打蛋|调料|搅拌|榨汁|封膜/.test(n)
      ? [n, 0.65, 0.6, 950]
      : [n, 1, 0.7, 1860];
}
var i0 = (t) => Math.round(t * 10) / 10,
  I8 = () => ({ pieces: [], zones: {}, style: 0 });
function T3(t) {
  let n = t.shop,
    e = n.shape.map((l) => l[0]),
    o = n.shape.map((l) => l[1]),
    i = Math.max(...e),
    s = Math.max(...o),
    r = ([l, a]) => [i - l, s - a];
  if (n.duplex) {
    const w=i-Math.min(...e),h=s-Math.min(...o),x=w+1.8,end=w+x,a=h/2-1,b=h/2+1;
    return {poly:[[0,0],[w,0],[w,a],[x,a],[x,0],[end,0],[end,h],[x,h],[x,b],[w,b],[w,h],[0,h]],
      doors:n.doors.map(r),w:end,h,area:t.area,stair:{w,x,a,b}};
  }
  return {
    poly: n.shape.map(r),
    doors: n.doors.map(r),
    w: i - Math.min(...e),
    h: s - Math.min(...o),
    area: t.area,
  };
}
function z5(t, n, e) {
  let o = !1;
  for (let i = 0, s = t.length - 1; i < t.length; s = i++) {
    let [r, l] = t[i],
      [a, c] = t[s];
    l > e != c > e && n < ((a - r) * (e - l)) / (c - l) + r && (o = !o);
  }
  return o;
}
function A2(t) {
  let [, n, e] = l2(t.id);
  return t.turn % 2 ? [e, t.length ?? n] : [t.length ?? n, e];
}
function $6(t, n, e, o = 0) {
  let [i, s] = A2(t);
  return Math.abs(n - t.x) < i / 2 + o && Math.abs(e - t.y) < s / 2 + o;
}
var ro = (t, n, e = 0) => {
  let [o, i] = A2(t),
    [s, r] = A2(n);
  return (
    Math.abs(t.x - n.x) < (o + s) / 2 + e - 1e-6 && Math.abs(t.y - n.y) < (i + r) / 2 + e - 1e-6
  );
};
function Y5(t, n, e) {
  return t.zones[Math.floor(n * 2) + "," + Math.floor(e * 2)] || 0;
}
function C8(t, n, e, o, i) {
  let s = 0;
  for (
    let r = Math.max(0, Math.floor(2 * Math.min(o[0], i[0])));
    r <= Math.min(2 * (t.w+(t.left||0)), Math.floor(2 * Math.max(o[0], i[0])));
    r++
  )
    for (
      let l = Math.max(0, Math.floor(2 * Math.min(o[1], i[1])));
      l <= Math.min(2 * t.h, Math.floor(2 * Math.max(o[1], i[1])));
      l++
    ) {
      if (!z5(t.poly, (r + 0.5) / 2, (l + 0.5) / 2)) continue;
      let a = r + "," + l;
      (n.zones[a] || 0) !== e && (e ? (n.zones[a] = e) : delete n.zones[a], s++);
    }
  return s;
}
function L5(t, n, e, o = -1) {
  let [i, s] = A2(e),
    r = i / 2 - 1e-5,
    l = s / 2 - 1e-5;
  if(t.landing && Math.abs(e.x-t.landing.edge)<r+.65 && e.y+l>t.landing.a && e.y-l<t.landing.b)return "请给楼梯留出通道";
  if(t.stair && e.x+r>t.stair.w-.65 && e.x-r<t.stair.x+.65 &&
     e.y+l>t.stair.a && e.y-l<t.stair.b) return "请给楼梯和两侧出入口留出通道";
  if (!Number.isFinite(e.x + e.y + i + s) || r <= 0 || l <= 0) return "尺寸不正确";
  for (let c of [-1, 1])
    for (let h of [-1, 1]) if (!z5(t.poly, e.x + c * r, e.y + h * l)) return "超出铺面轮廓";
  for (let c = 0; c < t.poly.length; c++) {
    let h = t.poly[c],
      f = t.poly[(c + 1) % t.poly.length],
      d = 0,
      u = 1;
    for (let p of [0, 1]) {
      let g = f[p] - h[p],
        m = (p ? e.y : e.x) - h[p],
        b = p ? l : r;
      if (Math.abs(g) < 1e-9) {
        if (Math.abs(m) > b) {
          u = -1;
          break;
        }
        continue;
      }
      let y = (m - b) / g,
        x = (m + b) / g;
      ((d = Math.max(d, Math.min(y, x))), (u = Math.min(u, Math.max(y, x))));
    }
    if (u > d) return "与凹角墙体重叠";
  }
  if (e.id !== "mat")
    for (let c = 0; c < t.doors.length; c++) {
      let [h, f] = t.doors[c],
        d = c !== 0,
        u = d ? 0.48 : 0.8;
      if (
        Math.abs(h - e.x) < i / 2 + u - 0.001 &&
        Math.abs(f - e.y) < s / 2 + (d ? 0.8 : 0.48) - 0.001
      )
        return "请给" + (c ? "侧门" : "正门") + "留出通道";
    }
  let a = n.pieces.find((c, h) => h !== o && (e.id === "mat") == (c.id === "mat") && ro(e, c));
  return a ? "与" + l2(a.id)[0] + "重叠" : "";
}
function c3(t, n) {
  let e = ((t.length ?? 1) * n) / 2;
  return [t.x + (t.turn % 2 ? 0 : e), t.y + (t.turn % 2 ? e : 0)];
}
function G6(t, n, e) {
  let o = t.turn % 2 ? 1 : 0,
    i = c3(t, -n)[o],
    s = Math.max(0.1, Math.round((e - i) * n * 100) / 100);
  return { ...t, length: s, [o ? "y" : "x"]: i + (n * s) / 2 };
}
function isServiceTop(id) {
  return isBareBar(id) || ["counter", "pass", "prep", "sink"].includes(id);
}
function T8(t, n, e, o, i) {
  let [s, r] = A2(e),
    l = [];
  // 房间按真实墙面吸附，避免 0.25 米拖动步长在两堵墙间留缝。
  if (isDiningRoom(e.id)) {
    const xs=new Set([e.x]),ys=new Set([e.y]);
    const near=(set,v,target)=>{if(Math.abs(v-target)<=.2)set.add(target);};
    for(const [x,y] of t.poly)for(const sign of [-1,1]){
      near(xs,e.x,x+sign*s/2); near(ys,e.y,y+sign*r/2);
    }
    n.pieces.forEach((pc,idx)=>{
      if(idx===o || !(isDiningRoom(pc.id)||pc.id==="wall"))return;
      const [w,h]=A2(pc);
      for(const sign of [-1,1])for(const edge of [-1,1]){
        near(xs,e.x,pc.x+(sign*w+edge*s)/2);
        near(ys,e.y,pc.y+(sign*h+edge*r)/2);
      }
    });
    for(const x of xs)for(const y of ys) {
      const obj={...e,x,y};
      if(!L5(t,n,obj,o))l.push(obj);
    }
    const score=pc=>(pc.x===e.x && xs.size>1 ? .25:0)+(pc.y===e.y && ys.size>1 ? .25:0)+Math.hypot(pc.x-e.x,pc.y-e.y);
    return l.sort((a,b)=>score(a)-score(b))[0] || e;
  }
  // 半格坐标会把 0.75m 与 1.5m 的拼接点错开 0.125m。先试真实边缘。
  if (isServiceTop(e.id)) {
    let best, distance = Infinity;
    for (const [idx, near] of n.pieces.entries()) {
      if (idx === o || !isServiceTop(near.id)) continue;
      const dim = A2(near);
      for (let axis = 0; axis < 2; axis++) {
        const row = axis ? "y" : "x", cross = axis ? "x" : "y";
        const size = axis ? r : s, width = axis ? s : r;
        const edge = near[row] + Math.sign(e[row] - near[row]) * (dim[axis] + size) / 2;
        const gap = Math.abs(edge - e[row]);
        if (gap > 0.19 || edge === near[row]) continue;
        const offset = (dim[1 - axis] - width) / 2;
        for (const shift of [0, offset, -offset]) {
          const aligned = near[cross] + shift, delta = Math.abs(aligned - e[cross]);
          const score = gap + delta + (shift ? 0.03 : 0);
          if (delta > 0.18 || score >= distance) continue;
          const candidate = { ...e, [row]: edge, [cross]: aligned };
          if (!L5(t, n, candidate, o)) { best = candidate; distance = score; }
        }
      }
    }
    if (best) return best;
  }
  for (let [c, h] of n.pieces.map((f, d) => [d, f])) {
    const join = isBareBar(h.id) || isBareBar(e.id);
    const barPart = id => isBareBar(id) || id === "counter" || id === "pass";
    if (c === o || (h.id !== e.id && !(join && barPart(h.id) && barPart(e.id)))) continue;
    let [f, d] = A2(h);
    if (Math.abs(h.x - e.x) > (f + s) / 2 + 1.2 || Math.abs(h.y - e.y) > (d + r) / 2 + 1.2)
      continue;
    let u = (m, b, y, x) =>
        [b, b - (y + x) / 2, b + (y + x) / 2, b + (y - x) / 2, b - (y - x) / 2].filter(
          (v) => Math.abs(v - m) < i,
        ),
      p = u(e.x, h.x, f, s),
      g = u(e.y, h.y, d, r);
    for (let m of [...p, e.x])
      for (let b of [...g, e.y]) {
        if (m === e.x && b === e.y) continue;
        let y = { ...e, x: m, y: b };
        L5(t, n, y, o) || l.push(y);
      }
  }
  let a = (c) => Math.hypot(c.x - e.x, c.y - e.y) - (c.x !== e.x && c.y !== e.y ? i : 0);
  return l.sort((c, h) => a(c) - a(h))[0] ?? e;
}
function te(t, n, e) {
  let [o, i] = A2(e),
    s = e.id.startsWith("set") && !isDiningRoom(e.id) ? 0.8 : 0;
  for (let [r, l] of [
    [o + s, 0],
    [0, i + s],
    [-o - s, 0],
    [0, -i - s],
  ]) {
    let a = { ...e, x: e.x + r, y: e.y + l };
    if (!L5(t, n, a)) return a;
  }
}
function _6(t, n, e = -1) {
  if (n.id !== "door") return;
  let o = l2("door")[1],
    i = t.pieces.find(
      (d, u) => u !== e && d.id === "wall" && $6(d, n.x, n.y, 0.09) && (d.length ?? 1) >= o,
    );
  if (!i) return;
  let s = i.turn % 2 ? "y" : "x",
    r = i.length ?? 1,
    l = i[s] - r / 2,
    a = l + r,
    c = Math.min(a - o / 2, Math.max(l + o / 2, n[s])),
    h = { id: "door", x: i.x, y: i.y, turn: i.turn, [s]: c },
    f = t.pieces.filter((d, u) => u !== e && d !== i);
  for (let [d, u] of [
    [l, c - o / 2],
    [c + o / 2, a],
  ])
    u - d >= 0.25 && f.push({ ...i, [s]: (d + u) / 2, length: Math.round((u - d) * 100) / 100 });
  return { door: h, rest: { ...t, pieces: f } };
}
function A8(t) {
  return c2(t)
    .gear.split("、")
    .map((n) => "gear:" + n);
}
var J6 = (t) => Array.from(new Set(t)),
  isColdGear = (id) => /^gear:.*(冷藏|冷冻|冷柜|保鲜柜)/.test(id),
  isFrozenGear = (id) => /^gear:.*(冷冻|冷柜)/.test(id);
function P4(t) {
  const gears = t.flatMap(A8);
  const needGenericFridge = !gears.some(isColdGear) || t.some((k) => C4[k].some((r) => r.some((it) => O8.has(it))) && !gears.some(isFrozenGear));
  return J6([
    "counter",
    ...(counterOnly(t) ? [] : ["pass", "prep"]),
    "sink",
    ...(needGenericFridge ? ["fridge"] : []),
    ...gears,
  ]);
}
// 游戏内的有效仓储体积估算。订单和配方仍使用份数，计算容量时才转换为升。
const shopPackMl = new Map();
for (const [ml, names] of [
  [20, "茶叶 红茶 乌龙茶 白茶 茉莉 桂花 酵母 香料 抹茶 胡椒 海盐 椒盐 葱花 陈皮 洛神花 冰粉籽"],
  [40, "咖啡豆 糖浆 红糖 果糖 食用油 芝麻 花生 坚果 果酱 巧克力 黄油 焦糖 奶酪 肉松 海苔 芝麻酱 凝胶 果干"],
  [80, "珍珠 杯盖套装 红豆 黄豆 鸡蛋 皮蛋 燕麦 西米 奶油 卤肉 鸡柳 腐竹 酸笋 芋圆 火腿 果泥 酸豆角 芝士 榨菜"],
  [150, "大米 小米 黑豆 糯米 米粉 米线 面粉 高筋粉 肉类 猪肉 牛肉 肥牛 牛腩 金枪鱼 鸡腿肉 鸡胸肉 羊肉 肉卷 鱼片 虾仁 冰淇淋"],
  [250, "牛奶 燕麦奶 椰乳 奶浆 酸奶 面包 脆筒 菌菇 吐司 时蔬 番茄 鲜橙 苹果 西瓜 冰块 鸡翅 排骨 牛骨 打包盒"],
  [380, "骨汤 高汤 锅底 生菜 白菜 大鹅 椰青"],
]) for (const name of names.split(" ")) shopPackMl.set(name, ml);
function shopMl(item) { return shopPackMl.get(item) ?? 120; }
function shopLitres(item, qty) { return Math.round(shopMl(item) * qty) / 1000; }
function shopVolumeText(value) {
  return value > 0 && value < 0.1 ? "<0.1" : String(Math.round(value * 10) / 10);
}
function ee(t) {
  let n = (e) => t?.pieces.filter((o) => o.id === e).length ?? 0,
    coldExtra = t?.pieces.filter((o) => isColdGear(o.id)).length ?? 0,
    frozenExtra = t?.pieces.filter((o) => isFrozenGear(o.id)).length ?? 0;
  return {
    cold: n("fridge") * 360 + coldExtra * 240,
    frozen: n("fridge") * 160 + frozenExtra * 180,
    dry: 120 + n("rack") * 360,
  };
}
function h3(t, n) {
  // 老存档可能只有交接库存。只为从未动过的空白草图补上现状。
  const prior = t.room;
  if (
    prior?.unit === n.shop.networkId &&
    !prior.original &&
    !prior.built &&
    !prior.spent &&
    !prior.draft.style &&
    !prior.draft.pieces.length &&
    !Object.keys(prior.draft.zones).length &&
    Object.keys(prior.reused || {}).length
  ) {
    lockHandover(t, n);
    const carried = t.contractRecord?.handover;
    if (carried?.mode) {
      prior.original = carried.plan;
      prior.draft = F4(carried.plan);
      for (const [id, count] of Object.entries(O0(carried.plan)))
        prior.reused[id] = Math.max(count, prior.reused[id] || 0);
    }
  }
  if (!t.room || t.room.unit !== n.shop.networkId) {
    lockHandover(t, n);
    const transfer = t.contractRecord?.handover;
    const original = transfer?.mode ? transfer.plan : undefined;
    t.room = {
      unit: n.shop.networkId,
      owned: {},
      reused: original ? O0(original) : {},
      original,
      power: 0,
      connected: !1,
      draft: original ? F4(original) : I8(),
      spent: 0,
      until: 0,
      name: "",
      invoices: [],
    };
  }
  return t.room;
}
var h5 = (t) => !!t.room && t.time < t.room.until,
  V6 = (t) => {
    let n = t.venture?.active;
    return n?.site && n.site.unit === t.local?.networkId && n.brand.equipment > 0
      ? ["fridge", "prep", "sink", "pass", "counter", ...A8(n.brand.k)]
      : [];
  };
function O0(t) {
  let n = {};
  for (let e of t.pieces) n[e.id] = (n[e.id] || 0) + ((e.id === "wall" && e.length) || 1);
  return n;
}
function ne(t, n, e) {
  let o = O0(n)[e] || 0,
    i = t.room;
  return o < (i.owned[e] || 0) + (i.reused[e] || 0)
    ? "已有"
    : V6(t).includes(e) && o < (i.owned[e] || 0) + (i.reused[e] || 0) + 1
      ? "总部配"
      : K(l2(e)[3]);
}
function R8(t, n, e, o = 0) {
  let i =
      ["fridge", "prep", "sink", "rack", "power", "water", "bin"].includes(e) ||
      e.startsWith("gear:"),
    s = e === "counter" || e === "pass" || isBareBar(e),
    [r, l] = A2({ id: e, x: 0, y: 0, turn: o }),
    a = Math.ceil(5 * r) / 10,
    c = Math.ceil(5 * l) / 10,
    h,
    f = 1 / 0;
  for (let d = c; d <= t.h - l / 2 + 0.001; d += 0.2)
    for (let u = a; u <= t.w - r / 2 + 0.001; u += 0.2) {
      let p = { id: e, turn: o, x: i0(u+(t.left||0)), y: i0(d) },
        g = Math.min(u - r / 2, p.y - l / 2, t.w - u - r / 2, t.h - p.y - l / 2),
        m = Y5(n, p.x, p.y),
        b = i ? 1 : 0,
        y = Math.abs(s ? u - (e === "counter" ? 0.15 : 0.81) * t.w : u - t.w * 0.5),
        v =
          Math.abs(d - (i ? l / 2 : s ? t.h * 0.64 : t.h * 0.48)) +
          (i ? u * 0.14 : y) +
          (m === b ? 0 : 1.9) +
          (i || s ? g * 0.5 : 0);
      v >= f || L5(t, n, p) || ((f = v), (h = p));
    }
  return h;
}
var K6 = [215, 265, 310, 415];
function Z6(t, n, e, o) {
  let i = h3(t, n),
    s = t.venture?.active,
    r = s?.site && s.site.unit === i.unit ? s.brand : void 0,
    l = e2(n.seed, i.unit, n.area, n.mapId),
    a = !!r && r.decor !== "free",
    c = a ? r.id + "/" + s.at : "",
    h = (i.built ?? i.original)?.style !== e.style,
    f = h
      ? Math.round(
          n.area * (K6[e.style] - (a ? K6[0] : 0)) * (Object.keys(i.reused).length ? 0.65 : 1),
        )
      : 0,
    d = O0(e),
    u = {},
    p = V6(t),
    g = 0,
    m = 0;
  for (let [C, S] of Object.entries(d)) {
    let R =
      Math.round(
        Math.max(0, S - (i.owned[C] || 0) - (i.reused[C] || 0) - (p.includes(C) ? 1 : 0)) * 100,
      ) / 100;
    if (!R) continue;
    u[C] = R;
    let B = Math.round(R * l2(C)[3]);
    C.startsWith("gear:") || ["fridge", "sink", "prep", "pass", "counter", "rack"].includes(C)
      ? (g += B)
      : (m += B);
  }
  let b = o.map((C) => e3(l, C)),
    y = Math.max(0, ...b.map((C) => C.need)),
    x = Math.max(l.power, i.power),
    v = Math.max(0, y - x) * 240,
    w = Math.max(0, ...b.map((C) => C.water + C.hood + C.heat)),
    k = Math.max(0, w - (i.utilityPaid ?? (i.connected ? w : 0))),
    M = n.site,
    P = i.connected ? 0 : (M.wet ? 5300 : 0) + (M.power ? 4800 : 0) + (M.old ? 3900 : 0);
  function T(C, S) {
    return Math.min(Math.hypot(C.x, C.y), ...S.map((R) => Math.hypot(R.x - C.x, R.y - C.y)));
  }
  // 只计新增设备的线路。已有设备调位、转向和划区不产生施工费。
  const lines = {}, recycled = {}, before = i.built ? O0(i.built) : {};
  for (const pc of e.pieces) {
    const sink = pc.id === "sink";
    if (!sink && !pc.id.startsWith("gear:")) continue;
    const ports = e.pieces.filter(p => p.id === (sink ? "water" : "power"));
    (lines[pc.id] ??= []).push(Math.round(T(pc, ports) * (sink ? 110 : 36)));
  }
  let O = 0, refund = 0;
  for (const [id, costs] of Object.entries(lines)) {
    const count = i.built ? u[id] || 0 : costs.length;
    O += costs.sort((a,b) => a-b).slice(0, count).reduce((a,b) => a+b, 0);
  }
  // 以已施工净减少量为上限。交接与总部配送物品不可折现，旧档闲置物品仍可复用。
  for (const [id, count] of Object.entries(before)) {
    const supplied = (i.reused[id] || 0) + Number(p.includes(id));
    const qty = Math.round(100 * Math.min(i.owned[id] || 0, count - Math.max(d[id] || 0, supplied))) / 100;
    if (qty <= 0) continue;
    recycled[id] = qty;
    refund += Math.floor(qty * l2(id)[3] * 0.45 + 1e-6);
  }
  const changed = !i.built || JSON.stringify(i.built) !== JSON.stringify(e),
    V = f + g + m + v + k + P + O - refund,
    _ =
      (h ? Math.ceil(n.area / 20 + 1) * 24 : 0) +
      (v || k || P ? 24 : 0) +
      (g || m || O ? 6 : 0),
    J = [
      (i.original && !i.built && !h
        ? "沿用原店装修 · 基础施工"
        : a
          ? "总部已付基础装修 \xB7 风格差价"
          : "铺地和基础装修") +
        " " +
        K(f),
      "设备 " + K(g) + " \xB7 家具隔断 " + K(m),
      "供电 " + x + " \u2192 " + Math.max(y, x) + " kW \xB7 " + K(v),
      "接管和热源 " + K(k) + " \xB7 布线 " + K(O),
      "旧铺修缮 " + K(P) + " · 原物件移位免费",
      ...(Object.keys(recycled).length ? [
        "拆除回收 45%  −" + K(refund),
        Object.entries(recycled).map(([id,qty]) => l2(id)[0] + " × " + qty + (id==="wall"?"米":"")).join("、")
      ] : []),
    ].join(`
`);
  return {
    purchase: u, recycled, refund, changed,
    need: Math.max(y, x),
    detail: J,
    total: V,
    hours: _,
    covered: a,
    key: c,
    equipment: g,
    furniture: m,
    base: f,
    repair: P,
    utilityNeeded: w,
    utility: k,
  };
}
function oe(t, n, e) {
  let o = h3(t, n);
  if (!t.sign || t.done || t.local?.networkId !== o.unit || !e.length) return "先签约并选品";
  if (h5(t)) return "正在施工中";
  if (t.ops?.active && t.ops.phase === "open") return "营业中暂不能开工，请先打烊后再改造";
  let i = t.venture?.active;
  if (i && !i.site) return "请先与总部结清交付";
  let s = T3(n);
  for (let l = 0; l < o.draft.pieces.length; l++) {
    let a = o.draft.pieces[l],
      c = L5(s, o.draft, a, l);
    if (c) return c;
  }
  if(t.venture?.service){
    const reason=checkDining(t,n,o.draft,l7(s,o.draft,e));
    if(reason)return reason;
  }
  let r = Z6(t, n, o.draft, e);
  if (t.cash < r.total) return "余额还差 " + K(r.total - t.cash);
  if (!r.changed && !r.hours && !r.total) return "该方案已经完工";
  ((t.cash -= r.total),
    (o.spent += r.total),
    (o.until = t.time + r.hours * 60),
    (o.built = JSON.parse(JSON.stringify(o.draft))),
    (o.power = r.need),
    (o.connected = !0),
    (o.utilityPaid = Math.max(o.utilityPaid || 0, r.utilityNeeded)),
    (o.brandKey = r.key));
  for (const [id, qty] of Object.entries(r.recycled)) {
    o.owned[id] = Math.round((o.owned[id] - qty) * 100) / 100;
    if (!o.owned[id]) delete o.owned[id];
  }
  for (let [l, a] of Object.entries(r.purchase)) o.owned[l] = (o.owned[l] || 0) + a;
  return (
    o.invoices.push({ at: t.time, until: o.until, cost: r.total, detail: r.detail }),
    q1(
      t,
      "施工/" + o.unit,
      "装修施工 \xB7 " + n.title,
      r.detail +
        `
工期 ` +
        r.hours +
        " 小时。",
      r.total,
    ),
    ""
  );
}
var X6 = ["dry", "cold", "frozen"],
  z3 = { dry: "常温", cold: "冷藏", frozen: "冷冻" },
  E8 = ["堂食", "外带", "外卖"],
  t7 = ["日常", "招牌", "引流", "利润"],
  e7 = ["全天", "早餐", "午市", "午后", "晚餐", "夜宵"],
  ao = [
    [0, 24],
    [5, 10],
    [10, 14],
    [14, 17],
    [17, 21],
    [21, 26],
  ],
  F8 = ["小份", "常规", "大份"],
  n7 = ["菜市场", "批发城", "本地农户", "生鲜配送", "总部直供"],
  j8 = ["实惠", "标准", "优选"],
  I4 = 1440,
  A3 = (t) => Math.round(t * 100) / 100,
  f3 = (t, n, e) => {
    t[n] = (t[n] || 0) + e;
  },
  D8 = (t, n) => t + "/" + n,
  B0 = (t) => c2(t.k).items[t.slot];
function N8(t, n) {
  let e = menuDefaultPrice(t, n);
  return {
    k: t,
    slot: n,
    live: !1,
    soldOut: !1,
    limit: 0,
    channels: [!0, !0, !0],
    prices: [e, e, e + Math.max(2, Math.round(e * 0.12))],
    role: 0,
    period: 0,
    size: 1,
    extra: !1,
    combo: -1,
  };
}
var C4 = [
    "茶叶 牛奶 珍珠|茶叶 桂花|茶叶 牛奶 红豆",
    "面粉 鸡蛋|面粉 猪肉|黄豆",
    "大米 肉类 时蔬|大米 鸡蛋 时蔬|大米 肉类 鸡蛋",
    "咖啡豆|咖啡豆 牛奶|咖啡豆 燕麦奶",
    "面粉 猪肉|面粉 时蔬|面粉 红糖",
    "面条 牛腩 牛骨|面条 牛骨|面条 牛腩",
    "鲜橙|西瓜|苹果 胡萝卜",
    "黄豆|面粉 食用油|黄豆 葱花",
    "大米 番茄 鸡蛋|大米 猪肉 时蔬|大米 猪肉",
    "茶叶 香水柠檬 糖浆|乌龙茶 香水柠檬|红茶 青柠",
    "杂粮粉 鸡蛋 薄脆|杂粮粉 鸡蛋 鸡蛋|杂粮粉 鸡蛋 里脊",
    "骨汤 丸子 时蔬|番茄 丸子 时蔬|底料 丸子 时蔬",
    "奶浆 脆筒|奶浆 果酱|奶浆 脆筒 巧克力",
    "高筋粉 酵母|高筋粉 酵母 黄油|高筋粉 酵母 红豆",
    "馄饨皮 猪肉|馄饨皮 猪肉 荠菜|馄饨皮 猪肉 虾仁",
    "奶油 鸡蛋 奶酪|奶酪 鸡蛋 面粉|牛奶 鸡蛋 焦糖",
    "大米 皮蛋 猪肉|大米 南瓜|小米",
    "鸡腿肉 面包 生菜|鸡腿肉 食用油|薯条 食用油",
    "酸奶 鲜果 燕麦|酸奶 坚果|酸奶 香蕉 燕麦",
    "大米 海苔|大米 金枪鱼|大米 肉松",
    "米线 高汤 酸笋|米线 高汤 菌菇|米线 高汤 牛肉",
    "黑豆|黄豆 核桃|红枣 燕麦",
    "面粉 芝麻 卤肉|面粉 芝麻 牛肉|面粉 芝麻 鸡蛋",
    "大米 鸡蛋|大米 猪肉 梅菜|大米 牛肉 时蔬",
    "葡萄 茶叶 果糖|鲜橙 茶叶 果糖|百香果 茶叶 珍珠",
    "粘米粉 鸡蛋|粘米粉 牛肉|粘米粉 虾仁",
    "米粉 酸笋 腐竹|米粉 酸笋|米粉 酸笋 腐竹 腐竹",
    "鲜果 酸奶|芒果 酸奶|鲜果 椰乳 西米",
    "饼胚 鸡蛋 生菜|饼胚 烤肠 生菜|饼胚 鸡柳 生菜",
    "底料 肥牛 时蔬|高汤 丸子 时蔬|底料 肥牛 肥牛 时蔬",
    "牛奶 冰淇淋 果泥|牛奶 冰淇淋|牛奶 冰淇淋 巧克力",
    "吐司 鸡蛋|吐司 火腿|吐司 金枪鱼",
    "鸭货 香料|牛肉 香料|豆干 香料",
    "乌梅 山楂 桂花|乌梅 陈皮|乌梅 山楂",
    "面粉 猪肉|面粉 牛肉|面粉 虾仁",
    "牛肉 猪肉 时蔬|牛肉 猪肉 时蔬 肥牛|牛肉 牛肉 牛肉 时蔬",
    "椰青 牛奶 凝胶|椰青 芒果 凝胶|椰青 牛奶 椰乳 凝胶",
    "牛肉 面筋 胡椒|时蔬 面筋 胡椒|黄豆 面筋 胡椒",
    "大鹅 玉米面 时蔬|排骨 玉米面 豆角|鱼片 玉米面 时蔬",
    "冰粉籽 红糖|仙草 芋圆|冰粉籽 花生",
    "糯米 香菇 面粉|糯米 猪肉 面粉|糯米 蛋黄 面粉",
    "面粉 猪肉 白菜|面粉 韭菜 虾仁|面粉 牛肉",
    "咖啡豆 椰乳|椰青|茶叶 椰乳",
    "玉米|红薯|山药",
    "羊肉 香料|鸡翅 香料|茄子 食用油",
    "茶叶 茉莉|茶叶 果干|白茶",
    "鸡胸肉 生菜|藜麦 生菜|牛肉 生菜",
    "锅底 肉卷 时蔬|番茄 肉卷 时蔬|锅底 菌菇 肉卷 时蔬",
    "芒果 西米 椰乳|牛奶 鸡蛋|芒果 西米",
    "面粉 葱花 食用油|面粉 葱花 鸡蛋|面粉 葱花 椒盐",
    "鱼片 酸菜|鱼片 青椒|鱼片 酸菜 大米",
    "黄豆 芋圆|黄豆 红糖|黄豆 花生",
    "碱面 芝麻酱 萝卜干|碱面 芝麻酱 牛肉|碱面 芝麻酱 酸豆角",
    "面团 芝士 番茄|面团 芝士 榴莲|面团 芝士 鸡腿肉",
  ].map((t) => t.split("|").map((n) => n.split(" "))),
  O8 = new Set("丸子 虾仁 鸡柳 薯条 肥牛 冰淇淋 饼胚 芋圆 肉卷 鸡翅 大鹅 鱼片 肉类".split(" ")),
  B8 = new Set(
    "牛奶 鸡蛋 猪肉 金枪鱼 苹果 胡萝卜 葱花 时蔬 里脊 牛肉 牛腩 牛骨 鲜橙 西瓜 燕麦奶 番茄 香水柠檬 青柠 骨汤 奶浆 黄油 馄饨皮 荠菜 奶油 奶酪 南瓜 鸡腿肉 生菜 酸奶 鲜果 香蕉 菌菇 高汤 卤肉 葡萄 百香果 芒果 椰乳 烤肠 果泥 鸭货 火腿 豆干 椰青 面筋 排骨 豆角 香菇 蛋黄 白菜 韭菜 玉米 山药 羊肉 茄子 鸡胸肉 青椒 面团 芝士 榴莲".split(
      " ",
    ),
  ),
  ie = new Set(
    "猪肉 肉类 里脊 牛肉 牛腩 牛骨 虾仁 鸡腿肉 金枪鱼 卤肉 鸡柳 肥牛 鸭货 大鹅 排骨 羊肉 鸡翅 鸡胸肉 肉卷 鱼片".split(
      " ",
    ),
  ),
  R3 = (t) => (O8.has(t) ? "frozen" : B8.has(t) ? "cold" : "dry"),
  o7 = (t) => t === "杯盖套装" || t === "打包盒",
  lo = (t) => C4[t.k][t.slot],
  H8 = (t) => lo(t).slice(-1)[0];
function H0(t, n) {
  let e = {},
    o = (i, s) => {
      for (let r of C4[t.k][i]) f3(e, r, s);
      t.k % 3 === 0 ? f3(e, "杯盖套装", 1) : n && f3(e, "打包盒", 1);
    };
  return (
    o(t.slot, [0.75, 1, 1.5][t.size]),
    t.extra && f3(e, H8(t), 0.5),
    t.combo >= 0 && o(t.combo, 1),
    t.service && delete e["杯盖套装"],
    e
  );
}
var G2 = (t) => Object.entries(t).filter(([, n]) => n > 0),
  i7 = (t) =>
    G2(t)
      .map(([n, e]) => n + (e === 1 ? "" : "\xD7" + e))
      .join("、"),
  L8 = (t) =>
    o7(t)
      ? t === "打包盒"
        ? 0.74
        : 0.48
      : ie.has(t)
        ? t === "大鹅"
          ? 14
          : t === "排骨"
            ? 10
            : 4.3
        : ["咖啡豆", "奶酪", "芝士", "榴莲", "锅底", "奶油"].includes(t)
          ? 3.2
          : B8.has(t) || O8.has(t)
            ? t === "鸡蛋"
              ? 0.64
              : 1.35
            : ["面粉", "粘米粉", "食用油", "葱花"].includes(t)
              ? 0.48
              : 0.95,
  se = (t) =>
    o7(t)
      ? 180
      : O8.has(t)
        ? 30
        : ie.has(t)
          ? 3
          : B8.has(t)
            ? 5
            : ["面包", "吐司"].includes(t)
              ? 4
              : 45,
  co = (t) => {
    let n = 37;
    for (let e of t) n = (Math.imul(n, 31) + e.charCodeAt(0)) >>> 0;
    return n;
  },
  ho = new Set(C4.flat(2).concat(["杯盖套装", "打包盒"]));
function z8(t, n, e, o, i, s, r, l, a = !1) {
  if (t.imported[n] || !C4[e] || !i) return;
  t.imported[n] = !0;
  let c = {};
  // The transfer and franchise starter packs still cover the original three recipes.
  for (let p of [0, 1, 2]) {
    let g = H0(N8(e, p), !0);
    for (let [m, b] of G2(g)) c[m] = Math.max(c[m] ?? 0, b);
  }
  let h = t.orders.length;
  t.orders.push({
    at: s,
    source: o,
    total: i,
    freight: 0,
    arrival: s,
    due: 0,
    debt: 0,
    label: a ? "临期批次" : "随约交付",
    region: r,
  });
  let f = G2(c).reduce((p, [g, m]) => p + L8(g) * m, 0),
    d = Math.max(1, Math.floor(i / (f * l))),
    u = Math.min(10, d);
  for (let [p, g] of G2(c)) {
    let m = R3(p);
    t.batches.push({
      id: h,
      item: p,
      zone: m,
      qty: u * g,
      sealed: (d - u) * g,
      price: A3(L8(p) * l),
      waste: a ? 0.12 : 0.04,
      expires: s + I4 * (a ? 1 : se(p)),
    });
  }
}
function v5(t) {
  let n = t.provisions ?? (t.provisions = { menu: {}, orders: [], batches: [], imported: {} }),
    e = _1(t),
    o = t.contractRecord,
    i = o ? (o.handover ?? t.market?.shops[o.unit]?.sale) : null;
  t.sign &&
    o &&
    i &&
    (i.mode === 2 || o.inventory > 0) &&
    z8(
      n,
      "转让/" + t.mapId + "/" + o.unit + "/" + o.at,
      C5(i.merchant),
      "原店存货",
      o.inventory || i.value,
      o.at,
      o.title,
      1,
      !!(i.stale || i.trap),
    );
  for (let s of [...e.history, ...(e.active ? [e.active] : [])]) {
    if (!s.site && !s.priorSites?.length) continue;
    let r = s.brand,
      l = "首批/" + r.id + "/" + s.at;
    if (!n.imported[l]) {
      let c =
        (s.priorSites?.[0] ?? s.site)?.deliveredAt ??
        e.log
          .filter(
            (h) =>
              h.key === "签约/" + r.id &&
              h.at >= s.at &&
              h.detail.includes("设备、首批料") &&
              h.at <= (s.ended?.at ?? t.time),
          )
          .pop()?.at ??
        s.at;
      z8(n, l, r.k, r.name + "\xB7首批料", r.materials, c, r.city, r.markup, r.trap === 7);
    }
    for (let a of e.log)
      a.key === "自购/" + r.id &&
        a.at >= s.at &&
        a.at <= (s.ended?.at ?? t.time) &&
        z8(n, a.key + "/" + a.at, r.k, "自行进货", a.cost, a.at, L1(a.city).title, 1);
  }
  return n;
}
function T4(t) {
  let n = v5(t);
  const v=_1(t), price=v.service ? diningRate(t) : 0;
  return v.dishes.flatMap(k=>C4[k].map((_,slot)=>{
    const d=serviceDish(n.menu[D8(k,slot)] ?? N8(k,slot),v.service);
    if(price) d.prices=[price,price,price];
    return d;
  }));
}
function s7(t, n, ticketPrice) {
  const v=_1(t);
  if (n.live && t.ops?.phase==="open" && !c6(t,{kinds:[n.k]}))
    return "请打烊后到团队增补经营许可";
  n=serviceDish(n,v.service);
  if (n.service) n.prices=Array(3).fill(ticketPrice ?? diningRate(t));
  return !_1(t).dishes.includes(n.k) || !Number.isInteger(n.slot) || !C4[n.k]?.[n.slot]
    ? "选品已变，请重新打开菜单"
    : n.live && !n.channels.some(Boolean)
      ? "至少保留一个销售渠道"
      : n.prices.length !== 3 ||
          n.channels.length !== 3 ||
          n.prices.some((e) => !Number.isFinite(e) || e <= 0 || e > 9999)
        ? "请检查售价"
        : !e7[n.period] || !t7[n.role] || !F8[n.size] || !Number.isInteger(n.limit) || n.limit < 0
          ? "请检查规格、供应时段或限量"
          : !Number.isInteger(n.combo) || n.combo === n.slot || n.combo >= C4[n.k].length || n.combo < -1
            ? "请重新选套餐"
            : ((v5(t).menu[D8(n.k, n.slot)] = {
                ...n,
                channels: [...n.channels],
                prices: [...n.prices],
              }),
              n.service && (v.diningRate=n.prices[0]),
              n.service && ticketPrice!=null && (v.manualRate=true),
              n.service && v.manualRate===false && (v.diningRate=packageQuote(T4(t)).reference || v.diningRate),
              "");
}
function re(t) {
  for (let n of _1(t).dishes) {
    let e = v5(t).menu[D8(n, 0)] ?? N8(n, 0);
    s7(t, { ...e, live: !0, soldOut: !1 });
  }
}
function inMealPeriod(d,hour) {
  const [start,end]=ao[d.period] || ao[0];
  return (hour>=start && hour<end) || hour+24<end;
}
function W0(t, n) {
  if (!t.local || !n.period) return !0;
  let e = t.local,
    o = e2(t.seed, e.networkId, e.area, t.mapId),
    [i, s] = ao[n.period];
  return (o.open < s * 60 && o.close > i * 60) || (s>24 && o.open < (s-24)*60);
}
// 只报损已到货的散装库存，预付份数、在途和应付账款保留原规则。
// 预测与执行共用筛选条件。处理只记成本，货款已在采购时入账。
function pantryWriteOff(s, hours = s.provisions?.discardHours ?? 0, at = s.time, preview = false) {
  const stock = s.provisions;
  const result = { count: 0, qty: 0, cost: 0 };
  if (!stock || hours < 0) return result;
  for (const batch of stock.batches) {
    if (batch.removed || !(batch.qty > 0) || !(batch.expires <= at + hours * 60) ||
        !(stock.orders[batch.id]?.arrival <= at)) continue;
    result.count++;
    result.qty = A3(result.qty + batch.qty);
    result.cost = A3(result.cost + batch.qty * (batch.price ?? L8(batch.item)));
    if (preview) continue;
    batch.qty = 0;
    if (!(batch.sealed > 0)) batch.removed = true;
  }
  if (!preview && result.count) {
    stock.pendingLoss = A3((stock.pendingLoss || 0) + result.cost);
    stock.lastDiscard = { ...result, at };
  }
  return result;
}
function u3(t, n) {
  var u;
  let e = v5(t),
    o = {},
    i = {},
    s = { dry: 0, cold: 0, frozen: 0 },
    r = t.time,
    l = {},
    a = {},
    c = {},
    h = 0,
    f = 0,
    d = 0;
  for (let p of e.batches.slice().sort((g, m) => m.expires - g.expires)) {
    if (p.removed) continue;
    let g = e.orders[p.id];
    if (p.expires <= r) {
      if (p.qty > 0) d++;
      continue;
    }
    if (g.arrival > r) {
      (f3(i, p.item, p.qty), (!h || h > g.arrival) && (h = g.arrival));
      continue;
    }
    (p.sealed && f3(c, p.item, p.sealed), p.qty > 0 && p.expires - r <= I4 && f++);
    const freeMl = Math.max(0, Math.round((n[p.zone] - s[p.zone]) * 1000));
    const unitMl = shopMl(p.item);
    const m =
      p.qty > 0 && Math.round(p.qty * unitMl) <= freeMl
        ? p.qty
        : Math.min(p.qty, Math.floor(freeMl / unitMl));
    (m < p.qty && f3(a, p.item, p.qty - m),
      m && ((s[p.zone] = Math.round((s[p.zone] + shopLitres(p.item, m)) * 1000) / 1000), f3(o, p.item, m), (!l[(u = p.item)] || l[u].expires > p.expires) && (l[u] = p)));
  }
  return {
    stock: o,
    pending: i,
    used: s,
    raw: l,
    overflow: a,
    expired: d,
    soon: f,
    next: h,
    sealed: c,
  };
}
function Q6(t, n) {
  let e = H0(t, !t.channels[0]);
  return G2(e)
    .filter(([o, i]) => (n.stock[o] || 0) < i)
    .map(([o]) => o);
}
function A4(t, n) {
  let e = T4(t).filter((a) => a.live),
    o = u3(t, n),
    i = e.filter((a) => !a.soldOut && W0(t, a)),
    s = i.filter((a) => !Q6(a, o).length),
    r = [],
    l = [];
  let needsStock = false;
  if (!e.length) r.push("先在菜单上架一款餐品");
  else if (t.venture?.service && !i.some(d=>diningSection(d.k)==="菜品"))
    r.push(serviceName(t.venture.service)+"至少要供应一款菜品");
  else if (!i.length) r.push("餐品全部售罄或时段与租约冲突");
  else if (!s.length) {
    let a = i[0],
      c = Q6(a, o),
      h = X6.filter((f) => c.some((d) => R3(d) === f) && n[f] === 0);
    needsStock = !h.length;
    r.push(
      h.length
        ? "缺少" + h.map((f) => z3[f]).join("和") + "空间"
        : B0(a) + "缺" + c.slice(0, 3).join("、") + (o.next ? "，还有货在路上" : ""),
    );
  }
  return (
    e.length > s.length &&
      s.length &&
      l.push(e.length - s.length + " 款餐品缺货、售罄或超出租约时段"),
    s.some(
      (a) =>
        a.k % 3 !== 0 &&
        a.channels.slice(1).some(Boolean) &&
        (o.stock.打包盒 ?? 0) < (a.combo >= 0 ? 2 : 1),
    ) && l.push("缺打包盒，暂时只能堂食"),
    G2(o.overflow).length && l.push("库存超出货架或冷柜容量，超出部分不可用"),
    (o.soon || o.expired) && l.push(o.soon + " 批临期，" + o.expired + " 批已过期"),
    X2(t) && l.push("尚有货款 " + K(X2(t)) + " 未结"),
    {
      needsStock,
      awaitingStock: needsStock && o.next && i.some(dish =>
        G2(H0(dish, !dish.channels[0])).every(([item, qty]) =>
          (o.stock[item] || 0) + (o.pending[item] || 0) >= qty)),
      listed: e.length,
      ready: s.length,
      kinds: Array.from(new Set(e.map((a) => a.k))),
      usable: Array.from(new Set(s.map((a) => a.k))),
      items: e.map(B0),
      blocked: r,
      warnings: l,
      next: o.next,
    }
  );
}
function ae(t, n, e) {
  let o = {};
  for (let i of T4(t).filter((s) => s.live && !s.soldOut && W0(t, s))) {
    const units = e*diningStockFactor(i);
    let s = i.limit ? Math.min(i.limit, units) : units;
    for (let [r, l] of G2(H0(i, i.channels[1] || i.channels[2]))) f3(o, r, l * s);
  }
  for (let [i, s] of G2(o))
    o[i] = Math.max(
      0,
      Math.ceil(s - (n.stock[i] || 0) - (n.pending[i] || 0)),
    );
  return o;
}
function W8(t, n, e) {
  let o = u3(t, n),
    i = ae(t, o, e);
  for (let [s, r] of G2(i)) i[s] = Math.max(0, r - (o.sealed[s] || 0));
  return i;
}
function q8(t, n, e) {
  let o = u3(t, n),
    i = {};
  for (let [s, r] of G2(ae(t, o, e))) o.sealed[s] && (i[s] = Math.min(o.sealed[s], r));
  return i;
}
function le(t, n, e) {
  let o = q8(t, n, e),
    i = v5(t);
  if (!G2(o).length) return "暂时不需要提货";
  let s = i7(o);
  for (let r of i.batches.slice().sort((l, a) => l.expires - a.expires)) {
    if (!r.sealed || !o[r.item] || r.removed || r.expires <= t.time) continue;
    let l = Math.min(r.sealed, o[r.item]);
    ((r.qty += l), (r.sealed -= l), (o[r.item] -= l));
  }
  return (q1(t, "提货/" + t.time, "提取已付料包", s + "，已包含在交付款中。"), "");
}
function ce(t, n, e) {
  let o = 0,
    i = 0,
    s = 0,
    r = [],
    l = [];
  for (let [a, c] of G2(H0(t, e))) {
    let h = n.raw[a];
    if (!h) {
      r.push(a);
      continue;
    }
    (l.push(a + " \xD7 " + c + "   " + K(h.price * c)),
      o7(a) ? (i += h.price * c) : ((o += h.price * c), (s += h.waste * h.price * c)));
  }
  return {
    food: A3(o),
    pack: A3(i),
    waste: A3(s),
    total: r.length ? void 0 : A3(o + i + s),
    unknown: r,
    parts: l,
  };
}
function X2(t) {
  return (t.provisions?.orders ?? []).reduce((n, e) => n + e.debt, 0);
}
function he(t) {
  let n = T4(t).filter((r) => r.live),
    e = v5(t),
    o = e.orders.filter((r) => r.arrival <= t.time),
    i = e.orders.filter((r) => n7.includes(r.source)).reduce((r, l) => r + l.total - l.debt, 0),
    s = e.orders.length - o.length;
  return [
    "上架 " +
      n.length +
      " 款 \xB7 " +
      n
        .slice(0, 5)
        .map((r) => B0(r) + " " + K(r.prices[r.channels.findIndex(Boolean)]))
        .join("、"),
    "到货 " + o.length + " 单 \xB7 在途 " + s + " 单 \xB7 采购实付 " + K(i),
    "应付货款 " + K(X2(t)) + " \xB7 交接及加盟料包已计入原合同",
  ]
    .join(
      `
`,
    )
    .slice(0, 300);
}
function R4(t, n, e) {
  let { source: o, grade: i, credit: s } = n,
    r = _1(t),
    l = r.active,
    a = t.time,
    c = t.mapId === 8 || t.mapId === 10,
    h = t.mapId === 9,
    f = n7[o],
    d = !!(l?.brand.supply && o !== 4),
    u = c ? 1.13 : h ? 0.91 : 1,
    p = [
      L1(t.mapId).title + "\xB7本地",
      "城郊批发仓",
      h ? "稻香镇合作社" : "邻县合作社",
      "区域生鲜仓",
      l?.brand.name + "配送中心",
    ][o],
    g = [1.09, 0.82, 0.89, 1.17, l?.brand.markup ?? 1][o],
    m = [0, 32, 12, 9, 24][o] * (c ? 2 : 1),
    b = [1, 20, 5, 1, 10][o],
    y = [0, 480, 180, 60, 720][o] * (c ? 2 : 1),
    x = [30, 15, 15, 10, 15][o],
    v = a + x + y,
    w = j8[i],
    k = [0.1, 0.05, 0.02][i],
    M = [0.79, 1, 1.24][i],
    P = l?.brand.trap === 7 && o === 4,
    T = G2(n.quantities).map(([S, R]) => {
      let B = R3(S),
        L = Math.ceil(R / b) * b,
        G = 0.93 + (co(S + t.mapId + ":" + Math.floor(a / I4)) % 15) / 100,
        $ =
          o === 2
            ? B === "cold" || ["大米", "黄豆", "小米", "面粉"].includes(S)
              ? h
                ? 0.68
                : 0.84
              : 1.28
            : 1,
        Q = A3(L8(S) * M * u * g * G * $),
        e1 = P && !o7(S) ? 1 : Math.max(1, Math.round(se(S) * [0.7, 1, 1.1][i]));
      return { name: S, qty: L, zone: B, price: Q, shelf: e1, subtotal: A3(L * Q) };
    }),
    E = A3(T.reduce((S, R) => S + R.subtotal, 0)),
    O = Math.ceil(E),
    z = T.length ? O + m : 0,
    Z = u3(t, e),
    V = { ...Z.used };
  for (let [S, R] of G2(Z.pending)) V[R3(S)] += shopLitres(S, R);
  for (let [S, R] of G2(Z.overflow)) V[R3(S)] += shopLitres(S, R);
  for (let S of T) V[S.zone] += shopLitres(S.name, S.qty);
  for (const zone of X6) V[zone] = Math.round(V[zone] * 1000) / 1000;
  let _ = X6.filter((S) => V[S] > e[S]).map((S) => z3[S] + "超 " + shopVolumeText(V[S] - e[S]) + " 升"),
    J = (o === 1 || o === 3) && z + X2(t) <= 3e3 && !v5(t).orders.some((S) => S.debt && S.due <= a),
    C = "";
  return (
    T.length
      ? !f ||
        !w ||
        !Number.isFinite(z) ||
        T.some((S) => !ho.has(S.name) || !Number.isInteger(S.qty) || S.qty <= 0 || S.qty > 1e4)
        ? (C = "请检查采购数量和进货渠道")
        : s && !J
          ? (C = "赊账未获批准，可切换现付")
          : o === 4 && (!l?.site || !k2(t, l)) && (C = "总部尚未交付或授权已失效")
      : (C = "清单为空，可调整备货量或上架餐品"),
    {
      time: a,
      minutes: x,
      supplier: f,
      region: p,
      label: w,
      pack: b,
      travel: y,
      arrival: v,
      rows: T,
      freight: m,
      subtotal: E,
      goods: O,
      total: z,
      canCredit: J,
      waste: k,
      stale: P,
      limits: _,
      issue: C,
      liable: d,
      load: V,
    }
  );
}
function fe(t, n, e, o) {
  if (t.time !== o) return "时间已变，请重新核对报价";
  let i = R4(t, n, e),
    s = v5(t);
  if (i.issue) return i.issue;
  if (!y2(t, t.ops?.phase==="open" ? 0 : i.minutes, n.credit ? 0 : i.total)) return "余额不足，本次没有进货";
  let r = s.orders.length;
  s.orders.push({
    at: t.time,
    source: i.supplier,
    supplierId: n.source,
    goods: i.goods,
    grade: i.stale ? 0 : n.grade,
    total: i.total,
    arrival: i.arrival,
    debt: n.credit ? i.total : 0,
    due: n.credit ? t.time + I4 * 7 : 0,
    freight: i.freight,
    label: i.label,
    region: i.region,
  });
  for (let a of i.rows)
    s.batches.push({
      id: r,
      item: a.name,
      zone: a.zone,
      qty: a.qty,
      price: a.price,
      waste: i.stale ? 0.12 : i.waste,
      expires: i.arrival + I4 * a.shelf,
    });
  let l = _1(t).active;
  return (
    i.liable && l && !l.violations.includes("私自进货") && l.violations.push("私自进货"),
    q1(
      t,
      "备货/" + r,
      i.supplier + " \xB7 " + i.rows.length + " 种货品",
      i.label +
        " \xB7 " +
        i.region +
        `
` +
        i.rows.map((a) => a.name + "\xD7" + a.qty).join("、") +
        `
货款 ` +
        K(i.goods) +
        "，运费 " +
        K(i.freight) +
        (n.credit ? "，七日内结清。" : "，已付。"),
      n.credit ? 0 : i.total,
    ),
    ""
  );
}
function ue(t, n) {
  let e = v5(t).orders[n];
  return e?.debt
    ? y2(t, t.ops?.phase==="open" ? 0 : 5, e.debt)
      ? (q1(t, "货款/" + n, e.source + " \xB7 结清货款", "结清第 " + (n + 1) + " 单", e.debt),
        (e.debt = 0),
        "")
      : "余额不足，未还款"
    : "这笔货款已结清";
}
var s0 = 1440,
  U8 = 30 * s0;
function q0(t) {
  let n = n5(t);
  return n.year + "年" + n.month + "月" + n.day + "日 " + f1(t);
}
function r7(t) {
  let n = _1(t),
    e = n.active,
    o = e?.brand,
    i = t.contractRecord,
    s = t.relief,
    r = leaseEnd(t),
    l = e ? e.at + e.brand.term * 365 * s0 : 0,
    a = i.at + i.months * U8,
    c = i.at + (Math.floor((t.time - i.at) / s0) + 1) * s0,
    h = Math.max(c, a + s0),
    operating=!!t.ops?.active,
    f = operating ? (t.ops.billing.nextRentAt<r?t.ops.billing.nextRentAt:0) : h<=r?h:0,
    d = !operating && i.management && c <= r ? c : f,
    u = s ? s.principal - s.repaid : 0,
    p = s && u ? Math.min(36, Math.floor((t.time - s.at) / U8) + 1) : 0,
    g =
      s && p
        ? { at: s.at + U8 * p, amount: Math.round((s.principal * p) / 36) - s.repaid }
        : void 0,
    m = (t.provisions?.orders ?? [])
      .filter((V) => V.debt > 0)
      .map((V) => ({ source: V.source, at: V.due, amount: V.debt }))
      .sort((V, _) => V.at - _.at),
    b = t.leaseExtras || 0,
    y = i.held + i.charged + b,
    x = (e?.paid ?? 0) + (e?.penalty ?? 0),
    v = i.deposit + (o?.deposit ?? 0),
    w = e ? o0(t, e) : 0,
    k = e2(t.seed, i.unit, t.local?.area ?? 42, t.mapId),
    M = d ? (operating?opsRentDueAmount(t):s5(t, d - t.time).lease) : 0,
    P = [
      i.title + " \xB7 已付 " + K(y),
      "含押金 " + K(i.deposit) + (i.held ? "，定金 " + K(i.held) + " 已抵。" : "。"),
      "月租 " + K(i.rate) + "，年涨 " + i.rise + "%，物业 " + K(i.management) + "/月。",
      "租约到 " + q0(r),
      d ? "下次扣款 " + q0(d) + " \xB7 " + K(M) : "租期内无后续扣款",
      !operating && f && a > t.time ? "已预付 " + i.months + " 个月，" + q0(f) + " 起按日计租。" : "",
      "营业 " + y0(k) + " \xB7 " + v0(k) + " \xB7 " + (k.fire ? "可用明火" : "禁用明火"),
      operating?"到期暂停开门，可续租一年或挂牌转让。":"提前退租不退押金、转让费和承接存货，按使用天数结算租金及物业。",
    ],
    T =
      e && !e.site && o
        ? e.priorSites?.length
          ? a3(o, t.local?.area).renovation
          : a3(o, t.local?.area).delivery
        : 0,
    E =
      e && o
        ? [
            o.name + " \xB7 已付 " + K(x) + "，含保证金 " + K(o.deposit) + "、罚款 " + K(e.penalty),
            "授权到 " + q0(l),
            e.site ? "本铺交付款已结清" : "待审铺交付 " + K(T),
            "经营期管理费 " + K(o.monthly) + "/月，抽成 " + Math.round(o.royalty * 100) + "%。",
            o.supply ? "指定采购，每月不低于 " + K(o.minimum) : "允许自主采购",
            (e.written.includes(8) ? "可自主加品" : "加品需经许可") +
              "，" +
              o.scope +
              "保护 " +
              o.radius +
              " 米。",
            "违规巡查按次数罚款，再犯解约并没收保证金。" + o.refund,
          ]
        : ["自营，无加盟费用或授权限制。"],
    O = [
      "普通借款 " +
        K(t.debt) +
        (t.debt ? "，每日利息 " + K(Math.ceil(t.debt * 5e-4)) + "，本金自主偿还。" : ""),
      "免息余额 " +
        K(u) +
        (g
          ? "，第" +
            p +
            `/36期
` +
            q0(g.at) +
            " 应还 " +
            K(g.amount)
          : ""),
      "赊购未付 " + K(X2(t)),
      ...m.map(
        (V) =>
          V.source + " \xB7 " + q0(V.at) + " " + K(V.amount) + (V.at <= t.time ? " 已到期" : ""),
      ),
      "预售待核销 " + K(operating?50*t.ops.presaleRemaining:p5(t)) + "，不计入借款。",
    ],
    z = s5(t, s0),
    Z = [
      [
        "房东租约",
        P.filter(Boolean).join(`
`),
      ],
      [
        "加盟合同",
        E.join(`
`),
      ],
      [
        "押金与保证金 \xB7 已含在实付中",
        "合计 " +
          K(v) +
          `，正常履约期满按合同结算。
提前退租不退房东押金。` +
          (o ? "现在退出加盟可退 " + K(w) + "。" : ""),
      ],
      [
        "贷款与货款",
        O.join(`
`),
      ],
      [
        "按当前安排 \xB7 未来24小时自动支出",
        "租金与物业 " +
          K(z.lease) +
          " \xB7 工资 " +
          K(z.staff) +
          `
利息 ` +
          K(z.interest) +
          " \xB7 还款 " +
          K(z.payment) +
          `
生活费 ` +
          K(z.living) +
          " \xB7 合计 " +
          K(z.total) +
          `
已列的到期款不重复相加。手动结货款、开业后管理费及抽成另计。`,
      ],
    ];
  return {
    lease: { ...i, end: r, nextLease: d, nextRent: f, leaseFee: M, paid: y },
    license:
      e && o
        ? {
            ...o,
            at: e.at,
            expires: l,
            nextCheck: e.nextCheck,
            written: [...e.written],
            warnings: e.warnings,
            paid: x,
            pending: T,
          }
        : void 0,
    borrowing: t.debt,
    aid: u,
    loan: s ? { ...s } : void 0,
    payment: g,
    suppliers: m,
    withheld: v,
    recoverable: w,
    tomorrow: z,
    cards: Z,
  };
}
function de(t, n, e) {
  let o = s2(t),
    i = _1(t),
    s = M3(t).map((c) => {
      let h = i.log
          .filter((d) => d.key.startsWith("培训/" + c.id + "/"))
          .map((d) => Number(d.key.split("/")[2])),
        f =
          c === o.owner
            ? [
                ...new Set([
                  ...c.skills,
                  ...Object.keys(i.skills)
                    .map(Number)
                    .filter((d) => ownerRank(t, d) > 0),
                  ...(i.active ? [i.active.brand.k] : []),
                ]),
              ]
            : [...c.skills];
      return {
        ...c,
        skills: f,
        trained: h,
        rota: [...c.rota],
        job: dutyName(t, c),
        duties: frontDuties(t, c),
        present: X5(c, t.time),
        hours: t3(c, o.hours),
        monthly: a4(c, o.hours),
      };
    }),
    r = n.pieces.map((c, h) => {
      let f = e.filter((u) => u.index === h),
        d = f.find((u) => u.reason)?.reason;
      return { ...c, name: l2(c.id)[0], status: d || (f.length ? "可用" : "已安装") };
    }),
    l = s.map((c) => [
      c.name + " \xB7 " + c.job + " \xB7 " + (c.present ? "已到岗" : "待到岗"),
      (c.duties ? frontLabels[c.duties] + " · " : "") +
        (c.role === 4 ? "店主自营" : K(c.pay) + (c.part ? "/时" : "/月")) +
        " \xB7 每周 " +
        Number(c.hours.toFixed(1)) +
        ` 小时
会做 ` +
        (c.skills.map((h) => g1[h]).join("、") || "暂无专项技能") +
        `
入职后培训 ` +
        (c.trained.map((h) => g1[h]).join("、") || "暂无"),
    ]),
    a = new Map();
  for (let c of r) {
    let h = c.name + " \xB7 " + c.status;
    a.set(h, (a.get(h) ?? 0) + 1);
  }
  return (
    l.push([
      "竣工清单 \xB7 " + t.room.power + " kW",
      Array.from(a, ([c, h]) => c + " \xD7 " + h).join(`
`),
    ]),
    { staff: s, hours: [...o.hours], equipment: r, roster: l }
  );
}
var f5 = 0.1,
  me = 0.15,
  fo = new Set(["set2", "set4", "screen", "lamp", "plant", "round", "stool"]),
  uo = (t) => (fo.has(t.id) ? 0.12 : me);
function a7(t, n) {
  return t.filter((e) => !n || (n === 1 ? e.seat || e.reason.includes("顾客") : !e.seat));
}
var mo = new Set(["mat", "door"]);
function l7(t, n, e, includeGrid = false) {
  let o = Math.ceil(t.w / f5),
    i = Math.ceil(t.h / f5),
    s = o * i,
    r = ($) => [(($ % o) + 0.5) * f5, (Math.floor($ / o) + 0.5) * f5],
    l = new Uint8Array(s),
    a = new Uint8Array(s),
    c = n.pieces,
    h = c.filter(($) => !mo.has($.id)).map(($) => ({ p: $, size: A2($), radius: uo($) })),
    f = new Map();
  for (let { p: $ } of h) f.set($, []);
  let d = t.doors.map(() => []),
    u = me - 1e-6,
    p = new Uint8Array(s);
  for (let {
    p: $,
    size: [Q, e1],
    radius: o1,
  } of h) {
    let a1 = f.get($),
      h1 = Math.max(0, Math.floor(($.x - Q / 2 - 0.58) / f5)),
      m1 = Math.min(o, Math.ceil(($.x + Q / 2 + 0.58) / f5)),
      M1 = Math.max(0, Math.floor(($.y - e1 / 2 - 0.58) / f5)),
      u1 = Math.min(i, Math.ceil(($.y + e1 / 2 + 0.58) / f5));
    for (let F = M1; F < u1; F++) {
      let I = Math.max(0, Math.abs((F + 0.5) * f5 - $.y) - e1 / 2);
      for (let A = h1; A < m1; A++) {
        let j = F * o + A,
          N = Math.max(0, Math.abs((A + 0.5) * f5 - $.x) - Q / 2),
          W = N * N + I * I;
        W < o1 * o1 - 1e-7 ? (p[j] = 1) : W <= 0.56 * 0.56 && (N <= 0.2 || I <= 0.2) && a1.push(j);
      }
    }
  }
  for (let $ = 0; $ < s; $++) {
    if (p[$]) continue;
    let [Q, e1] = r($);
    if (
      !z5(t.poly, Q - u, e1 - u) ||
      !z5(t.poly, Q + u, e1 - u) ||
      !z5(t.poly, Q + u, e1 + u) ||
      !z5(t.poly, Q - u, e1 + u)
    )
      continue;
    l[$] = 1;
    let o1 = Y5(n, Q, e1);
    ((a[$] = o1 === 0 ? 1 : 0),
      t.doors.forEach(([a1, h1], m1) => {
        let M1 = Math.abs(m1 ? Q - a1 : e1 - h1),
          u1 = Math.abs(m1 ? e1 - h1 : Q - a1);
        M1 <= 0.53 && u1 < 0.6 && d[m1].push($);
      }));
  }
  let g = h.filter(({ p: $ }) => $.id === "wall" || $.id === "screen");
  function m([$, Q], e1) {
    for (let {
      p: o1,
      size: [a1, h1],
    } of g) {
      let m1 = 0,
        M1 = 1;
      for (let u1 = 0; u1 < 2; u1++) {
        let F = u1 ? Q : $,
          I = e1[u1] - F,
          A = (u1 ? o1.y : o1.x) - F,
          j = (u1 ? h1 : a1) / 2;
        if (Math.abs(I) < 1e-7) {
          if (Math.abs(A) > j) {
            M1 = -1;
            break;
          }
        } else {
          let N = (A - j) / I,
            W = (A + j) / I;
          ((m1 = Math.max(m1, Math.min(N, W))), (M1 = Math.min(M1, Math.max(N, W))));
        }
      }
      if (m1 < M1) return !0;
    }
    return !1;
  }
  let b = d.flat();
  function y($) {
    let Q = new Uint16Array(s),
      e1 = new Int32Array(s),
      o1 = 0;
    for (let a1 of b) {
      if (!$[a1] || Q[a1]) continue;
      let h1 = 1;
      ((e1[0] = a1), (Q[a1] = ++o1));
      for (let m1 = 0; m1 < h1; m1++) {
        let M1 = e1[m1];
        for (let u1 of [M1 - 1, M1 + 1, M1 - o, M1 + o])
          !$[u1] || Q[u1] || Math.abs((M1 % o) - (u1 % o)) > 1 || ((Q[u1] = o1), (e1[h1++] = u1));
      }
    }
    return Q;
  }
  let x = y(l),
    v = y(a),
    w = [],
    k = [];
  for (let $ = 0; $ < s; $++) v[$] && w.push(r($));
  let M = [],
    P = [];
  (b.length || M.push("所有入口被挡住"),
    d.forEach(($, Q) => {
      $.some((e1) => v[e1]) || P.push((Q ? "侧门" : "正门") + "未通前厅");
    }));
  let T = c.filter(($) => standaloneTables.has($.id)),
    barTables = c.filter(($) => isBareBar($.id)),
    E = new Set(),
    O = new Map(),
    z = new Set(["counter", "pass", "sink", "prep", "fridge", "rack", "bin"]),
    Z = [],
    V = 0,
    _ = 0,
    J = ([$, Q], [e1, o1]) => Math.hypot($ - e1, Q - o1);
  function C($, Q, e1) {
    let o1,
      a1 = 1 / 0;
    for (let h1 of $) {
      let m1 = r(h1),
        M1 =
          J(Q, m1) + (Z.some((u1) => J(m1, u1) < 0.45) ? 1.1 : 0) + (e1 && J(m1, e1) < 0.6 ? 3 : 0);
      M1 < a1 && ((o1 = m1), (a1 = M1));
    }
    return (o1 && Z.push(o1), o1);
  }
  for (let [$, Q] of c.map((e1, o1) => [o1, e1])) {
    let e1 = f.get(Q) ?? [],
      o1 = [Q.x, Q.y];
    if (includeGrid && isBareBar(Q.id)) {
      const zLen = Z.length;
      const [F, I] = A2(Q);
      const front = C(e1.filter(cell => v[cell] && !m(r(cell), o1)), o1);
      const staffCells = e1.filter(cell => x[cell] && !m(r(cell), o1));
      const opp = front && staffCells.filter(cell => {
        const pt = r(cell);
        const axis = Math.abs(front[0] - Q.x) / F > Math.abs(front[1] - Q.y) / I ? 0 : 1;
        return (pt[axis] - o1[axis]) * (front[axis] - o1[axis]) < 0 &&
          Math.abs(pt[axis] - o1[axis]) > (axis ? I : F) / 2;
      });
      const back = opp?.length ? C(opp, o1, front) : void 0;
      Z.length = zLen;
      if (front && back && J(front, back) >= 0.45)
        k.push({ index: $, at: o1, stand: back, customer: front, reason: "", seat: false });
    }
    if (z.has(Q.id) || Q.id.startsWith("gear:")) {
      let u1 = Q.id === "counter" || Q.id === "pass",
        [F, I] = A2(Q),
        A = e1.filter((Y) => {
          if (!x[Y]) return !1;
          let [U, t1] = r(Y);
          return !m(
            [U, t1],
            [
              Math.max(Q.x - F / 2, Math.min(Q.x + F / 2, U)),
              Math.max(Q.y - I / 2, Math.min(Q.y + I / 2, t1)),
            ],
          );
        }),
        j = A.filter((Y) => v[Y]),
        N = u1 ? C(j, o1) : void 0,
        opposite = N && A.filter(cell => {
          const pt = r(cell);
          const axis = Math.abs(N[0] - Q.x) / F > Math.abs(N[1] - Q.y) / I ? 0 : 1;
          return (pt[axis] - o1[axis]) * (N[axis] - o1[axis]) < 0 &&
            Math.abs(pt[axis] - o1[axis]) > (axis ? I : F) / 2;
        }),
        W = C(opposite?.length ? opposite : A, o1, N),
        sameSpot = u1 && W && N && J(W, N) < 0.35,
        H = W ? (u1 && !N ? "顾客无法从前厅靠近" : sameSpot ? "柜台背后被挡，店员与顾客站位重叠" : "") : "设备旁没有可到达的站位";
      if ((k.push({ index: $, at: o1, stand: W, customer: N, reason: H, seat: !1 }), !H)) {
        let Y = O.get(Q.id) ?? new Set();
        for (let U of A) Y.add(x[U]);
        O.set(Q.id, Y);
      }
    }
    let a1 = l2(Q.id)[4] ?? 0;
    if (!a1) continue;
    let [h1, m1] = A2(Q),
      seatTables = Q.id.startsWith("set") ? [] :
        Q.id === "tallSeat" || Q.id === "stool" ? [...T, ...barTables] : T,
      M1 = seatTables.filter((u1) => {
        let [F, I] = A2(u1);
        return (
          Math.hypot(
            Math.max(0, Math.abs(Q.x - u1.x) - (h1 + F) / 2),
            Math.max(0, Math.abs(Q.y - u1.y) - (m1 + I) / 2),
          ) <= 0.75 && !m(o1, [u1.x, u1.y])
        );
      });
    // 包厢两端各有一米宽的门。外部寻路只到可达门口，包厢内全桌共享入口。
    let entry;
    if (isDiningRoom(Q.id)) {
      const axis = Q.turn % 2 ? 0 : 1;
      entry = C(e1.filter(cell => {
        if (!v[cell]) return false;
        const pt = r(cell);
        return Math.abs(pt[1-axis]-o1[1-axis]) <= .46 &&
          Math.abs(pt[axis]-o1[axis]) > l2(Q.id)[2]/2 && !m(pt,o1);
      }),o1);
    }
    for (let u1 = 0; u1 < a1; u1++) {
      let F =
          Q.id === "set2"
            ? u1
              ? 0.66
              : -0.66
            : Q.id === "set4"
              ? u1 % 2
                ? 0.38
                : -0.38
              : ((u1 + 0.5) / a1 - 0.5) * l2(Q.id)[1],
        I = Q.id === "set4" ? (u1 < 2 ? -0.71 : 0.71) : 0;
      if (tableSets[Q.id]) [F, I] = tableSets[Q.id][u1];
      for (let W = 0; W < Q.turn; W++) [F, I] = [-I, F];
      let A = [Q.x + F, Q.y + I],
        j = isDiningRoom(Q.id) ? entry : C(
          e1.filter((W) => v[W] && J(r(W), A) <= 1.05 && !m(r(W), A)),
          A,
        ),
        N =
          isDiningRoom(Q.id) ? (entry ? "" : "请让包厢任一门口通向前厅")
          : !M1.length && !Q.id.startsWith("set")
            ? "座位旁没有餐桌"
            : !j || Y5(n, ...A) !== 0
              ? "顾客无法靠近这个座位"
              : "";
      const nearest=M1.slice().sort((a,b)=>J([a.x,a.y],A)-J([b.x,b.y],A))[0];
      k.push({ index:$, at:A, stand:j, reason:N, seat:true,
        table:Q.id.startsWith("set") ? o1 : nearest && [nearest.x,nearest.y] });
      _++;
      if(!N) {
        V++;
        if(nearest) E.add(nearest);
      }
    }
  }
  c.forEach(($, Q) => {
    T.includes($) &&
      !E.has($) &&
      k.push({ index: Q, at: [$.x, $.y], reason: "餐桌旁没有可用座位", seat: !0 });
  });
  let S = P4(e),
    R = S.filter(($) => !c.some((Q) => Q.id === $)),
    B = S.filter(($) => !R.includes($) && !O.has($)),
    L = e.filter(($) =>
      Array.from(O.get("counter") ?? []).some((Q) => P4([$]).every((e1) =>
        O.get(e1)?.has(Q) || (e1==="fridge" && !S.includes("fridge") &&
          S.some(id=>isColdGear(id)&&O.get(id)?.has(Q)) &&
          (!C4[$].some(recipe=>recipe.some(item=>O8.has(item))) || S.some(id=>isFrozenGear(id)&&O.get(id)?.has(Q)))))),
    );
  (R.length && P.push("还没摆 " + R.map(($) => l2($)[0]).join("、")),
    B.length && P.push("无法使用 " + B.map(($) => l2($)[0]).join("、")),
    e.length &&
      !L.length &&
      (R.length || B.length
        ? M.push(...P.filter(($) => /还没摆|无法使用/.test($)))
        : M.push("设备被隔开，请留出相通的操作空间")),
    V || P.push("没有可用堂食座位，可做外带"),
    _ > V && P.push(_ - V + " 个座位不靠桌或无法入座"));
  const blockedRooms = new Set();
  let G = k.filter(st => {
    if (!st.reason || blockedRooms.has(st.index)) return false;
    if (isDiningRoom(c[st.index].id)) blockedRooms.add(st.index);
    return true;
  });
  return (
    G.some(($) => !$.seat) && !B.length && P.push("有设备缺少站位，请查看通行站位"),
    {
      walkable: w,
      ...(includeGrid ? { customerGrid: { cells: v, cols: o, entrances: d, point: r }, staffGrid: { cells: x, cols: o, entrances: d, point: r } } : {}),
      stations: k,
      issues: G,
      seats: V,
      total: _,
      problems: M,
      warnings: P,
      usable: L,
      missing: R,
      inaccessible: B,
    }
  );
}
function r0(t) {
  return (
    t.brand ||
    t.room?.name ||
    (t.venture?.service==="buffet"?buffetTypes[buffetType(t)].name:t.venture?.service==="banquet"?"喜宴酒席厅":"") ||
    (t.sign && !t.venture?.dishes.length ? "我的小店" : g1[t.kind] + "小馆")
  );
}
function K8(t, n) {
  let e = h3(t, n),
    o = _1(t),
    i = o.active,
    s = e2(n.seed, n.shop.networkId, n.area, n.mapId);
  t.team || (s2(t).hours = a6(s.open, s.close));
  let r = h5(t),
    l = r ? void 0 : e.built,
    a = ee(l),
    c = A4(t, a),
    h = c.kinds.length ? c.kinds : o.dishes,
    f = l ? l7(T3(n), l, h) : void 0,
    d = {
      built: !!l && !f?.problems.length,
      seats: f && o.service ? diningSeats(o.service,l,f).length : f?.seats ?? 0,
      style: (e.built ?? e.draft).style,
      listed: c.listed,
      kinds: h,
      ready: c.ready,
    },
    u = b0(t, d),
    p = [],
    g = [];
  const diningIssue=checkDining(t,n,l,f);
  if(diningIssue) { p.push(diningIssue); d.built=false; }
  ((!t.sign || t.local?.networkId !== e.unit) && p.push("请先签下铺面"),
    o.dishes.length || p.push("尚未选品"),
    i &&
      (k2(t, i) || p.push("原总部停业或授权到期，需处理加盟合同"),
      (!i.site || i.site.unit !== e.unit) && p.push("请先完成加盟审铺与交付"),
      c.listed && !c.kinds.includes(i.brand.k) && p.push("请上架加盟品牌的主营产品")),
    t.contractRecord &&
      t.time >= leaseEnd(t) &&
      p.push("该铺租约已到期"),
    l
      ? (JSON.stringify(e.built) !== JSON.stringify(e.draft) &&
          g.push("有未施工的调整，开业采用已完工的布置"),
        e.connected || p.push("请在装修页接通水电"),
        f && (p.push(...f.problems), g.push(...f.warnings)))
      : p.push(r ? "店铺仍在施工" : "还没有完成装修施工"),
    p.push(...(c.needsStock ? [] : c.blocked)));
  let m = (M) => u.skilled.includes(M),
    b = h.filter((M) => x0(s, M));
  (h.length !== b.length &&
    p.push(
      "租约限制 " +
        h
          .filter((M) => !b.includes(M))
          .map((M) => g1[M])
          .join("、") +
        "，请调整菜单",
    ),
    l && b.some((M) => e3(s, M).need > e.power) && p.push("菜单所需功率不足，请核对施工单增容"),
    l &&
      b.some((M) => {
        let P = e3(s, M);
        return P.water + P.hood + P.heat > (e.utilityPaid ?? 1 / 0);
      }) &&
      p.push("新增品类需要改造排烟或热源，请核对施工单"));
  let y = b.filter(m),
    staffEquip = y.filter((M) => !f || f.usable.includes(M)),
    x = staffEquip.filter((M) => c.usable.includes(M));
  const tech = techQuote(t, d.built && x.length ? x : c.kinds);
  if (tech.total > t.cash) p.push("开业技术费还差 " + K(tech.total - t.cash));
  (!y.length && h.length
    ? p.push("请安排店长或能制作该品类的" + makerName(h[0]) + "上班")
    : d.built && y.length && !staffEquip.length
      ? p.push("已排班人员与已完工设备品类不匹配，请核对人手或设备")
      : d.built && c.ready && !x.length
        ? p.push("请核对上架餐品的制作人员、设备与食材")
        : x.length && x.length < h.length && g.push("部分品类暂时无法出餐，开业仅按可出品品类收技术费"),
    t.cash - tech.total < 1e4 && g.push("开业后现金余量不多"),
    canPlanOpening(t) && !u.campaigns.length && g.push("尚未安排开业活动，可直接开业"),
    g.push(...c.warnings, ...u.warnings),
    p.push(...u.blocked));
  // Perishables come last. The opening check is recalculated before charging.
  if (c.needsStock && !p.length) p.push(...c.blocked);
  let v = [e.until, u.next, c.next].filter((M) => M > t.time).sort((M, P) => M - P),
    w = l?.pieces ?? [],
    k = Math.min(
      100,
      40 +
        d.style * 7 +
        Math.min(20, w.filter((M) => isDecoration(M.id)).length * 4),
    );
  return {
    site: d,
    staff: u,
    capacity: a,
    menu: c,
    kinds: h,
    tech,
    blocked: J6(p),
    warnings: J6(g),
    next: v[0] ?? 0,
    route: f,
    appeal: k,
    inProgress: r,
  };
}
function pe(t, n) {
  if (t.done || t.openingRecord || !t.sign) return;
  let e = K8(t, n);
  if (e.blocked.length || !t.room?.built || !t.contractRecord) return;
  if (!settleOpeningTech(t, e.tech)) return;
  let o = t.contractRecord,
    i = _1(t),
    s = i.active,
    r = t.room.built,
    l = t.relief,
    a = X2(t) + t.debt + (l ? l.principal - l.repaid : 0),
    c = Math.floor(t.time / 1440) - Math.floor(t.startedAt / 1440),
    h = [0, 0, 0, 0, 0, 0, 0],
    f = 0,
    d = 0;
  for (let v of i.log) {
    let w = /^(技术费|学习)\//.test(v.key) ? 6 : /^施工/.test(v.key)
      ? 0
      : /^(签约|带店|巡查|退出)/.test(v.key)
        ? 1
        : /^(备货|货款|自购)/.test(v.key)
          ? 2
          : /^(招聘|培训|解聘)/.test(v.key)
            ? 3
            : /^(证照|验收|活动|取消活动|预售|开业)/.test(v.key)
              ? 4
              : 5;
    v.sale?.outlay !== void 0 ? ((f += v.sale.revenue), (d += v.sale.outlay)) : (h[w] += v.cost);
  }
  let u = [
      ["房租预付", o.rentPaid],
      ["房东押金", o.deposit],
      ["转让与承接存货", o.fee + o.inventory],
      ["后续房租与物业", t.leaseExtras || 0],
      ["装修和添置设备", h[0]],
      ["加盟实付减退款", h[1]],
      ["采购与结清货款", h[2]],
      ["招聘与培训", h[3]],
      ["已付员工工资", t.payroll || 0],
      ["证照与活动净支出", h[4]],
      ["开业技术费", h[6]],
      ["市场调查等", h[5]],
      ...(d || f
        ? [
            ["历史试卖实付", d],
            ["历史试卖收入抵减", f ? -f : 0],
          ]
        : []),
      ["跨城交通", t.travel || 0],
      ["日常生活费", c * t.living],
      ["累计利息", t.interest],
    ],
    p = t.capital + t.debt + (l ? l.principal - l.repaid : 0) - t.cash,
    g = p - u.reduce((v, w) => v + w[1], 0);
  g && u.push(["前期选址与其他净支出", g]);
  let m = Object.entries(O0(r))
      .map(([v, w]) => l2(v)[0] + " \xD7 " + w + (v === "wall" ? "米" : ""))
      .join("、"),
    b = N0[r.style] + " \xB7 " + n.area + "㎡ \xB7 " + e.site.seats + " 座",
    y = [
      [
        "租约与押金",
        o.title +
          " \xB7 月租 " +
          K(o.rate) +
          " \xB7 " +
          o.years +
          ` 年
已预付 ` +
          o.months +
          " 个月，押金 " +
          K(o.deposit) +
          "。定金已抵扣，物业 " +
          K(o.management) +
          "/月。",
      ],
      [
        "经营方式",
        s
          ? s.brand.name +
            " \xB7 " +
            s.brand.subject +
            `
` +
            s.brand.term +
            " 年 \xB7 含保证金 " +
            K(s.brand.deposit) +
            `
管理费 ` +
            K(s.brand.monthly) +
            "/月，营业额抽成 " +
            Math.round(100 * s.brand.royalty) +
            "%，月采购下限 " +
            K(s.brand.minimum) +
            "。"
          : "自营 \xB7 " + i.dishes.map((v) => g1[v]).join("、"),
      ],
      [
        "装修与设备",
        b +
          `
已接通水电 \xB7 ` +
          t.room.power +
          " kW \xB7 吸引力 " +
          e.appeal +
          `
` +
          m,
      ],
      ["人员与活动", _9(t)],
      [
        "菜单与库存",
        he(t) +
          `
上架品名 \xB7 ` +
          e.menu.items.join("、"),
      ],
      [
        "后续应付",
        "经营借款 " +
          K(t.debt) +
          " \xB7 未结货款 " +
          K(X2(t)) +
          `
` +
          (l
            ? "免息借款尚余 " +
              K(l.principal - l.repaid) +
              `，按 36 期归还。
`
            : "") +
          "未核销券面 " +
          K(p5(t)) +
          `，不重复计入负债。
员工月薪估算 ` +
          K(e.staff.monthly),
      ],
      [
        "开业提醒",
        e.warnings.join(`
`) || "开业检查完成",
      ],
    ],
    x = {
      contracts: r7(t),
      inventory: de(t, r, e.route?.stations ?? []),
      at: t.time,
      name: r0(t),
      elapsed: t.time - t.startedAt,
      people: e.staff.people,
      layout: b,
      breakdown: u,
      summaries: y,
      cash: t.cash,
      prepaid: p5(t),
      owing: a,
      net: p,
      appeal: e.appeal,
    };
  return (
    (t.openingRecord = JSON.parse(JSON.stringify(x))),
    (t.done = "正式开业"),
    D2(t, "开业", r0(t) + " 正式开业"),
    t.openingRecord
  );
}
function be(t, n) {
  let e = s5(t, n - t.time);
  return (
    y1(n) +
    " " +
    f1(n) +
    `
生活费 ` +
    K(e.living) +
    " \xB7 利息 " +
    K(e.interest) +
    `
租金物业 ` +
    K(e.lease) +
    " \xB7 人工 " +
    K(e.staff) +
    (e.payment
      ? `
免息借款还款 ` + K(e.payment)
      : "") +
    `
剩余现金 ` +
    K(t.cash - e.total)
  );
}
var w5 = Math.PI * 2,
  p1 = "#603d31",
  O2 = "#986344",
  F1 = "#fff8df",
  E5 = "#f5b758",
  d3 = "rgba(87,46,25,.25)",
  T2 = "#e87a49",
  U0 = "#f9b67a",
  M2 = "#78ad53",
  m3 = "#327b62",
  R2 = "#ca5238",
  T1 = "#485359",
  z2 = "#b5c7c5",
  f2 = "#e8f4e9",
  B2 = "#819897",
  h2 = "#324047",
  E3 = "#92d3df",
  a0 = "#af592a",
  j2 = "#ffd06c",
  L3 = "#496d81",
  ge = [
    {
      wood: "#edb473",
      edge: "#bb693b",
      grain: "#d18d55",
      shine: "#ffe2a8",
      seat: "#c75b35",
      pad: "#f39551",
      tile: "#e7b882",
    },
    {
      wood: "#efcf97",
      edge: "#b48054",
      grain: "#cc9f65",
      shine: "#fff1c3",
      seat: "#247d70",
      pad: "#79c5a4",
      tile: "#d6e0ca",
    },
    {
      wood: "#b66045",
      edge: "#873d30",
      grain: "#a25036",
      shine: "#eb9859",
      seat: "#623737",
      pad: "#b84b3d",
      tile: "#db8f6d",
    },
    {
      wood: "#ffe9bc",
      edge: "#cd8d58",
      grain: "#e5bb86",
      shine: "#fff9de",
      seat: "#9e6e60",
      pad: "#e6ac98",
      tile: "#f2dcc8",
    },
  ],
  xe = (t) => ge[t] ?? ge[0];
function K0(t, n, e, o, i, s) {
  if (!(o > 0)) return;
  (t.save(), t.translate(n, e), t.scale(o / 100, o / 100));
  let r = ["", "#c9d5c6", "#cda882"][s] || xe(i).tile,
    l = Math.max(1.6, 45 / o),
    a = (c, h, f, d, u) => {
      ((t.fillStyle = u), t.fillRect(c, h, f, d));
    };
  if ((a(0, 0, 100 + 55 / o, 100 + 55 / o, r), o < 10)) {
    t.restore();
    return;
  }
  if (s === 1 || (!s && (i === 1 || i === 3))) {
    let h = i === 3 && !s,
      f = s === 1 ? "#a7b9ae" : h ? "#ddbea5" : "#b7c9b4",
      d = s === 1 ? "#d1ddce" : h ? "#f9e9d9" : "#e6ead6";
    (a(0, 0, 50, 50, d), a(50, 50, 50, 50, d));
    for (let u of [0, 50])
      (a(u, 0, l, 100, f),
        a(0, u, 100, l, f),
        o >= 27 && (a(u + l, 0, 1.7, 100, "#ffffff60"), a(0, u + l, 100, 1.7, "#ffffff60")));
    ((h || (!s && i === 1)) &&
      (t.beginPath(),
      t.moveTo(50, 43),
      t.lineTo(57, 50),
      t.lineTo(50, 57),
      t.lineTo(43, 50),
      t.closePath(),
      (t.fillStyle = h ? "#be9174" : "#8aae98"),
      t.fill(),
      o >= 35 && a(48.5, 48.5, 3, 3, F1)),
      o > 43 &&
        s === 1 &&
        (a(10, 36, 4, 2, "#b1c1ad"),
        a(19, 29, 2, 3, "#ecf1dc"),
        a(68, 16, 4, 2, "#dee7d8"),
        a(89, 75, 2, 2, "#b0c3ad")));
  } else {
    let c = s === 2,
      h = i === 2 && !c,
      f = c ? "#b18865" : h ? "#bb7456" : "#d29b67",
      d = c ? "#d4b691" : h ? "#e8a27d" : "#efc48d",
      u = h ? 4 : c ? 2 : 3,
      p = 100 / u;
    for (let g = 0; g < u; g++) {
      let m = g * p,
        b = h ? (g % 2 ? 25 : 0) : [12, 72, 43][g];
      if (
        (g % 2 === 1 && a(0, m, 100, p, d),
        a(0, m, 100, l, f),
        a(b, m, l, p, f),
        h && a(b + 50, m, l, p, f),
        o >= 20 && a(0, m + l, 100, 2.4, "#fff8dd66"),
        o >= 30 && !h)
      ) {
        let y = [33, 7, 56][g];
        (a(y, m + p * 0.36, 34, 1.5, "#ffedb477"),
          a(y + 9, m + p * 0.64, 23, 1.5, "#925d2930"),
          a(y - 4, m + p * 0.56, 8, 1.3, "#935a232f"));
      }
    }
  }
  t.restore();
}
