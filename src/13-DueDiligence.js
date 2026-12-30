var H1 = (t) => "\xA5" + t.toLocaleString("en-US"),
  x4 = 480,
  z6 = 60,
  At = "退租按已用天数结清租金和物业费，不足一天按一天。押金、转让费和存货款不退，预付余租退回。",
  DueDiligence = class {
    constructor(n) {
      this.p = n;
      this.review = () => {
        let n = this.p,
          e = n.s,
          o = n.lot,
          i = e.leases[o.id],
          s = $1(e);
        if (this.audit) return n.popup("审约意见 \xB7 已归档", this.audit.body);
        let r =
            e.hold?.id === o.id
              ? e.hold.until
              : Math.min(i?.offerUntil || 1 / 0, e.deadlines[o.id] || 1 / 0),
          l = (e.time % 1440) + z6 >= 1440 ? v2(e) : 0,
          a = d4(e, s);
        if (r <= e.time + z6 + 30)
          return n.toast("审约后不够 30 分钟签约，请先处理留铺或报价期限", "warn");
        n.popup(
          "请人审合同",
          `核对本次报价的押付、涨租、额外费用、提前解约损失和经营限制。
审约 ` +
            H1(x4) +
            " \xB7 60 分钟" +
            (l ? "，跨日另付 " + H1(l) : "") +
            "。意见自动存入本铺笔记。相同条款可免费重看，改价需重新审。",
          [
            "委托审约 \xB7 " + H1(x4),
            () => {
              if (
                e !== n.s ||
                !d2(i) ||
                n.lot !== o ||
                e.sign ||
                this.audit ||
                a !== d4(e, $1(e)) ||
                e.time + z6 + 30 >= r
              )
                return n.toast("报价已变，请重新核对", "warn");
              let c = e.time;
              if (!y2(e, z6, x4)) return n.toast("余额不够支付审约及跨日费用", "warn");
              let h = u4(e, s, e.time + 30),
                f = V7(h, h.at),
                d = e2(e.seed, o.shop.networkId, o.area, e.mapId),
                u = e.cash - s.total - (e.time % 1440 >= 1410 ? v2(e) : 0),
                p = e.years > 1 ? Math.round(e.rent * (1 + s.rise / 100)) : e.rent,
                g = u - (v2(e) * 30 + e.rent + s.management),
                m = [
                  "审约意见 \xB7 " + y1(c) + " " + f1(c) + " \xB7 已收 " + H1(x4),
                  "月租 " + H1(e.rent) + "，租期 " + e.years + " 年，押金 " + H1(h.deposit) + "。",
                  "预付 " +
                    s.months +
                    " 个月租金 " +
                    H1(h.rentPaid) +
                    (s.held ? "，定金 " + H1(s.held) + " 已抵扣" : "") +
                    "。",
                  "付款后" +
                    (u < 0 ? "缺口 " + H1(-u) : "余 " + H1(u)) +
                    "。" +
                    (g < 0
                      ? "连一个月房租、物业和生活费都未留足，建议谈短付周期或换铺。"
                      : "再留一个月房租、物业和生活费后还余 " + H1(g) + "，另留设备和备货款。"),
                  s.rise && e.years > 1
                    ? "第二年月租涨至 " +
                      H1(p) +
                      "，全年多付 " +
                      H1((p - e.rent) * 12) +
                      "。可谈固定租金。"
                    : "本租期内租金不涨。",
                  s.management
                    ? "物业费另收 " +
                      H1(s.management) +
                      "/月，全年多付 " +
                      H1(s.management * 12) +
                      "，按月后付。"
                    : "物业费已含在房租内。",
                  "签后当天退租净损失 " +
                    H1(f.loss) +
                    "，含押金 " +
                    H1(h.deposit) +
                    "、转让和存货 " +
                    H1(h.fee + h.inventory) +
                    " 和首日租金、物业。" +
                    (s.fee + s.inventory ? "核对交接清单后再付款。" : ""),
                  p2(o).rule +
                    "。约定营业 " +
                    f1(d.open) +
                    "\u2013" +
                    (d.close === 1440 ? "24:00" : f1(d.close)) +
                    "。",
                  i.checked
                    ? "请按品类核对电力、排水及明火条件。"
                    : "尚未实测面积。审合同不能替代现场看铺。",
                ].join(`
`);
              ((i.audit = { basis: a, body: m, at: c }),
                n.field.commit({
                  front: o.id,
                  topic: "合同审查",
                  key: "审约/" + o.id + "/" + c,
                  label: o.title,
                  body: m,
                  at: c,
                  until: e.time,
                }),
                D2(e, "审约", o.title + " 审约 " + H1(x4)),
                n.refresh(),
                n.lot.id !== o.id || !d2(e.leases[o.id]) || a !== d4(e, $1(e))
                  ? n.close()
                  : n.contract(),
                n.popup("审约意见 \xB7 已归档", m));
            },
          ],
          ["取消", () => {}],
        );
      };
      this.release = () => {
        let n = this.p,
          e = n.s;
        if (!e.sign || e.done || !e.local) return;
        let o = e.folders.find((a) => a.lot === e.local?.id)?.entries.find((a) => a.topic === "签约"),
          i = e.contractRecord ?? (e.contractRecord = u4(e, $1(e), o?.until ?? e.time));
        if (!i || i.unit !== e.local.networkId) return n.toast("找不到该铺位的签约凭据", "warn");
        let s = e.time,
          r = Z7(e, i),
          l = [
            i.title + " \xB7 " + y1(i.at) + " 签订",
            "已付合计 " +
              H1(i.charged + i.held) +
              (i.held ? "（含定金抵扣 " + H1(i.held) + "）" : ""),
            "押金不退 " + H1(i.deposit) + "，转让和存货不退 " + H1(i.fee + i.inventory),
            "计租 " + r.days + " 天 \xB7 租金 " + H1(r.rentUsed) + " \xB7 物业 " + H1(r.service),
            "实际损失 " +
              H1(r.loss) +
              " \xB7 " +
              (r.refund < 0 ? "需补付 " + H1(-r.refund) : "退回 " + H1(r.refund)),
            ...(r.extra || r.presale
              ? ["已另付租金物业 " + H1(r.extra) + " \xB7 预售退款 " + H1(r.presale)]
              : []),
            ...(e.room || e.team ? ["退租将终止用工和施工，付出的装修款不退。"] : []),
            "结算后余额 " + H1(e.cash + r.refund),
          ].join(`
`);
        n.popup(
          "退租结算预览",
          l +
            `
退租后可继续找铺，本次成交条件失效。` +
            (e.venture?.active?.site
              ? `
加盟合约保留，新铺需重审。设备和首批料可带走，原装修款不退。`
              : ""),
          [
            "确认退租并继续选址",
            () => {
              if (e !== n.s || e.time !== s || e.contractRecord !== i)
                return n.toast("合同或时间有变，请重新结算", "warn");
              n.withLoading("正在结清租约", () => {
                let a = ot(e, i);
                if (!a) return n.toast("退租条件有变或余额不足", "warn");
                (D2(e, "退租", i.title + " 解约损失 " + H1(a.loss)),
                  n.field.commit({
                    label: i.title,
                    front: i.lot,
                    topic: "退租结算",
                    body: l,
                    key: "退租/" + i.at,
                    at: s,
                    until: s,
                  }),
                  n.close(),
                  n.reset(),
                  n.overview(),
                  n.toast("已退租 \xB7 实际损失 " + H1(a.loss), "info"));
              });
            },
            "#a64e33",
          ],
          ["保留租约", () => {}],
        );
      };
    }
    advice() {
      let n = this.p,
        e = n.s,
        o = n.lot,
        i = e.leases[o.id];
      if (e.difficulty > 1 || e.sign || e.done) return "";
      if (
        (e.hold?.id === o.id
          ? e.hold.until
          : Math.min(e.deadlines[o.id] || 1 / 0, i?.offerUntil || 1 / 0)) -
          e.time <=
        120
      )
        return "留给签约的时间不足两小时，先核对期限";
      if (!i?.checked) return "招租面积可能有出入，先实地看铺";
      if (d2(i)) {
        let r = $1(e);
        if (r.total > e.cash) return "签约资金还差 " + H1(r.total - e.cash);
        if (e.cash - r.total < e.rent + r.management + v2(e) * 30)
          return "签后不够一个月房租、物业和生活费";
        if (r.management) return "物业另收 " + H1(r.management) + "/月，别漏算";
      }
      return i.asked.includes(4)
        ? e.folders
            .find((r) => r.lot === o.id)
            ?.entries.some((r) => r.rows?.length && r.front === o.id)
          ? d2(i)
            ? "对照蹲点笔记，给淡日留周转金"
            : "问齐押付和转让条件再留定金"
          : "先蹲点，路过的人未必会进店"
        : "向房东问清能做什么餐饮";
    }
    get audit() {
      let n = this.p,
        e = n.s,
        o = e.leases[n.lot.id];
      return o?.audit?.basis === d4(e, $1(e)) ? o.audit : void 0;
    }
  };
var G1 = (t) => (t < 0 ? "\u2212" : "") + "\xA5" + Math.abs(Math.round(t)).toLocaleString("en-US"),
  R0 = (t) => y1(t) + " " + f1(t),
  i3 = ["邻铺访谈", "转让记录", "水电与设备", "街区公示"],
  c8 = [20, 30, 35, 15],
  X3 = {
    frontage: [
      "两边分开数了吗？",
      "过街多绕几分钟？",
      "早晚走的是同一边吗？",
      "站在店门口再数一遍",
      "等车的人会路过店门吗？",
      "我只关心饭点这半小时",
    ],
    school: [
      "校门几点开呀？",
      "住校走读，别混着算",
      "中午能出来买饭吗？",
      "午休一共多长时间？",
      "学生午饭从哪个门走？",
    ],
    rivals: [
      "排队的是顾客还是骑手？",
      "隔壁卖的也是这个价吗？",
      "老客一天能来几趟？",
      "午饭点去同行门口看看",
      "两家挨着会更招人吗？",
    ],
    history: [
      "上家开了几个月？",
      "问问邻居为啥换老板",
      "之前这铺子卖什么？",
      "转手几次了，能查吗？",
      "上家什么时候搬走的？",
    ],
    cash: [
      "押金也得占一笔钱",
      "首批进货的钱留了吗？",
      "装修完还剩多少？",
      "冷清月也得交租",
      "转让费算进去了吗？",
    ],
    rent: [
      "第二年房租别漏算",
      "涨租从哪年开始？",
      "逐年涨还是只涨一次？",
      "租满几年一共交多少？",
      "涨幅写进合同了吗？",
    ],
    equipment: [
      "旧冰柜先通电试试",
      "雨天再看看墙角",
      "电表够带几台机器？",
      "谁出设备维修费？",
      "后厨开足了会跳闸吗？",
    ],
  },
  h8 = [
    [
      `阿琴在车站对面卖早餐，数了整条街的客流。开门后才发现，通勤客都在对面等车。
分开数两侧，顺着客人的路线走一次，再换饭点复核。`,
      `老秦看中学校附近一间空铺，却把住宿生当成午间客流。房东没提校门午休封闭，试营业只等来零星学生。
去校门口问清放行时段，再按饭点数一次。`,
      `小顾租了临街铺，门前很宽，却隔着一整条护栏。行人要绕到百米外的路口，外卖骑手也嫌停车麻烦。
先量两侧过街时间，再试走一次骑手取餐路线。`,
      `阿峰见隔壁两家奶茶排长队，以为再开一家也能吃满。实际三家分的是同一批熟客，新店日均只剩四十单。
蹲在门口记录进店顾客，问清多少人只认原品牌。`,
      `阿俊贪转让费便宜，签完才听说这铺半年换了三位老板。房东说是修路闹的，邻居却说下水道一到饭点就返味。
接手前先查施工公示，再挑饭点进店闻一闻。`,
      `小岑租下便宜转角铺，开业才发现卷帘门正对高台阶，推车和婴儿车都难进。招牌又被树挡住，熟客总走过头。
站在十米、二十米各看一次，确认店招和入口是否一眼可见。`,
    ],
    [
      `小珂见月租便宜，爽快签了押二付六。设备、首批原料还没下单，租金已把现金压住，开业只能一拖再拖。
把押金、首期租金和两个月固定开支放在一张纸上算。`,
      `小陶把首期租金都谈下来了，交付时才知道电表要增容。账上只剩三千，开业推迟了一个月。
签约前记得查设备，也要核验电表和线路。`,
      `小满加盟时只看宣传册，没问每月要进多少货。总部强制压来的货占满后厨，两箱短保原料还没卖出就过期。
签约前核对供货价、退换货条款和每月最低起订量。`,
      `阿蕊交了加盟费才知道，每月流水还要抽成，原料也高于市场。总部承诺的客流没写进合同，月末怎么算都亏。
把加盟费、保证金、抽成比例和原料价逐项写下来问。`,
      `阿澄盘下带设备的转让店，店主说半价清库存。清点才发现许多包装受潮，赠品还不肯折价。接店后光丢货就损失六千元。
接手前逐箱看日期和包装，报废品当场划出清单。`,
      `小禾租到位置不错的铺，却把积蓄全花在装修上。第三个冷清月，员工工资和房租同时到期，只能低价转让。
签约后至少留足两个月房租、人工、货款和生活费。`,
    ],
  ],
  y4 = (t, n) => t.folders.find((e) => e.lot === n)?.entries ?? [];
function E6(t, n = 570) {
  let e = t.site,
    o = t.shop.networkId + 13 * t.seed,
    i = e.wet || e.odor || o % 6 === 0,
    s = i ? 3 + (o % 5) : 14 + (o % 30),
    r = ["小吃铺", "茶饮铺", "家常菜馆", "花店", "便利店"][e.decor],
    l = e.wet
      ? "下大雨时后墙渗水，房东一直没修。"
      : e.odor
        ? "清运点离得近，饭点常有异味。"
        : i
          ? "上一家干了没几个月就撤了。"
          : "店主搬家才转手，之前开了挺久。",
    a = [
      e.wet ? "渗水修缮 \xA55,300" : "",
      e.old ? "老化设备更换 \xA53,900" : "",
      e.power ? "电表需增容 \xA54,800" : "",
    ]
      .filter(Boolean)
      .join(" \xB7 "),
    c = W3(t.seed, t.mapId, n)
      .filter(
        (f) =>
          f.verified && (!f.endAt || f.endAt > n) && Math.hypot(f.x - t.shop.x, f.y - t.shop.y) < 360,
      )
      .map((f) => R0(f.startAt) + " \xB7 " + f.title),
    h =
      i || e.old || e.bluff
        ? "房东说上家做了好几年，设备也好用，今天还有人来看。"
        : "房东说原店主搬走了，铺面按现状交付。";
  return {
    short: i,
    claim: h,
    reason: l,
    risk: a,
    notice: c,
    answers: [
      "邻铺老板说「" +
        l +
        "」" +
        (e.bluff ? "最近没见别的租客来谈。" : "") +
        `
口述仅作线索，可以核对历史记录。`,
      "前两任 \xB7 " +
        (o % 2 ? "生鲜店" : "杂货铺") +
        "经营 " +
        (i ? 8 : 32) +
        ` 个月
上一任 \xB7 ` +
        r +
        "经营 " +
        s +
        ` 个月
挂牌时空置 ` +
        e.vacancy +
        " 天。" +
        (i ? "短期转手，留意门前动线和房屋状况。" : ""),
      (a || "试机和验电正常，暂未发现渗漏或增容需求。") +
        `
地势排水风险约 ` +
        Math.round(e4(i2[t.city], t.seed, t.shop.x, t.shop.y) * 100) +
        "%",
      c.length ? c.join("。") + "。" : "近期未见施工、交付或新店公示。",
    ],
  };
}

