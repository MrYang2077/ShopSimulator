// 第三阶段（上）：经营突发事件、设备故障维修、市场/竞品动态与营业中挂牌转让店铺

function opsRepairFault(p, fault, urgent = true) {
  const s = p.s,
    ops = s.ops;
  if (!ops || !fault || !ops.faults.includes(fault) || (fault.untilDay && fault.untilDay<=ops.day)) return false;
  if (!urgent && fault.untilDay === ops.day + 1) {
    p.toast("已预约次日维修，无需重复下单", "info");
    return false;
  }
  const cost = urgent ? fault.urgentCost - (fault.untilDay ? fault.normalCost : 0) : fault.normalCost;
  if (s.cash < cost) {
    p.toast("现金不足 " + K(cost) + "，暂无法安排维修", "warn");
    return false;
  }
  s.cash -= cost;
  q1(s, "维修/" + ops.day + "/" + fault.id, "设备维修 · " + fault.name, urgent ? "急修当日恢复" : "预约次日修好", cost);
  if (urgent) {
    ops.faults = ops.faults.filter((f) => f !== fault);
    p.toast(fault.name + " 已抢修恢复满产能（-" + K(cost) + "）", "ok");
  } else {
    fault.untilDay = ops.day + 1;
    p.toast("已预约次日维修（-" + K(cost) + "），明日恢复", "ok");
  }
  p.store?.();
  return true;
}

function maybeTriggerOpsEvent(p) {
  const s = p.s,
    ops = s.ops;
  if (!ops?.active || ops.phase !== "open") return false;
  if (ops.day < (ops.market.nextEventDay || 2)) return false;
  if (ops.today.eventFired) return false;
  // Trigger roughly mid-shift so player feels live pacing
  const progress = (s.time - (ops.dayOpenAt || s.time)) / Math.max(60, (ops.dayCloseAt || s.time + 60) - (ops.dayOpenAt || s.time));
  if (progress < 0.28 || progress > 0.78) return false;

  ops.today.eventFired = true;
  p.audio?.cue("alert", .34);
  const seed = Math.abs((s.seed || 1) * 41 + ops.day * 73 + (s.mapId || 0) * 17);
  ops.market.nextEventDay = ops.day + 2 + (seed % 3); // every 2–4 days
  const prevSpeed = p.opsLive?.skipping ? (p.opsLive.resumeSpeed || 1) : ops.speed;
  ops.speed = 0; // auto-pause for decision
  const resume = () => {
    if (ops.phase === "open") ops.speed = prevSpeed || 1;
    p.dirty = true;
  };
  const logEvent = (title, note) => {
    ops.market.log.unshift({ day: ops.day, title, note });
    if (ops.market.log.length > 30) ops.market.log.length = 30;
  };
  const ask = (title, body, ...choices) => p.drawer.present(title, body + (/客诉|抽查/.test(title) ? " 现金不足的部分计入借款。" : ""), choices, false, void 0, true);

  const room = h3(s, p.lot);
  const gears = (room.built?.pieces || []).filter((pc) => pc.id === "fridge" || pc.id.startsWith("gear:"));
  const hired = (s.team?.members || []).filter((m) => !m.leaveAt && X5(m, s.time));
  const store = u3(s, ee(room.built));
  const pool = ["complaint", "supply", "rival", "hygiene"];
  if (gears.length && !ops.faults.length) pool.push("fault");
  if (hired.length) pool.push("leave");
  const kind = pool[seed % pool.length];

  if (kind === "fault") {
    const pick = gears[seed % gears.length];
    const name = l2(pick.id)[0];
    const urgentCost = 480 + (seed % 4) * 60;
    const normalCost = 180 + (seed % 3) * 30;
    const fault = { id: pick.id, name, urgentCost, normalCost, untilDay: 0 };
    ask(
      "突发状况 · " + name + "故障",
      "营业中 " + name + " 突然异响停机，不修会导致今日出餐速度下降 25%。",
      [
        "今日抢修（" + K(urgentCost) + "，立刻恢复）",
        () => {
          if (s.cash < urgentCost) {
            ops.faults.push(fault);
            p.toast("现金不足，设备暂带病运行，可点店内故障横幅维修", "warn");
          } else {
            s.cash -= urgentCost;
            q1(s, "维修/" + ops.day, "抢修" + name, "当日恢复出餐速度", urgentCost);
            logEvent(name + "抢修", "花费 " + K(urgentCost) + " 立即恢复");
            p.toast(name + " 已修好，继续营业", "ok");
          }
          resume();
        },
      ],
      [
        "明日平价修（" + K(normalCost) + "，今日出餐变慢）",
        () => {
          if (s.cash >= normalCost) {
            s.cash -= normalCost;
            fault.untilDay = ops.day + 1;
            q1(s, "维修/" + ops.day, "预约维修" + name, "次日恢复", normalCost);
          }
          ops.faults.push(fault);
          if (!fault.untilDay) {
            p.toast("现金不足，尚未预约维修","warn");
            return resume();
          }
          logEvent(name + "故障", "预约明日修，今日出餐变慢 25%");
          p.toast("已预约明日维修，今日出餐稍慢", "info");
          resume();
        },
      ],
      [
        "暂不处理（免费，出餐持续变慢）",
        () => {
          ops.faults.push(fault);
          logEvent(name + "带病运转", "出餐持续变慢，可点店内故障横幅维修");
          p.toast("可在店内横幅或底部「装修」随时安排维修", "warn");
          resume();
        },
      ],
    );
    return true;
  }

  if (kind === "leave") {
    const member = hired[seed % hired.length];
    ask(
      "突发状况 · " + member.name + "临时请假",
      member.name + " 家里急事今天请假一天，店里人手紧张，怎么安排？",
      [
        "急招日结替班工（付 ¥240，保住出餐速度）",
        () => {
          if (s.cash >= 240) {
            s.cash -= 240;
            q1(s, "替班/" + ops.day, "临时替班工", member.name + "请假代班", 240);
            logEvent("请假代班", "付 ¥240 找替班保住今日出餐");
            p.toast("替班已到岗，出餐正常", "ok");
          } else {
            ops.market.tempLeave.push({ memberId: member.id, day: ops.day });
            p.toast("现金不足，今日只能少人顶班", "warn");
          }
          resume();
        },
      ],
      [
        "少一人顶班（免费，高峰易排队）",
        () => {
          ops.market.tempLeave.push({ memberId: member.id, day: ops.day });
          logEvent(member.name + "请假", "今日少 1 人上班，注意排队");
          p.toast("已批准请假，今日人手偏紧", "info");
          resume();
        },
      ],
    );
    return true;
  }

  if (kind === "hygiene") {
    const risky = store.expired > 0 || store.soon >= 2;
    ask(
      "食安突击抽查",
      risky
        ? "检查人员到店，发现后厨有 " + (store.expired + store.soon) + " 批过期或临期原料未清理！"
        : "检查人员到店抽查冷链、台账与原料效期，目前后厨整洁合规。",
      ...(risky
        ? [
            [
              "主动销毁临期料并深度清洁（¥220，免罚保口碑）",
              () => {
                for (const b of v5(s).batches)
                  if (!b.removed && b.qty > 0 && b.expires - s.time <= I4) {
                    b.qty = 0;
                    if (!(b.sealed > 0)) b.removed = true;
                  }
                opsCharge(s,220,"食安整改清洁");
                ops.rating = Number(Math.min(5, ops.rating + 0.06).toFixed(2));
                logEvent("卫生整改通过", "清理临期批次并深度清洁");
                p.toast("整改通过，口碑小幅提升", "ok");
                resume();
              },
            ],
            [
              "接受处罚（罚 ¥1,000，口碑 -0.25）",
              () => {
                opsCharge(s,1000,"食安抽查罚款");
                ops.rating = Number(Math.max(1.5, ops.rating - 0.25).toFixed(2));
                opsAddReview(ops, s, { stars: 2, channel: "堂食", dish: "到店体验", tag: "卫生扣分", text: "听说被抽查通报了，有点担心食材新鲜度。" });
                logEvent("卫生抽查受罚", "罚款 ¥1,000，口碑下降");
                p.toast("被罚 ¥1,000 且影响评分", "warn");
                resume();
              },
            ],
          ]
        : [
            [
              "配合完成例行检查（评分 +0.08）",
              () => {
                ops.rating = Number(Math.min(5, ops.rating + 0.08).toFixed(2));
                opsAddReview(ops, s, { stars: 5, channel: "堂食", dish: "明厨亮灶", tag: "食安好评", text: "店里明厨亮灶很干净，吃着放心！" });
                logEvent("食安抽查优秀", "全项达标，门店口碑 +0.08");
                p.toast("抽查全项达标，口碑 +0.08！", "ok");
                resume();
              },
            ],
          ]),
    );
    return true;
  }

  if (kind === "complaint") {
    ask(
      "突发客诉 · 顾客反映出品异常",
      "一位顾客发消息要求赔付并表示要打一星差评，怎么处理？",
      [
        "诚恳致歉 + 全额退款安抚（¥45，稳住评分）",
        () => {
          opsCharge(s,45,"客诉退赔");
          ops.rating = Number(Math.min(5, ops.rating + 0.04).toFixed(2));
          logEvent("妥善化解客诉", "退赔 ¥45 赢得顾客谅解");
          p.toast("顾客很满意处理态度，未留差评", "ok");
          resume();
        },
      ],
      [
        "退半价安抚（¥20，评分微降）",
        () => {
          opsCharge(s,20,"客诉退赔");
          ops.rating = Number(Math.max(1.5, ops.rating - 0.06).toFixed(2));
          logEvent("折中处理客诉", "退 ¥20，评分小降");
          resume();
        },
      ],
      [
        "拒绝赔付（免费，可能招来差评）",
        () => {
          ops.rating = Number(Math.max(1.5, ops.rating - 0.2).toFixed(2));
          opsAddReview(ops, s, { stars: 1.5, channel: "外卖", dish: "外卖售后", tag: "服务差评", text: "洒了一半商家还不管，态度差，避雷！" });
          logEvent("客诉升级差评", "拒赔导致一星差评，口碑 -0.20");
          p.toast("收到一条一星差评", "warn");
          resume();
        },
      ],
    );
    return true;
  }

  if (kind === "supply") {
    const dishes = T4(s).filter((d) => d.live);
    const items = dishes.length ? Object.keys(H0(dishes[0], false)).filter((it) => !o7(it)) : ["牛奶"];
    const targetItem = items[seed % items.length] || "牛奶";
    ops.market.priceShock = { item: targetItem, mult: 1.35, untilDay: ops.day + 3 };
    logEvent("原料行情上涨", targetItem + " 临时涨价 35%，持续 3 天");
    ask(
      "市场行情 · " + targetItem + "临时涨价 35%",
      "受产地与物流影响，未来 3 天「" + targetItem + "」成本上涨 35%，可去菜单微调售价或硬扛保老客。",
      ["去菜单调价", () => { resume(); p.workshop.stockTab(0); }],
      ["暂不涨价，稳住回头客", resume],
    );
    return true;
  }

  // kind === "rival"
  const newShop = seed % 2 === 0 && ops.market.extraRivals < 3;
  if (newShop) {
    ops.market.extraRivals++;
    logEvent("周边新开竞品", "附近新开一家同行抢客，注意稳住口碑");
    ask(
      "街区动态 · 附近新开一家同类门店",
      "同街区新开了一家竞争对手正在发传单拉客，附近过路客短期会被分流。",
      ["去调整外卖与引流", () => { resume(); openOpsHub(p.workshop, 2); }],
      ["靠老客和出品硬实力应对", resume],
    );
  } else {
    ops.market.rivalWarUntil = ops.day + 3;
    logEvent("竞品价格战", "附近同行连搞 3 天低价促销，客流受挤压");
    ask(
      "街区动态 · 附近同行发起 3 天价格战",
      "隔壁同行推出低价引流活动，未来 3 天周边客流分流约 18%。",
      ["去调整外卖满减", () => { resume(); openOpsHub(p.workshop, 2); }],
      ["不打价格战，稳住毛利", resume],
    );
  }
  return true;
}

// ---------- 营业中挂牌转让店铺（角色互换：买家砍价） ----------

function opsTransferValuation(s, lot) {
  const ops = s.ops;
  const recent = (ops?.days || []).slice(0, 7);
  const avgRev = recent.length ? recent.reduce((sum, d) => sum + d.netRev, 0) / recent.length : 600;
  const avgProfit = recent.length ? recent.reduce((sum, d) => sum + d.accruedProfit, 0) / recent.length : 0;
  const room = h3(s, lot);
  const equipVal = Math.round((room.spent || 0) * 0.45);
  const goodwill = Math.round(Math.max(0, avgRev * 14 * (0.65 + (ops?.rating || 4) * 0.1) + Math.max(0, avgProfit) * 18));
  const total = Math.max(3000, Math.round((equipVal + goodwill) / 500) * 500);
  const cr = s.contractRecord;
  const depositBack = cr ? Math.round((cr.deposit > 12 ? cr.deposit : cr.rate * cr.deposit) * 0.9) : 0;
  return { total, equipVal, goodwill, avgRev: Math.round(avgRev), depositBack };
}

function listShopForSale(s, lot, ask) {
  const ops = ensureOps(s, lot);
  ops.listing = {
    ask: Math.max(1000, Math.round(ask / 100) * 100),
    listedDay: ops.day,
    buyers: [],
  };
  tickTransferBuyers(s, lot);
  return ops.listing;
}

function tickTransferBuyers(s, lot) {
  const ops = s.ops;
  if (!ops?.listing) return;
  const list = ops.listing;
  if (list.buyers.length >= 3) return;
  const val = opsTransferValuation(s, lot).total;
  const ratio = list.ask / Math.max(1000, val);
  // Overpriced listings attract fewer/lower offers
  if (ratio > 1.65 && list.buyers.length >= 1) return;
  const names = ["周先生（想转行开店）", "刘女士（餐饮老手）", "陈哥（周边二店扩张）", "小赵夫妻（首次创业）"];
  const idx = (ops.day + list.buyers.length + (s.seed || 0)) % names.length;
  const maxOffer = Math.max(
    1000,
    Math.round((Math.min(list.ask, val * (ratio <= 1.05 ? 1.04 : 0.92)) * (0.82 + (idx % 3) * 0.07)) / 100) * 100,
  );
  const initOffer = Math.max(1000, Math.round((maxOffer * 0.8) / 100) * 100);
  list.buyers.push({
    id: "buyer-" + ops.day + "-" + list.buyers.length,
    name: names[idx],
    offer: initOffer,
    maxOffer,
    rounds: 0,
    status: "open",
    reply:
      ratio > 1.2
        ? "你标价偏高，结合近几天流水和设备折旧，我先出 " + K(initOffer) + " 接手。"
        : "店面和流水我都看了，" + K(initOffer) + " 转让费合适我就直接签。",
  });
}

function haggleTransferBuyer(s, buyer, counterAsk) {
  if (!buyer || buyer.status !== "open") return "该买家已离开";
  buyer.rounds++;
  if (counterAsk <= buyer.maxOffer) {
    buyer.offer = counterAsk;
    buyer.reply = "行，就按 " + K(counterAsk) + " 成交，随时办交接！";
    return "";
  }
  if (buyer.rounds >= 2 && counterAsk > buyer.maxOffer * 1.18) {
    buyer.status = "walked";
    buyer.reply = "实在谈不拢，我再看看别家铺子吧。";
    return "买家嫌价高离开了";
  }
  const next = Math.min(buyer.maxOffer, Math.round(((buyer.offer + buyer.maxOffer) / 2) / 100) * 100);
  buyer.offer = Math.max(buyer.offer, next);
  buyer.reply =
    buyer.rounds >= 2
      ? "最多只能加到 " + K(buyer.offer) + "，这是我最后一口价。"
      : "预算有限，我再加一点到 " + K(buyer.offer) + "，你看行吗？";
  return "";
}

function completeShopSale(p, buyer) {
  const s = p.s,
    lot = p.lot,
    ops = s.ops;
  if (!ops || !buyer || buyer.status !== "open") return false;
  const val = opsTransferValuation(s, lot);
  const unpaid = X2(s);
  const pendingPayroll = Math.round(ops.billing.accruedPayroll || 0);
  const netProceeds = buyer.offer + val.depositBack - unpaid - pendingPayroll;
  s.cash += netProceeds;
  const shortBuyer = buyer.name.replace(/（.*?）/, "");
  q1(
    s,
    "转让成交/" + ops.day,
    r0(s) + " · 转让成交",
    "买家 " + shortBuyer + " 接手，转让费 " + K(buyer.offer) + " + 退押金 " + K(val.depositBack) +
      (unpaid + pendingPayroll ? " - 结清货款工资 " + K(unpaid + pendingPayroll) : ""),
    -netProceeds,
  );
  // Release store cleanly while preserving cash, skills, history, and experience
  const cr = s.contractRecord;
  if (cr && s.market?.shops[cr.unit]) {
    const sh = s.market.shops[cr.unit];
    sh.phase = "open";
    sh.since = s.time;
    delete sh.sale;
  }
  const venture=_1(s);
  if (venture.service) {
    clearDining(venture,s);
    venture.dishes=[];
  }
  const active=venture.active;
  if (active?.site) {
    (active.priorSites ??= []).push(active.site);
    delete active.site;
  }
  s.leaseExtras=0;
  s.sign = false;
  s.contractRecord = void 0;
  s.openingRecord = void 0;
  s.room = void 0;
  s.team = void 0;
  s.provisions = void 0;
  s.ops = void 0;
  s.rent = 0;
  s.hold = null;
  s.done = void 0;
  if (!s.venture?.active) s.kind = 0;
  p.opsLive?.reset();
  p.pickedShop = false;
  p.close();
  p.overview();
  p.store?.();
  p.toast("店铺已成功转让！净收回 " + K(netProceeds) + "，可重新选址开新店", "ok");
  return true;
}
