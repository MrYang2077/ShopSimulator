// 第三阶段（上）：营运中心、门店经营中心、每日经营日结手账、自动补货与挂牌转让界面

function opsLossRows(screen, y, t) {
  const other = Math.max(0, t.queueLost - (t.balkLost || 0) - (t.abandonLost || 0));
  const cell = (x, dy, title, n) => {
    screen.text(title, x, y + dy, 13, q);
    screen.text(String(n), x + 168, y + dy, 14, n ? r1 : X, "right", true, 62);
  };
  cell(30, 0, "见长队离开", t.balkLost || 0);
  cell(232, 0, "中途弃排", t.abandonLost || 0);
  cell(30, 28, "满座离开", t.seatLost);
  cell(232, 28, "缺料流失", t.stockLost);
  screen.pair(y + 56, "打烊或超时流失", String(other), q);
}
function openOpsHub(page, tab = 0, back = page.open, revFilter = 0) {
  const screen = new PrepPage(page.p),
    { s, p } = page,
    lot = p.lot,
    ops = ensureOps(s, lot);
  opsFinishKolCheck(s);
  screen.grid((offset) => {
    const t = ops.today || opsFreshToday(ops.day);
    const totalOrders = t.dineOrders + t.takeoutOrders + t.deliveryOrders;
    const netRev = Math.round(t.dineRev + t.takeoutRev + t.deliveryNet);
    opsHubHeader(screen,page,1,back);
    screen.tabs(15, 82, 402, 43, ["今日实时", "口碑评价", "外卖平台", "达人引流"], tab, (n) =>
      openOpsHub(page, n, back),
    );
    if (tab === 0) {
      const log = ops.market.log || [];
      const topDishes = Object.entries(t.dishSold || {})
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
      screen.box(15, 136, 402, 108, 14, U1);
      screen.text(y1Full(s.time) + " · " + (ops.phase === "open" ? s.time >= ops.dayCloseAt ? "收尾中" : "营业中" : "准备中"), 28, 158, 15, "white", "left", true, 240);
      screen.text("评分 " + ops.rating.toFixed(2) + " ★ · 熟客 " + ops.regulars, 402, 158, 13, "#ffe4b5", "right");
      screen.text("今日净营收 " + K(netRev) + " · 成交 " + totalOrders + " 单", 28, 190, 17, "#b9ecd7");
      screen.text(
        "堂食 " + t.dineOrders + " · 外带 " + t.takeoutOrders + " · 外卖 " + t.deliveryOrders + " · 流失 " + (t.queueLost + t.seatLost + t.stockLost),
        28,
        220,
        12,
        "#ffda9f",
        "left",
        false,
        374,
      );
      screen.viewport(254, screen.base - 10, 522 + topDishes.length * 42 + log.length * 56, offset, (y) => {
        queuePanel(screen,p,ops,y);
        y+=118;
        screen.box(15, y, 402, 222, 12, "white");
        screen.text("客流、点单与流失诊断", 28, y + 22, 15, X);
        screen.pair(y + 50, "客流", t.pass + " 人次 · 店内等候 " + (t.indoorQueue || 0) + " · 在座 " + (t.seatedNow || 0));
        screen.pair(
          y + 78,
          "点单方式",
          "桌边扫码 " + (t.qrOrders || 0) + " 桌 · 前台 " + ((t.counterDineOrders || 0) + t.takeoutOrders) + " 单",
          D,
        );
        const avgParty = t.dineOrders ? ((t.dineDiners || t.dineOrders) / t.dineOrders).toFixed(1) : "0";
        const avgMin = t.dineMinCount ? Math.round(t.dineMinSum / t.dineMinCount) : 0;
        screen.pair(
          y + 106,
          "堂食节奏",
          t.dineOrders ? "桌均 " + avgParty + " 人" + (avgMin ? " · 均餐 " + avgMin + " 分钟" : "") : "开张后统计桌均人数与用餐时长",
          q,
        );
        opsLossRows(screen, y + 138, t);
        y += 234;
        screen.text("今日热销餐品", 20, y + 12, 15, X);
        y += 30;
        if (!topDishes.length) {
          screen.box(15, y, 402, 44, 11, "white");
          screen.text("开张后实时统计每款餐品销量", 216, y + 22, 13, q, "center");
          y += 54;
        } else {
          for (const [key, cnt] of topDishes) {
            const [k, slot] = key.split("/").map(Number);
            screen.box(15, y, 402, 36, 10, "white");
            screen.text(c2(k)?.items[slot] || key, 28, y + 18, 14, X);
            screen.text(cnt + " 份", 398, y + 18, 14, D, "right");
            y += 42;
          }
        }
        screen.text("近期经营动态与突发事件", 20, y + 16, 15, X);
        y += 36;
        if (!log.length) {
          screen.box(15, y, 402, 44, 11, "white");
          screen.text("暂无异常事件，保持稳定出品与口碑", 216, y + 22, 13, q, "center");
        } else {
          for (const item of log.slice(0, 8)) {
            screen.box(15, y, 402, 50, 11, "white");
            screen.text("第 " + item.day + " 天 · " + item.title, 28, y + 17, 14, X, "left", true, 360);
            screen.text(item.note, 28, y + 37, 12, q, "left", false, 360);
            y += 56;
          }
        }
      });
      screen.footer(
        "回到店内",
        back,
        ops.phase === "open" ? "查看外卖设置" : "开始今日营业",
        ops.phase === "open"
          ? () => openOpsHub(page, 2, back)
          : () => {
              const err = opsStartDay(s, lot);
              err ? openingIssue(page,err) : (back(), p.toast("第 " + ops.day + " 天正式开门迎客！", "ok"));
            },
        ops.phase === "open" ? D : N2,
      );
    } else if (tab === 1) {
      const rev = ops.reviews || [];
      const badList = rev.filter((r) => r.stars < 3.6);
      const goodList = rev.filter((r) => r.stars >= 3.6);
      const unrepliedList = badList.filter((r) => !r.replied);
      const goodRate = rev.length ? Math.round((goodList.length / rev.length) * 100) : Math.round(t4((ops.rating - 1) / 4, 0.5, 0.99) * 100);
      const tier =
        ops.rating >= 4.6 ? "口碑爆棚" : ops.rating >= 4.2 ? "街坊好评" : ops.rating >= 3.7 ? "平稳经营" : "口碑预警";
      const diag = opsReputationDiagnosis(s);
      const jumpFix = () => {
        if (diag.weakest.target === "team") return page.teamTab(1);
        if (diag.weakest.target === "menu") return page.stockTab(0);
        if (diag.weakest.target === "pantry") return page.stockTab(1);
        return page.design();
      };
      const shown = [rev, goodList, badList, unrepliedList][revFilter] || rev;

      screen.box(15, 134, 402, 114, 14, U1);
      screen.text(ops.rating.toFixed(2) + " ★", 28, 158, 22, "#ffe49e");
      screen.box(116, 146, 76, 24, 9, ops.rating >= 4.2 ? D : ops.rating >= 3.7 ? "#a86b2d" : r1);
      screen.text(tier, 154, 158, 12, "white", "center");
      screen.text("熟客 " + ops.regulars + " 人 · 好评 " + goodRate + "%", 403, 158, 12, "#b9ecd7", "right");
      // 4-dimension score pills
      diag.items.forEach((it, idx) => {
        const bx = 26 + idx * 96;
        const col = it.score >= 4.2 ? "#a8f0cf" : it.score >= 3.6 ? "#ffe29c" : "#ffb09c";
        screen.box(bx, 182, 90, 52, 9, "#4d2f22");
        screen.text(it.name, bx + 45, 198, 11, "#f2dec4", "center");
        screen.text(it.score.toFixed(1), bx + 45, 219, 15, col, "center");
      });

      screen.box(15, 254, 402, 36, 10, diag.healthy ? a5 : "#fff0e8", diag.healthy ? "" : "#d98268");
      screen.text(
        (diag.healthy ? "✓ " : "⚠ ") + diag.summary,
        26,
        272,
        12,
        diag.healthy ? D : r1,
        "left",
        true,
        diag.healthy ? 378 : 292,
      );
      if (!diag.healthy) {
        screen.button(326, 254, 82, 36, diag.weakest.action + " ›", jumpFix, D, "white", 12);
      }

      screen.tabs(
        15,
        296,
        402,
        32,
        [
          "全部 " + rev.length,
          "好评 " + goodList.length,
          "差评 " + badList.length,
          "待回 " + unrepliedList.length,
        ],
        revFilter,
        (f) => openOpsHub(page, 1, back, f),
      );

      const cardH = (r) => (r.stars < 3.6 ? 132 : 88);
      const totalH = shown.length ? shown.slice(0, 30).reduce((sum, r) => sum + cardH(r) + 8, 20) : 120;
      screen.viewport(334, screen.base - 10, totalH, offset, (y) => {
        if (!shown.length) {
          screen.box(15, y + 4, 402, 82, 12, "white");
          screen.text(
            revFilter === 3
              ? "所有差评均已回复处理"
              : revFilter === 2
                ? "目前没有差评，继续保持！"
                : "暂无顾客评价，营业后将收集真实街坊反馈",
            216,
            y + 45,
            13,
            q,
            "center",
          );
          return;
        }
        for (const r of shown.slice(0, 30)) {
          const isBad = r.stars < 3.6;
          const h = cardH(r);
          screen.box(15, y, 402, h, 12, isBad ? "#fff3ee" : "white", isBad ? "#d67b62" : "");
          screen.text(
            "★ " + r.stars.toFixed(1) + "  " + (r.author || "街坊食客") + (r.isRegular ? " · 熟客" : ""),
            26,
            y + 18,
            13,
            isBad ? r1 : D,
            "left",
            true,
            235,
          );
          screen.text(
            "第 " + r.day + " 天" + (r.timeText ? " " + r.timeText : ""),
            403,
            y + 18,
            11,
            q,
            "right",
          );
          screen.text(
            (r.tag||"顾客评价") + " · " + r.channel + " · " + r.dish,
            26,
            y + 37,
            11,
            q,
            "left",
            false,
            372,
          );
          screen.paragraph(r.text, 26, y + 54, 372, 12, X);
          if (isBad) {
            if (r.replied) {
              screen.text("✓ " + (r.replyText || "商家已回复安抚"), 26, y + h - 13, 11, D, "left", true, 372);
            } else {
              screen.text("及时诚恳回复可挽回部分口碑", 26, y + h - 24, 11, r1, "left", false, 260);
              screen.button(
                312,
                y + h - 42,
                94,
                36,
                "回复安抚",
                () =>
                  p.popup(
                    "回复差评 · " + (r.author || "顾客"),
                    "顾客反馈：「" + r.text + "」\n诚恳回应有助于挽回街坊信任（每条差评仅可回复一次）。",
                    [
                      "诚恳致歉（免费，口碑 +0.02）",
                      () => {
                        const res = opsReplyReview(s, r, false);
                        p.toast(res.ok ? "已回复差评，口碑 +0.02" : res.error, res.ok ? "ok" : "warn");
                        p.store?.();
                      },
                    ],
                    [
                      "致歉 + 赠 ¥15 券（口碑 +0.05）",
                      () => {
                        const res = opsReplyReview(s, r, true);
                        p.toast(res.ok ? "已发券安抚顾客，口碑 +0.05" : res.error, res.ok ? "ok" : "warn");
                        p.store?.();
                      },
                    ],
                    ["稍后再说", () => {}],
                  ),
                D,
                "white",
                11,
              );
            }
          }
          y += h + 8;
        }
      });
      screen.footer(
        "回到店内",
        back,
        unrepliedList.length ? "批量回复 · "+unrepliedList.length : diag.healthy ? "调整菜单与品质" : "优化" + diag.weakest.name,
        unrepliedList.length ? ()=>replyAllReviews(page) : diag.healthy ? () => page.stockTab(0) : jumpFix,
      );
    } else if (tab === 2) {
      const dlv = ops.delivery;
      const curCoupon = OPS_COUPONS[dlv.couponTier] || OPS_COUPONS[0];
      const dlvMarginWarn = dlv.couponTier >= 2;
      screen.box(15, 136, 402, 92, 14, U1);
      screen.text("外卖抽佣 " + Math.round(dlv.commission * 100) + "% · 当前：" + curCoupon.name, 28, 160, 15, "white");
      screen.text("今日外卖实收 " + K(Math.round(t.deliveryNet)) + "（原价 " + K(Math.round(t.deliveryGross)) + "）", 28, 187, 13, "#b9ecd7");
      screen.text(
        "今日满减补贴 " + K(Math.round(t.couponSub)) + " · 抽佣 " + K(Math.round(t.platformFee)) + " · 推广 " + K(Math.round(t.adSpend)),
        28,
        211,
        12,
        dlvMarginWarn ? "#ffc29e" : "#ffda9f",
        "left",
        false,
        374,
      );
      screen.viewport(238, screen.base - 10, 520, offset, (y) => {
        screen.text("满减补贴活动（拉单但由商家承担大头）", 20, y + 14, 15, X);
        y += 32;
        for (const c of OPS_COUPONS) {
          const sel = dlv.couponTier === c.id;
          screen.box(15, y, 402, 56, 12, sel ? l1 : "white", sel ? D : "");
          screen.text((sel ? "✓ " : "") + c.name + (c.lift > 1 ? "（单量约 +" + Math.round((c.lift - 1) * 100) + "%）" : "（基准单量）"), 28, y + 19, 14, sel ? D : X);
          screen.text(c.desc, 28, y + 41, 12, c.id === 3 ? r1 : q, "left", false, 365);
          screen.hit(15, y, 402, 56, () => {
            dlv.couponTier = c.id;
            p.toast("外卖满减已设为：" + c.name, "ok");
          });
          y += 62;
        }
        screen.text("付费流量推广（每日上限，按点击扣费）", 20, y + 16, 15, X);
        y += 36;
        OPS_ADS.forEach((amt, idx) => {
          const sel = dlv.adBudget === amt;
          screen.button(
            15 + idx * 102,
            y,
            96,
            42,
            amt ? "¥" + amt + "/天" : "关闭推广",
            () => {
              dlv.adBudget = amt;
              p.toast(amt ? "每日推广预算设为 " + K(amt) : "已关闭付费推广", "ok");
            },
            sel ? D : "white",
            sel ? "white" : X,
            13,
          );
        });
        y += 56;
        screen.paragraph(
          "真实提醒：评分偏低时投高额推广容易只烧钱不转化；外卖单价较低时开「满20减8」可能每卖一单倒贴钱。",
          20,
          y,
          388,
          12,
          r1,
        );
      });
      screen.footer("回到店内", back, "调整外卖定价", () => page.stockTab(0));
    } else {
      const act = ops.kol.active;
      const pool = ops.kol.pool || [];
      screen.box(15, 136, 402, 86, 14, U1);
      screen.text(act ? "进行中 · " + act.name + "（" + act.tierName + "）" : "当前无达人探店合作", 28, 160, 15, "white");
      screen.text(
        act
          ? act.cut > 0
            ? "有效至第 " + act.untilDay + " 天 · 带单 " + (act.orders || 0) + " 单" + (act.isFake ? " · 转化异常！" : "")
            : "有效至第 " + act.untilDay + " 天 · 口碑引流中"
          : "先查互动真伪避开水军，爆单前请备足人手库存",
        28,
        192,
        12,
        "#ffe3b0",
        "left",
        false,
        374,
      );
      screen.viewport(232, screen.base - 10, pool.length * 136 + 40, offset, (y) => {
        for (const k of pool) {
          screen.box(15, y, 402, 126, 12, "white");
          screen.text(k.name + " · " + k.tierName, 28, y + 21, 15, X, "left", true, 240);
          screen.text("粉丝 " + k.fans, 400, y + 21, 13, D, "right");
          screen.text(
            "费用 " + K(k.fee) + (k.cut ? " + 团购抽 " + Math.round(k.cut * 100) + "%" : "") + " · 持续 " + k.days + " 天",
            28,
            y + 46,
            13,
            q,
          );
          screen.text(
            k.verified ? "核查结论：" + k.clue : k.checkUntil ? "回到店内继续营业，核查进度随游戏时间推进" : "尚未核查粉丝互动质量（可能存在刷量风险）",
            28,
            y + 69,
            12,
            k.verified ? (k.isFake ? r1 : D) : q,
            "left",
            false,
            372,
          );
          screen.button(
            26,
            y + 82,
            165,
            36,
            k.verified ? "已核查" : k.checkUntil ? "还需 " + Math.ceil(k.checkUntil - s.time) + " 分钟" : "花20分钟查真伪",
            () => {
              const msg = opsBeginKolCheck(s, k);
              p.store?.();
              p.toast(msg, k.verified && k.isFake ? "warn" : "info");
            },
            k.verified ? "#ece6d9" : l1,
            k.verified ? q : D,
            12,
          );
          screen.button(
            204,
            y + 82,
            198,
            36,
            act ? "已有进行中合作" : "签约合作（" + K(k.fee) + "）",
            () => {
              if (act) return p.toast("当前已有达人合作，结束后再签下一位", "warn");
              if (s.cash < k.fee) return p.toast("现金不足 " + K(k.fee), "warn");
              s.cash -= k.fee;
              ops.kol.active = { ...k, untilDay: ops.day + k.days - 1, orders: 0 };
              q1(s, "达人/" + ops.day + "/" + k.id, "达人探店 · " + k.name, k.tierName + "合作费", k.fee);
              p.toast("已与 " + k.name + " 签约探店！注意备货排班", "ok");
              p.store?.();
            },
            act ? "#e5dfd3" : D,
            act ? q : "white",
            12,
          );
          y += 136;
        }
      });
      screen.footer("回到店内", back, "查看今日数据", () => openOpsHub(page, 0, back));
    }
  });
}

function openDaySummary(page, record, back = page.open) {
  const screen = new PrepPage(page.p),
    { s, p } = page,
    ops = ensureOps(s, p.lot),
    r = record || ops.days[0];
  if (!r) return openStoreManageHub(page, 0, back);
  const warnings = opsUpcomingWarnings(s);
  screen.grid((offset) => {
    screen.top("营业第 " + r.day + " 天 · 日结手账", back);
    screen.box(15, 84, 402, 108, 14, U1);
    screen.text(r.date + " · 成交 " + r.orders + " 单" + (r.skippedOrders ? "（快进 " + r.skippedOrders + " 单）" : ""), 28, 106, 14, "#ffe2b0", "left", false, 374);
    screen.text("口碑 " + r.ratingEnd.toFixed(2) + " ★ · 熟客 " + r.regularsEnd, 402, 138, 13, "#ffe2b0", "right",false,152);
    screen.text(
      "账面净利 " + (r.accruedProfit >= 0 ? "+" : "") + K(r.accruedProfit),
      28,
      138,
      20,
      r.accruedProfit >= 0 ? "#a8f0cf" : "#ffb59c","left",true,214,
    );
    screen.text(
      "实收净营收 " + K(r.netRev) + " · 当日现金变动 " + (r.cashDelta >= 0 ? "+" : "") + K(r.cashDelta),
      28,
      170,
      13,
      "white",
      "left",
      false,
      374,
    );
    const hasDineDetail = !!(r.qrOrders || r.addonRev || r.avgDineMin);
    screen.viewport(202, screen.base - 10, (hasDineDetail ? 734 : 706) + (r.cashEvents?.length || 0) * 28 + warnings.length * 36, offset, (y) => {
      if (warnings.length) {
        for (const w of warnings) {
          screen.box(15, y, 402, 30, 9, "#ffebe6", r1);
          screen.text("⚠ 账期预警：" + w.text, 26, y + 15, 12, r1, "left", true, 380);
          y += 36;
        }
      }
      screen.box(15, y, 402, hasDineDetail ? 308 : 280, 12, "white");
      screen.text("一、营收与外卖明细", 28, y + 20, 15, X);
      const dineLabel = r.dineDiners ? "堂食（" + r.dineOrders + "桌 · " + r.dineDiners + "人）" : "堂食（" + r.dineOrders + "单）";
      screen.pair(y + 48, dineLabel, K(r.dineRev));
      let ry = y + 76;
      if (hasDineDetail) {
        const parts = ["扫码 " + (r.qrOrders || 0) + " 桌"];
        if (r.avgDineMin) parts.push("均餐 " + r.avgDineMin + " 分");
        if (r.addonRev) parts.push("小料主食 " + K(r.addonRev));
        screen.pair(ry, "堂食详情", parts.join(" · "), q);
        ry += 28;
      }
      screen.pair(ry, "外带（" + r.takeoutOrders + "单）", K(r.takeoutRev));
      screen.pair(ry + 28, "外卖（" + r.deliveryOrders + "单）", K(r.deliveryGross));
      screen.pair(ry + 56, "外卖扣费合计", "-" + K(r.couponSub + r.platformFee + r.adSpend), r1);
      screen.pair(ry + 84, "外卖实收净额", K(r.deliveryNet), D);
      opsLossRows(screen, ry + 114, r);
      y += hasDineDetail ? 320 : 292;

      screen.box(15, y, 402, r.franchiseCost?240:212, 12, "white");
      screen.text("二、成本、分摊费用与结余", 28, y + 20, 15, X);
      screen.pair(y + 48, "食材 / 损耗", K(r.cogs) + " / " + K(r.spoilage), r.spoilage ? r1 : X);
      screen.pair(y + 76, "当日水电能耗", K(r.utilities));
      screen.pair(y + 104, "折算人工（月结）", K(r.dayPayroll), q);
      screen.pair(y + 132, "分摊房租（周期）", K(r.rentAmort), q);
      screen.pair(y + 160, r.kolCut ? "生活、利息与达人抽成" : "生活与利息", K(r.livingInterest + (r.kolCut || 0)));
      if (r.franchiseCost) { screen.pair(y+188,"加盟费用与罚款",K(r.franchiseCost),q); y+=28; }
      screen.pair(y + 188, r.restockPaid ? "补货后现金" : "打烊账面现金", K(r.cashEnd), D);
      y += 224;

      if (r.cashEvents?.length) {
        screen.box(15, y, 402, 34 + r.cashEvents.length * 26, 12, "#fff3df");
        screen.text("本日账期与合同变动", 28, y + 18, 14, r1);
        r.cashEvents.forEach((ev, idx) => screen.text("• " + ev, 28, y + 42 + idx * 24, 13, X,"left",true,375));
        y += 44 + r.cashEvents.length * 26;
      }
      if (r.autoRestockNote) {
        screen.box(15, y, 402, 44, 11, l1);
        screen.text("自动补货：" + r.autoRestockNote, 26, y + 22, 12, D, "left", true, 378);
      }
    });
    screen.footer(
      "历史账单",
      () => openStoreManageHub(page, 0, back),
      "准备第 " + ops.day + " 天营业",
      back,
      D,
    );
  });
  p.overlay.daySummary = true;
  p.audio?.cue("ledger");
}

function openStoreManageHub(page, tab = 0, back = page.open) {
  const screen = new PrepPage(page.p),
    { s, p } = page,
    lot = p.lot,
    ops = ensureOps(s, lot);
  screen.grid((offset) => {
    opsHubHeader(screen,page,2,back);
    screen.tabs(15, 82, 402, 43, ["每日账单", "账期回本", "挂牌转让", "分店规划"], tab, (n) =>
      openStoreManageHub(page, n, back),
    );
    if (tab === 0) {
      const days = ops.days || [];
      screen.box(15, 136, 402, 82, 14, U1);
      screen.text("已营业 " + days.length + " 天 · 累计账面净利 " + K(ops.cumAccruedProfit), 28, 160, 15, ops.cumAccruedProfit >= 0 ? "#b9ecd7" : "#ffb59c");
      screen.text("累计现金回流 " + K(ops.cumNetCash) + " · 点击任意一天看完整明细", 28, 192, 12, "#ffe2b0");
      screen.viewport(228, screen.base - 10, Math.max(120, days.length * 72 + 40), offset, (y) => {
        if (!days.length) {
          screen.box(15, y, 402, 74, 12, "white");
          screen.text("完成首日营业打烊后，每天的日结手账将汇总于此", 216, y + 37, 13, q, "center");
          return;
        }
        for (const d of days) {
          screen.box(15, y, 402, 64, 12, "white");
          screen.text("第 " + d.day + " 天 · " + d.date, 28, y + 20, 15, X);
          screen.text(
            "净利 " + (d.accruedProfit >= 0 ? "+" : "") + K(d.accruedProfit),
            396,
            y + 20,
            14,
            d.accruedProfit >= 0 ? D : r1,
            "right",
          );
          screen.text(
            "营收 " + K(d.netRev) + " · " + d.orders + " 单 · 评分 " + d.ratingEnd.toFixed(1) + "★",
            28,
            y + 45,
            12,
            q,
          );
          screen.hit(15, y, 402, 64, () => openDaySummary(page, d, () => openStoreManageHub(page, 0, back)));
          y += 72;
        }
      });
      screen.footer("回到店内", back, "查看开业筹备账单", () => page.bill(0));
    } else if (tab === 1) {
      const invest = Math.max(1, ops.initialInvest || 1);
      const pct = Math.max(0, Math.min(100, Math.round((ops.cumAccruedProfit / invest) * 100)));
      const daysRent = Math.max(0, Math.ceil((ops.billing.nextRentAt - s.time) / 1440));
      const daysPay = Math.max(0, Math.ceil((ops.billing.nextPaydayAt - s.time) / 1440));
      const unpaid = X2(s);
      screen.viewport(136, screen.base - 10, 620, offset, (y) => {
        screen.box(15, y, 402, 114, 14, U1);
        screen.text("回本进度 · " + pct + "%", 28, y + 24, 18, "#ffe2a2");
        screen.text("累计净利 " + K(ops.cumAccruedProfit) + " / 前期投入 " + K(ops.initialInvest), 28, y + 54, 13, "white");
        screen.box(28, y + 76, 374, 12, 6, "#573928");
        if (pct > 0) screen.box(28, y + 76, Math.max(12, Math.round((374 * pct) / 100)), 12, 6, "#69c7a0");
        y += 126;

        screen.box(15, y, 402, 168, 12, "white");
        screen.text("真实账期倒计时", 28, y + 22, 15, X);
        screen.pair(y + 52, "下次交租物业", leaseLabel(s), daysRent <= 7 ? r1 : X);
        screen.pair(y + 82, "下次员工发薪", daysPay + " 天后 · 约 " + K(Math.round(ops.billing.accruedPayroll)), daysPay <= 5 ? r1 : X);
        screen.pair(y + 112, "供应商赊账", unpaid ? K(unpaid) + "（下方可还）" : "已结清", unpaid ? r1 : D);
        screen.pair(y + 142, "借款余额", K((s.debt || 0) + (s.relief ? s.relief.principal - s.relief.repaid : 0)));
        y += 180;

        screen.text("经营里程碑", 20, y + 12, 15, X);
        y += 30;
        for (const ms of OPS_MILESTONES) {
          const ok = ops.milestones.includes(ms.id);
          screen.box(15, y, 402, 50, 10, ok ? l1 : "white");
          screen.text((ok ? "✓ " : "○ ") + ms.title, 28, y + 17, 14, ok ? D : X);
          screen.text(ms.desc, 28, y + 37, 12, q, "left", false, 365);
          y += 56;
        }
      });
      screen.footer(
        "回到店内",
        back,
        unpaid ? "还清供应商赊账" : "资金与借款中心",
        unpaid
          ? () => {
              const res = opsRepayCredit(s);
              if (res.error) return p.toast(res.error, "warn");
              p.toast("已结清供应商赊账 " + K(res.paid), "ok");
              p.store?.();
            }
          : () => openShopHub(page, 1, () => openStoreManageHub(page, 1, back)),
      );
    } else if (tab === 2) {
      const val = opsTransferValuation(s, lot);
      const listing = ops.listing;
      screen.viewport(136, screen.base - 10, 480 + (listing?.buyers?.length || 0) * 116, offset, (y) => {
        screen.box(15, y, 402, 134, 14, U1);
        screen.text("门店转让市场估值：" + K(val.total), 28, y + 26, 17, "#ffe4a0");
        screen.text("近7日均收 " + K(val.avgRev) + " · 商誉 " + K(val.goodwill) + " · 设备残值 " + K(val.equipVal), 28, y + 58, 12, "white");
        screen.text("成交另退还房东押金约 " + K(val.depositBack) + "（将同步结清未付工资与货款）", 28, y + 84, 12, "#b9ecd7", "left", false, 374);
        screen.text("挂牌期间仍可继续营业，保持流水越高买家出价越好。", 28, y + 110, 12, "#ffda9f");
        y += 148;

        if (!listing) {
          screen.box(15, y, 402, 118, 12, "white");
          screen.text("当前未挂牌转让", 28, y + 26, 16, X);
          screen.text("挂牌寻找意向买家洽谈转让，成交后回收资金另选新铺。", 28, y + 54, 12, q, "left", false, 368);
          screen.button(
            28,
            y + 74,
            376,
            34,
            "挂牌转让（建议 " + K(val.total) + "）",
            () =>
              w2("设定挂牌转让费", val.total, "过高会吓退买家，成交后保留现金和手艺回地图重选", 1000, 999999, (ask) => {
                listShopForSale(s, lot, ask);
                p.toast("已对外挂牌 " + K(ask) + "，已有意向买家咨询", "ok");
                p.store?.();
              }),
            N2,
            "white",
          );
        } else {
          screen.box(15, y, 402, 62, 12, l1);
          screen.text("已挂牌转让 · 标价 " + K(listing.ask), 28, y + 22, 15, D);
          screen.text("意向买家 " + listing.buyers.length + " 位（每天营业后刷新新买家）", 28, y + 45, 12, q);
          screen.button(312, y + 14, 92, 34, "撤回挂牌", () => {
            ops.listing = null;
            p.toast("已撤回转让挂牌");
          }, "white", r1, 13);
          y += 74;
          for (const b of listing.buyers) {
            screen.box(15, y, 402, 108, 12, b.status === "walked" ? "#f1ece3" : "white");
            screen.text(b.name, 28, y + 20, 15, b.status === "walked" ? q : X);
            screen.text(b.status === "walked" ? "已离开" : "出价 " + K(b.offer), 398, y + 20, 15, b.status === "walked" ? q : D, "right");
            screen.text(b.reply, 28, y + 46, 12, q, "left", false, 370);
            if (b.status === "open") {
              screen.button(
                28,
                y + 72,
                172,
                28,
                "还价（已谈 " + b.rounds + " 轮）",
                () =>
                  w2("向买家还价", Math.min(listing.ask, b.offer + 1000), "高于对方底价太多可能谈崩", b.offer, listing.ask * 2, (ask2) => {
                    const err = haggleTransferBuyer(s, b, ask2);
                    p.toast(err || b.reply, err ? "warn" : "info");
                    p.store?.();
                  }),
                l1,
                D,
                12,
              );
              screen.button(
                214,
                y + 72,
                188,
                28,
                "同意 " + K(b.offer) + " 成交",
                () =>
                  p.popup(
                    "确认转让成交？",
                    "转让费 " + K(b.offer) + " + 预计退押金 " + K(val.depositBack) + "，扣除未结货款与待发工资后回收至现金，随后回到街区地图。",
                    ["确认交接转让", () => completeShopSale(p, b), N2],
                    ["再想想", () => {}],
                  ),
                N2,
                "white",
                12,
              );
            }
            y += 116;
          }
        }
      });
      screen.footer("回到店内", back, "查看每日账单", () => openStoreManageHub(page, 0, back));
    } else {
      const hasSenior = (s.team?.members || []).some((m) => !m.leaveAt && !m.part && m.at <= s.time - 14 * 1440);
      const reqs = [
        ["连续稳健营业满 15 天且累计盈利", ops.day >= 15 && ops.cumAccruedProfit > 0, "当前第 " + ops.day + " 天 · 净利 " + K(ops.cumAccruedProfit)],
        ["账面现金储备 ≥ ¥120,000", s.cash >= 120000, "当前现金 " + K(s.cash)],
        ["有在岗满 14 天的全职熟练员工（可提拔店长）", hasSenior, hasSenior ? "已满足提拔条件" : "待培养老员工"],
      ];
      screen.viewport(136, screen.base - 10, 380, offset, (y) => {
        screen.box(15, y, 402, 108, 14, U1);
        screen.text("直营分店与多店巡店（筹备中）", 28, y + 26, 17, "#ffe4a0");
        screen.text("达标后可提拔老员工为店长托管本店，再租新铺开分店，在总览一键切店巡店并查看总账。", 28, y + 60, 12, "white", "left", false, 372);
        y += 122;
        for (const [title, ok, sub] of reqs) {
          screen.box(15, y, 402, 62, 12, ok ? l1 : "white");
          screen.text((ok ? "✓ " : "• ") + title, 28, y + 21, 14, ok ? D : X, "left", true, 370);
          screen.text(sub, 28, y + 45, 12, q);
          y += 70;
        }
      });
      screen.footer("回到店内", back, "去团队培养人手", () => page.teamTab(0));
    }
  });
}
