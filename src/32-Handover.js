// 清理旧布局的已移除物件和分区，保留历史账单金额。
function migrateShopLayout(s) {
  const room = s.room;
  for (const plan of [room?.draft, room?.built, room?.original, s.contractRecord?.handover?.plan]) {
    if (!plan) continue;
    if (plan.pieces) plan.pieces = plan.pieces.filter(p => p.id !== "wc");
    for (const cell of Object.keys(plan.zones || {}))
      if (plan.zones[cell] === 3) delete plan.zones[cell];
  }
  for (const stock of [room?.owned, room?.reused]) if (stock) delete stock.wc;
  for (const b of s.provisions?.batches || []) {
    if (b?.item && typeof R3 === "function") b.zone = R3(b.item);
  }
}
// 在看铺和交接时使用同一套铺面坐标。费用、谈价和存货选项不参与布置。
function handoverPlan(lot, sale) {
  const shape = T3(lot),
    plan = I8();
  if (!sale?.mode) return plan;
  const food = C5(sale.merchant),
    bar = isBarKind(food),
    retail = food < 0;
  const seed = Math.abs((lot.shop.networkId * 13 + lot.seed * 7 + lot.mapId * 11) | 0);
  plan.style = seed % 4;
  // 从离主入口最远的一边开始，按实际边界找落脚点。
  const { w, h } = shape,
    door = shape.doors[0] || [w / 2, h];
  const vertical = Math.abs(door[0] / w - 0.5) > Math.abs(door[1] / h - 0.5);
  const width = vertical ? h : w,
    depth = vertical ? w : h;
  const flip = door[vertical ? 0 : 1] < depth / 2;
  const pos = (x, y) => (vertical ? [flip ? w - y : y, x] : [x, flip ? h - y : y]);
  const add = (id, u, v, turn = 0, margin = 0.08) => {
    turn = (turn + Number(vertical)) % 2;
    const [dx, dy] = A2({ id, turn });
    const [a, b] = pos(u, v);
    let best,
      score = Infinity;
    const left = Math.ceil((dx / 2 + 0.02) * 10) / 10,
      top = Math.ceil((dy / 2 + 0.02) * 10) / 10;
    for (let x = left; x <= w - dx / 2; x += 0.25)
      for (let y = top; y <= h - dy / 2; y += 0.25) {
        const dist = (x - a) ** 2 + (y - b) ** 2;
        if (dist >= score) continue;
        const candidate = { id, x: i0(x), y: i0(y), turn };
        if (
          plan.pieces.some((p) => {
            const [pw, ph] = A2(p);
            return (
              Math.abs(candidate.x - p.x) < (pw + dx) / 2 + margin &&
              Math.abs(candidate.y - p.y) < (ph + dy) / 2 + margin
            );
          }) ||
          L5(shape, plan, candidate)
        )
          continue;
        best = candidate;
        score = dist;
      }
    if (best) plan.pieces.push(best);
  };
  const line = retail
    ? ["rack", "rack", "rack"]
    : ["sink", "fridge", ...(!bar ? ["prep"] : []), ...A8(food)];
  line.forEach((id, i) => add(id, ((i + 0.5) * width) / line.length, 0.38));
  const front = Math.min(depth * 0.52, Math.max(2.1, Math.min(3.4, depth * 0.35)));
  add("counter", 0.85, front);
  if (!retail && !bar) add("pass", width - 0.85, front);
  if (bar && width > 4.5) add("prep", 2.3, front);
  const rows = Math.min(4, Math.max(0, Math.floor((depth - front - 0.35) / 1.65)));
  for (let j = 0; j < rows; j++) {
    const row = front + 1.62 + j * 1.72;
    if (retail) {
      add("rack", 0.48, row, 1, 0.38);
      if (width > 4) add("rack", width - 0.48, row, 1, 0.38);
      if (width > 6 && row < depth - 1.4) {
        add("rack", width * 0.32, row, 0, 0.37);
        add("rack", width * 0.68, row, 0, 0.37);
      }
      continue;
    }
    if (bar && j > 1) break;
    if (width > 2.8) add("set2", 1.12, row, 0, 0.48);
    if (width > 5.1 && (!bar || j === 0)) add("set2", width - 1.12, row, 0, 0.48);
    if (width > 8.1 && !bar && j % 2 === 0) add("set4", width * 0.48, row + 0.25, 0, 0.55);
  }
  if (retail && width > 4.5) add("rack", width - 0.85, front);
  if (lot.area > 26) add("plant", width - 0.4, depth - 0.4);
  if (lot.area > 54) add("lamp", 0.35, depth - 0.35);
  // 拥挤的不规则店面优先留出通路，移走挡住操作点的桌组和装饰。
  for (let left = 4; left > 0; left--) {
    const flow = l7(shape, plan, retail ? [] : [food]);
    if (!flow.issues.length) break;
    const issue = flow.issues[0],
      target = plan.pieces[issue.index];
    const decor = plan.pieces.filter((p) => ["lamp", "plant", "set2"].includes(p.id));
    if (!decor.length) break;
    const near = (p) => Math.hypot(p.x - target.x, p.y - target.y);
    decor.sort((a, b) => near(a) - near(b));
    plan.pieces.splice(plan.pieces.indexOf(decor[0]), 1);
  }
  return plan;
}
function lockHandover(s, lot) {
  const record = s.contractRecord,
    sale = s.market?.shops[lot.shop.networkId]?.sale;
  if (!s.sign || !record || record.unit !== lot.shop.networkId || !sale || record.handover) return;
  const plan = handoverPlan(lot, sale);
  record.handover = {
    merchant: sale.merchant,
    mode: sale.mode,
    value: sale.value,
    plan,
    items: O0(plan),
  };
}
function furnitureList(plan) {
  return Object.entries(O0(plan))
    .map(([id, n]) => l2(id)[0] + (n > 1 ? " × " + n : ""))
    .join("、");
}
class InteriorVisit extends PrepPage {
  open(lot, back) {
    const s = this.s,
      sale = s.market?.shops[lot.shop.networkId]?.sale;
    const shape = T3(lot),
      plan = handoverPlan(lot, sale),
      included = !!sale?.mode;
    const flow = l7(shape, plan, []),
      roomName = included ? N0[plan.style] : "空铺交付";
    const foot = included
      ? "保留原装修和图上物件，改造与检修另计。"
      : sale
        ? "交铺前清走原店设备和桌椅，需重新布置。"
        : "没有随租交接的设备，签约后自行设计。";
    let view = 0, level=shopLevel(shape);
    this.grid((scroll) => {
      this.top(lot.title + " · 看店内", back);
      this.tabs(15, 82, 402, 42, ["交付俯视图", "交接清单"], view, (i) => {
        view = i;
        this.resetScroll();
      });
      const head = (sale ? sale.merchant + " · " : "") + roomName;
      this.text(head, 20, 152, 16, D, "left", true, 265);
      this.text(shape.doors.length + " 个门 · " + flow.seats + " 座", 411, 152, 14, q, "right");
      if (!view) {
        const h = this.base - 253;
        this.box(15, 176, 402, h, 14, "white");
        const viewport = { left: 20, top: this.y + 181, width: 392, height: h - 10 };
        renderShop(this.p.ctx, storeyCamera(level, viewport, {...Y0(),spin:level.level?3:0}), level, plan, {
          edit: true,
          district: shopDistrict(this.p, lot),
        });
        if(!shape.stair)this.hit(15, 176, 402, h, () => {
          view = 1;
          this.resetScroll();
        });
        shopLevelButtons(this.button.bind(this),level,188,floor=>{level=shopLevel(shape,floor);this.p.dirty=true;});
        this.text(foot, 20, this.base - 52, 14, X, "left", true, 395);
        this.text(
          s.leases[lot.id]?.checked
            ? "实测 " +
                lot.area +
                "㎡ · " +
                (shape.stair?"每层 ":"")+level.w.toFixed(1) +
                " × " +
                shape.h.toFixed(1) +
                " 米，按实际轮廓交铺。"
            : "按交付状态绘制，精确面积需实地测量。",
          20,
          this.base - 26,
          13,
          q,
        );
      } else {
        const rows = Object.entries(O0(plan));
        this.viewport(174, this.base - 7, 173 + rows.length * 42, scroll, (y) => {
          this.box(15, y, 402, 123, 13, l1);
          this.text(sale ? lt[sale.mode] : "普通招租", 29, y + 24, 16, D);
          this.text(foot, 29, y + 54, 14, X, "left", true, 370);
          this.paragraph(sale ? x6(sale) : "无原店存货。", 29, y + 84, 370, 14, q);
          this.text(rows.length ? "随铺交付 · 已含在交接条件中" : "无随铺物件", 24, y + 148, 15, X);
          rows.forEach(([id, n], i) => {
            const top = y + 170 + i * 42;
            this.box(15, top, 402, 38, 9);
            this.text(l2(id)[0], 29, top + 19, 14, X);
            this.text("× " + n, 395, top + 19, 15, D, "right");
          });
        });
      }
      this.footer("返回看铺", back, "联系房东", () => {
        this.p.locate(lot);
        this.p.landlord();
      });
    });
  }
}
function seeInside(p, lot, back) {
  new InteriorVisit(p).open(lot, back);
}
