const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const source = fs
  .readFileSync(path.join(__dirname, "../cocos/assets/scripts/Play.ts"), "utf8")
  .split("export { Play };")[0];
const sample = JSON.parse(fs.readFileSync(path.join(__dirname, "room-sample.json"), "utf8"));
new Function("assert", "sample", source + "\n(" + test.toString() + ")()")(assert, sample);

function test() {
  // 1. Multi-year holiday support (2028+)
  let y2028NewYear = 0,
    y2028National = 0;
  for (let d = 0; d < 730; d++) {
    const dt = n5(d * 1440);
    if (dt.year === 2028 && dt.month === 1 && dt.day === 1) y2028NewYear = d * 1440;
    if (dt.year === 2028 && dt.month === 10 && dt.day === 1) y2028National = d * 1440;
  }
  assert(y2028NewYear > 0 && y2028National > 0);
  assert.equal(x2(y2028NewYear).holiday, "元旦");
  assert(x2(y2028National).holiday && x2(y2028National).holiday.includes("国庆"));

  // 2. Q4 uses seed param when variant is 0, and valley/ancient have local events
  assert.notEqual(Q4(10, 0, 123), Q4(10, 0, 124));
  assert(P5(0, 10).length > 0, "峡川市应有本地公告");
  assert(P5(0, 11).length > 0, "宁安古城应有本地公告");

  // 3. Raw tuna chilled, specialty cooling gear grants cold/frozen capacity
  assert.equal(R3("金枪鱼"), "cold");
  const coldLayout = {
    pieces: [
      { id: "gear:冷藏柜", x: 1, y: 1, turn: 0 },
      { id: "gear:冷冻柜", x: 2, y: 1, turn: 0 },
    ],
    zones: {},
    style: 0,
  };
  const cap = ee(coldLayout);
  assert(cap.cold >= 360 && cap.frozen >= 90);
  // Ice cream (k=12) has cold gear; verify P4 doesn't require duplicate generic fridge if frozen gear is present
  assert(P4([12]).some(isColdGear));

  // 4. All 384 menu prices stay healthy relative to ingredient + pack cost
  for (let k = 0; k < g1.length; k++) {
    for (let slot = 0; slot < C4[k].length; slot++) {
      const dish = N8(k, slot);
      const cost = G2(H0(dish, false)).reduce((sum, [item, qty]) => sum + L8(item) * qty, 0);
      assert(dish.prices[0] >= cost * 1.7, `Price too low for ${k}/${slot}: ${dish.prices[0]} vs ${cost}`);
      assert(dish.prices[2] >= dish.prices[0] + 2);
    }
  }

  // 5. Door cutting wall never creates 0-length slivers; tallSeat next to bare bar counts as valid seat
  const room = { w: 8, h: 8, poly: [[0, 0], [8, 0], [8, 8], [0, 8]], doors: [[4, 8]] };
  const wallLayout = { pieces: [{ id: "wall", x: 4, y: 4, turn: 0, length: l2("door")[1] + 0.003 }], zones: {}, style: 0 };
  const cut = _6(wallLayout, { id: "door", x: 4, y: 4, turn: 0 });
  assert(cut && cut.rest.pieces.every((pc) => pc.id !== "wall" || pc.length >= 0.25));

  const barSeatLayout = {
    pieces: [
      { id: "barLong", x: 4, y: 3, turn: 0 },
      { id: "tallSeat", x: 4, y: 3.7, turn: 0 },
    ],
    zones: {},
    style: 0,
  };
  const barFlow = l7(room, barSeatLayout, []);
  assert.equal(barFlow.seats, 1);

  // 6. Storage overflow does not deadlock W8 recommendations
  const ov = F4(sample);
  re(ov);
  // 0.8 L holds ten stacked cup/lid sets, or forty portions of tea.
  const tightCap = { dry: 0.8, cold: 200, frozen: 100 };
  const v = v5(ov);
  v.orders.push({ at: ov.time, source: "测试", arrival: ov.time, total: 10, debt: 0, label: "常规", region: "本地" });
  v.batches.push({ id: 0, item: "杯盖套装", zone: "dry", qty: 20, expires: ov.time + 1440 * 5, price: 0.5 });
  const store = u3(ov, tightCap);
  assert.equal(store.stock["杯盖套装"], 10);
  assert.equal(store.overflow["杯盖套装"], 10);
  const rec = W8(ov, tightCap, 15);
  assert(rec["杯盖套装"] > 0, "overflow should not hide needed stock");
  // Fractional leftover batch should fit if its actual ml <= remaining capacity
  const frac = F4(sample);
  re(frac);
  const fv = v5(frac);
  fv.orders.push({ at: frac.time, source: "测试", arrival: frac.time, total: 5, debt: 0, label: "常规", region: "本地" });
  fv.batches.push({ id: 0, item: "牛奶", zone: "cold", qty: 0.5, expires: frac.time + 1440 * 5, price: 1 });
  const fracStore = u3(frac, { dry: 100, cold: 0.15, frozen: 100 });
  assert.equal(fracStore.stock["牛奶"], 0.5);
  assert.equal(fracStore.overflow["牛奶"] || 0, 0);

  // 7. Franchise exit keeps paid HQ equipment in room.owned (no double charge) & inspection fine at 0 cash hits debt
  const fr = F4(sample);
  const lot = i4(fr.seed, fr.openings, fr.market?.shops, fr.mapId, fr.time, fr.originalListings).lots.find(
    (l) => l.shop.networkId === fr.local.networkId,
  );
  const brand = x5(fr, 0, 0);
  if (brand && brand.equipment > 0) {
    _1(fr).active = {
      brand,
      at: fr.time,
      paid: brand.equipment,
      site: { unit: lot.shop.networkId, deliveredAt: fr.time },
      written: [8],
      violations: ["私自进货"],
      warnings: 0,
      penalty: 0,
      nextCheck: fr.time,
    };
    _1(fr).dishes = [0, 3];
    fr.cash = 0;
    Kt(fr);
    assert(fr.debt >= 1000, "¥0 cash inspection fine must record shortfall to debt");
    fr.cash = 100000;
    const beforeOwned = fr.room.owned.fridge || 0;
    assert(y8(fr, _1(fr).active, "主动退出"));
    assert(fr.room.owned.fridge >= Math.max(1, beforeOwned), "HQ equipment preserved in room.owned");
    assert.deepEqual(_1(fr).dishes, [0, 3], "written add-dish permission preserved on exit");
  }

  // 8. Lease termination clears provisions, resets kind, salvages owned gear, logs to venture.log
  const rel = F4(sample);
  rel.room.owned.fridge = 1;
  rel.kind = 5;
  v5(rel).batches.push({ id: 0, item: "茶叶", zone: "dry", qty: 5, expires: rel.time + 10000, price: 1 });
  const beforeCash = rel.cash;
  const res = ot(rel, rel.contractRecord);
  assert(res);
  assert.equal(rel.provisions, undefined);
  assert.equal(rel.kind, 0);
  assert(rel.cash > beforeCash + res.refund, "owned equipment salvage should be added");
  assert(_1(rel).log.some((entry) => entry.key.startsWith("退租/")));

  // 9. Staffing: multi-category serviceCoverage & hot-food b0 gap & mid-week hire overtime & autoWeek permanent rota
  const st = F4(sample);
  const team = s2(st);
  team.owner.rota.fill(0);
  const cand = B9(st, 0, false, 0).inbox[0];
  const worker = q9(st, cand, cand.ask);
  assert(worker.frontDuties !== undefined, "hire should persist explicit frontDuties");
  worker.at = st.time;
  worker.rota.fill(7);
  assert.equal(serviceCoverage(st, [worker], 0, 0, [0, 3]), "部分缺制作");

  // Mid-week hire overtime check: hired Thursday with 8h/day rota (56h full week), only works Thu-Sun (32h) in first week
  const mw = F4(sample);
  const mwTeam = s2(mw);
  const weekLen = 7 * 1440;
  const weekStart = Math.floor(mw.time / weekLen) * weekLen;
  const thu = weekStart + 3 * 1440;
  const w2m = {
    id: 99,
    name: "周中入职",
    role: 0,
    part: false,
    pay: 3000,
    at: thu,
    hourly: true,
    rota: Array(7).fill(0x1fe00), // 8h/day = 56h/week (>48h cap)
    skills: [0],
    frontDuties: 3,
  };
  mwTeam.members = [w2m];
  const payFirstPartialWeek = D9(mw, thu, weekStart + weekLen);
  const base4Days = Math.floor((3000 * 4 * 1440) / (30 * 1440));
  assert.equal(payFirstPartialWeek, base4Days, "mid-week hire should not pay overtime for 32h worked");

  // autoWeek should not bake one-time arrival wait into permanent owner rota
  const aw = F4(sample);
  const awTeam = s2(aw);
  const awCand = B9(aw, 0, false, 0).inbox[0];
  const awWorker = q9(aw, awCand, awCand.ask);
  awWorker.at = aw.time + 2 * 1440;
  autoWeek(aw, 9, 17);
  // Worker works 6 days (48h), owner should only cover the worker's 1 day off (8h), not 2 extra arrival days (24h)
  assert.equal(t3(awTeam.owner, awTeam.hours), 8);

  // 10. Direct Play constructor runs migrateShopLayout on legacy wc & tuna-zone saves
  const legacySave = F4(sample);
  legacySave.room.draft.pieces.push({ id: "wc", x: 1, y: 1, turn: 0 });
  legacySave.room.draft.zones["2,3"] = 3;
  v5(legacySave).batches.push({ id: 0, item: "金枪鱼", zone: "frozen", qty: 5, expires: legacySave.time + 5000, price: 10 });
  const pLegacy = new Play(undefined, undefined, JSON.stringify(legacySave), undefined, false);
  assert(!pLegacy.s.room.draft.pieces.some((pc) => pc.id === "wc"));
  assert.equal(pLegacy.s.room.draft.zones["2,3"], undefined);
  assert.equal(pLegacy.s.provisions.batches.find((b) => b.item === "金枪鱼").zone, "cold");

  console.log("All 10 regression fix suites passed!");
}
