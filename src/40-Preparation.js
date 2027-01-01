// Derived on demand. Do not persist a second copy of the due dates.
function preparationRows(page) {
  const { s, p } = page,
    team = s2(s),
    room = h3(s, p.lot),
    report = page.report();
  const rows = [],
    add = (title, detail, at, action, done = false) =>
      rows.push({ title, detail, at, action, done });
  const construction = h5(s),
    permit = team.permit,
    approved = report.staff.permit === "已核发";
  const draft = room.built && JSON.stringify(room.draft) !== JSON.stringify(room.built);
  const quote =
    (!room.built || draft) && room.draft.pieces.length && report.kinds.length
      ? Z6(s, p.lot, room.draft, report.kinds)
      : null;
  add(
    "店内施工",
    quote
      ? "若现在开工 · 预计 " + A1(s.time + quote.hours * 60) + " 完工"
      : construction
        ? "预计完工"
        : !room.built
          ? "待提交施工单"
          : draft
            ? "有改动尚未施工"
            : "已完工",
    quote ? undefined : draft && !room.draft.pieces.length ? undefined : room.until,
    page.design,
    !!room.built && !construction && !draft,
  );
  if (canPlanOpening(s)) {
    add(
      "营业登记与经营许可",
      approved
        ? "已核发"
        : !permit
          ? "待联办 · 提交 90 分钟，审核 6 小时"
          : !c6(s, report.site)
            ? "需增补经营范围"
            : permit.readyAt > s.time
              ? "审核中 · 预计完成"
              : "审核完成 · 等待场地达标",
      approved ? Math.max(permit.readyAt, room.until || 0) : permit?.readyAt,
      () => page.teamTab(2),
      approved,
    );
    if (c6(s, report.site) && !approved && room.built && construction)
      add(
        "经营许可核发",
        "施工和审核完成后，还需通行达标",
        Math.max(room.until, permit.readyAt),
        () => page.teamTab(2),
      );
    if (s.venture.active) {
      const appMsg = h6(s, report.site);
      add(
        "总部验收",
        appMsg || "已通过",
        !appMsg || appMsg === "总部开业验收中" ? team.approval?.readyAt : undefined,
        () => page.teamTab(2),
        !appMsg,
      );
    }
  }
  for (const member of M3(s)) {
    if (member.id && member.at > s.time)
      add(member.name + " · " + dutyName(s, member), "预定到岗", member.at, () => page.teamTab(1));
    if (member.id && member.leaveAt && member.leaveAt > s.time)
      add(member.name + " · 离职倒计时", "工时超限，到期将离职", member.leaveAt, () => page.teamTab(1));
  }
  if (canPlanOpening(s) && team.presale && !team.presale.cancelled && team.presale.until > s.time)
    add("预售券核销截止", "到期未开业需办理预售退款", team.presale.until, () => page.teamTab(3));
  for (const order of s.provisions?.orders || [])
    if (order.arrival > s.time)
      add(order.source, "采购送达", order.arrival, () => page.stockTab(2));
  const expiring = (s.provisions?.batches || [])
    .filter((b) => !b.removed && b.expires > s.time && b.expires - s.time <= 2880)
    .sort((a, b) => a.expires - b.expires)[0];
  if (expiring)
    add("食材临期提醒", expiring.item + " 等批次即将过期", expiring.expires, () => page.stockTab(2));
  const dates = rows.filter((row) => row.at > s.time).sort((a, b) => a.at - b.at);
  return {
    rows: dates.concat(rows.filter((row) => !(row.at > s.time))),
    next: dates[0]?.at,
    blocked: report.blocked,
  };
}
function openShopHub(page, tab = 0, back = page.open) {
  if (tab === 0 && page.s.openingRecord && !isOperating(page.s)) return page.bill(0);
  const screen = new PrepPage(page.p),
    { s, p, v } = page,
    lot = p.lot;
  screen.grid((offset) => {
    const report = page.report(),
      room = h3(s, lot),
      team = s2(s),
      layout = room.built || room.draft,
      hasDraftDiff = !!(room.built && JSON.stringify(room.built) !== JSON.stringify(room.draft));
    screen.top("门店总览", back);
    screen.tabs(15, 82, 402, 43, ["总进度", "资金账本", "店铺加盟", "在店人手"], tab, (t) =>
      openShopHub(page, t, back),
    );
    if (tab === 0) {
      if (typeof isOperating === "function" && isOperating(s)) {
        const ops = s.ops,
          warns = opsUpcomingWarnings(s),
          t = ops.today || opsFreshToday(ops.day),
          netRev = Math.round(t.dineRev + t.takeoutRev + t.deliveryNet),
          invest = Math.max(1, ops.initialInvest || 1),
          pct = Math.max(0, Math.min(100, Math.round((ops.cumAccruedProfit / invest) * 100)));
        screen.box(15, 136, 402, 108, 14, U1);
        screen.text(y1Full(s.time) + " · 评分 " + ops.rating.toFixed(2) + " ★", 28, 158, 15, "white", "left", true, 290);
        screen.text("回本 " + pct + "%", 402, 158, 14, "#a8f0cf", "right");
        screen.text("今日净营收 " + K(netRev) + " · 累计净利 " + K(ops.cumAccruedProfit), 28, 188, 13, "#ffe4b5");
        [
          ["营运", () => openOpsHub(page, 0, back)],
          ["口碑", () => openOpsHub(page, 1, back)],
          ["外卖", () => openOpsHub(page, 2, back)],
          ["达人", () => openOpsHub(page, 3, back)],
          ["转让", () => openStoreManageHub(page, 2, back)],
        ].forEach(([name, go], idx) => {
          screen.button(25 + idx * 77, 204, 72, 30, name, go, "#fff2d1", X, 12);
        });
        screen.viewport(254, screen.base - 10, 320 + warns.length * 46, offset, (y) => {
          if (warns.length) {
            screen.text("重点提醒与账期预警", 20, y + 14, 15, r1);
            y += 32;
            for (const w of warns) {
              screen.box(15, y, 402, 40, 10, "#ffebe6", r1);
              screen.text("⚠ " + w.text, 26, y + 20, 13, r1, "left", true, 376);
              y += 46;
            }
          }
          screen.box(15, y, 402, 184, 12, "white");
          screen.text("经营速览", 28, y + 22, 15, X);
          screen.pair(
            y + 52,
            "补货托管",
            ops.autoRestock.enabled
              ? ops.autoRestock.mode === "smart"
                ? "智能按销量自动补"
                : "每款 " + ops.autoRestock.portions + " 份托管"
              : "手动（建议开启）",
            ops.autoRestock.enabled ? D : r1,
          );
          screen.pair(
            y + 82,
            "排班托管",
            s.team?.autoPlan === false ? "手动微调" : "智能自动排班",
            s.team?.autoPlan === false ? q : D,
          );
          screen.pair(y + 112, "下次交租物业", Math.max(0, Math.ceil((ops.billing.nextRentAt - s.time) / 1440)) + " 天后 · " + K(opsRentDueAmount(s)));
          screen.pair(y + 142, "下次员工发薪", Math.max(0, Math.ceil((ops.billing.nextPaydayAt - s.time) / 1440)) + " 天后 · " + K(Math.round(ops.billing.accruedPayroll)));
          screen.pair(y + 170, "熟客 / 挂牌", ops.regulars + " 人 · " + (ops.listing ? "已挂牌 " + K(ops.listing.ask) : "正常经营"), ops.listing ? D : q);
        });
        screen.footer(
          "回到店内",
          back,
          h5(s)
            ? "施工中 · 快进至完工"
            : ops.phase === "open"
              ? "查看今日营运"
              : "开始第 " + ops.day + " 天营业",
          h5(s)
            ? () => page.wait(room.until)
            : ops.phase === "open"
              ? () => openOpsHub(page, 0, back)
              : () => {
                  const err = opsStartDay(s, lot);
                  err ? p.toast(err, "warn") : (back(), p.toast("第 " + ops.day + " 天正式开门迎客！", "ok"));
                },
          ops.phase === "open" && !h5(s) ? D : N2,
        );
        return;
      }
      const { rows, next, blocked } = preparationRows(page);
      const chips = [
        ["选品", v.dishes.length > 0, p.menu],
        ["菜单", report.menu.listed > 0 && (!report.menu.blocked.length || report.menu.needsStock), () => page.stockTab(0)],
        ["装修", report.site.built && !report.inProgress && !hasDraftDiff, page.design],
        ["招聘", report.staff.people.length > 0 && !report.staff.blocked.some((r) => /人|班|厨|师/.test(r)), () => page.teamTab(1)],
        ["证照", report.staff.permit === "已核发", () => page.teamTab(2)],
      ];
      const doneCnt = chips.filter((c) => c[1]).length;
      screen.box(15, 136, 402, 108, 14, U1);
      screen.text(
        blocked.length ? "开业还差 " + blocked.length + " 项 · 已就绪 " + doneCnt + "/5 模块" : "5/5 模块就绪 · 可以挂牌开业",
        28,
        158,
        16,
        "white",
      );
      screen.text(next ? "最近节点 · " + A1(next) : "暂无计时中的事项", 28, 182, 13, "#ffda9f");
      chips.forEach(([name, ok, go], idx) => {
        const cx = 25 + idx * 77;
        screen.button(cx, 199, 72, 34, (ok ? "✓" : "•") + name, go, ok ? "#408e77" : "#fff2d1", ok ? "white" : X, 12);
      });
      screen.viewport(
        254,
        screen.base - 10,
        rows.length * 74 + blocked.length * 54 + 108,
        offset,
        (y) => {
          screen.text(blocked.length ? "待处理事项 · 点一项直达" : "必备事项已全部就绪", 20, y + 14, 15, X);
          y += 34;
          for (const reason of blocked) {
            screen.box(15, y, 402, 48, 11, "#ffebce");
            screen.text(reason, 27, y + 24, 14, r1, "left", true, 355);
            screen.icon("arrow", 398, y + 24, 14, r1);
            screen.hit(15, y, 402, 48, () => page.resolve(reason));
            y += 54;
          }
          screen.text("筹备时间表（施工 · 办证 · 到岗 · 提醒）", 20, y + 18, 15, X);
          y += 38;
          for (const row of rows) {
            const future = row.at > s.time;
            screen.box(15, y, 402, 67, 12, "white");
            screen.box(25, y + 12, 5, 42, 3, row.done ? D : future ? "#e29b39" : r1);
            screen.text(row.title, 40, y + 20, 15, X, "left", true, 198);
            screen.text(row.at ? A1(row.at) : "未排期", 394, y + 20, 13, future ? D : q, "right");
            screen.text(row.detail, 40, y + 46, 13, q, "left", true, 345);
            screen.icon("arrow", 403, y + 42, 13, D);
            screen.hit(15, y, 402, 67, row.action);
            y += 74;
          }
        },
      );
      screen.footer(
        "回到店内",
        back,
        next ? "推进到 " + A1(next) : "开业检查",
        next ? () => page.wait(next) : page.inspect,
      );
    } else if (tab === 1) {
      const relief = s.relief,
        actions = [
          ["筹备手账明细", "查看签约、装修、采购、工资每笔收支", () => p.kitchen.ledger(() => openShopHub(page, 1, back))],
          ["合同与应付", "查看房租、押付、加盟条款与下次扣款日", () => page.contracts()],
          ["创业借款与还款", "普通借款上限 6 万，可随借随还", () => p.bank()],
          ["转卖自购设备", "闲置自购家具设备按购价 45% 回收", page.resale],
          ...(!relief && s.difficulty < 2
            ? [["申请免息周转金", "10 万免息，分 36 期（每期 30 天）还款", () => page.cash()]]
            : []),
          ["退租结算", "提前退租不退押金，仅退未住满的预付余租", p.due.release],
          ["申请破产", "资金耗尽无法继续时结束本局并查看总结", () => page.cash()],
        ];
      screen.box(15, 136, 402, 108, 14, U1);
      screen.text("可用现金 " + K(s.cash), 28, 162, 20, "white");
      screen.text("已付工资 " + K(s.payroll || 0), 402, 162, 13, "#ffe4b5", "right");
      screen.text(
        "普通借款 " + K(s.debt) + " · 未结货款 " + K(X2(s)) + " · 预售本金 " + K(U2(s)),
        28,
        196,
        13,
        "#d8f2e7",
        "left",
        false,
        374,
      );
      screen.text(
        relief ? "免息周转金剩余 " + K(relief.principal - relief.repaid) : "开业技术费预估 " + K(report.tech.total),
        28,
        222,
        13,
        "#ffda9f",
      );
      screen.viewport(254, screen.base - 10, actions.length * 68 + 30, offset, (y) => {
        actions.forEach(([title, sub, fn], idx) => {
          const ry = y + idx * 68;
          screen.box(15, ry, 402, 60, 12, "white");
          screen.text(title, 30, ry + 21, 15, title === "申请破产" || title === "退租结算" ? r1 : X);
          screen.text(sub, 30, ry + 44, 12, q, "left", false, 340);
          screen.icon("arrow", 398, ry + 30, 15, D);
          screen.hit(15, ry, 402, 60, fn);
        });
      });
      screen.footer("回到店内", back, "打开计算器", () => {
        p.calc.open = true;
      });
    } else if (tab === 2) {
      screen.viewport(136, screen.base - 10, 480, offset, (y) => {
        screen.box(15, y, 402, 174, 14, "white");
        screen.text(r0(s), 30, y + 28, 20, X, "left", true, 240);
        screen.button(296, y + 12, 108, 34, v.active ? "加盟管理" : "改店名", page.rename, l1, D, 13);
        screen.text(lot.title + " · " + lot.area + "㎡ · 月租 " + K(s.rent), 30, y + 66, 14, q);
        screen.text(
          "风格：" + N0[layout.style] + " · " + layout.pieces.length + " 件布置 · " + report.site.seats + " 座",
          30,
          y + 94,
          14,
          X,
        );
        screen.text(
          (v.service ? serviceName(v.service)+" · " : "已选品类：") + (v.dishes.map((k) => g1[k]).join("、") || "暂未选品"),
          30,
          y + 122,
          14,
          D,
          "left",
          true,
          365,
        );
        screen.text(
          hasDraftDiff ? "提示：装修草图有未施工改动，点装修可确认施工" : "开业技术费预估 " + K(report.tech.total) + "（剪彩时一次结算）",
          30,
          y + 150,
          12,
          hasDraftDiff ? r1 : q,
          "left",
          false,
          365,
        );
        const fy = y + 188;
        screen.box(15, fy, 402, 136, 14, v.active ? l1 : "#fff7e5");
        screen.text(v.active ? "加盟品牌 · " + v.active.brand.name : "经营方式 · 自营", 30, fy + 26, 16, X);
        screen.text(
          v.active
            ? "状态：" + (k2(s, v.active) ? "授权有效" : "授权异常") + " · 违规记录 " + v.active.warnings + " 次"
            : "当前为自主经营，可随时查看或对比加盟品牌。",
          30,
          fy + 58,
          13,
          q,
          "left",
          false,
          365,
        );
        screen.button(
          30,
          fy + 82,
          372,
          40,
          v.active ? "管理加盟合同与巡查" : "去选品 / 查看加盟品牌",
          v.active ? () => p.kitchen.license() : p.menu,
          D,
          "white",
        );
        const cy = fy + 150;
        const planning = canPlanOpening(s);
        screen.button(15, cy, planning ? 196 : 402, 44, "查看租约与应付", () => page.contracts(), "white", D);
        if (planning) screen.button(221, cy, 196, 44, "查看证照与活动", () => page.teamTab(2), "white", D);
      });
      screen.footer("回到店内", back, v.active ? "加盟管理" : "去选品", v.active ? () => p.kitchen.license() : p.menu);
    } else {
      const shift = shopRoster(s),
        all = M3(s);
      screen.box(15, 136, 402, 68, 14, U1);
      screen.text("周" + we[shift.today] + " " + f1(s.time) + " · 当班 " + shift.onDuty.length + " / " + all.length + " 人", 28, 158, 16, "white");
      screen.text("预计月薪 " + K(report.staff.monthly) + " · 点成员可调岗位与排班", 28, 184, 13, "#ffda9f");
      screen.viewport(214, screen.base - 10, all.length * 76 + 30, offset, (y) => {
        all.forEach((w, idx) => {
          const ry = y + idx * 76,
            on = shift.onDuty.includes(w),
            statusTxt = !w.id ? (on ? "店长当班" : "店长休息") : !X5(w, s.time) ? A1(w.at) + " 到岗" : w.leaveAt ? "即将离职" : on ? "当前当班" : "当前休息";
          screen.box(15, ry, 402, 68, 12, "white");
          screen.text(w.id ? w.name + " · " + dutyName(s, w) : "老板（本店店长）", 28, ry + 22, 15, X, "left", true, 240);
          screen.text(statusTxt, 400, ry + 22, 13, on ? D : w.leaveAt ? r1 : q, "right");
          screen.text(
            "周排班 " + t3(w, team.hours) + " 小时 · " + (w.id ? j4(w, w.pay) + " · " + dutyText(s, w) : "不计工资"),
            28,
            ry + 48,
            12,
            q,
            "left",
            false,
            350,
          );
          screen.hit(15, ry, 402, 68, () => page.teamTab(1));
        });
      });
      screen.footer("回到店内", back, "去排班与招人", () => page.teamTab(1));
    }
  });
}
function openShopTimeline(page, back = page.open) {
  openShopHub(page, 0, back);
}
function focusShopDistrict(p) {
  p.close();
  p.card = false;
  p.z = Math.max(1.32, p.H / 950);
  p.dx = 216 - p.lot.shop.x * p.z;
  p.dy = (p.H - 92) / 2 - p.lot.shop.y * p.z;
  p.pan(0, 0);
}
function signedDistrict(p) {
  const ui = p.paper,
    s = p.s,
    H = p.H,
    lot = p.lot,
    room = h3(s, lot),
    y = H - 172;
  const status = h5(s)
    ? "施工至 " + A1(room.until)
    : room.built
      ? "装修已完工"
      : room.original
        ? "接手原店"
        : "待装修";
  ui.box(11, 13, 410, 50, 15, U1);
  ui.text(L1(s.mapId).title + " · " + lot.street, 24, 39, 15, "white", "left", true, 187);
  ui.text(A1(s.time), 403, 39, 14, "#ffdfa1", "right");
  ui.hit(212, 13, 205, 50, () =>
    typeof isOperating === "function" && isOperating(s) && s.ops.phase === "open"
      ? p.toast("门店正在营业中，请回店内继续或先打烊", "warn")
      : p.time(),
  );
  ui.hit(12, 13, 200, 50, p.environmentPanel);
  if (p.drawer.onMap) return;
  if (!p.card && p.z <= 0.43 && p.dy > 135) {
    ui.text("店铺周边", 19, 89, 16, X);
    ui.text(
      (lot.nearby || [])
        .slice(0, 3)
        .map((a) => a.p.name)
        .join("  ·  "),
      19,
      115,
      14,
      q,
      "left",
      true,
      327,
    );
  }
  const pinX = p.dx + lot.shop.x * p.z,
    pinY = p.dy + lot.shop.y * p.z;
  if (pinX > 0 && pinX < 432 && pinY > 85 && pinY < y) {
    const x = t4(pinX, 57, 375),
      v = Math.max(75, pinY - 57);
    const { dot, line } = shopArt(p.ctx);
    line(
      [
        [x, v + 27],
        [pinX, pinY],
      ],
      "#623d28",
      3,
    );
    dot(pinX, pinY, 8, D, 8, "#fff4cf", 2);
    ui.button(x - 47, v, 94, 32, "我的店 ›", p.workshop.open, D, "white", 14);
  }
  ui.button(362, 77, 56, 37, "全区", p.overview);
  ui.button(362, 119, 56, 38, "＋", () => p.zoom(p.z * 1.65));
  ui.button(362, 163, 56, 38, "−", () => p.zoom(p.z / 1.65));
  ui.button(362, 208, 56, 37, "定位", () => focusShopDistrict(p));
  ui.button(12, Math.max(85, y - 51), 74, 39, "连麦", p.call, l1, D, 14);
  if (typeof openBgmMenu === "function") {
    ui.button(
      92,
      Math.max(85, y - 51),
      68,
      39,
      BGM.enabled ? "♪ 音乐" : "♪ 静音",
      () => openBgmMenu(p),
      BGM.enabled ? "#fff7e0" : "#e9d7bd",
      BGM.enabled ? D : q,
      13,
    );
  }
  ui.hit(0, y, 432, 172, () => {});
  ui.box(9, y, 414, 96, 18, "#fff5dd", "#976044");
  ui.text(r0(s), 24, y + 24, 18, X, "left", true, 233);
  ui.text(lot.title + " · " + lot.area + "㎡", 24, y + 51, 14, q);
  ui.text(status + " · 现金 " + K(s.cash), 24, y + 76, 13, D, "left", true, 255);
  ui.button(290, y + 20, 118, 54, "回到店内", p.workshop.open, D, "white");
  ui.hit(17, y, 263, 94, p.workshop.cash);
  const buttons = [
    [typeof isOperating === "function" && isOperating(s) ? "门店总览" : "筹备时间表", () => openShopTimeline(p.workshop, p.close)],
    ["市场变化", p.guide.news],
    ["周边笔记", () => p.notes(0)],
    ["本地消息", p.localNews],
  ];
  buttons.forEach(([label, action], i) =>
    ui.button(9 + i * 104, y + 106, 101, 49, label, action, i ? "white" : l1, i ? X : D, 14),
  );
}
