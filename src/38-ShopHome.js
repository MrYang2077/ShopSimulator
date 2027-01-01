function shopSnap(v, p, align) {
  const k = ["wall", "door"].includes(p.id) ? 100 : align ? 4 : 20;
  return Math.round(v * k) / k;
}
function shopThumbnail(g, id, style, w, h) {
  const [, a, b] = l2(id),
    height =
      {
        setSolo: 1.24, setCafe: 1.24, setDiner: 1.24, setSix: 1.24,
    communal: 1.22, windowDesk: 1.28, bistro: 1.22, weave: 1.02, pouf: 0.54,
    squareSeat: 0.52, tallSeat: 0.76, loveSeat: 1.12, flowers: 0.98, library: 2.08,
    lantern: 1.81, orange: 1.95, fish: 1.43, lucky: 1.39, chalk: 1.34,
    fridge: 1.93,
        rack: 2.1,
        door: 2.1,
        lamp: 1.66,
        mat: 0.1,
        stool: 0.55,
        plant: 1.1,
        wall: 1.14,
        screen: 1.4,
        chair: 0.9,
        bench: 0.55,
        table: 1.1,
        set2: 1.1,
        set4: 1.1,
        round: 1.1,
        bloom: 1.35,
        water: 0.35,
        power: 0.35,
        bin: 0.72,
        barShort: 1.05,
        barLong: 1.05,
        booth: 1.05,
        counter: 1.12,
        pass: 1.08,
        prep: 0.96,
        sink: 1.02,
      }[id] || 1.65;
  const m = Math.min(w / ((a + b) * 0.7072), h / ((a + b) * 0.379 + height * 0.845));
  const cam = {
    m,
    pitch: 0.535,
    up: 0.845,
    depth: ([x, y]) => x + y,
    pixel: ([x, y], z = 0) => [
      m * 0.707 * (x - y),
      m * (0.379 * (x + y) - 0.845 * (z - height / 2)),
    ],
  };
  shopFixture(g, cam, { x: 0, y: 0, id, turn: 0 }, style);
}
function shopBadge(g, x, y, kind) {
  const { dot, rect, line, poly, grad } = shopArt(g),
    ink = "#804129";
  g.save();
  g.translate(x, y);
  g.lineCap = g.lineJoin = "round";
  dot(0, 3, 31, "#733c2659", 31);
  dot(0, 0, 31, grad(-31, 62, "#ffda8a", "#cb733d"), 31, ink, 1.6);
  dot(0, -1, 26.5, grad(-28, 54, "#fff4c8", "#ffbe68"), 26.5, "#b8653d", 1.4);
  if (kind === 0) {
    g.rotate(0.14);
    rect(-16, -16, 32, 31, "#ffeac4", 4, ink, 1.8);
    for (let j = 0; j < 3; j++)
      line(
        [
          [-8, -7 + j * 6],
          [11, -7 + j * 6],
        ],
        "#a67847",
        1.5,
      );
    rect(-21, -16, 7, 30, "#c85834", 2, ink, 1.5);
    g.rotate(-0.52);
    dot(8, 5, 12, "#86c7bf", 12, ink, 3);
    dot(6, 3, 8, "#bee6da");
    line(
      [
        [0, 14],
        [-9, 23],
      ],
      ink,
      6,
    );
    line(
      [
        [0, 14],
        [-9, 23],
      ],
      "#c55632",
      3,
    );
    dot(3, 0, 2.1, "#fffdf1");
  } else if (kind === 1) {
    g.rotate(-0.15);
    rect(-17, -19, 34, 39, "#c8593e", 4, ink, 1.9);
    rect(-14, -15, 28, 32, "#fffbdb", 2, ink, 1.25);
    line(
      [
        [-8, 10],
        [8, 10],
      ],
      ink,
      1.7,
    );
    line(
      [
        [-4, 13],
        [4, 13],
      ],
      "#d4844b",
      1.3,
    );
    dot(0, -2, 10, "#eeb544", 7, ink, 1.2);
    for (let k of [-1, 1]) dot(k * 5, -4, 3.6, k > 0 ? "#cf6040" : "#87a449", 3.7);
    rect(-7, -21, 14, 6, "#68a787", 2, ink, 1.5);
  } else if (kind === 2) {
    g.rotate(0.68);
    rect(-4, -18, 8, 40, "#b86b34", 2, ink, 1.85);
    rect(-16, -18, 31, 13, "#abbec6", 3, ink, 1.8);
    rect(7, -20, 9, 17, "#e8eee3", 2, ink, 1.7);
    line(
      [
        [-12, -15],
        [4, -15],
      ],
      "#fff9d3",
      2,
    );
    g.rotate(-1.43);
    rect(-4, -17, 8, 39, "#e78c48", 3, ink, 1.7);
    rect(-9, -20, 18, 17, "#fff9d7", 2, ink, 1.8);
    rect(-9, -21, 18, 8, "#54a898", 2, ink, 1.5);
    rect(-9, -9, 18, 6, "#f7ce71", 2, ink, 1.5);
  } else if (kind === 3) {
    shopChibi(g, 0, 22, 48, { face: 1, id: 2, role: 0 }, 400);
    dot(14, 7, 9, "#6d9d45", 9, ink, 1.6);
    line(
      [
        [14, 2],
        [14, 12],
      ],
      "#fffbd5",
      3,
    );
    line(
      [
        [9, 7],
        [19, 7],
      ],
      "#fffbd5",
      3,
    );
  } else if (kind === 5) {
    line([[-22, 0], [22, 0]], "#cc3b26", 6);
    line([[-22, 0], [22, 0]], "#f16542", 2.6);
    poly([[-14, 2], [-6, 17], [-1, 4]], "#cc3b26", ink, 1.3);
    poly([[14, 2], [6, 17], [1, 4]], "#cc3b26", ink, 1.3);
    dot(-9, -4, 8, "#e64a30", 6, ink, 1.4);
    dot(9, -4, 8, "#e64a30", 6, ink, 1.4);
    dot(0, -1, 6.5, "#ffd97d", 6.5, ink, 1.5);
  } else {
    rect(-18, -10, 36, 28, "#ffeab8", 2, ink, 1.7);
    rect(-10, 4, 10, 14, "#884d38", 1);
    rect(3, 4, 10, 9, "#8cccbe", 1, ink, 1.3);
    for (let j = 0; j < 5; j++) {
      let x = -20 + j * 8;
      poly(
        [
          [0.8 * x, -15],
          [0.8 * (x + 8), -15],
          [x + 8, -3],
          [x, -3],
        ],
        j % 2 ? "#fff6db" : "#e65b39",
        ink,
        1,
      );
      dot(x + 4, -3, 4, j % 2 ? "#fff6db" : "#e75a39", 3.5, ink, 1);
    }
    rect(-11, -20, 22, 8, "#578b70", 2, ink, 1.6);
  }
  g.restore();
}
function openShopScene(page) {
  const { p, s, v } = page,
    lot = p.lot,
    room = h3(s, lot),
    shape = T3(lot),
    operating = typeof isOperating === "function" && isOperating(s),
    opened = !!s.openingRecord && !operating;
  const district = shopDistrict(p, lot);
  let level=shopLevel(shape,currentStorey(p,lot));
  let frame;
  function fitScene() {
    frame = { left: 0, top: 138, width: 432, height: p.H - 304 };
    const fit = storeyCamera(level, frame, { ...view, zoom: 1 }, 10);
    const ground = level.poly.map(pt => fit.pixel(pt)[1]);
    const span = Math.max(...ground) - Math.min(...ground) + fit.m * 2.55 * fit.up;
    view = { ...view, dx: 0, dy: 0, zoom: Math.min(shape.stair||lot.mall?1:1.23, (frame.height - 8) / span) };
  }
  // 营业时先让主门和人行道朝向镜头，避免外墙遮掉出店这一段。
  const initialSpin = shape.stair ? (p.serviceView?.lot===room?p.serviceView.spin:3) : operating || lot.mall || lot.floor===2 ? (p.serviceView?.lot === room ? p.serviceView.spin : district.spin === 1 ? 0 : 3) : district.spin;
  let view = { ...Y0(), spin: initialSpin, pitch: 0.66 },
    cache = {},
    report,
    layout,
    shift,
    staff,
    hasDraftDiff = false,
    lastKey,
    lastReportKey;
  const roster = () => shopRoster(s);
  function update() {
    const activePlan = room.built || room.draft;
    const hourKey = Math.floor(s.time / 60);
    const liveOpen = operating && s.ops?.phase === "open";
    const key = [
      liveOpen ? hourKey : s.time,
      Math.round(s.cash),
      room.until || 0,
      room.spent || 0,
      activePlan?.style ?? 0,
      activePlan?.pieces?.length ?? 0,
      s.team?.members?.length ?? 0,
      s.ops?.market?.tempLeave?.length ?? 0,
      v.dishes.join(","),
      s.ops?.phase || "",
      s.ops?.day || 0,
      s.ops?.faults?.length || 0,
      s.provisions?.orders?.length || 0,
      s.provisions?.batches?.length || 0,
      s.ops?.today?.stockLost || 0,
    ].join("|");
    if (key === lastKey && report) return;
    lastKey = key;
    const repKey = [
      liveOpen ? hourKey : s.time,
      room.until || 0,
      room.spent || 0,
      activePlan?.style ?? 0,
      activePlan?.pieces?.length ?? 0,
      s.team?.members?.length ?? 0,
      s.ops?.market?.tempLeave?.length ?? 0,
      v.dishes.join(","),
      s.ops?.phase || "",
      s.ops?.day || 0,
      s.ops?.faults?.length || 0,
      s.provisions?.orders?.length || 0,
      s.provisions?.batches?.length || 0,
      s.ops?.today?.stockLost || 0,
    ].join("|");
    if (!report || repKey !== lastReportKey) {
      lastReportKey = repKey;
      report = page.report();
      layout = activePlan;
      hasDraftDiff =
        !opened && !operating && !!(room.built && JSON.stringify(room.built) !== JSON.stringify(room.draft));
      shift = roster();
      staff = shopStands(
        shape,
        layout,
        report.route || l7(shape, layout, report.kinds),
        shift.workers,
        s,
      );
    }
  }
  function info() {
    const details =
      lot.title +
      " · " +
      lot.area +
      "㎡ · 月租 " +
      K(s.rent) +
      "\n" +
      (v.active ? v.active.brand.name + " · 加盟" : "自营") +
      " · " +
      (v.dishes.map((k) => g1[k]).join("、") || "待选品") +
      "\n" +
      N0[layout.style] +
      " · " +
      layout.pieces.length +
      " 件布置 · 可用 " +
      report.site.seats +
      " 座";
    p.popup(
      r0(s),
      details,
      ...(opened
        ? [
            ["剪彩记录", page.celebrate],
            ["回到主菜单", p.title],
          ]
        : [
            [v.active ? "管理加盟" : "改店名", page.rename],
            ["筹备手账", () => p.kitchen.ledger(page.open)],
            ["资金与借款", page.cash],
            [
              "计算器",
              () => {
                p.calc.open = true;
              },
            ],
          ]),
    );
  }
  function crew() {
    const { today, onDuty } = shift;
    const all = M3(s);
    const absent = new Set(
      operating ? s.ops.market.tempLeave.filter((x) => x.day === s.ops.day).map((x) => x.memberId) : [],
    );
    p.popup(
      "在店人员 · 周" + we[today] + " " + f1(s.time),
      all
        .map(
          (w) =>
            (w.id ? w.name + " · " + dutyName(s, w) : "店长") +
            "　" +
            (!w.id
              ? (onDuty.includes(w) ? "在店 · 当班" : "在店 · 休息")
              : !X5(w, s.time)
                ? A1(w.at) + " 到岗"
                : absent.has(w.id)
                  ? "请假"
                  : onDuty.includes(w)
                    ? "当班"
                    : "休息"),
        )
        .join("\n"),
      ...(opened
        ? [["查看账单", () => page.bill(0)]]
        : [
            ["调整排班", () => page.teamTab(1)],
            ["招聘员工", () => page.teamTab(0)],
          ]),
    );
  }
  function opening() {
    p.popup(
      "准备开业",
      report.blocked.length
        ? "还需处理 " + report.blocked.length + " 项，" + report.blocked[0]
        : "筹备就绪，可以安排开业了。",
      ["开业检查", page.inspect],
      ["证照与验收", () => page.teamTab(2)],
      ["开业活动", () => page.teamTab(3)],
      ["筹备手账", () => p.kitchen.ledger(page.open)],
    );
  }
  function pan(dx, dy) {
    if (frame?.height !== p.H - 304) fitScene();
    const q = frame;
    const [maxX, maxY] = shopPanLimits(level, storeyCamera(level, q, view, 10), 432, q.height);
    view.dx = t4(view.dx + dx, -maxX, maxX);
    view.dy = t4(view.dy + dy, -maxY, maxY);
    p.dirty = true;
    return true;
  }
  p.show("", "");
  p.scrollHook = pan;
  p.overlay = () => {
    update();
    const g = p.ctx,
      H = p.H,
      { rect, dot, grad, line, poly } = shopArt(g),
      ink = "#723d29",
      paper = "#fff3cb",
      green = "#367f6a",
      brown = "#a35430";
    if (frame?.height !== H - 304) fitScene();
    const scene = { left: 0, top: 0, width: 432, height: H },
      zone = frame;
    const cam = storeyCamera(level, zone, view, 10);
    cam.rect = scene;
    const liveCtrl = operating ? (p.opsLive || (p.opsLive = new OpsLive(p))) : null;
    renderShop(g, cam, level, layout, { cache, staff, district, liveActors: liveCtrl, s });
    g.lineJoin = g.lineCap = "round";
    const label = (a, x, y, size = 15, col = ink, max = 380, align = "center") => {
      g.fillStyle = col;
      g.font = "bold " + size + 'px "Microsoft YaHei",sans-serif';
      g.textAlign = align;
      g.textBaseline = "middle";
      g.fillText(a, x, y, max);
    };
    const hit = (x, y, w, h, cb) => p.hits.push([x, y, w, h, cb]);
    const panel = (x, y, w, h, fill = paper, edge = ink, r = 15) => {
      rect(x, y + 3, w, h, "#67382255", r);
      rect(x, y, w, h, fill, r, edge, 1.45);
      rect(x + 2, y + 2, w - 4, h - 4, null, r - 2, "#fff4ce99", 1.1);
    };
    const button = (x, y, w, h, title, cb, col = paper, fg = ink, size = 14) => {
      panel(x, y, w, h, col, ink, Math.min(h / 2, 16));
      label(title, x + w / 2, y + h / 2 + 1, size, fg, w - 6);
      hit(x, y, w, h, cb);
    };
    for (const { x, y, h, worker, action } of cam.people) {
      const task = {cash: "收银", make: "制作", collect: "出餐", serve: "上菜"}[action];
      if ((!worker.id || task) && y - h > 125 && y - h < H - 156) {
        const v = y - h - 13;
        const width = !worker.id && task ? 76 : 40;
        rect(x - width/2, v - 10, width, 19, task ? "#276954ed" : "#644131db", 8, "#fff3d9", 1);
        poly(
          [
            [x - 4, v + 9],
            [x + 4, v + 9],
            [x, v + 13],
          ],
          task ? "#276954" : "#644131",
        );
        label(worker.id ? task : task ? "店长 · " + task : "店长", x, v, 12, "#fff8d8");
      }
      hit(x - Math.max(h * 0.34, 15), y - h - 21, Math.max(h * 0.68, 30), h + 24, crew);
    }
    const pivot = zone.top + zone.height / 2;
    p.planZoom = (factor, x = 216, y = pivot) => {
      let before = view.zoom;
      view.zoom = t4(before * factor, Math.min(0.85, before), 3.75);
      pan(
        (x - 216 - view.dx) * (1 - view.zoom / before),
        (y - pivot - view.dy) * (1 - view.zoom / before),
      );
    };
    rect(0, 0, 432, 141, grad(0, 141, "#71352a54", "#f9ddb000"));
    panel(21, 18, 226, 60, grad(18, 60, "#ffedbe", "#f9d99e"));
    dot(47, 47, 34, "#b4733e", 34, ink, 1.8);
    dot(47, 46, 30, grad(16, 60, "#a6cead", "#56997d"), 30, "#ffdc87", 2);
    shopChibi(g, 47, 74, 57, s2(s).owner, 300);
    label(r0(s), 89, 36, 18, ink, 125, "left");
    line(
      [
        [223, 41],
        [232, 32],
      ],
      brown,
      4,
    );
    line(
      [
        [233, 31],
        [235, 29],
      ],
      green,
      4,
    );
    poly(
      [
        [219, 44],
        [225, 42],
        [222, 39],
      ],
      ink,
    );
    const ops = operating ? s.ops : null;
    const opsToday = ops?.today || (ops ? opsFreshToday(ops.day) : null);
    const opsOrders = opsToday ? opsToday.dineOrders + opsToday.takeoutOrders + opsToday.deliveryOrders : 0;
    const opsNetRev = opsToday ? Math.round(opsToday.dineRev + opsToday.takeoutRev + opsToday.deliveryNet) : 0;
    const opsWarns = operating ? opsUpcomingWarnings(s) : [];
    label(
      operating
        ? y1Full(s.time) + (h5(s) ? " · 施工中" : " · " + ops.rating.toFixed(1) + "★")
        : lot.area +
          "㎡ · " +
          (opened
            ? "已开业"
            : h5(s)
              ? "施工中"
              : hasDraftDiff
                ? "草图未施工"
                : room.built
                  ? "筹备中"
                  : room.original
                    ? "原店转让"
                    : layout.pieces.length
                      ? "装修草图"
                      : "新铺待布置"),
      89,
      60,
      12.5,
      hasDraftDiff ? brown : green,
      150,
      "left",
    );
    hit(10, 12, 239, 69, opened ? info : () => openShopHub(page, 0));
    panel(263, 16, 156, 32, paper);
    dot(280, 32, 11, "#ffbf3e", 11, "#b46222", 1.5);
    label("¥", 280, 33, 14, ink);
    label(K(s.cash), 350, 33, 15, ink, 110);
    hit(263, 13, 156, 36, opened ? () => page.bill(0) : () => openShopHub(page, 1));
    if (operating && ops.phase === "open") {
      panel(263, 54, 156, 32, green);
      label(f1(s.time), 292, 71, 13, paper, 50);
      button(320, 56, 28, 28, ops.speed ? "⏸" : "▶", () => {
        if (ops.speed) {
          ops.lastSpeed = ops.speed;
          ops.speed = 0;
        } else {
          ops.speed = ops.lastSpeed || 1;
        }
        p.dirty = true;
      }, paper, ink, 12);
      const spd = ops.speed || ops.lastSpeed || 1;
      button(352, 56, 30, 28, spd + "×", () => {
        ops.speed = ops.speed >= 3 ? 1 : (ops.speed || 0) + 1;
        ops.lastSpeed = ops.speed;
        p.dirty = true;
      }, spd >= 3 ? "#f08a4b" : spd === 2 ? "#ffcf73" : paper, spd >= 3 ? "white" : ink, 11);
      button(386, 56, 30, 28, "⏭", () => {
        if (s.time >= ops.dayCloseAt) {
          ops.speed = 3;
          p.dirty = true;
          return p.toast("已加速收尾，送完最后几桌就打烊结算", "info");
        }
        const rec = opsCloseDay(s, lot);
        liveCtrl?.reset();
        p.store?.();
        openDaySummary(page, rec);
      }, "#ffd89e", brown, 12);
    } else if (operating) {
      button(
        263,
        54,
        156,
        32,
        h5(s) ? "⏱ 施工至 " + A1(room.until) : "▶ 开门 · " + A1(s.time),
        h5(s)
          ? () => page.wait(room.until)
          : () => {
              const err = opsStartDay(s, lot);
              err ? p.toast(err, "warn") : (p.dirty = true, p.toast("第 " + ops.day + " 天正式开门迎客！", "ok"));
            },
        h5(s) ? brown : green,
        paper,
        12,
      );
    } else {
      button(
        263,
        54,
        156,
        32,
        (report.next > s.time && !opened ? "⏱ " : "") + A1(s.time),
        opened ? crew : () => page.wait(),
        green,
        paper,
        13,
      );
    }
    shopLevelButtons(button,level,148,floor=>{
      rememberStorey(p,lot,floor);level=shopLevel(shape,floor);fitScene();
    });
    button(13, 94, 67, 34, opened ? "主菜单" : "街区图", opened ? p.title : () => focusShopDistrict(p));
    button(
      88,
      94,
      opened ? 90 : operating ? 138 : 122,
      34,
      opened
        ? "开业账单"
        : operating
          ? "总览 · " + (ops.phase === "open" ? K(opsNetRev) : opsWarns.length ? opsWarns.length + "提醒" : "顺畅")
          : "总览 · " + (report.blocked.length ? report.blocked.length + "待办" : "就绪"),
      opened ? () => page.bill(0) : () => openShopHub(page, 0),
      (!opened && !operating && report.blocked.length) || (operating && opsWarns.some((w) => w.urgent))
        ? "#ffebc0"
        : paper,
      ink,
      13,
    );
    if (typeof openBgmMenu === "function") {
      button(
        234,
        94,
        54,
        34,
        BGM.enabled ? "♪音乐" : "♪静音",
        () => openBgmMenu(p),
        BGM.enabled ? "#fff7e0" : "#e9d7bd",
        BGM.enabled ? green : brown,
        12,
      );
    }
    button(294, 94, 64, 34, "转视角", () => {
      view = { ...Y0(), pitch: 0.66, spin: ((view.spin || 0) + 1) % 4 };
      if (operating) p.serviceView = { lot: room, spin: view.spin };
      fitScene();
    }, paper, ink, 13);
    button(
      364,
      94,
      55,
      34,
      "复位",
      () => {
        view = { ...Y0(), spin: view.spin, pitch: 0.66 };
        fitScene();
      },
      paper,
      ink,
      13,
    );
    if (H >= 740) {
      button(383, 142, 36, 34, "＋", () => p.planZoom(1.26), paper, ink, 19);
      button(383, 182, 36, 34, "−", () => p.planZoom(0.79), paper, ink, 19);
    }
    const q = H - 163;
    const modReady = [
      v.dishes.length > 0,
      report.menu.listed > 0 && (!report.menu.blocked.length || (report.menu.needsStock && report.blocked[0] !== report.menu.blocked[0])),
      report.site.built && !report.inProgress && !hasDraftDiff,
      report.staff.people.length > 0 && !report.staff.blocked.length,
      !report.blocked.length,
    ];
    const doneMods = modReady.slice(0, 4).filter(Boolean).length + (report.staff.permit === "已核发" ? 1 : 0);
    let todo;
    if (operating) {
      if (h5(s)) {
        todo = [
          "装修改造中 · " + A1(room.until) + " 完工 · 点此快进 ›",
          () => page.wait(room.until),
        ];
      } else if (ops.faults.length) {
        todo = [
          "设备故障：" + ops.faults[0].name + " 出餐变慢 · 点此维修",
          () =>
            p.popup(
              "维修故障设备 · " + ops.faults[0].name,
              "不修会导致出餐速度下降 25%。",
              ["今日抢修（" + K(ops.faults[0].urgentCost) + "）", () => opsRepairFault(p, ops.faults[0], true)],
              ["明日平价修（" + K(ops.faults[0].normalCost) + "）", () => opsRepairFault(p, ops.faults[0], false)],
              ["稍后再说", () => {}],
            ),
        ];
      } else if (ops.phase === "prep") {
        todo = [
          y1Full(s.time) + " 开店准备就绪 · 点此开门营业 ›",
          () => {
            const err = opsStartDay(s, lot);
            err ? p.toast(err, "warn") : (p.dirty = true, p.toast("正式开门迎客！", "ok"));
          },
        ];
      } else {
        todo = [
          s.time >= ops.dayCloseAt
            ? "停止接单 · 收尾中 · 待结 " + (opsToday.pendingTickets?.length || 0) + " 单"
            : opsToday.scheduleAlert || opsToday.lastAlert
            ? "⚠ " + (opsToday.scheduleAlert || opsToday.lastAlert)
            : "营业中 · 成交 " + opsOrders + " 单 · 实收 " + K(opsNetRev) + (opsToday.queueNow > 2 ? " · 排队 " + opsToday.queueNow : ""),
          () => {
            if (s.time >= ops.dayCloseAt) return openOpsHub(page, 0);
            if (!opsToday.scheduleAlert && opsToday.lastAlert) return page.stockTab(1);
            if (!opsToday.scheduleAlert) return openOpsHub(page, 0);
            return opsToday.scheduleTarget === "menu" ? page.stockTab(0) : page.teamTab(1);
          },
        ];
      }
    } else if (opened) {
      todo = [
        "开业大吉 · 点击正式开门迎客 ›",
        () => {
          if (enterOperations(p)) {
            page.open();
            p.toast("开张准备就绪！核对菜单和排班后，点下方横幅即可开门营业", "ok");
          }
        },
      ];
    } else {
      todo = !v.dishes.length
        ? ["先选品，决定这间店卖什么", p.menu]
        : report.inProgress
          ? ["正在施工 · " + A1(room.until) + " 完工", () => page.wait(room.until)]
          : report.blocked.length
            ? report.menu.needsStock && report.blocked[0] === report.menu.blocked[0]
              ? report.menu.awaitingStock
                ? ["食材配送中 · " + A1(report.menu.next) + " 下一批到货", () => page.wait(report.menu.next)]
                : ["其他筹备已就绪，开业前按菜单备料", () => page.stockTab(1)]
              : [report.blocked[0], () => page.resolve(report.blocked[0])]
            : ["一切就绪，准备开业", page.inspect];
    }
    if(learningShop(p)){
      paintLesson(p,q-10,shopLesson(p,report,todo[1]));
    }else{
    const ctaWarm = (operating && ops.phase === "prep" && !ops.faults.length) || opened;
    const isOpsAlert = operating && (ops.faults.length > 0 || (ops.phase === "open" && !!(opsToday.scheduleAlert || opsToday.lastAlert)));
    panel(13, q, 406, 46, grad(q, 46, ctaWarm ? "#ffcf7d" : "#fff7d9", ctaWarm ? "#f0a053" : "#ffe6af"));
    dot(36, q + 23, 14, isOpsAlert ? "#c63e29" : green, 14, ink, 0.9);
    if (isOpsAlert) label("!", 36, q + 24, 15, paper);
    else if ((!opened && !operating && report.blocked.length) || ctaWarm)
      line(
        [
          [33, q + 16],
          [40, q + 23],
          [33, q + 30],
        ],
        paper,
        3,
      );
    else
      line(
        [
          [29, q + 23],
          [34, q + 28],
          [43, q + 17],
        ],
        paper,
        3,
      );
    label(
      operating || opened ? todo[0] : "筹备 " + doneMods + "/5 · " + todo[0],
      58,
      q + 24,
      14,
      ink,
      344,
      "left",
    );
    hit(13, q, 406, 46, todo[1]);
    }
    const dock = operating
      ? [
          ["营业", () => openOpsHub(page, 0), 0],
          ["菜单", () => page.stockTab(0), 1],
          [
            "装修",
            () => {
              if (ops.faults.length) {
                return p.popup(
                  "店内装修与设备维护",
                  "当前有 " + ops.faults.length + " 台设备故障，出餐变慢。",
                  ["今日抢修（" + ops.faults[0].name + " · " + K(ops.faults[0].urgentCost) + "）", () => opsRepairFault(p, ops.faults[0], true)],
                  ["进入店内装修改造", page.design],
                );
              }
              page.design();
            },
            2,
          ],
          ["团队", () => page.teamTab(0), 3],
          ["账务", () => openStoreManageHub(page, 0), 4],
        ]
      : opened
        ? [
            ["店铺", info, 4],
            [
              "菜单",
              () =>
                p.popup(
                  "开业菜单",
                  T4(s)
                    .filter((d) => d.live)
                    .map((d) => B0(d))
                    .join("、") || "暂无上架餐品",
                ),
              1,
            ],
            ["剪彩", page.celebrate, 5],
            ["员工", crew, 3],
            ["账单", () => page.bill(0), 0],
          ]
        : [
            ["选品", p.menu, 0],
            ["菜单", () => page.stockTab(0), 1],
            ["装修", page.design, 2],
            ["招聘", () => page.teamTab(0), 3],
            ["开业", opening, 4],
          ];
    const opsAlerts = operating
      ? [
          ops.kol.active?.isFake ? "!" : "",
          report.menu.blocked.length || report.menu.warnings.some((w) => /过期|溢出|超出/.test(w)) ? "!" : "",
          ops.faults.length || h5(s) ? "!" : "",
          report.staff.blocked.length ? "!" : "",
          opsWarns.some((w) => w.urgent) ? "!" : "",
        ]
      : null;
    dock.forEach(([name, action, icon], i) => {
      let x = 50 + 83 * i,
        y = H - 67;
      shopBadge(g, x, y, icon);
      if (!opened && !operating) {
        const ok = modReady[i];
        dot(x + 22, y - 22, 10, ok ? green : i === 4 ? "#c94b2d" : "#e38b2d", 10, paper, 1.5);
        label(
          ok ? "✓" : i === 4 ? String(Math.min(9, report.blocked.length)) : "!",
          x + 22,
          y - 21.5,
          11,
          "#fffaf0",
        );
      } else if (operating && opsAlerts[i]) {
        dot(x + 22, y - 22, 10, "#c94b2d", 10, paper, 1.5);
        label(opsAlerts[i], x + 22, y - 21.5, 11, "#fffaf0");
      }
      panel(
        x - 32,
        y + 17,
        64,
        30,
        grad(y + 17, 30, i === 4 ? "#ef874b" : "#bf7645", i === 4 ? "#b93d23" : "#894129"),
        ink,
        12,
      );
      label(name, x, y + 32, 17, "#fff6d5");
      hit(x - 38, y - 32, 76, 86, action);
    });
  };
  p.overlay.shopScene = true;
  p.dirty = true;
}
function shopOpeningPicture(g, s, lot, layout, rect) {
  const shape = T3(lot),
    roster = shopRoster(s),
    flow = l7(shape, layout, shopKinds(s));
  const level=shopLevel(shape);
  renderShop(g, storeyCamera(level, rect, Y0()), level, layout, {
    edit: true,
    staff: shopStands(shape, layout, flow, roster.workers),
  });
}
