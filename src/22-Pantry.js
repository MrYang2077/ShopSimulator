function pantryChoice(selected, title, action) {
  return [(selected ? "✓ " : "") + title, action, selected ? "#e66415" : undefined];
}
function pantryDiscardLabel(hours) {
  return hours < 0 ? "打烊清过期" : hours ? "提前 " + hours + " 小时报损" : "自动清过期";
}
var PantryPage = class extends PrepPage {
  constructor() {
    super(...arguments);
    this.cap = { dry: 0, cold: 0, frozen: 0 };
    this.back = () => {};
    this.showDetail = false;
  }
  open(e, o, i = 0) {
    ((this.back = e), (this.cap = o), this.go(i));
  }
  go(e) {
    e === 0 ? this.menu() : e === 1 ? this.shop() : this.stock();
  }
  headRow(e) {
    (this.top(["我的菜单", "进货清单", "门店库存"][e], this.back),
      this.tabs(15, 82, 402, 43, ["菜单", "采购", "库存", "选品"], e, (o) =>
        o === 3 ? this.p.menu() : this.go(o),
      ));
  }
  menu(e = -1, o = 0, filter = 0) {
    let { s: i, p: s, v: r } = this;
    const report = s.workshop.report();
    const early = !isOperating(i) && (report.inProgress || report.blocked.some(reason => !report.menu.blocked.includes(reason)));
    this.grid((l) => {
      this.headRow(0);
      let a = T4(i),
        category = a.filter((d) => e < 0 || e === d.k),
        c = category.filter(d => !filter || d.live === (filter === 1)),
        h = A4(i, this.cap),
        f = u3(i, this.cap);
      const opMode = typeof isOperating === "function" && isOperating(i);
      const arOn = opMode && i.ops?.autoRestock?.enabled;
      const hasShort = a.some((u) => u.live && !early && !u.soldOut && Q6(u, f).length);
      (this.box(15, 136, 402, 54, 12, U1),
        this.text(
          r.service==="buffet" ? buffetTypes[buffetType(i)].name+" · "+K(diningRate(i))+" / 位" : r.service==="banquet" ? "酒席套餐 · "+K(diningRate(i))+" / 桌" : early
            ? "已上架 " + h.listed + " 款"
            : arOn
              ? "上架 " + h.listed + " 款 · 托管补货已开"
              : "上架 " + h.listed + " 款    可做 " + h.ready + " 款",
          28,
          152,
          15,
          "white",
        ),
        this.text(
          early && h.needsStock
            ? "先定菜单和价格，食材临近开业再买"
            : h.blocked[0] ||
              h.warnings[0] ||
              (arOn ? "打烊自动按销量补货，点餐品可改价或下架" : "点餐品调整价格、规格、套餐和时段"),
          30,
          175,
          12,
          "#ffdfa8",
          "left",
          !1,
          365,
        ),
        r.dishes.length > 1
          ? this.button(
              277,
              141,
              128,
              27,
              e < 0 ? "全部品类 \u25BE" : g1[e] + " \u25BE",
              () =>
                s.popup(
                  "筛选品类",
                  "查看已选择的餐饮项目",
                  pantryChoice(e < 0, "全部品类", () => this.menu()),
                  ...r.dishes.map((d) => pantryChoice(d === e, g1[d], () => this.menu(d))),
                ),
              v1,
              X,
              13,
            )
          : c.length && this.text(g1[c[0].k], 400, 153, 14, "#fff0d6", "right"),
        this.tabs(15, 195, 402, 33, ["全部 " + category.length, "已上架 " + category.filter(u => u.live).length, "未上架 " + category.filter(u => !u.live).length], filter,
          tab => this.menu(e, 0, tab)),
        this.viewport(234, this.base - 6, c.length * 66 + 38, l, (d) => {
          (c.forEach((u, p) => {
            const g = d + 66 * p + 1;
            if (g + 62 < 234 || g > this.base) return;
            const m = B0(u), b = Q6(u, f), shortage = u.live && !early && b.length && !u.soldOut;
            const status = !u.live ? "草稿" : u.soldOut ? "售罄" : !W0(i, u) ? "时段超限"
              : shortage ? "缺 " + b.join("、") : u.limit ? "限 " + u.limit + " 份" : early ? "已上架" : "可制作";
            this.box(15, g, 402, 62, 10, u.live ? "#fffdf7" : "#fbf4e7");
            this.box(21, g + 6, 50, 50, 10, "#f7e7c7");
            R5(s.ctx, g1[u.k], u.k % 3, 46, g + this.y + 31, 46, m);
            this.text(m, 80, g + 13, 15, X, "left", true, 154);
            this.text(status, 335, g + 13, 11, shortage || u.soldOut || !W0(i,u) ? r1 : u.live ? D : q, "right", true, 98);
            this.text([t7[u.role], e7[u.period], F8[u.size], u.combo >= 0 && "套餐", u.extra && "加料"].filter(Boolean).join(" · "),
              80, g + 31, 11, q, "left", false, 254);
            this.text(u.service==="buffet" ? diningSection(u.k)+"台 · 含在票价内" : u.service==="banquet" ? diningSection(u.k)+" · 含在整桌套餐内" : u.prices.map((v, w) => u.channels[w] && E8[w] + K(v)).filter(Boolean).join("   "),
              80, g + 49, 12, D, "left", true, 256);
            this.hit(15, g, 325, 62, () =>
              this.edit({ ...u, channels: [...u.channels], prices: [...u.prices] }, () => this.menu(e, l, filter)));
            this.button(343, g + 10, 66, 42, u.live ? "下架" : "上架", () => {
              const v = s7(i, { ...u, live: !u.live, soldOut: false });
              s.toast(v || m + (u.live ? "已下架" : "已上架"), v ? "warn" : "ok");
            }, u.live ? v1 : D, u.live ? r1 : "white", 13);
          }),
            this.text(
              c.length
                ? r.service==="buffet" ? "点任意餐品编辑全店票价 · 每人两轮菜品" : r.service==="banquet" ? "上架即加入套餐 · 点任意餐品统一调整桌价" : "默认售价可随时修改。加盟店另受书面协议约束。"
                : !a.length ? "先在选品中确定经营方向。" : filter === 1 ? "暂无上架餐品" : "该品类餐品已全部上架",
              216,
              d + c.length * 66 + 19,
              13,
              q,
              "center",
              !1,
              390,
            ));
        }),
        this.footer(
          "回到店内",
          this.back,
          !a.length
            ? "去选品"
            : h.listed
              ? early
                ? "筹备时间表"
                : hasShort
                  ? "一键急补缺料"
                  : arOn
                    ? "补货托管设置"
                    : "按菜单备货"
              : "上架首款",
          () => {
            if (!a.length) return s.menu();
            h.listed ? (early ? openShopTimeline(s.workshop, () => this.menu(e,l,filter)) : this.shop()) : (re(i), s.toast("每个品类的首款已上架，可随时改价", "ok"));
          },
        ));
    }, o);
  }
  edit(e, o, i = 0) {
    let { p: s, s: r } = this,
      l = c2(e.k), buffet = e.service==="buffet", banquet=e.service==="banquet";
    this.grid((a) => {
      (this.top("编辑 \xB7 " + B0(e), o),
        this.tabs(15, 82, 402, 43, [buffet?"按位定价":banquet?"整桌定价":"渠道定价", "规格套餐", "实采成本"], i, (d) =>
          this.edit(e, o, d),
        ));
      let c = H0(e, !e.channels[0]),
        h = u3(r, this.cap),
        estCost = A3(G2(c).reduce((sum, [item, qty]) => sum + L8(item) * qty, 0)),
        suggestPrice = Math.max(3, Math.round(estCost * 2.2)),
        underCost = e.channels.some((on, idx) => on && e.prices[idx] < estCost);
      this.viewport(137, this.base - 6, i === 0 ? 520 : i === 1 ? 424 + Math.ceil(l.items.length / 2) * 48 : 685, a, (d) => {
        if (i === 0)
          (e.service ? this.diningCard(e,d) : (this.box(15, d + 2, 402, 234),
            this.text("销售渠道", 30, d + 24, 16),
            this.text(
              "估算成本 " + K(estCost) + (underCost ? " · 售价低于成本" : " · 建议 " + K(suggestPrice)),
              400,
              d + 24,
              12,
              underCost ? r1 : D,
              "right",
              !0,
              250,
            ),
            E8.forEach((u, p) => {
              let g = d + 46 + p * 48,
                m = e.channels[p],
                low = m && e.prices[p] < estCost;
              (this.button(
                29,
                g,
                114,
                38,
                u + (m ? " · 开" : " · 关"),
                () => e.service ? this.p.toast("大店套餐仅限堂食") : (e.channels[p] = !m),
                m ? l1 : "white",
                m ? D : q,
                14,
              ),
                this.button(
                  156,
                  g,
                  247,
                  38,
                  K(e.prices[p]) + (low ? "  偏低 · 改价" : "   改价"),
                  () =>
                    w2(
                      u + "售价",
                      e.prices[p],
                      "估算成本 " + K(estCost) + "，含当前规格和套餐内所有商品。",
                      0.01,
                      9999,
                      (b) => {
                        ((e.prices[p] = b), (s.dirty = !0));
                      },
                      "price",
                    ),
                  low ? v1 : "white",
                  low ? r1 : m ? X : q,
                ));
            }),
            this.button(
              29,
              d + 192,
              374,
              34,
              "一键套用建议价（店内 " + K(suggestPrice) + " · 外卖 " + K(suggestPrice + Math.max(2, Math.round(suggestPrice * 0.12))) + "）",
              () => {
                let dlv = suggestPrice + Math.max(2, Math.round(suggestPrice * 0.12));
                e.prices = [suggestPrice, suggestPrice, dlv];
                s.toast("已更新为当前规格建议价", "ok");
              },
              l1,
              D,
              12,
            )),
            this.text("供应时段", 20, d + 258, 15),
            this.text("主营铺面的租约优先", 406, d + 258, 13, q, "right"),
            this.tabs(15, d + 277, 402, 42, e7, e.period, (u) => (e.period = u)),
            this.text("餐品定位", 20, d + 343, 15),
            this.tabs(15, d + 361, 402, 41, t7, e.role, (u) => (e.role = u)),
            this.button(
              15,
              d + 418,
              197,
              43,
              e.limit ? "限 " + e.limit + " 份 / 日" : "不限量 · 设上限",
              () => this.limitSheet(e),
              v1,
              X,
            ),
            this.button(
              220,
              d + 418,
              197,
              43,
              e.soldOut ? "恢复供应" : "设为售罄",
              () => (e.soldOut = !e.soldOut),
              e.soldOut ? v1 : l1,
              e.soldOut ? r1 : D,
            ),
            this.text(
              W0(r, e)
                ? "改好后点下方保存，限量为 0 表示不限。"
                : "这个时段超出租约营业时间，开业时无法供应。",
              21,
              d + 482,
              14,
              W0(r, e) ? q : r1,
            ));
        else if (i === 1)
          (this.text("单品份量", 20, d + 22, 16),
            this.tabs(
              15,
              d + 42,
              402,
              43,
              ["小份", "常规份", "大份"],
              e.size,
              (u) => (e.size = u),
            ),
            this.box(15, d + 100, 402, 70),
            this.text("再加半份" + H8(e), 31, d + 134, 16),
            this.button(
              271,
              d + 115,
              132,
              39,
              e.extra ? "已加料 \u2713" : "不加料",
              () => (e.extra = !e.extra),
              e.extra ? l1 : "white",
              e.extra ? D : q,
            ),
            this.text("搭配套餐", 20, d + 198, 16),
            this.text("搭配餐品按常规份量计算", 410, d + 198, 13, q, "right"),
            [-1, ...l.items.keys()]
              .filter((u) => u !== e.slot)
              .forEach((u, p) => {
                let g = e.combo === u;
                this.button(
                  15 + (p % 2) * 204,
                  d + 219 + Math.floor(p / 2) * 48,
                  198,
                  40,
                  (g ? "\u2713  " : "") + (u === -1 ? "单独售卖" : "搭配 " + l.items[u]),
                  () => (e.combo = u),
                  g ? l1 : "white",
                  g ? D : X,
                );
              }),
            this.box(15, d + 224 + Math.ceil(l.items.length / 2) * 48, 402, 168, 13, v1),
            this.text("每份估算成本 " + K(estCost) + (e.service?" · 已含在套餐内":" · 建议价 " + K(suggestPrice)), 29, d + 245 + Math.ceil(l.items.length / 2) * 48, 14, r1),
            this.paragraph(i7(c), 29, d + 271 + Math.ceil(l.items.length / 2) * 48, 364, 13),
            !e.service && this.button(
              29,
              d + 344 + Math.ceil(l.items.length / 2) * 48,
              374,
              36,
              "一键套用当前规格建议价",
              () => {
                let dlv = suggestPrice + Math.max(2, Math.round(suggestPrice * 0.12));
                e.prices = [suggestPrice, suggestPrice, dlv];
                s.toast("已同步建议价：" + K(suggestPrice) + " / 外卖 " + K(dlv), "ok");
              },
              D,
              "white",
              13,
            ));
        else {
          let u = d + 5;
          for (let p of e.service ? [false] : [false,true]) {
            let g = ce(e, h, p);
            (this.box(15, u, 402, 261),
              this.text(p ? "外带与外卖" : "堂食", 30, u + 26, 17),
              this.text(
                g.total === void 0 ? "待到货" : K(g.total) + " / 份",
                400,
                u + 26,
                17,
                D,
                "right",
              ),
              this.pair(u + 67, "原料", K(g.food)),
              this.pair(u + 101, "包装", K(g.pack)),
              this.pair(u + 135, "预留损耗", K(g.waste)),
              this.paragraph(
                g.unknown.length ? "缺少可用批次 \xB7 " + g.unknown.join("、") : g.parts.join("，"),
                30,
                u + 174,
                362,
                13,
                q,
              ),
              (u += 274));
          }
          this.paragraph(
            "按有效期最近的可用批次核算。损耗率按进货品质估计。运费、房租、人工和平台费用另计。",
            23,
            u + 18,
            385,
            14,
            q,
          );
        }
      });
      let f = (d) => {
        let u = s7(r, { ...e, live: d }, e.service && e.prices[0]!==diningRate(r) ? e.prices[0] : undefined);
        if (u) return s.toast(u, "warn");
        (o(), s.toast(d ? "餐品设置已保存" : "已保存为下架草稿", "ok"));
      };
      this.footer(
        "存为草稿",
        () => f(!1),
        e.live ? "保存修改" : "保存并上架",
        () => f(!0),
      );
    });
  }
  diningCard(dish,y) {
    const feast=dish.service==="banquet", unit=feast?"桌":"位";
    this.box(15,y+2,402,234);
    this.text(feast?"整桌套餐价":"全店统一票价",30,y+28,17);
    this.text((feast?"酒席":buffetTypes[buffetType(this.s)].name)+" · 仅堂食",400,y+28,14,D,"right");
    this.button(28,y+52,376,48,K(dish.prices[0])+" / "+unit+"   ·   "+(feast?"修改桌价":"修改票价"),()=>
      w2(feast?"每桌套餐价":"每位票价",dish.prices[0],"保存后对全店所有新订单生效。",.01,9999,
        price=>{ dish.prices[0]=price; this.p.dirty=true; },"price"));
    const quote=packageQuote(T4(this.s).map(d=>d.k===dish.k&&d.slot===dish.slot?{...dish,live:true}:d));
    this.text((feast?"六人桌":"每位")+" · 估算食材 "+K(quote.cost)+" · 参考价 "+K(quote.reference),30,y+131,14,dish.prices[0]<quote.cost?r1:X,"left",true,372);
    this.text(feast?"本时段上架餐品每人各一份，分批送到桌。":"每位两轮菜品，可另取一份饮料、一份甜品。",30,y+168,14,q);
    this.text(feast?"每桌收一次套餐价，备货按六人桌估算。":"入场按整桌备料，多次取餐不再收费。",30,y+198,14,q);
  }
  limitSheet(e) {
    this.p.popup(
      "每日上限",
      "按该餐品所有销售渠道合计",
      ...[0, 10, 20, 50, 100].map((o) => pantryChoice(o === e.limit, o ? o + " 份" : "不限量", () => (e.limit = o))),
      pantryChoice(![0, 10, 20, 50, 100].includes(e.limit),
        "自定义",
        () =>
          w2(
            "每日上限",
            e.limit,
            "0 为不限量",
            0,
            9999,
            (o) => {
              ((e.limit = o), (this.p.dirty = !0));
            },
            "orders",
          ),
      ),
    );
  }
  discardSettings(refresh) {
    const { p, s } = this;
    const stock = v5(s), last = stock.lastDiscard;
    const summary = last ? "\n上次处理 " + A1(last.at) + " · " + last.count + " 批，成本 " + K(last.cost) : "";
    p.popup("保质期管理", "临期货默认优先用。可提前报损，损耗计入日结，不再扣款。仅处理已到货的现货，不动预付份数。" + summary,
      ...[0, 6, 12, -1].map(hours => pantryChoice((stock.discardHours ?? 0) === hours, pantryDiscardLabel(hours), () => {
        const apply = () => {
          stock.discardHours = hours;
          const result = pantryWriteOff(s);
          p.store?.();
          refresh(result.count);
          p.toast(result.count ? "已报损 " + result.count + " 批 · " + K(result.cost) : "已设置：" + pantryDiscardLabel(hours), "ok");
        };
        if (hours <= 0) return apply();
        const loss = pantryWriteOff(s, hours, s.time, true);
        p.popup("确认提前报损？", "剩余保质期不超过 " + hours + " 小时的现货将自动丢弃，无法找回。当前将处理 " +
          loss.count + " 批，共 " + loss.qty + " 份，成本 " + K(loss.cost) + "。开启补货托管时会按缺口补货。",
          ["确认开启", apply, "#a04b2f"], ["取消", () => {}]);
      })));
  }
  savePurchase(key, value) {
    const stock = v5(this.s);
    (stock.purchase ??= {})[key] = value;
    if (this.s.ops?.autoRestock) this.s.ops.autoRestock[key] = value;
    this.p.store?.();
  }
  shop(e) {
    const operating = typeof isOperating === "function" && isOperating(this.s);
    const ar = operating ? ensureOps(this.s, this.p.lot).autoRestock : null;
    const saved = ar || v5(this.s).purchase;
    pantryWriteOff(this.s);
    const suggest=!operating && e==null && saved?.portions==null;
    if(!operating)this.forecast=openingForecast(this.s,this.p.lot);
    e = e ?? saved?.portions ?? this.forecast?.portions ?? 15;
    const source = saved?.source ?? (this.v.active?.site ? 4 : 0);
    const i = {
      quantities: ar
        ? restockNeeds(this.s, this.cap, { ...ar, portions: e })
        : W8(this.s, this.cap, e),
      targets: ar?.targets ? { ...ar.targets } : {},
      source: source === 4 && !this.v.active?.site ? 0 : source,
      grade: saved?.grade ?? 1,
      credit: false,
    };
    if (suggest) {
      while (e>5) {
        const quote=R4(this.s,i,this.cap);
        if (!quote.limits.length && quote.total<=this.s.cash) break;
        e-=5;
        i.quantities=W8(this.s,this.cap,e);
      }
    }
    this.order(i, e);
  }
  order(e, o, i = 0) {
    let { s, p: r } = this,
      operating = typeof isOperating === "function" && isOperating(s),
      l = (c) => this.order(e, o, c),
      syncSmart = () => {
        const ar = operating ? ensureOps(s, r.lot).autoRestock : null;
        if (!ar) return;
        ar.mode = "smart";
        delete ar.targets;
        delete e.targets;
        e.quantities = restockNeeds(s, this.cap, ar);
        r.store?.();
        r.toast("已切换为按近3天销量智能补货", "ok");
        this.order(e, o);
      },
      a = (c) => {
        const ar = operating ? ensureOps(s, r.lot).autoRestock : null;
        if (ar) {
          ar.mode = "fixed";
          delete ar.targets;
        }
        this.savePurchase("portions", c);
        e.quantities = W8(s, this.cap, c);
        delete e.targets;
        this.order(e, c);
      };
    this.grid((c) => {
      this.headRow(1);
      let ar = operating ? ensureOps(s, r.lot).autoRestock : null,
        h = R4(s, e, this.cap),
        f = u3(s, this.cap),
        d = A4(s, this.cap),
        u = Object.keys(e.quantities);
      (this.box(15, 136, 402, 92, 14, U1),
        operating
          ? (this.text(ar.enabled ? (ar.mode === "smart" ? "智能补货托管中" : "固定份数托管中") : "补货托管 · 已关闭", 28, 158, 17, "white"),
            this.button(
              266,
              144,
              138,
              34,
              ar.enabled ? "关闭托管" : "开启每日托管",
              () => {
                ar.enabled = !ar.enabled;
                ar.source = e.source;
                ar.grade = e.grade;
                ar.portions = o;
                if (ar.enabled && e.targets && Object.keys(e.targets).length) ar.targets = { ...e.targets };
                r.store?.();
                r.toast(
                  ar.enabled
                    ? ar.mode === "smart"
                      ? "已开启智能托管：每日打烊按销量自动下单"
                      : "已开启每日打烊按固定份数自动补货"
                    : "已关闭自动补货，可随时重新开启",
                  "ok",
                );
              },
              ar.enabled ? D : N2,
              "white",
              12,
            ),
            this.text(
              ar.enabled
                ? ar.mode === "smart"
                  ? "每日打烊按近 3 天销量自动下单（易坏备 1 天、干货备 2 天）"
                  : "每日打烊自动补至每款 " + ar.portions + " 份" + (Object.keys(ar.targets || {}).length ? "（含单项微调）" : "")
                : "关闭后需手动下单，建议开启每日自动补货",
              28,
              190,
              12,
              "#ffe3af",
              "left",
              true,
              376,
            ),
            this.text(
              ar.lastNote ? "上次：" + ar.lastNote : "仓满会自动按比例少进，平时不用手动管库存",
              28,
              211,
              11,
              "#b9ecd7",
              "left",
              false,
              376,
            ))
          : (this.text("开业一键备料 · " + (this.v.service==="banquet"?o+" 桌":"每款 "+o+" 份"), 28, 158, 17, "white"),
            this.text(
              "按客流估计首日约 "+(this.forecast?.total||o)+(this.v.service?" 人，按套餐备料":" 份，已扣库存与在途。"),
              28,
              189,
              12,
              "#ffe3af",
              "left",
              true,
              376,
            ),
            this.text(
              "食材会过期，建议临近开业再下单，点下方按钮可一键备齐。",
              28,
              210,
              11,
              "#b9ecd7",
              "left",
              false,
              376,
            )),
        operating
          ? (this.button(
              15,
              235,
              197,
              38,
              (ar.mode === "smart" ? "✓ " : "") + "按销量智能补",
              syncSmart,
              ar.mode === "smart" ? D : v1,
              ar.mode === "smart" ? "white" : X,
              13,
            ),
            this.button(
              220,
              235,
              197,
              38,
              (ar.mode !== "smart" ? "✓ " : "") + "固定每款 " + o + " 份 ▾",
              () =>
                r.popup(
                  "改用固定份数补货",
                  "每天打烊补齐至设定份数；也可切回「按销量智能补」。",
                  pantryChoice(ar.mode === "smart", "按销量智能补", syncSmart),
                  ...[10, 15, 20, 30, 50].map((x) => pantryChoice(ar.mode !== "smart" && x === o, "每款 " + x + " 份", () => a(x))),
                  pantryChoice(ar.mode !== "smart" && ![10, 15, 20, 30, 50].includes(o), "自己填份数", () => w2("每款备货", o, "按每款的份数计算", 1, 999, a, "orders")),
                ),
              ar.mode !== "smart" ? D : v1,
              ar.mode !== "smart" ? "white" : X,
              13,
            ))
          : ([10, 15, 25].forEach((x, idx) => {
              this.button(
                15 + idx * 102,
                235,
                96,
                38,
                x + " 份" + ["轻备", "标准", "充足"][idx],
                () => a(x),
                o === x ? D : v1,
                o === x ? "white" : X,
                13,
              );
            }),
            this.button(
              321,
              235,
              96,
              38,
              "自定义 ▾",
              () => w2("每款备货", o, "按每款的份数计算", 1, 999, a, "orders"),
              ![10, 15, 25].includes(o) ? D : v1,
              ![10, 15, 25].includes(o) ? "white" : X,
              13,
            )),
        this.button(
          15,
          280,
          197,
          38,
          h.supplier + "  \u25BE",
          () => this.chooseVendor(e, () => l(c)),
          l1,
          D,
          13,
        ),
        this.button(
          220,
          280,
          197,
          38,
          h.label + "品质  \u25BE",
          () =>
            r.popup(
              "选择品质",
              "同一清单含运费比价。品质影响口碑，临期会拉低评价。托管补货会同步沿用此品质。",
              ...j8.map((x, v) => {
                const offer = R4(s, {...e, grade: v}, this.cap);
                const days = offer.rows.length ? Math.min(...offer.rows.map(row => row.shelf)) + "天起" : ["短保", "常规", "长保"][v];
                return pantryChoice(v === e.grade, x + "  " + (offer.total ? K(offer.total) : ["约79折","基准价","约1.24倍"][v]) + " · " + days + " · 预计损耗" + Math.round(100 * (offer.stale ? 0.12 : offer.waste)) + "%", () => {
                  e.grade = v;
                  this.savePurchase("grade", v);
                  l(c);
                });
              }),
            ),
          v1,
          X,
          13,
        ));
      let p = q8(s, this.cap, o),
        g = Object.keys(p).length > 0,
        m = h.travel ? l3(h.travel) + "送达" : "自提即入库";
      let b = g
        ? "部分原料已预付，可先提货，剩余缺口另购。"
        : h.limits.length
          ? h.limits.join(" \xB7 ") + "（装修加货架/冷柜可扩容）"
          : h.liable
            ? "合同指定总部供货，向其他渠道进货会违约。"
            : f.next
              ? "下批货 " + A1(f.next) + " 送达"
              : f.expired
                ? "过期货已从库存中扣除。"
                : "仓容（升） " + X6.map(zone => z3[zone] + " " + shopVolumeText(h.load[zone]) + "/" + this.cap[zone]).join(" · ");
      (this.box(15, 325, 402, 34, 9, h.limits.length || h.liable ? v1 : a5),
        this.text(b, 26, 342, 12, h.limits.length || h.liable ? r1 : Q1, "left", !0, 380));
      this.button(15, 365, 402, 34, "保质期管理 · " + pantryDiscardLabel(s.provisions.discardHours) + "  ▾",
        () => this.discardSettings(count => count ? this.shop(o) : l(c)), l1, D, 13);
      let y = 406;
      let viewH = this.showDetail ? Math.max(190, u.length * 66 + 64) : 184;
      (this.viewport(y, this.base - 8, viewH, c, (x) => {
        if (!this.showDetail) {
          this.box(15, x + 2, 402, 118, 13, "white");
          this.text(
            !d.listed
              ? "尚未上架餐品，请先到菜单页上架"
              : h.rows.length
                ? "本次可补 " + h.rows.length + " 种原料 · 预计 " + K(h.total)
                : "当前库存充足，暂无缺料",
            28,
            x + 25,
            16,
            h.rows.length ? X : D,
            "left",
            true,
            376,
          );
          this.text(
            "菜单可做 " + d.ready + " / " + d.listed + " 款 · " + h.pack + " 份/包 · " + m + " · 运费 " + K(h.freight),
            28,
            x + 54,
            12,
            q,
            "left",
            false,
            376,
          );
          this.text(
            operating && ar.enabled
              ? h.rows.length
                ? "✓ 托管已开启：平时等打烊自动补即可；若盘中缺料可点下方立即急补"
                : "✓ 托管已开启：已按销量备足原料，今天无需再手动进货"
              : "无需逐项挑选原料，点底部主按钮即可按当前菜单一键下单",
            28,
            x + 82,
            12,
            D,
            "left",
            true,
            376,
          );
          this.text(
            "提示：如需调整单项原料或查看各料保质期，可点下方展开明细。",
            28,
            x + 104,
            11,
            q,
            "left",
            false,
            376,
          );
          u.length &&
            this.button(
              15,
              x + 130,
              402,
              40,
              "展开原料明细（共 " + u.length + " 项） ▾",
              () => {
                this.showDetail = true;
                this.order(e, o, 0);
              },
              v1,
              X,
              13,
            );
          return;
        }
        this.button(
          15,
          x + 2,
          402,
          36,
          "收起原料明细 ▴",
          () => {
            this.showDetail = false;
            this.order(e, o, 0);
          },
          l1,
          D,
          13,
        );
        let listTop = x + 46;
        (u.length ||
          (this.text("菜单还没有可供货的餐品", 216, listTop + 52, 16, q, "center"),
          this.button(106, listTop + 91, 220, 41, "去编辑菜单", () => this.menu())),
          u.forEach((v, w) => {
            let k = listTop + 66 * w + 1;
            if (k + 60 < y || k > this.base) return;
            let M = h.rows.find((T) => T.name === v),
              P = R3(v);
            (this.box(15, k, 402, 58, 12),
              this.text(v, 26, k + 18, 14, X, "left", true, 111),
              M && this.text("保质 " + M.shelf + " 天", 204, k + 18, 11, M.shelf <= 1 ? r1 : D, "right"),
              this.text(
                z3[P] + " \xB7 库存 " + (f.stock[v] || 0) + " / 在途 " + (f.pending[v] || 0),
                29,
                k + 41,
                12,
                q,
                "left",
                !1,
                182,
              ),
              this.text(M ? K(M.price) + " / 份" : "本次不买", 249, k + 18, 13, q, "center", !1, 88),
              this.text(M ? K(M.subtotal) : "\u2014", 249, k + 40, 15, X, "center", !0, 88),
              this.button(
                306,
                k + 9,
                98,
                38,
                (M?.qty || 0) + " 份 \u25BE",
                () => this.adjust(e, v, h.pack),
                l1,
                D,
                14,
              ));
          }));
      }),
        this.footer(
          "查看库存",
          () => this.stock(),
          g
            ? "提取已付原料"
            : h.rows.length
              ? (operating && ar.enabled ? "立即急补 · " : "一键备齐 · ") + K(h.total)
              : d.listed
                ? "回到店内"
                : "去上架",
          () => {
            if (g)
              return r.popup(
                "提取预付料包",
                i7(p) +
                  `
按原批次保质期入库，不重复收费。`,
                [
                  "确认提货",
                  () => {
                    let x = le(s, this.cap, o);
                    (r.toast(x || "已从预付料包取货", x ? "warn" : "ok"), x || l(c));
                  },
                ],
              );
            if (!d.listed) return this.menu();
            if (!h.rows.length) return this.back();
            if (h.issue) return r.toast(h.issue, "warn");
            this.confirm(e);
          },
          h.rows.length ? N2 : D,
        ));
    }, i);
  }
  adjust(e, o, i) {
    let { p: s } = this,
      r = Math.ceil(e.quantities[o] / i) * i,
      l = (a) => {
        e.quantities[o] = a;
        const stock = u3(this.s, this.cap);
        const target = a ? a + (stock.stock[o] || 0) + (stock.pending[o] || 0) + (stock.sealed[o] || 0) : 0;
        (e.targets ??= {})[o] = target;
        const ar = this.s.ops?.autoRestock;
        if (ar?.enabled) {
          (ar.targets ??= {})[o] = target;
          s.store?.();
        }
        s.dirty = true;
      };
    s.popup(
      o + " · " + z3[R3(o)] + " · 每份约占 " + shopMl(o) + " 毫升",
      "现购 " + r + " 份，每 " + i + " 份一包。" +
        (this.s.ops?.autoRestock?.enabled ? "修改后将按现有量加本次采购量设置每日补货目标。修改每款份数可重置。" : "供应商按整包发货。"),
      ["减一包", () => l(Math.max(0, r - i))],
      ["加一包", () => l(r + i)],
      [this.s.ops?.autoRestock?.enabled ? "暂停补这项" : "本次不买", () => l(0)],
      ["填写份数", () => w2("采购份数", r, "0 表示本次不买", 0, 9999, l, "orders")],
    );
  }
  chooseVendor(e, o) {
    let { s: i, p: s } = this,
      r = n7.map((l, a) => {
        let c = R4(i, { ...e, source: a, credit: !1 }, this.cap),
          h = (c.travel ? l3(c.travel) : "自提") + " \xB7 " + K(c.total);
        return pantryChoice(a === e.source,
          l + " · " + (a === 4 && c.issue ? "待交付" : h + " · " + c.pack + "份/包"),
          () => {
            if (a === 4 && !this.v.active?.site) return s.toast("总部审铺交付后可下单", "warn");
            e.source = a;
            e.credit = false;
            this.savePurchase("source", a);
            o();
          },
        );
      });
    (this.v.active || r.pop(),
      s.popup(
        "选择供货商",
        "本地自提现取，批发适合囤货，合作社生鲜和粮食更便宜，配送适合急补。下方含运费，批发和配送可赊七天，额度合计 \xA53,000。" +
          (this.v.active?.brand.supply
            ? `
合同要求总部进货，开业后每月至少 ` +
              K(this.v.active.brand.minimum) +
              "。"
            : ""),
        ...r,
      ));
  }
  confirm(e) {
    let { s: o, p: i } = this,
      s = R4(o, e, this.cap),
      r = o.ops?.phase==="open" ? 0 : s5(o, s.minutes).total,
      l = [
        "食材有保质期，建议临近开业再采购。",
        s.rows.length
          ? "本单最早过期 " + A1(s.arrival + 1440 * Math.min(...s.rows.map((row) => row.shelf)))
          : "",
        s.region + " \xB7 " + s.label + "批次",
        s.rows.length +
          " 种货品 " +
          K(s.subtotal) +
          (s.goods === s.subtotal ? "" : "，整元结算 " + K(s.goods)) +
          `
运费 ` +
          K(s.freight),
        (o.ops?.phase==="open" ? "营业中后台备货" : "下单用时 " + l3(s.minutes)) + " \xB7 " + A1(s.arrival) + " 到货",
        s.limits.length ? "到货后 " + s.limits.join("、") + "。超出部分暂不可用，可回装修加货架/冷柜扩容。" : "",
        s.liable ? "总部要求指定采购，本单会被记为违规。" : "",
        s.stale ? "这批货部分距过期仅剩一天。" : "",
        r
          ? (Math.floor((o.time + s.minutes) / 1440) > Math.floor(o.time / 1440)
              ? "注意：本单耗时将跨零点，同步结算当日工资/生活费等 "
              : "期间工资、生活等支出 ") + K(r)
          : "",
        e.credit ? "记应付 " + K(s.total) + "，7 日内结清。" : "本次合计 " + K(s.total + r),
      ].filter(Boolean).join(`
`),
      a = [
        [
          e.credit ? "确认赊购" : "确认进货",
          () => {
            let c = fe(o, e, this.cap, s.time);
            if (c) return i.toast(c, "warn");
            (this.stock(),
              i.toast(
                s.arrival>o.time ? "下单成功 \xB7 " + A1(s.arrival) + " 送达" : "已入库，记在筹备手账",
                "ok",
              ));
          },
          N2,
        ],
      ];
    (s.canCredit &&
      a.push([e.credit ? "改为现付" : "七日赊账", () => this.confirm({ ...e, credit: !e.credit })]),
      a.push(["再想想", () => {}]),
      i.popup("确认采购", l, ...a));
  }
  stock(e = 0, o = 0) {
    let { s: i, p: s, cap: r } = this,
      l = v5(i);
    pantryWriteOff(i);
    this.grid((a) => {
      this.headRow(2);
      let c = u3(i, r),
        h = X2(i);
      (this.box(15, 138, 402, 102),
        X6.forEach((m, b) => {
          let y = 31 + b * 129,
            x = c.used[m],
            v = r[m],
            w = [r1, D, Q1][b];
          (this.text(z3[m], y, 160, 14, w),
            this.text(v ? shopVolumeText(x) + " / " + v + " 升" : "未配置", y, 184, 14, X, "left", !0, 117),
            this.box(y, 207, 101, 8, 4, "#efe4cd"),
            x && this.box(y, 207, (101 * x) / v, 8, 4, w));
        }));
      let f = Object.keys(c.overflow);
      (this.text(
        f.length
          ? "容量不足 \xB7 " + f.slice(0, 3).join("、") + " 超出部分不可用"
          : c.expired + " 批已过期 \xB7 " + c.soon + " 批临期",
        20,
        262,
        13,
        f.length || c.soon || c.expired ? r1 : q,
        "left",
        !0,
        224,
      ),
        this.button(248, 245, 169, 34, pantryDiscardLabel(l.discardHours) + " ▾",
          () => this.discardSettings(() => this.stock(e, a)), l1, D, 13),
        this.tabs(15, 284, 402, 40, ["库存", "在途", "临期过期", "应付"], e, (m) => this.stock(m)));
      let d = l.batches
          .filter(
            (m) =>
              !m.removed &&
              (e === 0
                ? l.orders[m.id].arrival <= i.time && m.expires > i.time && (m.qty > 0 || m.sealed > 0)
                : e === 1
                  ? l.orders[m.id].arrival > i.time && m.qty > 0
                  : m.qty > 0 && m.expires <= i.time + 1440 && l.orders[m.id].arrival <= i.time),
          )
          .sort((m, b) => m.expires - b.expires),
        u = l.orders.map((m, b) => ({ o: m, i: b })).filter((m) => m.o.debt),
        p = e === 3 ? u.length : d.length;
      this.viewport(335, this.base - 7, p * 78 + 2, a, (m) => {
        (p ||
          this.text(
            ["还没有入库的原料", "没有在途订单", "没有临期或过期的食材", "没有未结货款"][e],
            216,
            m + 67,
            15,
            q,
            "center",
          ),
          e === 3
            ? u.forEach(({ o: b, i: y }, x) => {
                let v = m + 78 * x + 2;
                (this.box(15, v, 402, 70),
                  this.text(b.source + "  " + K(b.debt), 28, v + 22, 16),
                  this.text(
                    A1(b.due) + (i.time > b.due ? " 已逾期" : " 到期"),
                    28,
                    v + 49,
                    14,
                    i.time > b.due ? r1 : q,
                  ),
                  this.button(296, v + 14, 108, 42, "结清", () =>
                    s.popup("结清货款", "支付 " + K(b.debt) + (i.ops?.phase==="open" ? "，营业中即时结清。" : "，用时 5 分钟。"), [
                      "确认结清",
                      () => {
                        let w = ue(i, y);
                        (s.toast(w || "货款已结清", w ? "warn" : "ok"), w || this.stock(3));
                      },
                    ]),
                  ));
              })
            : d.forEach((b, y) => {
                let x = m + 78 * y + 2;
                if (x + 70 < 335 || x > this.base) return;
                let v = l.orders[b.id],
                  w = b.expires <= i.time + 1440,
                  k = b.expires <= i.time;
                (this.box(15, x, 402, 70),
                  this.text(b.qty > 0 ? b.item + "  " + b.qty + " 份" : b.item + "  预付待提 " + b.sealed + " 份", 29, x + 21, 16, X, "left", !0, 270),
                  this.text(
                    "第" + (b.id + 1) + "批 · " + v.source + " · " + v.label + " · " + K(b.price) + "/份",
                    29,
                    x + 48,
                    13,
                    q,
                    "left",
                    !1,
                    235,
                  ),
                  this.text(
                    e === 1 ? "送达" : k ? "已过期" : "到期",
                    388,
                    x + 21,
                    13,
                    w ? r1 : q,
                    "right",
                  ),
                  this.text(
                    A1(e === 1 ? v.arrival : b.expires),
                    388,
                    x + 48,
                    13,
                    w ? r1 : D,
                    "right",
                  ),
                  this.icon("arrow", 402, x + 35, 13, q),
                  this.hit(15, x, 402, 70, () => this.detail(b, () => this.stock(e, a))));
              }));
      });
      let g = c.next > i.time && !(typeof isOperating === "function" && isOperating(i) && i.ops.phase === "open");
      this.footer(
        h ? "应付 " + K(h) : "去补货",
        () => (h ? this.stock(3) : this.shop()),
        g ? "等到下批送达" : "回到店内",
        () => {
          if (!g) return this.back();
          let m = c.next - i.time;
          s.popup(
            "等货送达",
            "快进 " + l3(m) + " 到 " + A1(c.next) + "。期间开支 " + K(s5(i, m).total) + "。",
            [
              "确认等待",
              () => {
                s.pay(m, 0) && this.stock();
              },
            ],
          );
        },
      );
    }, o);
  }
  detail(e, o) {
    let { s: i, p: s } = this,
      r = v5(i).orders[e.id],
      l = [
        r.source + " \xB7 " + r.region,
        "批次 " + (e.id + 1) + " \xB7 " + r.label + " \xB7 " + z3[e.zone],
        "每份约占 " + shopMl(e.item) + " 毫升，余货约 " + shopVolumeText(shopLitres(e.item, e.qty)) + " 升",
        "每份 " + K(e.price) + " · 预留损耗 " + Math.round(e.waste * 100) + "%",
        "送达 " + A1(r.arrival),
        "到期 " + A1(e.expires),
        "该订单合计 " + K(r.total) + (r.debt ? "（赊账）" : ""),
      ];
    e.sealed && l.push("本批另有 " + e.sealed + " 份已预付，可在采购页按计划提取。");
    let a = [];
    (r.arrival <= i.time &&
      a.push([
        "丢弃本批",
        () =>
          s.popup(
            "确认丢弃？",
            e.item +
              " " +
              e.qty +
              " 份" +
              (e.sealed ? "及预付 " + e.sealed + " 份" : "") +
              "，丢弃后不可找回，已付货款不退。",
            [
              "确认丢弃",
              () => {
                ((e.removed = !0), o(), s.toast("已丢弃该批原料"));
              },
              "#a04b2f",
            ],
          ),
      ]),
      s.popup(
        e.item + " \xB7 " + e.qty + " 份",
        l.join(`
`),
        ...a,
      ));
  }
};
