const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const js = fs
  .readFileSync(path.join(__dirname, "../cocos/assets/scripts/Play.ts"), "utf8")
  .split("export { Play };")[0];
new Function("assert", js + "\n(" + main.toString() + ")();")(assert);
function main() {
  const clone = (x) => JSON.parse(JSON.stringify(x));
  // 首店从真实的津口空铺开局。以独立内存模拟浏览器，避免读写玩家档。
  {
    const slots = {};
    function boot() {
      const play = new Play(null, data => slots[0] = data, "", () => {}, true);
      play.interactive = false;
      play.read = id => slots[id] || "";
      play.write = (id, data) => slots[id] = data;
      play.opening.home(slots[0] || "");
      return play;
    }
    const p = boot();
    assert.equal(p.opening.unlocked, false);
    p.opening.setup();
    p.opening.map = 7;
    p.opening.newRun();
    const s = p.s, lot = p.rentals[0], alt = p.rentals[1];
    const lesson = () => shopLesson(p);
    assert.equal(s.mapId, 0);
    assert(learningShop(p));
    p.travelTo(12);
    assert.equal(p.drawer.active, false);
    assert.equal(lesson().id, 1);
    p.locate(lot);
    assert.equal(lesson().id, 2);
    lesson().go();
    p.drawer.layers.pop().choices[0][1]();
    p.close();
    assert.equal(lesson().id, 3);
    s.seen.push("蹲点3:" + lot.id);
    assert.equal(lesson().id, 4);
    p.locate(alt);
    assert.equal(lesson().id, 2);
    p.lease.data.patience = 0;
    assert.equal(lesson().id, 1);
    p.locate(lot);
    k0.forEach((_, i) => p.lease.inquire(i));
    assert.equal(lesson().go, p.contract);
    assert(st(s));
    p.workshop.open();
    assert.equal(lesson().id, 5);
    _1(s).dishes.push(0);
    j0(s);
    assert.equal(lesson().id, 6);
    re(s);
    assert.equal(lesson().id, 7);
    const room = h3(s, lot);
    room.draft = handoverPlan(lot, {mode: 1, merchant: "茶饮"});
    assert.equal(oe(s, lot, [0]), "");
    assert.equal(lesson().button, "看时间");
    y2(s, room.until - s.time + 1, 0);
    assert.equal(lesson().id, 8);
    lesson().go();
    p.workshop.open();
    assert.equal(lesson().id, 9);
    U9(s, K8(s,lot).site);
    assert.equal(lesson().button, "看时间");
    p.store();
    slots[1] = slots[0];
    const resumed = boot();
    assert.equal(resumed.opening.unlocked, false);
    resumed.opening.resume(resumed.opening.auto);
    assert.equal(shopLesson(resumed).id, 9);
    y2(s, 370, 0);
    assert.equal(lesson().id, 10);
    const cap = K8(s,lot).capacity;
    assert.equal(fe(s, {source:3,grade:1,credit:false,quantities:W8(s,cap,10)},cap,s.time), "");
    assert.equal(lesson().button, "等到货");
    y2(s, 61, 0);
    assert.equal(lesson().id, 11);
    assert(pe(s,lot));
    assert.equal(lesson().id, 12);
    assert(enterOperations(p));
    p.store();
    assert(!boot().opening.unlocked);
    const liveMenu = T4(s).find(d=>d.live);
    s7(s, {...liveMenu,live:false});
    assert(opsStartDay(s,lot));
    assert.equal(lesson().button, "去菜单");
    assert(learningShop(p));
    re(s);
    assert.equal(opsStartDay(s,lot), "");
    p.store();
    assert.equal(slots[firstShopKey], "open");
    assert(!learningShop(p));
    // 即使从早期手动存档继续，已经解锁的地图也不能被再次锁住。
    slots[0] = slots[1];
    const replay = boot();
    assert(replay.opening.unlocked);
    replay.opening.resume(replay.opening.saves[0]);
    assert(!learningShop(replay));
    replay.opening.setup(replay.wallet);
    replay.opening.map = 7;
    replay.opening.newRun();
    replay.drawer.layers.pop().choices[0][1]();
    assert.equal(replay.s.mapId, 12);
    assert.equal(replay.s.firstShop, undefined);
    delete slots[firstShopKey];
    slots[0] = "broken";
    assert(!boot().opening.unlocked);
    slots[2] = JSON.stringify(K3(0));
    assert(boot().opening.unlocked);
  }
  const shops = i4(0).lots;
  let ready = 0;
  for (const [idx, lot] of shops.entries()) {
    const s = K3(0),
      unit = lot.shop.networkId;
    const sale = {
      mode: (idx % 2) + 1,
      merchant: ["茶饮", "快餐", "咖啡", "水果店", "面馆", "包子铺"][idx % 6],
      value: 3500,
    };
    const shape = T3(lot),
      plan = handoverPlan(lot, sale),
      k = C5(sale.merchant);
    assert(plan.pieces.length);
    assert(!plan.pieces.some((p, i) => L5(shape, plan, p, i)));
    assert.deepEqual(handoverPlan(lot, { ...sale, stock: true, charge: 0 }), plan);
    assert.equal(handoverPlan(lot, { ...sale, mode: 0 }).pieces.length, 0);
    assert.equal(handoverPlan(lot, null).pieces.length, 0);
    s.market = { shops: { [unit]: { sale } } };
    s.contractRecord = { unit, at: s.time };
    s.sign = true;
    s.local = { networkId: unit };
    lockHandover(s, lot);
    delete s.market.shops[unit].sale;
    const back = clone(s),
      room = h3(back, lot);
    assert.deepEqual(room.draft, plan);
    let q = Z6(back, lot, room.draft, [k < 0 ? 0 : k]);
    assert.equal(q.base + q.furniture + q.equipment, 0);
    assert.deepEqual(q.purchase, {});
    room.draft.pieces.splice(0, 1);
    assert.deepEqual(room.original, plan);
    assert.deepEqual(back.contractRecord.handover.plan, plan);
    if (k >= 0 && l7(shape, plan, [k]).usable.includes(k)) ready++;
  }
  assert(ready >= 20);
  for (let k = 0; k < g1.length; k++) {
    const s = K3(0);
    s.cash = 500000;
    _1(s).dishes = [k];
    s.kind = k;
    assert(!settleOpeningTech(s, techQuote(s, [k])));
    s.sign = true;
    assert.equal(P4([k]).includes("prep"), !isBarKind(k));
    assert.equal(P4([k]).includes("pass"), !isBarKind(k));
    assert(P4([k]).includes("counter"));
    const fail = clone(s);
    fail.cash = 0;
    const t = fail.time;
    const offer = techQuote(s, [k, k]);
    assert.equal(offer.items.length, 1);
    assert.equal(offer.total, 420 * c2(k).level);
    assert(!settleOpeningTech(fail, offer));
    assert.equal(fail.time, t);
    assert.equal(ownerRank(fail, k), 0);
    const paid = clone(s);
    assert(settleOpeningTech(paid, offer));
    assert.equal(paid.cash, s.cash - offer.total);
    assert.equal(paid.time, t);
    assert.equal(techQuote(paid, [k]).total, 0);
    assert(!settleOpeningTech(paid, offer));
    assert.equal(paid.cash, s.cash - offer.total);
    assert(staffedSkills(s, [s2(s).owner]).includes(k));
    const franchise = clone(s);
    const brand = x5(franchise, k, 0);
    if (brand.status !== "已停业") {
      _1(franchise).active = {brand, at: franchise.time};
      assert.equal(techQuote(franchise, [k]).total, 0);
    }
    _1(s).skills[k] = { retainer: 4300, rank: 0, recipe: true };
    assert.equal(ownerRank(s, k), 0);
    const worker = W9(s, k);
    assert(worker);
    assert(!W9(s, k));
    assert(worker.skills.includes(k));
    assert.equal(ownerRank(s, k), 0);
    assert(openingTechFee(s, k) > 0);
  }
  assert(P4([0, 5]).includes("prep"));
  const fresh = K3(0);
  _1(fresh).dishes = [0];
  fresh.kind = 0;
  const team = s2(fresh);
  team.owner.rota.fill(0);
  const candidate = B9(fresh, 0, false, 0).inbox[0],
    hire = q9(fresh, candidate, candidate.ask);
  assert.equal(dutyName(fresh, hire), "茶饮师");
  const wage = a4(hire, team.hours);
  assert.equal(serviceCoverage(fresh, [hire], 0, 0, [0]), "齐");
  hire.frontDuties = 1;
  assert.equal(serviceCoverage(fresh, [hire], 0, 0, [0]), "缺服务");
  assert.equal(a4(hire, team.hours), wage);
  const old = K3(0);
  _1(old).skills[0] = { via: "聘请厨师", rank: 4, retainer: 5100 };
  assert.equal(ownerRank(old, 0), 0);
  assert.equal(F0(old, 0), 0);
  console.log(
    "Passed",
    shops.length,
    "layouts",
    ready,
    "reusable for same menu",
    g1.length,
    "opening fees",
    drinkKinds.size,
    "counter categories",
  );
}
