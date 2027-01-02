var N2 = "#c45125",
  l3 = (t) =>
    t >= 60 ? Math.floor(t / 60) + "小时" + (t % 60 ? (t % 60) + "分" : "") : t + "分钟",
  $2 = (t, n) => l3(t) + " \xB7 " + (n ? K(n) : "免费"),
  A1 = (t) => y1(t).split(" ")[0] + " " + f1(t),
  PrepPage = class extends Paper {
    constructor() {
      super(...arguments);
      this.limit = 0;
      this.resetScroll = (e = 0) => {};
    }
    get s() {
      return this.p.s;
    }
    get v() {
      return _1(this.s);
    }
    get base() {
      return this.p.H - this.y - 62;
    }
    top(e, o) {
      this.head(A1(this.s.time) + "   \xB7   " + K(this.s.cash), e, o, 102);
    }
    footer(e, o, i, s, r = D) {
      (this.button(15, this.base, 157, 44, e, o, "white", X),
        this.button(181, this.base, 236, 44, i, s, r, "white", 16));
    }
    grid(e, o = 0) {
      let i = o;
      ((this.resetScroll = (s = 0) => {
        ((i = s), (this.p.dirty = !0));
      }),
        this.page(
          () => e(i),
          (s, r) => ((i = Math.min(this.limit, Math.max(0, i - r))), (this.p.dirty = !0), !0),
        ));
    }
    viewport(e, o, i, s, r) {
      let { ctx: l, hits: a } = this.p,
        c = a.length,
        h = o - e;
      ((this.limit = Math.max(0, i - h)),
        (s = Math.min(this.limit, s)),
        l.save(),
        l.beginPath(),
        l.rect(0, e + this.y, 432, h),
        l.clip(),
        r(e - s),
        l.restore());
      for (let f = a.length - 1; f >= c; f--) {
        let d = a[f],
          u = Math.min(o + this.y, d[1] + d[3]);
        ((d[1] = Math.max(d[1], e + this.y)), (d[3] = u - d[1]), d[3] <= 0 && a.splice(f, 1));
      }
      if (this.limit) {
        let f = Math.max(25, (h * h) / i);
        this.box(422, e + ((h - f) * s) / this.limit, 4, f, 2, "#b58c68");
      }
    }
    pair(e, o, i, s = X) {
      const ctx=this.p.ctx;
      ctx.font='14px "Microsoft YaHei",sans-serif';
      const left=t4(Math.ceil(ctx.measureText(String(o)).width)+5,90,210);
      this.text(o,30,e,14,q,"left",false,left);
      this.text(i,400,e,15,s,"right",true,358-left);
    }
    paragraph(e, o, i, s, r = 14, l = X) {
      let a = this.p.ctx;
      a.font = r + 'px "Microsoft YaHei",sans-serif';
      for (let c of e.split(`
`)) {
        let h = "";
        for (let f of c)
          (h &&
            a.measureText(h + f).width > s &&
            (this.text(h, o, i, r, l, "left", !1, s + 3), (i += r + 7), (h = "")),
            (h += f));
        (this.text(h, o, i, r, l, "left", !1, s + 3), (i += r + 7));
      }
      return i;
    }
    receipt(e, o) {
      if (!e) return this.p.toast("余额不足或条件已变，未扣款", "warn");
      (o &&
        this.s.sign &&
        this.p.field.commit({
          label: e.title,
          topic: o,
          key: e.key,
          at: e.at,
          until: e.at,
          body: e.detail,
        }),
        this.p.popup(
          e.title,
          e.detail +
            `

` +
            A1(e.at) +
            "  \xB7  已记入筹备手账",
        ));
    }
    log(e, o = 0) {
      this.grid((i) => {
        (this.top("筹备手账", e),
          this.logContent(i, o, (s) => this.log(e, s), 82),
          this.footer("创业账本", this.p.wallet, "返回筹备", e));
      });
    }
    logContent(e, o, i, s) {
      this.tabs(15, s, 402, 43, ["全部记录", "选品调查", "加盟考察", "筹备收支"], o, i);
      let r = this.v.log.filter(
          (a) =>
            !o || (/^核验/.test(a.key) ? 2 : /^(市场|学习|试做|选品)/.test(a.key) ? 1 : 3) === o,
        ),
        l = r.reduce((a, c) => a + c.cost, 0);
      (this.text(r.length + " 条记录  \xB7  净支出 " + K(l), 20, s + 69, 15),
        r.length || this.text("选品、调查和签约的记录会保存在这里。", 216, 230, 15, q, "center"),
        this.viewport(s + 91, this.base - 8, r.length * 90, e, (a) =>
          r.forEach((c, h) => {
            let f = a + h * 90;
            f + 85 < s + 91 ||
              f >= this.base ||
              (this.box(15, f + 1, 401, 82),
              this.text(c.title, 29, f + 21, 15, X, "left", !0, 278),
              this.text(
                c.cost ? K(-c.cost) : "已记录",
                401,
                f + 21,
                14,
                c.cost > 0 ? N2 : D,
                "right",
              ),
              this.text(A1(c.at) + "   " + L1(c.city).title, 29, f + 45, 13, q),
              this.text(c.detail.replace(/\n/g, "  "), 29, f + 65, 13, q, "left", !1, 365),
              this.hit(15, f, 401, 83, () =>
                this.p.popup(
                  c.title,
                  A1(c.at) +
                    " \xB7 " +
                    L1(c.city).title +
                    `
` +
                    c.detail +
                    `
本笔净支出 ` +
                    K(c.cost),
                  ...this.p.kitchen.revisit(c.key),
                ),
              ));
          }),
        ));
    }
  };
var w4 = (t, n, e) => y5(t, n, 3) + "/" + (e ? "考勤" : "回访");
function v8(t, n) {
  let e = n ? 0 : 1440 - n2(t.time, 1440) + 720;
  return { minutes: e + (n ? 30 : 60), fee: n ? 0 : 60, at: t.time + e };
}
function D0(t) {
  let n = 10 + ((t.k * 7 + t.i * 3) % 13),
    e = t.trap === 3,
    o = t.trap === 2,
    i = n - 2,
    s = n + (t.strong ? 4 : 0),
    r = e ? 26 : o ? 14 : t.strong ? 0 : 6,
    l = s + (t.strong ? 6 : 3),
    a = t.trap === 5;
  return {
    ordinary: i,
    off: s,
    gift: r,
    show: l,
    couple: a,
    unpaid: a ? 32 : 0,
    payroll: a
      ? `夫妻各 06:00\u201322:00 \xB7 每人16小时
两人合计32工时，工资单均为零。收银结余未扣两人的人工。`
      : `早班 06:00\u201314:00，晚班 14:00\u201322:00
两人各8小时，月工资单合计 ` +
        K(t.trap === 4 ? 9200 : 8e3 + 400 * (t.i % 5)) +
        "。核对结余时还要看账上有没有列支。",
  };
}
function Yt(t, n, e) {
  let o = w4(t, n, e),
    i = C2(t, o);
  if (i) return i;
  let s = v8(t, e),
    r = D0(n);
  if (
    !(
      !C2(t, y5(t, n, 3)) ||
      x5({ ...t, time: t.time + s.minutes }, n.k, n.i).id !== n.id ||
      !y2(t, s.minutes, s.fee)
    )
  )
    return q1(
      t,
      o,
      n.name + (e ? " \xB7 排班和工资单" : " \xB7 不预约回访"),
      e
        ? r.payroll
        : `核对两次午市 12\u201313 时出餐单
带看日 \xB7 付款` +
            r.show +
            "份，赠品" +
            r.gift +
            `份
非带看日 \xB7 付款` +
            r.off +
            `份，无赠品
` +
            (n.trap === 3
              ? "总部帮工撤走，领券队伍消失了。"
              : n.trap === 2
                ? "半价补贴已结束，今天恢复原价。"
                : n.strong
                  ? "周末带看，平日同一时段人少些。"
                  : "商场赠券活动已经结束。"),
      s.fee,
    );
}
function k4(t, n) {
  let e = C2(t, w4(t, n, 0));
  return e
    ? e.detail +
        `
` +
        (C2(t, y5(t, n, 4))
          ? "普通老店 \xB7 同时段付款" + D0(n).ordinary + "份，无赠品。"
          : "去「私访老店」补同一时段的对照。")
    : "";
}
function $t(t, n, e) {
  if (!Number.isInteger(n) || !Number.isInteger(e) || n < 1 || n > 9999 || e < 1 || e > 31) return;
  let o = Math.round((D1[t.k][2] * 0.62 + 1) * 100),
    i = Math.round(o * t.markup);
  return { base: o / 100, contract: i / 100, unit: (i - o) / 100, total: ((i - o) * n * e) / 100 };
}
function Gt(t, n) {
  let e = (l) => C2(t, y5(t, n, l)),
    o = _1(t).active,
    i = o?.brand.id === n.id ? o.brand : r3(n, c5(t, n).written),
    s = [g1[n.k] + " \xB7 招商原话「" + n.pitch + "」"],
    r = C2(t, K5(t, n.k, 5))?.offer;
  if (e(5)) {
    let l = i.materials - i.marketStock;
    s.push(
      "首批同规格比批发" +
        (l >= 0 ? "贵" : "便宜") +
        K(Math.abs(l)) +
        "。" +
        (i.supply ? "每月最低订" + K(i.minimum) + "，淡季也要进吗？" : "后续可自采。") +
        (r
          ? "本地原料商报每份" + K(r) + "，起订量也相同吗？"
          : "再找原料商问一份" + c2(n.k).items[0] + "的用料价。"),
    );
  } else
    s.push(
      "加盟费" + K(i.fee) + "。还缺供货比价，" + c2(n.k).stock.split("、")[0] + "要按谁的价格拿？",
    );
  if (
    (e(6) &&
      s.push(
        "设备报价" +
          K(i.equipment) +
          "，厂价" +
          K(i.marketEquipment) +
          "。" +
          (i.decor === "forced" ? "另收装修" + K(i.decoration) + "/㎡。" : "安装费写进合同了吗？"),
      ),
    e(1) &&
      s.push(
        "台账在营" + n.stores + "家，近一年关" + n.closed + "家。招商算的是累计签约还是仍在经营？",
      ),
    e(3))
  ) {
    s.push(k4(t, n) || "带看那天发了多少赠品？回访一次，再和老店比。");
    let l = C2(t, w4(t, n, 1));
    s.push(l ? l.detail : "找店主要排班和工资单，家人顶班算工资了吗？");
  } else s.push("尚未看样板店，先查带看日的收银条和人工。");
  return (
    (e(0) || e(8)) &&
      s.push("签约主体为" + i.subject + "。退款条款写的是「" + i.refund + "」，与口头答复一致吗？"),
    e(7) && s.push("保护" + i.radius + "米，范围是" + i.scope + "。副牌也算吗？"),
    e(9) && s.push("把顾客口碑与平日实付对照，活动结束后还会再来吗？"),
    s.join(`

`)
  );
}
