const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const source = fs
  .readFileSync(path.join(__dirname, "../cocos/assets/scripts/Play.ts"), "utf8")
  .split("export { Play };")[0];
const sample = JSON.parse(fs.readFileSync(path.join(__dirname, "room-sample.json"), "utf8"));
new Function("assert", "sample", source + "\n(" + test.toString() + ")()")(assert, sample);

// 单页试玩包含全部录音，Creator 的共享逻辑不嵌第二份。
const bankDir = path.join(__dirname, "../cocos/assets/resources/audio");
const html = fs.readFileSync(path.join(__dirname, "../dist/index.html"), "utf8");
const assets = fs.readdirSync(bankDir).filter(file => file.endsWith(".mp3"));
for (const name of ("title walk hill farm town metro prep open rush night street rain birds summer crowd " +
  "car bike scooter door coffee seal wok fry boil grill dishes click popup page sign pay place rotate remove " +
  "hire arrive launch cash qr order good bad alert ledger prize").split(" "))
  assert(assets.includes(name + ".mp3"), name);
for (const file of assets) {
  const data = fs.readFileSync(path.join(bankDir, file)).toString("base64");
  assert(data && html.includes('"' + path.basename(file, ".mp3") + '":"' + data + '"'), file);
  assert(!source.includes(data));
}

function test() {
  // 同一位置的叫号、催促、缺货和号牌不能叠字，拥挤时隐去店长和普通收入。
  {
    assert.equal(opsReceipt(0,true),"核销");
    assert.equal(opsReceipt(8.5,true),"核销 +¥8.5");
    const live = new OpsLive({}), at = [100,300];
    const cam = {pixel:pt=>pt, people:[{worker:{id:0},x:100,y:320,h:20}],
      rect:{top:0,left:0,width:432,height:740}, noticeArea:{top:138,left:0,width:432,height:436}};
    const g = {measureText:text=>({width:text.length*10})};
    const notices = () => placeOpsNotices(g,cam,{},opsNotices(cam,{},I8(),{phase:"open",faults:[]},live));
    live.visitQueue = ["A01","B03","C04"].map((label,i)=>({waiter:{pt:at,label,impatient:i===1}}));
    live.actors = [5,9].map(effort=>({pt:[240,300],waitingInLine:true,ticket:{patience:{warn:4,limit:10,effort}}}));
    live.spawnFloat(at,"+¥12","cash");
    live.spawnFloat(at,"+¥18","cash");
    assert.deepEqual(live.floats.map(f=>f.text),["+¥18"]);
    live.spawnFloat(at,"B02 请入座","call");
    for(let i=0;i<3;i++)live.spawnFloat(at,"整桌备料不足","warn");
    assert.equal(live.floats.length,3);
    const shown=notices();
    assert.deepEqual(shown.map(f=>f.tone),["late","warn","call","wait"]);
    assert.equal(shown[0].text,"A01 · 共3组");
    assert.equal(shown[3].text,"快等不及了");
    shown.forEach((a,i)=>shown.slice(i+1).forEach(b=>{
      assert(Math.abs(a.x-b.x)>=(a.width+b.width)/2 || Math.abs(a.y-b.y)>=25);
    }));
    live.reset();
    const guest={meal:true, seated:true, pt:[210,280], chair:{index:7},ev:{comment:"挺划算的"}};
    live.mealComment(guest,I8());
    assert.equal(live.floats.length,0);
    live.noticeTime=1700;
    live.mealComment(guest,I8());
    live.mealComment({...guest,commented:false},I8());
    assert.deepEqual(live.floats.map(f=>f.text),["挺划算的"]);
    cam.heads=[{x:210,y:266,radius:10}];
    assert(notices().find(f=>f.tone==="comment").y<250);
    live.noticeTime=12000;
    live.mealComment(guest,I8());
    assert(!notices().some(f=>f.tone==="comment"));
  }
  // 独立声音偏好、跨地图切换和三倍速节流不依赖音频设备。
  {
    const slots = {}, heard = [], active = new Set();
    const player = {
      start(name, loop, volume, ended) {
        heard.push(name);
        const voice = { name, volume, gain(value) { this.volume = value; }, stop() { active.delete(this); }, ended };
        active.add(voice);
        return voice;
      },
    };
    const game = new Play();
    game.read = key => slots[key];
    game.write = (key, data) => { slots[key] = data; };
    game.opening.home("");
    const sound = game.attachAudio(player);
    let now = Date.now();
    const advance = () => { for (let i=0; i<25; i++) sound.mix(now += 60); };
    advance();
    assert.equal(active.size, 0);
    sound.unlock();
    advance();
    assert.equal(sound.track(), "title");
    assert.equal(active.size, 1);
    game.opening.leave();
    for (const [id, name] of [[0,"walk"],[8,"hill"],[9,"farm"],[10,"walk"],[11,"town"],[12,"metro"]]) {
      game.s.mapId = id;
      advance();
      assert.equal(sound.track(), name);
      assert.deepEqual([...sound.loops.keys()].filter(k=>shopTracks[k]), [name]);
    }
    game.overlay = { shopScene: true };
    game.s.sign = true;
    game.s.time = 630;
    game.s.ops = { active:true, phase:"prep", speed:1 };
    assert.equal(sound.track(), "prep");
    game.s.ops.phase = "open";
    assert.equal(sound.track(), "open");
    game.s.time = 720;
    assert.equal(sound.track(), "rush");
    game.opsLive = { actors:[{kind:"customer",seg:2,insideStart:2}] };
    advance();
    const few = sound.loops.get("crowd").value;
    game.opsLive.actors[0].party = [{}, {}, {}];
    advance();
    assert(sound.loops.get("crowd").value > few);
    game.s.time = 1320;
    assert.equal(sound.track(), "night");
    const state = JSON.stringify(game.s);
    sound.settings();
    assert.equal(sound.tap(() => sound.change({ music:0 })), true);
    game.drawer.dismiss();
    assert(![...active].some(v=>shopTracks[v.name]));
    advance();
    assert(![...active].some(v=>shopTracks[v.name]));
    sound.cue("cash");
    sound.cue("cash");
    assert.equal(heard.filter(k=>k==="cash").length,1);
    sound.kitchen(0);
    assert(heard.includes("seal"));
    sound.change({ambience:0});
    advance();
    assert(![...active].some(v=>v.name==="seal" || v.name==="crowd"));
    assert.deepEqual(Object.keys(slots), ["audio-v1"]);
    assert.equal(new ShopAudio(game,player).levels.music, 0);
    assert.equal(JSON.stringify(game.s), state);
    sound.hide(true);
    advance();
    assert.equal(active.size,0);
    sound.hide(false);
    sound.change(shopLevels);
    advance();
    assert(sound.loops.has("night"));
    slots["audio-v1"] = "{";
    assert.deepEqual(new ShopAudio(game,player).levels,shopLevels);
  }

  // 同一张普通桌四轮取餐，只收两位的票价，饮料甜品也按实际份数扣料。
  {
    const p=new Play(),s=K3(Q4(12),12);
    p.load(s);
    const lot=p.all.find(l=>l.mall&&l.area>=120);
    r5(s,lot); s.sign=true; s.cash=1e6;
    assert.equal(chooseDining(s,lot,"buffet","mixed"),"");
    const page={p,s,v:s.venture,plan(){}};
    diningAdd(page,33);
    diningAdd(page,15);
    assert.equal(chooseDining(s,lot,"buffet","pot"),"");
    const kinds=s.venture.dishes;
    assert.deepEqual(kinds,[47,33,15]);
    assert.equal(s7(s,T4(s).find(d=>d.live&&d.k===33),78.5),"");
    assert.equal(diningRate(s),78.5);
    const menu=T4(s).filter(d=>d.live);
    assert.deepEqual(menu.map(d=>diningSection(d.k)),["菜品","饮料","甜品"]);
    assert(menu.every(d=>d.prices[0]===diningRate(s)&&d.channels.join()==="true,false,false"));
    const room=h3(s,lot),shape=T3(lot);
    const plan=room.draft=autoShopLayout(s,lot,kinds,0);
    const flow=l7(shape,plan,kinds,true);
    assert(!plan.pieces.some(pc=>pc.id==="setGrill"));
    assert.equal(checkDining(s,lot,plan,flow),"");
    assert(buffetStations(plan,flow).length>=3);
    assert.equal(oe(s,lot,kinds),"");
    U9(s,K8(s,lot).site);
    y2(s,s.room.until-s.time+600,0);
    for (const role of [0,2]){
      const applicants=B9(s,role,false,0).inbox;
      const c=applicants.find(n=>n.wait===0)||applicants[0];
      const w=q9(s,c,c.ask);
      w.at=s.time;w.rota.fill(role===0?6:3);
    }
    const cap=K8(s,lot).capacity;
    assert.equal(fe(s,{source:0,grade:1,credit:false,quantities:W8(s,cap,30)},cap,s.time),"");
    assert.deepEqual(K8(s,lot).blocked,[]);
    pe(s,lot);
    assert.equal(opsStartDay(s,lot),"");
    const live=p.opsLive=new OpsLive(p);
    p.workshop.open(); p.store=()=>{};
    s.ops.speed=0;s.ops.today.eventFired=true;
    live.flow=flow;
    const profile=opsDiningProfile(s.kind,"buffet");
    const basket=opsBuildOrderItems(profile,0,2,menu,1,()=>.2);
    assert.deepEqual(basket.rounds,["菜品","饮料","菜品","甜品"]);
    assert.deepEqual(basket.items.map(it=>it.qty),[4,2,2]);
    assert.equal(basket.unitPrice,diningRate(s)*2);
    const ticket={...basket,id:1,ch:0,dishK:s.kind,dishSlot:0,partySize:2,dineMin:75,orderMode:"counter",seed:43};
    s.ops.today.pendingTickets.push(ticket);
    const ev={type:"customer",channel:0,partySize:2,recipeKind:s.kind,ticket,dineMin:75};
    assert.equal(live.spawnActors(shape,plan,flow,[ev]).length,0);
    const a=live.actors[0],cash=s.cash;
    assert.equal(a.party.length,1);
    assert(live.settleActor(s,plan,a).ok);
    assert.equal(A3(s.cash-cash),basket.unitPrice);
    for(const it of basket.items)assert.equal(s.ops.today.dishSold[D8(it.dishK,it.dishSlot)],it.qty);
    const stock=u3(s,cap).stock;
    const bad=F4(ticket);
    bad.items[2].qty=10000;
    assert.equal(opsSettleTicket(s,lot,bad,cap).ok,false);
    assert.deepEqual(u3(s,cap).stock,stock);
    a.ordered=true; a.state="selfPickup"; a.seg=a.serviceIndex; a.pt=a.path[a.seg].slice();
    const visits=new Map(),chair=a.chair;
    let boiled=false;
    for(let i=0;i<6000&&!a.exiting;i++){
      live.moveVisitors(50);
      assert.equal(a.chair,chair);
      if(a.state==="toTable")visits.set(a.round,a.pickup.index);
      if(a.state==="boiling")boiled=true;
    }
    assert(boiled&&a.exiting);
    assert.deepEqual(live.floats.map(f=>f.text), ["+¥157"]);
    assert.equal(visits.size,4);
    assert.equal(new Set(visits.values()).size,3);
    assert.equal(live.settleActor(s,plan,a),null);
    assert.equal(A3(s.cash-cash),basket.unitPrice);
    assert.deepEqual(u3(s,cap).stock,stock);

    assert.deepEqual(live.dirtyTables,[opsTableKey(chair)]);
    live.reset();
    // 限定只剩一张双人桌。大组保留候位，先叫最早能坐下的组。
    const seats=diningSeats("buffet",plan,flow);
    const pair=seats.filter(st=>st.index===seats[0].index).slice(0,2);
    const small={...flow,stations:flow.stations.filter(st=>!st.seat||pair.includes(st))};
    live.actors=[];
    live.visitQueue=[4,2,1].map((partySize,i)=>({...ev,partySize,ticket:{...ticket,id:2+i,partySize}}));
    frontLine(shape,live,s,1000);
    assert.deepEqual(live.visitQueue.map(e=>e.ticket.queueNo),["B01","A02","A03"]);
    const restored={visitQueue:live.visitQueue.map(e=>({...e,waiter:null,ticket:F4(e.ticket)}))};
    frontLine(shape,restored,s,0,true);
    assert.equal(restored.visitQueue[1].waiter.label,"A02");
    const paused=new Play(), copy=F4(s);
    copy.ops.today.dirtyTables=[opsTableKey(chair)];
    copy.ops.today.pendingTickets=restored.visitQueue.map(e=>e.ticket);
    paused.load(copy);
    const waiting=paused.opsLive=new OpsLive(paused);
    waiting.tick(1000);
    assert.deepEqual(waiting.visitQueue.map(e=>e.waiter.label),["B01","A02","A03"]);
    assert.equal(copy.ops.today.nextQueueNo,3);
    assert.deepEqual(waiting.dirtyTables,[opsTableKey(chair)]);
    assert(waiting.flow.stations.some(st=>st.seat && opsTableKey(st)===waiting.dirtyTables[0]));
    const rest=live.spawnActors(shape,plan,small,restored.visitQueue);
    assert.deepEqual(rest.map(e=>e.partySize),[4,1]);
    assert.equal(s.ops.today.lastCalled,"A02");
    assert.equal(live.actors[0].party.length,1);
    assert.deepEqual(live.actors[0].pt,restored.visitQueue[1].waiter.pt);
    s.ops.numbering=false;
    frontLine(shape,live,s,0);
    assert.equal(live.visitQueue[0].waiter.label,"4位");
    assert.equal(frontTicket(s.ops,{ch:0,partySize:2}),"");
    assert.equal(frontTicket(copy.ops,{ch:1,partySize:2}),"");
    assert.equal(frontTicket(copy.ops,{ch:0,partySize:8}),"C04");
    assert.equal(A3(s.cash-cash),basket.unitPrice);
  }

  // 同一份酒席菜单适用于不同桌型，菜品按人数扣、价格按整桌收。
  {
    const p=new Play(),s=K3(Q4(12),12);
    p.load(s);
    const lot=p.all.find(l=>l.mall&&l.area>=120);
    r5(s,lot); s.sign=true; s.cash=1e6;
    assert.equal(chooseDining(s,lot,"banquet"),"");
    const page={p,s,v:s.venture,plan(){}};
    diningAdd(page,33);
    diningAdd(page,15);
    assert.equal(s7(s,{...T4(s)[1],live:true},388),"");
    const dishes=T4(s).filter(d=>d.live);
    assert.equal(dishes.length,4);
    assert(dishes.every(d=>d.prices[0]===388 && d.channels.join()==="true,false,false"));
    const profile=opsDiningProfile(s.kind,"banquet");
    const order=people=>opsBuildOrderItems(profile,0,people,dishes,1,()=>.2);
    const plan=autoShopLayout(s,lot,s.venture.dishes,1);
    const cap=ee(plan);
    assert.equal(fe(s,{source:0,grade:1,credit:false,quantities:W8(s,cap,5)},cap,s.time),"");
    const ops=ensureOps(s,lot),cash=s.cash;
    for(const size of [4,6,8]){
      const basket=order(size);
      assert.equal(basket.unitPrice,388);
      assert.deepEqual(basket.courses.map(c=>c.name),["饮品","前菜","热菜","甜品"]);
      assert(basket.items.every(it=>it.qty===size));
      const ticket={...basket,ch:0,dishK:s.kind,dishSlot:0,partySize:size,dineMin:90,orderMode:"counter",seed:1};
      assert(opsSettleTicket(s,lot,ticket,cap).ok);
    }
    assert.equal(ops.today.dineDiners,18);
    assert.equal(ops.today.dineOrders,3);
    assert.equal(A3(s.cash-cash),388*3);
    assert.deepEqual(Object.values(ops.today.dishSold),[18,18,18,18]);
    const large=F4(s);
    large.ops.presaleRemaining=1;
    const rich=T4(s).filter(d=>d.k===38).slice(0,7).concat(dishes.filter(d=>d.k!==38)).map(d=>({...d,live:true}));
    const quote=packageQuote(rich,6);
    assert(quote.variety>=7 && quote.reference>928/1.35 && quote.reference>=quote.cost*2.39);
    assert(packageQuote(rich,8).reference>quote.reference);
    const voucher={...order(4),ch:0,dishK:s.kind,dishSlot:0,partySize:4,presale:true,seed:1};
    assert.equal(opsSettleTicket(large,lot,voucher,cap).amount,338);
    assert.equal(large.ops.presaleRemaining,0);
    assert.equal(large.ops.today.presaleRedeemed,1);
    const restricted=dishes.map(d=>({...d,limit:5}));
    assert.equal(banquetBasket(restricted,6,1),null);
  }

  // 大铺经营从商场签约状态进入筹备，经过真实建造、进货和营业时钟。
  for (const mode of ["buffet","banquet"]) {
    const p=new Play(),s=K3(Q4(12),12);
    p.load(s);
    const lot=p.all.find(l=>mode==="buffet"?l.mall&&l.area>=120:l.duplex);
    const small=p.all.find(l=>l.mall&&l.area<120);
    r5(s,small); s.sign=true; s.cash=1e6;
    assert.match(chooseDining(s,small,mode),/120/);
    r5(s,lot);
    assert.equal(chooseDining(s,lot,mode),"");
    const d=T4(s)[0];
    assert(d.live&&d.service===mode);
    const old=F4(s);
    delete old.venture.diningRate;
    delete old.venture.buffetType;
    assert.equal(diningRate(old),d.prices[0]);
    if(mode==="buffet")assert.equal(buffetType(old),"grill");
    assert(T4(s).every(item=>item.channels.join()==="true,false,false"));
    for(const [id,q] of G2(H0(N8(s.kind,0),false)))assert.equal(H0(d,false)[id],q);
    for(let style=0;style<4;style++){
      const proposal=autoShopLayout(s,lot,[s.kind],style);
      assert(proposal && !proposal.pieces.some((pc,i)=>L5(T3(lot),proposal,pc,i)));
      const flow=l7(T3(lot),proposal,[s.kind],true);
      assert(!checkDining(s,lot,proposal,flow));
      const walks=fitWalks(T3(lot),proposal,flow,mode);
      assert(walks && walks.serve>0);
      if(mode==="buffet")assert(walks.via>0);
      if(lot.duplex)assert(proposal.pieces.some(pc=>pc.x>T3(lot).stair.x));
    }
    const draft=h3(s,lot).draft;
    assert.deepEqual(draft,autoShopLayout(s,lot,[s.kind],draft.style));
    const invalid={...draft,pieces:draft.pieces.filter(pc=>mode==="buffet"?pc.id!=="pass":!l2(pc.id)[4])};
    assert(checkDining(s,lot,invalid,l7(T3(lot),invalid,[s.kind])));
    assert.equal(oe(s,lot,[s.kind]),"");
    U9(s,K8(s,lot).site);
    y2(s,s.room.until-s.time+600,0);
    for (const role of [0,2]){
      const applicants=B9(s,role,false,0).inbox;
      const c=applicants.find(n=>n.wait===0)||applicants[0];
      const w=q9(s,c,c.ask);
      w.at=s.time;w.rota.fill(role===0?6:3);
    }
    const cap=K8(s,lot).capacity;
    assert.equal(fe(s,{source:0,grade:1,credit:false,quantities:W8(s,cap,30)},cap,s.time),"");
    assert.deepEqual(K8(s,lot).blocked,[]);
    pe(s,lot);
    assert.equal(opsStartDay(s,lot),"");
    const live=new OpsLive(p);p.opsLive=live;
    p.workshop.open(); p.store=()=>{};
    s.ops.speed=3;s.ops.today.eventFired=true;
    const stages=new Set();
    for(let ts=1000;ts<110000;ts+=100){
      live.tick(ts);
      assert(live.floats.every(f=>!/第[0-9]+[批轮]/.test(f.text)));
      const booked=new Set();
      for(const a of live.actors)if(a.chair&&!a.exiting){
        stages.add(a.state);
        if(mode==="banquet"){
          assert.equal(a.party.length+1,a.ticket.partySize);
          assert(a.courses.length>=2);
          assert(!booked.has(a.chair.index));
          booked.add(a.chair.index);
        }else assert(a.serviceIndex<a.pickupIndex&&a.pickupIndex<a.seatIndex);
      }
      if(stages.has("leave")&&s.ops.today.dineOrders>=2)break;
    }
    assert(stages.has(mode==="buffet"?"grilling":"serve"));
    if(mode==="banquet")assert(stages.has("nextCourse"));
    assert.equal(stages.has("cook"),mode==="banquet");
    assert(s.ops.today.dineOrders>0);
    assert.equal(s.ops.today.takeoutOrders+s.ops.today.deliveryOrders,0);
    const restored=new Play();restored.load(F4(s));
    assert.equal(restored.lot.title,lot.title);
    assert.equal(restored.lot.area,lot.area);
    assert.equal(restored.s.venture.service,mode);
    assert.deepEqual(T3(restored.lot),T3(lot));
  }

  // Prepare a ribbon-cut save (simulating legacy Phase 2 "正式开业" save)
  const p = new Play();
  const s = F4(sample);
  p.load(s);
  const lot = p.lot;
  re(s);
  assert.equal(oe(s, lot, [0]), "");
  U9(s, K8(s, lot).site);
  y2(s, s.room.until - s.time + 600, 0);
  for (const role of [0, 2]) {
    const c = B9(s, role, false, 0).inbox.find((n) => n.wait === 0) || B9(s, role, false, 0).inbox[0];
    const w = q9(s, c, c.ask);
    w.at = s.time;
    w.rota.fill(role === 0 ? 6 : 3);
  }
  const cap = K8(s, lot).capacity;
  assert.equal(fe(s, { source: 0, grade: 1, credit: false, quantities: W8(s, cap, 30) }, cap, s.time), "");
  assert.deepEqual(K8(s, lot).blocked, []);
  function checkTeamTabs(state, requested, expected, selected) {
    const ui = new TeamPage({ s: F4(state), lot });
    ui.grid = render => render(0);
    ui.top = () => {};
    let rendered;
    ui.tabs = (x,y,w,h,labels,index) => {
      assert.deepEqual(labels, expected);
      assert.equal(index, selected);
    };
    ["recruit","schedule","permits","campaigns"].forEach((name, i) => {
      ui[name] = () => { rendered = i; };
    });
    ui.open(() => {}, {}, requested);
    assert.equal(rendered, selected);
  }
  assert(canPlanOpening(s));
  checkTeamTabs(s, 2, ["招聘","排班","证照","开业活动"], 2);
  const permitBefore = F4(s.team.permit);
  assert(pe(s, lot));
  assert.equal(s.done, "正式开业");
  assert(!canPlanOpening(s));
  checkTeamTabs(s, 2, ["招聘","排班","证照"], 2);
  assert(!preparationRows(p.workshop).rows.some(row => /经营许可|总部验收/.test(row.title)));
  assert.deepEqual(s.team.permit, permitBefore);
  const promoted = F4(s);
  promoted.team.promos = [2];
  assert.equal($9(promoted, lot, 3), false);
  assert.equal(G9(promoted, 2), false);
  assert.deepEqual(promoted.team.promos, [2]);

  // 1. Seamless Phase 3 entry from legacy "正式开业" save
  assert(enterOperations(p));
  assert.equal(s.done, undefined);
  assert(s.openingRecord, "openingRecord must remain preserved");
  assert(isOperating(s));
  assert.equal(s.ops.day, 1);
  assert.equal(s.ops.phase, "prep");
  checkTeamTabs(JSON.parse(JSON.stringify(s)), 3, ["招聘","排班","证照"], 0);
  checkTeamTabs(s, 1, ["招聘","排班","证照"], 1);
  assert.deepEqual(s.team.permit, permitBefore);

  // 营业中的合同、资金、许可和采购边界。
  {
    const state=F4(s), preview=openingForecast(state,lot);
    assert(preview.total>0 && preview.portions>=5 && preview.portions<=150);
    assert.deepEqual([20,21,23,0,1.99,2].map(h=>inMealPeriod({period:5},h)),[false,true,true,true,true,false]);
    const debt=state.debt||0;
    state.cash=-600;
    for(const price of [45,20,220])opsCharge(state,price,"测试退赔");
    assert.equal(state.cash,-600);
    assert.equal(state.debt,debt+285);
    state.ops.deficitDays=3;
    assert.match(opsStartDay(state,lot),/资金缺口/);
    state.cash=500000;
    state.team.permit.scope=[];
    assert.match(opsStartDay(state,lot),/经营许可/);
    assert(U9(state,K8(state,lot).site));
    state.time=state.team.permit.readyAt;
    assert.equal(opsStartDay(state,lot),"");
    assert.equal(state.ops.deficitDays,0);
    assert.match(s7(state,{...N8(2,0),live:true}),/增补/);
    const start=state.time;
    assert.equal(fe(state,{source:3,grade:1,credit:true,quantities:{牛奶:10}},cap,start),"");
    const index=state.provisions.orders.length-1;
    assert(state.provisions.orders[index].arrival>start);
    assert.equal(ue(state,index),"");
    assert.equal(state.time,start);
    let warning="";
    new Workshop({s:state,toast(msg){warning=msg;}}).resale();
    assert.match(warning,/打烊/);
    const fault={id:"fridge",name:"冷柜",normalCost:210,urgentCost:540,untilDay:0};
    const game={s:state,toast(){}};
    state.ops.faults.push(fault);
    assert(opsRepairFault(game,fault,false));
    state.time=state.ops.dayCloseAt;
    opsCloseDay(state,lot);
    assert.equal(state.ops.faults.length,0);
    assert(!opsRepairFault(game,fault,true));
    const before=state.cash;
    state.contractRecord={...u4(state,$1(state),state.time),at:state.time-360*1440,years:1};
    state.team.permit.lease=r6(state);
    const cost=renewalAmount(state);
    assert.match(opsStartDay(state,lot),/租约已到期/);
    assert(renewShop(state,lot));
    assert(!renewShop(state,lot));
    assert.equal(state.cash,before-cost);
    assert.equal(opsStartDay(state,lot),"");
    assert.equal(r7(state).lease.end,leaseEnd(state));
    assert.equal(r7(state).lease.nextLease,state.ops.billing.nextRentAt);
  }
  {
    const state=F4(s),brand=m8[0].map((_,i)=>x5(state,0,i)).find(b=>b.status!=="已停业");
    const act=state.venture.active={at:state.time,brand:{...brand,supply:true,minimum:100},
      site:{unit:state.local.networkId},city:state.mapId,nextCheck:state.time+9999,
      violations:[],written:[],warnings:0,penalty:0,paid:0};
    act.at-=brand.term*365*1440;
    assert.match(opsStartDay(state,lot),/加盟授权/);
    act.at=state.time;
    assert.equal(opsStartDay(state,lot),"");
    state.ops.billing.nextFranchiseAt=state.ops.dayCloseAt;
    state.provisions.orders.push({at:state.time,supplierId:4,total:115,goods:90,freight:25,arrival:state.time});
    state.time=state.ops.dayCloseAt;
    const rec=opsCloseDay(state,lot);
    assert(rec.cashEvents.some(e=>e.includes("总部月采购不足")));
    assert.equal(act.warnings,1);
    assert.equal(act.penalty,1000);
    assert.equal(Kt(state),"");
  }
  {
    const state=F4(s), ui={s:state,p:{store(){},toast(){},popup(title,msg,...choices){this.choices=choices;}}};
    state.ops.reviews=[{stars:1},{stars:2},{stars:5},{stars:1,replied:true}];
    state.cash=29;
    replyAllReviews(ui);
    ui.p.choices[1][1]();
    assert.equal(state.cash,29);
    assert(!state.ops.reviews[0].replied);
    state.cash=30;
    ui.p.choices[1][1]();
    assert.equal(state.cash,0);
    assert.deepEqual(state.ops.reviews.map(r=>!!r.replied),[true,true,false,true]);
  }

  // 营业使用看铺时的客群、招牌可见度、路网人口和营业中竞品。
  {
    const drink = {k:0, prices:[12,12,14], channels:[true,true,true]};
    const expensive = {...drink, k:47, prices:[88,88,90]};
    const students = [0,100,0,0,0,0,0,0], families = [0,0,0,0,100,0,0,0];
    const fit = (dish, groups) => opsMarketFit(s, lot, 720, groups, [dish], false).fit;
    assert(fit(drink,students) > fit(expensive,students));
    assert(fit(expensive,families) > fit(expensive,students));
    for (let k=0;k<54;k++) assert(Number.isFinite(fit({...drink,k},students)));
    const shop = {...lot.shop, width:6, depth:8, corner:false, tree:false};
    const exposure = changes => {
      const unit = {...shop,...changes};
      return opsFrontExposure({shop:unit,site:mn(s.seed,unit,lot.gap)});
    };
    assert(exposure({corner:true}) > exposure({}));
    assert(exposure({tree:true}) < exposure({}));
    assert(exposure({width:4}) < exposure({width:10}));
    assert(lot.deliveryPop.home + lot.deliveryPop.office > 0);
    const reach = (home,office) => opsDeliveryReach({deliveryPop:{home,office}},720);
    assert(reach(5000,0) > reach(500,0));
    assert(reach(1000,5000) > reach(1000,0));
    assert.equal(reach(0,0),0);
    const rival = {id:77,kind:0,quality:1,open:600,close:1200,d:12,price:12};
    const pressure = (changes,phase="open") => opsMarketFit({market:{shops:{77:{phase,since:1}}}},
      {...lot,peers:[{...rival,...changes}]},720,students,[drink],false).competition;
    assert(pressure({}) < pressure({d:200}));
    assert(pressure({}) < pressure({price:45}));
    assert.equal(pressure({close:720}),1);
    assert.equal(pressure({},"let"),1);
    assert.equal(pressure({},"empty"),1);
    assert(lot.peers.every(peer=>peer.price>0 && peer.close>peer.open));
    const flow = {total:120,g:students};
    assert.equal(venueFlow({mall:true,floor:1},1320,flow).total,0);
    for (const live of [false,true]) {
      const quiet = F4(s);
      assert.equal(opsStartDay(quiet,lot),"");
      quiet.local.side = {...quiet.local.side,streams:quiet.local.side.streams.map(()=>0),
        mall:quiet.local.side.mall.map(()=>0),local:0,staff:0,shops:[0,0,0],metro:null,atTime:null};
      quiet.ops.regulars=100;
      const emptyLot={...lot,deliveryPop:{home:0,office:0}};
      opsStep(quiet,emptyLot,60,null,live);
      assert.equal(quiet.ops.today.pass,0);
      assert.equal(quiet.ops.today.pendingTickets.length,0);
      assert.equal(quiet.ops.today.dineOrders+quiet.ops.today.takeoutOrders+quiet.ops.today.deliveryOrders,0);
    }
  }

  // 开业前后，采购设置及弹窗高亮均从持久化选择恢复。
  for (const operating of [false,true]) {
    const state=F4(s);
    if (!operating) { delete state.ops; delete state.openingRecord; }
    let choices, order, portions;
    const ui = new PantryPage({s:state,lot,popup:(title,body,...rows)=>{choices=rows;}});
    ui.cap=cap;
    ui.order=(e,o)=>{order=e;portions=o;};
    ui.shop();
    ui.chooseVendor(order,()=>{});
    choices[3][1]();
    ui.savePurchase("grade",2);
    ui.savePurchase("portions",50);
    ui.p.s=F4(state);
    ui.shop();
    assert.deepEqual([order.source,order.grade,portions],[3,2,50]);
    ui.chooseVendor(order,()=>{});
    const selected=choices.filter(c=>c[2]==="#e66415");
    assert.equal(selected.length,1);
    assert.match(selected[0][0],/^✓ 生鲜配送/);
  }

  // 真实营业切片跨过午夜，夜宵到凌晨两点才下架。
  {
    const state=F4(s);
    assert.equal(opsStartDay(state,lot),"");
    const night=p.all.find(l=>e2(l.seed,l.shop.networkId,l.area,l.mapId).close===1440);
    const layout=state.room.built, flow=l7(T3(lot),layout,[0],true);
    r5(state,night);
    state.team.permit.lease=r6(state);
    for (const d of T4(state).filter(d=>d.live)) assert.equal(s7(state,{...d,period:5}),"");
    state.time=(Math.floor(state.time/1440)+1)*1440-1;
    state.ops.dayCloseAt=state.time+181;
    setHours(state.team.owner,Array(7).fill(0xffffff),state.team,state);
    const slice=min=>opsServeSlice(state,night,state.time+min,layout,cap,[0],flow,true);
    slice(1);
    slice(60);
    assert.equal(state.ops.today.scheduleAlert,"");
    slice(60);
    assert.equal(state.ops.today.scheduleAlert,"");
    slice(1);
    assert.match(state.ops.today.scheduleAlert,/没有供应/);
  }
  {
    const sim=F4(s),game=new Play();
    game.load(sim);
    assert.equal(opsStartDay(sim,game.lot),"");
    sim.ops.market.nextEventDay=1;
    sim.ops.dayCloseAt=sim.time+90;
    const scene=game.opsLive=new OpsLive(game);
    skipTrading(game.workshop,scene);
    assert(game.drawer.locked && scene.interrupted && sim.ops.speed===0);
    assert(sim.ops.today.eventFired && sim.time<sim.ops.dayCloseAt);
    assert.equal(sim.ops.phase,"open");
  }

  // 自动报损只处理已到货的现货，保留应付、预付与其他批次；重读和重复执行不重记。
  {
    const state=F4(s), prov=state.provisions, now=state.time, cash=state.cash;
    prov.orders=[{arrival:now,debt:15},{arrival:now+60,debt:0}];
    const batch={id:0,item:"牛奶",zone:"cold",qty:3,price:2,expires:now};
    prov.batches=[{...batch,sealed:5},{...batch,expires:now+360},{...batch,expires:now+361},
      {...batch,id:1,expires:now+180},{...batch,removed:true}];
    assert.deepEqual(pantryWriteOff(state),{count:1,qty:3,cost:6});
    assert.equal(prov.batches[0].sealed,5);
    assert.equal(prov.batches[1].qty,3);
    assert.equal(pantryWriteOff(state,6,now,true).cost,6);
    assert.equal(prov.pendingLoss,6);
    prov.discardHours=6;
    assert.equal(pantryWriteOff(state).count,1);
    assert.equal(prov.batches[2].qty,3);
    assert.equal(prov.batches[3].qty,3);
    assert.equal(prov.orders[0].debt,15);
    assert.equal(state.cash,cash);
    const restored=F4(state);
    assert.equal(pantryWriteOff(restored).count,0);
    assert.equal(restored.provisions.pendingLoss,12);
    assert(y2(restored,1,0));
    assert.equal(restored.provisions.pendingLoss,18);
    assert.equal(restored.provisions.batches[3].qty,3);
  }
  {
    const state=F4(s);
    assert.equal(opsStartDay(state,lot),"");
    state.time=state.ops.dayCloseAt;
    const stock=state.provisions;
    stock.orders=[{arrival:state.time,debt:0}];
    stock.batches=[{id:0,item:"牛奶",zone:"cold",qty:25,price:2,expires:state.time+1}];
    state.ops.autoRestock={enabled:true,mode:"fixed",managedV2:true,source:0,grade:1,portions:10};
    const record=opsCloseDay(state,lot);
    assert.equal(record.spoilage,50);
    assert.equal(stock.pendingLoss,0);
    assert.equal(u3(state,cap).stock.牛奶,10);
    assert.equal(opsCloseDay(state,lot),record);
    assert.equal(stock.orders.length,2);
  }

  // 2. Verify s5 skips daily rent & payroll while operating (no double-charging)
  const dailyCheck = s5(s, 1440);
  assert.equal(dailyCheck.staff, 0);
  assert.equal(dailyCheck.lease, 0);

  // Business hours, active shifts and service windows must agree, including fast-forward.
  function afternoon(mask, period = 0) {
    const state = F4(s);
    state.time = Math.floor(state.time / 1440) * 1440 + 14 * 60;
    state.team.members = [];
    setHours(state.team.owner, Array(7).fill(mask), state.team, state);
    const dish = T4(state).find((d) => d.live);
    dish.period = period;
    assert.equal(s7(state, dish), "");
    assert.equal(opsStartDay(state, lot), "");
    return state;
  }
  const idle = afternoon(0);
  assert.equal(shopRoster(idle).workers.length, 1);
  assert.equal(shopRoster(idle).onDuty.length, 0);
  assert.equal(opsCloseDay(idle, lot).orders, 0);
  const breakfast = afternoon(1 << 14, 1);
  for (let i = 0; i < 15; i++) opsStep(breakfast, lot, 4);
  assert.deepEqual(breakfast.ops.today.dishSold, {});
  assert.match(breakfast.ops.today.scheduleAlert, /时段/);
  const working = afternoon(1 << 14);
  const boundary = F4(working);
  opsStep(working, lot, 60);
  assert(Object.keys(working.ops.today.dishSold).length);
  opsStep(boundary, lot, 120);
  assert.deepEqual(boundary.ops.today.dishSold, working.ops.today.dishSold);
  assert.match(boundary.ops.today.scheduleAlert, /无人值班/);
  const absent = F4(s);
  absent.ops.market.tempLeave = absent.team.members.map((w) => ({day: absent.ops.day, memberId: w.id}));
  assert(!shopRoster(absent).workers.some((w) => w.id));

  // Real supplier orders use debt, not the gross invoice. No fees after repayment.
  const credit = F4(s);
  assert.equal(fe(credit, {source: 3, grade: 1, credit: true, quantities: {牛奶: 10}}, cap, credit.time), "");
  const bill = credit.provisions.orders.find((o) => o.debt);
  const warning = (state) => opsUpcomingWarnings(state).find((w) => w.kind === "credit");
  assert(!warning(credit));
  bill.due = credit.time + 1440;
  assert.match(warning(credit).text, /两天/);
  bill.due = credit.time - 1;
  assert.match(warning(credit).text, /逾期/);
  const paid = F4(credit);
  const cashBeforeRepay = paid.cash;
  const debtAmt = X2(paid);
  assert(debtAmt > 0);
  const repayRes = opsRepayCredit(paid);
  assert.equal(repayRes.error, "");
  assert.equal(repayRes.paid, debtAmt);
  assert.equal(paid.cash, cashBeforeRepay - debtAmt);
  assert.equal(X2(paid), 0);
  assert(!warning(paid));
  paid.cash = cashBeforeRepay; // align baseline cash for late-fee comparison below
  paid.contractRecord = {...u4(paid, $1(paid), paid.time), powerRate: 0.9, waterRate: 4};
  paid.team.permit.lease = r6(paid);
  assert.equal(opsStartDay(paid, lot), "");
  const paidDay = opsCloseDay(paid, lot);
  assert.equal(paidDay.lateFee, 0);
  assert.equal(paidDay.utilities, Math.round(18 + paid.room.power * 0.9 * 0.9 + paidDay.orders * (0.28 * 0.9 + 0.06 * 4)));
  assert.equal(opsStartDay(credit, lot), "");
  const lateDay = opsCloseDay(credit, lot);
  assert.equal(lateDay.lateFee, 5);
  assert.equal(lateDay.cashEnd, paidDay.cashEnd + paidDay.utilities - lateDay.utilities - 5);
  // Closing again on the exact same calendar day must NOT double-charge late fees.
  credit.ops.phase = "open";
  credit.time = credit.ops.dayCloseAt;
  const sameDayDup = opsCloseDay(credit, lot);
  assert.equal(sameDayDup.lateFee, 0);
  assert.equal(credit.ops.billing.lateFeePaid, 5);

  // Prepaid sealed stock survives opsConsumeDish depletion and isn't miscounted as soon/expired.
  const sealedState = F4(s);
  const sealedDish = T4(sealedState).find((d) => d.live);
  const sealedItem = G2(H0(sealedDish, false))[0][0];
  sealedState.provisions.batches = sealedState.provisions.batches.filter((b) => b.item !== sealedItem);
  const orderId = sealedState.provisions.orders.length;
  sealedState.provisions.orders.push({ at: sealedState.time, arrival: sealedState.time, total: 100, debt: 0, source: "总部", label: "常规", region: "本地" });
  const needOne = H0(sealedDish, false)[sealedItem];
  const sealedBatch = { id: orderId, item: sealedItem, zone: R3(sealedItem), qty: needOne, sealed: 25, price: 2, waste: 0, expires: sealedState.time + 1440 };
  sealedState.provisions.batches.push(sealedBatch);
  assert(opsConsumeDish(sealedState, sealedDish, false, cap));
  assert.equal(sealedBatch.qty, 0);
  assert(!sealedBatch.removed, "batch with remaining sealed stock must not be removed");
  const sealedStore = u3(sealedState, cap);
  assert.equal(sealedStore.sealed[sealedItem], 25);
  assert.equal(sealedStore.soon, 0, "0-qty sealed-only batch should not count as soon-expiring");

  // Side-door street paths must route toward the front sidewalk (+y), never into -y backyard.
  const sideShape = { w: 8, h: 6, doors: [[4, 6], [0, 2.5]], poly: [[0, 0], [8, 0], [8, 6], [0, 6]] };
  for (const sign of [-1, 1]) {
    const sp = opsStreetPath(sideShape, 1, [0.5, 2.5], sign);
    assert(sp.points.every((pt) => pt[1] >= 2.5), "side-door path must never head into backyard (-y)");
    assert(sp.points.at(-1)[1] > sideShape.h, "side-door path must reach front sidewalk");
  }

  // Overnight copyDayToWeek preserves post-midnight bits across all 7 days.
  const nightState = F4(s);
  const nightTeam = s2(nightState);
  const nightW = nightTeam.owner;
  const monMask = (1 << 20) | (1 << 21) | (1 << 22) | (1 << 23);
  const tueMask = (1 << 0) | (1 << 1);
  setHours(nightW, [monMask, tueMask, 0, 0, 0, 0, 0], nightTeam, nightState);
  const copiedWeek = copyDayToWeek(nightW, 0, 20, 2, nightTeam);
  for (let d = 0; d < 7; d++) assert.equal(copiedWeek[d], monMask | tueMask);

  // Renovation blocked while phase === "open"; allowed in prep with clear opsStartDay message.
  const reno = F4(s);
  assert.equal(opsStartDay(reno, lot), "");
  assert.match(oe(reno, lot, [0]), /打烊/);
  opsCloseDay(reno, lot);
  reno.room.draft.pieces.push({ id: "plant", x: 0.4, y: 0.4, turn: 0 });
  const renoErr = oe(reno, lot, [0]);
  if (!renoErr && h5(reno)) assert.match(opsStartDay(reno, lot), /装修改造尚未完工/);

  // 24h schedule and midnight-closing windows must not skip calendar days; y2 living not double-charged.
  const clockState = F4(s);
  clockState.ops.autoRestock = { enabled: true, source: 0, grade: 1, portions: 25, lastNote: "" };
  const startDayNum = Math.floor(clockState.time / 1440);
  // Advance 2 full days in prep via y2 (already charges 2 days of living)
  const cashBeforeWait = clockState.cash;
  assert(y2(clockState, 2 * 1440, 0));
  assert.equal(clockState.ops.billing.lastLivingDay, startDayNum + 2);
  assert.equal(clockState.cash, cashBeforeWait - 2 * clockState.living - 2 * Math.ceil((clockState.debt || 0) * 5e-4));
  // Auto-restock at close should not push next morning's open past nextWin.start
  assert.equal(opsStartDay(clockState, lot), "");
  const closeRec = opsCloseDay(clockState, lot);
  const expectedStart = opsWindow(clockState, lot).start * 60;
  assert.equal(clockState.time % 1440, expectedStart, "next day prep must stay aligned to opening minute after auto-restock");
  assert.equal(Math.floor(clockState.time / 1440), startDayNum + 3, "no skipped calendar day");
  assert.equal(clockState.ops.billing.lastLivingDay, startDayNum + 3);
  // Overnight shift respects lease curfew when spec.close < 1440; midnight-closing window never skips a day.
  const curfewLot = i4(s.seed, s.openings, s.market?.shops, s.mapId, s.time, s.originalListings).lots.find(
    (l) => e2(l.seed, l.shop.networkId, l.area, l.mapId).close < 1440,
  );
  if (curfewLot) {
    const curf = F4(s);
    s2(curf).window = [20, 2];
    const cw = opsWindow(curf, curfewLot);
    const specC = e2(curfewLot.seed, curfewLot.shop.networkId, curfewLot.area, curfewLot.mapId);
    assert(cw.end <= Math.ceil(specC.close / 60) && cw.end > cw.start, "curfew lot must clamp overnight shift");
  }
  const fullDayLot = i4(s.seed, s.openings, s.market?.shops, s.mapId, s.time, s.originalListings).lots.find(
    (l) => e2(l.seed, l.shop.networkId, l.area, l.mapId).close >= 1440,
  );
  if (fullDayLot) {
    const fd = F4(s);
    s2(fd).window = [6, 24];
    const fw = opsWindow(fd, fullDayLot);
    assert.equal(fw.end, 24);
    assert.equal(fw.closeMin % 1440, 0);
  }
  const mid = F4(s);
  mid.ops.autoRestock.enabled = false;
  s2(mid).window = [0, 24];
  assert.equal(opsStartDay(mid, lot), "");
  const openDay = Math.floor(mid.ops.dayOpenAt / 1440);
  mid.ops.dayCloseAt = (openDay + 1) * 1440;
  mid.time = mid.ops.dayCloseAt;
  opsCloseDay(mid, lot);
  assert.equal(Math.floor(mid.time / 1440), openDay + 1, "midnight-closing shift must land on next calendar day, not skip one");

  // Closed kitchen partition (unreachable chair from staffGrid) must not stall dine-in actors.
  const walledShape = { w: 8, h: 6, doors: [[4, 6]], poly: [[0, 0], [8, 0], [8, 6], [0, 6]] };
  const walledPlan = {
    pieces: [
      { id: "wall", x: 1.5, y: 3, turn: 0, length: 3 },
      { id: "counter", x: 4, y: 3, turn: 0 },
      { id: "wall", x: 6.5, y: 3, turn: 0, length: 3 },
      { id: "set2", x: 4, y: 4.8, turn: 0 },
    ],
    zones: {},
    style: 0,
  };
  const walledFlow = l7(walledShape, walledPlan, [0], true);
  const walledLive = new OpsLive({});
  walledLive.flow = walledFlow;
  walledLive.syncCrew(s, walledShape, walledPlan);
  walledLive.spawnActors(walledShape, walledPlan, walledFlow, [{ type: "customer", channel: 0, recipeKind: 0, text: "+13" }]);
  if (walledLive.actors.length) {
    for (let step = 0; step < 900 && walledLive.actors.length; step++) {
      walledLive.moveVisitors(50);
      walledLive.runService(s, walledPlan, 50);
    }
    assert.equal(walledLive.actors.length, 0, "dine-in customer must never stall when staffGrid cannot reach seat");
  }

  // Follow every inbound and outbound segment through a room with a long partition.
  const shape = {w: 8, h: 6, doors: [[4, 6]], poly: [[0, 0], [8, 0], [8, 6], [0, 6]]};
  const plan = {pieces: [
    {id: "wall", x: 4, y: 3, turn: 0, length: 5},
    {id: "counter", x: 4, y: 1.2, turn: 0},
    {id: "set2", x: 6, y: 4.8, turn: 0},
  ], zones: [], style: 0};
  const live = new OpsLive({});
  const visitors = [{type: "customer", channel: 0}, {type: "rider", channel: 2}];
  const hallMap=l7(shape,plan,[0],true);
  live.spawnActors(shape, plan, hallMap, visitors);
  assert.equal(live.actors.length, 2);
  assert(live.actors.some(a=>a.path.slice(a.insideStart+1,a.insideEnd+1).some((p,i)=>{
    const before=a.path[i+a.insideStart];
    return Math.abs(p[0]-before[0])>.05 && Math.abs(p[1]-before[1])>.05;
  })));
  assert(live.actors[0].seatIndex > live.actors[0].serviceIndex);
  assert.equal(live.actors[1].seatIndex, -1);
  for (const actor of live.actors) {
    assert(actor.serviceIndex > 1);
    assert(actor.path[0][1] > shape.h && actor.path.at(-1)[1] > shape.h);
    assert.deepEqual(actor.path[actor.insideStart], actor.path[actor.insideEnd]);
    assert(opsDist(actor.path.at(-1), shape.doors[0]) > 4);
    for (let i = 1; i < actor.path.length; i++) {
      const [x, y] = actor.path[i - 1], [u, v] = actor.path[i];
      if (i > actor.insideStart && i <= actor.insideEnd) assert(walkClear(hallMap.customerGrid,[x,y],[u,v]));
      else if (i < actor.insideStart || i > actor.insideEnd+1) assert(y >= shape.h);
      for (let j = 0; j <= 100; j++) {
        assert(!plan.pieces.some((piece) => $6(piece, x + (u - x) * j / 100, y + (v - y) * j / 100, 0)));
      }
    }
  }
  live.reset();
  plan.pieces[0].length = 8;
  live.spawnActors(shape, plan, l7(shape, plan, [0], true), visitors);
  assert.equal(live.actors.length, 0);

  // Short and long tops join even at high zoom, in either direction.
  for (const turn of [0, 1, 2, 3]) {
    const base = {id: "barShort", x: 4, y: 3, turn};
    const axis = turn % 2 ? "y" : "x";
    const piece = {...base, id: "barLong", [axis]: base[axis] + (turn < 2 ? 1.25 : -1.25)};
    const snapped = T8(shape, {pieces: [base]}, piece, -1, 0.035);
    assert.equal(Math.abs(snapped[axis]-base[axis]), 1.125);
    assert(!ro(base, snapped));
  }
  // 对向相遇各自靠右，让路不应反复改路线、反转方向或停在原地。
  for (const ms of [40, 80, 160]) {
    const crowd = new OpsLive({});
    crowd.actors = [1,-1].map((sign,i) => ({
      id:i+1, pt:[4,3-sign*2], path:[[4,3-sign*2],[4,3+sign*2]], seg:0,
      state:"leave", exiting:true, insideStart:0, insideEnd:1, ev:{type:"customer"},
    }));
    const [a,b] = crowd.actors;
    let nearest = Infinity;
    for (let t=0; t<4800 && crowd.actors.length===2; t+=ms) {
      const before = [a.pt,b.pt];
      crowd.moveVisitors(ms);
      assert(a.pt[1] >= before[0][1] && b.pt[1] <= before[1][1]);
      assert(a.path.length === 2 && b.path.length === 2);
      const pos = w => w.pt.map((n,k) => n + w.offset[k]);
      nearest = Math.min(nearest, opsDist(pos(a),pos(b)));
    }
    assert(nearest > 0.4, "opposing customers need separate passing lanes");
    assert.equal(crowd.actors.length,0);
  }
  const solo = F4(s);
  solo.team.members = [];
  autoWeek(solo, 10, 19, "lead");
  assert.equal(opsStartDay(solo, lot), "");
  assert.equal(shopRoster(solo).onDuty.length, 1);
  assert.equal(serviceCoverage(solo, M3(solo), 0, 0, [0], 14), "齐");
  for (let i=0; i<30; i++) opsStep(solo, lot, 4);
  assert(solo.ops.today.dineOrders > 0 && solo.ops.today.takeoutOrders > 0);
  const actorShape = T3(lot), layout = solo.room.built;
  const scene = new OpsLive({s:solo, lot, overlay:{shopScene:true}, opening:{}, drawer:{}, calc:{}});
  scene.flow = l7(actorShape, layout, [0], true);
  scene.syncCrew(solo, actorShape, layout);
  // 多柜台分别派单，工人不会同时领取同一站位的任务，忙完回到各自的岗位。
  {
    const floor={w:10,h:7,poly:[[0,0],[10,0],[10,7],[0,7]],doors:[[5,7]]};
    const draft=I8();
    draft.pieces=["counter","pass","pass","counter"].map((id,i)=>({id,x:2*i+2,y:3,turn:0}));
    const testLive=new OpsLive({s:solo});
    const map=testLive.flow=l7(floor,draft,[],true);
    const workers=[0,1,2,3].map(id=>({id,role:2,skills:[],frontDuties:3}));
    testLive.crew=shopStands(floor,draft,map,workers,solo).map(c=>({...c,on:true,home:c.pt,pt:c.pt.slice()}));
    testLive.spawnActors(floor,draft,map,Array.from({length:4},()=>({channel:1,type:"customer",recipeKind:0})));
    assert.equal(testLive.actors.length,4);
    assert.equal(testLive.actors.filter(a=>a.station.index===1).length,2);
    assert.equal(testLive.actors.filter(a=>a.station.index===2).length,2);
    for(const a of testLive.actors){a.state="collect";a.outside=false;}
    testLive.runService(solo,draft,50);
    assert.deepEqual(testLive.crew.flatMap(c=>c.job?[c.job.station.index]:[]).sort(),[1,2]);
    for(let i=0;i<150;i++)testLive.runService(solo,draft,50);
    assert(testLive.actors.every(a=>a.state==="ready"));
    assert(testLive.crew.every(c=>opsDist(c.home,c.pt)<.15));
  }
  const served = (channel) => {
    scene.spawnActors(actorShape, layout, scene.flow, [{type:channel === 2 ? "rider" : "customer", channel, recipeKind:0, text:"+13"}]);
    const a = scene.actors[0];
    assert(a);
    assert.equal(layout.pieces[a.station.index].id, channel ? "pass" : "counter");
    const log = new Set();
    let farthest = 0, minOpacity = 1;
    for (let j=0; j<800 && scene.actors.length; j++) {
      scene.moveVisitors(50);
      scene.runService(solo, layout, 50);
      const who = scene.crew[0];
      if (who.action) log.add(who.action);
      if (a.seated) log.add("sit");
      if (a.meal) { assert(a.seated); log.add("eat"); }
      if (a.carry) log.add("bag");
      if (a.exiting && a.streetNormal) {
        farthest = Math.max(farthest,opsDist(a.pt, actorShape.doors[0]));
        minOpacity = Math.min(minOpacity, a.alpha);
        if (opsDist(a.pt, actorShape.doors[0]) < 2.5) assert.equal(a.alpha,1);
      }
      for (const pt of [a.pt, who.pt])
        assert(!layout.pieces.some(piece => !mo.has(piece.id) && $6(piece, ...pt)));
    }
    assert.equal(scene.actors.length, 0);
    assert(farthest>4 && minOpacity<0.1, "walk past the doorway before fading");
    for (const action of channel ? ["make","collect","bag"] : ["cash","make","collect","serve","sit","eat"])
      assert(log.has(action), "Missing action " + action);
  };
  served(0); served(1); served(2);
  scene.peds.push({x: 1, y: 4, dir: 1, spd: 1});
  scene.spawnActors(actorShape, layout, scene.flow, [{type:"customer", channel:1, recipeKind:0}]);
  solo.ops.speed = 0;
  const snapshot = () => JSON.stringify([scene.peds,scene.actors,scene.crew,scene.clock,scene.noticeTime,scene.floats,solo.time]);
  const paused = snapshot();
  scene.tick(5000); scene.tick(7000);
  assert.equal(snapshot(),paused);
  // Layout change while paused must reset stale actors instead of crashing renderShop.
  const altLayout = F4(layout);
  altLayout.pieces.pop();
  solo.room.built = altLayout;
  scene.tick(9000);
  assert.equal(scene.actors.length, 0, "paused layout change must clear stale OpsLive actors");
  assert.deepEqual(opsSeatPosition({ pt: [1, 2], chair: { index: 999, at: [3, 4] } }, altLayout), [1, 2]);
  solo.room.built = layout;
  for (const grade of [0,1,2]) {
    const buyer = F4(s);
    buyer.provisions.orders = [];
    buyer.provisions.batches = [];
    const cfg = buyer.ops.autoRestock = {enabled:true,portions:10,source:0,grade,targets:{牛奶:12}};
    assert.match(opsRunAutoRestock(buyer,cap),/已自动下单/);
    assert.equal(buyer.provisions.orders[0].grade,grade);
    assert.equal(u3(buyer,cap).stock["牛奶"],12);
    assert.match(opsRunAutoRestock(buyer,cap),/无需补货/);
    const consumed = opsConsumeDish(buyer,T4(buyer).find(d=>d.live),false,cap);
    assert.equal(consumed.avgGrade,grade);
    cfg.portions = 20;
    delete cfg.targets;
    assert.equal(restockNeeds(buyer,cap,cfg)["牛奶"],9);
    const quote = source => R4(buyer,{source,grade,credit:false,quantities:{牛奶:9}},cap);
    assert.equal(quote(1).rows[0].qty,20);
    assert.equal(quote(0).travel,0);
    assert(quote(3).travel < quote(1).travel);
  }

  // 容量按实际品种折算。现货、在途、整包取整和已有溢出都参与报价。
  const space = F4(s);
  space.provisions.orders = [];
  space.provisions.batches = [];
  const smallShop = ee({pieces:[]});
  assert.equal(smallShop.dry,120);
  assert.equal(smallShop.cold,0);
  assert.equal(ee({pieces:[{id:"rack"}]}).dry,480);
  assert.equal(cap.cold,360);
  assert.equal(cap.frozen,160);
  for (const [k,dry,cold] of [[0,18,25],[5,37,40],[8,40,33]]) {
    const dish = {...T4(space)[0],k};
    const quantities = Object.fromEntries(G2(H0(dish,true)).map(([item,qty])=>[item,qty*100]));
    const order = {source:0,grade:1,credit:false,quantities};
    const quote = R4(space,order,cap);
    assert.deepEqual(quote.load,{dry,cold,frozen:0});
    assert.deepEqual(quote.limits,[]);
    assert(R4(space,order,smallShop).limits.some(x=>x.includes("冷藏")));
  }
  const wholesale = {source:1,grade:1,credit:false,quantities:{茶叶:21}};
  assert.equal(fe(space,wholesale,cap,space.time),"");
  assert.equal(u3(space,cap).pending["茶叶"],40);
  assert.equal(R4(space,wholesale,cap).load.dry,1.6);
  space.time=space.provisions.orders.at(-1).arrival;
  assert.equal(u3(space,cap).used.dry,0.8);
  assert.equal(u3(space,cap).stock["茶叶"],40);
  assert.equal(R4(space,wholesale,{...cap,dry:1}).limits.length,1);

  // 3. Default managed smart restock & auto-scheduling tests
  assert.equal(s.ops.autoRestock.enabled, true, "Phase 3 should enable managed smart restock by default");
  assert.equal(s.ops.autoRestock.mode, "smart");
  // Tight-warehouse auto-restock trims order down to fit instead of failing outright
  const tightRestock = F4(s);
  tightRestock.provisions.orders = [];
  tightRestock.provisions.batches = [];
  tightRestock.ops.autoRestock = { enabled: true, mode: "fixed", managedV2: true, source: 0, grade: 1, portions: 80, lastNote: "" };
  const tightNote = opsRunAutoRestock(tightRestock, { dry: 10, cold: 10, frozen: 10 });
  assert.match(tightNote, /已自动下单补货.*仓库有限已少进/);
  // Auto-plan reacts to roster changes and yields to manual setHours edits
  const autoSched = F4(s);
  autoSched.team.autoPlan = true;
  autoSched.team.planKey = "";
  assert.equal(ensureAutoPlan(autoSched), true, "initial roster mismatch should trigger auto-plan");
  assert.equal(ensureAutoPlan(autoSched), false, "unchanged roster should not re-plan");
  assert.match(shiftRanges(autoSched.team.members[0], 0, ...shopWorkWindow(autoSched.team), autoSched.team), /\d\d:00–\d\d:00|休息/);
  setHours(autoSched.team.owner, Array(7).fill(1 << 12), autoSched.team, autoSched);
  assert.equal(autoSched.team.autoPlan, false, "manual setHours edit must disable auto-plan");
  autoSched.team.members.pop();
  assert.equal(ensureAutoPlan(autoSched), false, "manual mode must not be overwritten on roster change");

  // Replenishment must respect overrides above forecast and buy whole packs per zone.
  const legacyOff = F4(s);
  legacyOff.ops.autoRestock = { enabled: false, source: 0, portions: 10, grade: 1 };
  assert.equal(ensureOps(legacyOff, lot).autoRestock.enabled, false);
  const smart = F4(s);
  smart.provisions.orders = [];
  smart.provisions.batches = [];
  const smartCfg = smart.ops.autoRestock;
  smartCfg.portions = 10;
  smartCfg.targets = { 牛奶: 40 };
  const narrow = F4(smart);
  opsRunAutoRestock(smart, cap);
  assert.equal(u3(smart, cap).stock.牛奶, 40);
  opsConsumeDish(smart, T4(smart).find(d => d.live), false, cap);
  assert.equal(restockNeeds(smart, cap, smartCfg).牛奶, 1);
  smartCfg.targets.牛奶 = 0;
  assert(!restockNeeds(smart, cap, smartCfg).牛奶);
  const mini = { ...cap, cold: 2 };
  narrow.ops.autoRestock = { ...smartCfg, mode: "fixed", portions: 80, targets: {} };
  const bulk = F4(narrow);
  assert.match(opsRunAutoRestock(narrow, mini), /已自动下单/);
  assert.equal(u3(narrow, mini).stock.牛奶, 8);
  assert.equal(u3(narrow, mini).stock.茶叶, 80);
  bulk.ops.autoRestock.source = 1;
  opsRunAutoRestock(bulk, mini);
  assert(!u3(bulk, mini).pending.牛奶, "a 20-unit milk pack cannot fit in 2 L");
  assert.equal(u3(bulk, mini).pending.茶叶, 80);
  assert(!restockNeeds(bulk, mini, bulk.ops.autoRestock).茶叶);

  // Future hires, absences, owner opt-out and overnight coverage.
  const hire = F4(s);
  hire.time = (Math.floor(hire.time / 10080) + 1) * 10080 + 660;
  const wNew = hire.team.members[0];
  hire.team.members = [wNew];
  Object.assign(wNew, { at: hire.time + 1440, skills: [0], frontDuties: 3 });
  Object.assign(hire.team, { window: [10,18], autoPlan: true, planKey: "" });
  assert(ensureAutoPlan(hire));
  const monday = shopDayShifts(hire, M3(hire), 0, 10, 18);
  assert.equal(shiftRanges(wNew, 0, 10, 18, hire.team, monday), "休息");
  assert.equal(shiftRanges(hire.team.owner, 0, 10, 18, hire.team, monday), "10:00–18:00");
  assert.equal(t3(hire.team.owner, hire.team.hours), 8);
  assert.equal(opsStartDay(hire, lot), "");
  assert.deepEqual(shopRoster(hire).onDuty, [hire.team.owner]);
  opsStep(hire, lot, 30);
  assert.equal(hire.ops.today.scheduleAlert, "");
  wNew.at = hire.time - 120;
  assert(ensureAutoPlan(hire));
  assert.deepEqual(shopRoster(hire).onDuty, [wNew]);
  hire.ops.market.tempLeave.push({ memberId: wNew.id, day: hire.ops.day });
  assert.deepEqual(shopRoster(hire).onDuty, [hire.team.owner]);
  autoWeek(hire, 10, 18, "off");
  assert.equal(shopRoster(hire).onDuty.length, 0);
  wNew.at = Math.floor(hire.time / 1440) * 1440 + 25 * 60;
  hire.team.owner.autoReserve = true;
  autoWeek(hire, 22, 3, "cover");
  const night = shopDayShifts(hire, M3(hire), 0, 22, 3);
  assert.equal(shiftRanges(hire.team.owner, 0, 22, 3, hire.team, night), "22:00–01:00");
  assert.equal(shiftRanges(wNew, 0, 22, 3, hire.team, night), "01:00–03:00");

  // 3b. Per-customer deferred live settlement: cash & orders tick up on actual checkout/pickup with zero double-count
  const liveSettle = F4(s);
  liveSettle.time = Math.floor(liveSettle.time / 1440) * 1440 + 11 * 60;
  assert.equal(opsStartDay(liveSettle, lot), "");
  const lsFlow = l7(T3(lot), liveSettle.room.built, [0], true);
  const lsCash0 = liveSettle.cash;
  let deferred = [];
  for (let m = 0; m < 120 && !deferred.some((e) => e.ticket); m += 5) {
    deferred.push(...opsStep(liveSettle, lot, 5, lsFlow, true));
  }
  const ticketEvents = deferred.filter((e) => e.ticket);
  assert(ticketEvents.length > 0, "deferred opsStep should produce pending order tickets");
  assert.equal(liveSettle.ops.today.dineOrders + liveSettle.ops.today.takeoutOrders + liveSettle.ops.today.deliveryOrders, 0, "orders must not settle before customer reaches checkout/pickup");
  assert.equal(liveSettle.cash, lsCash0, "cash must not increase before customer settles");
  const oneEv = ticketEvents[0];
  const lsScene = new OpsLive({ s: liveSettle, lot, overlay: { shopScene: true }, opening: {}, drawer: {}, calc: {}, dirty: false });
  const sounds = [];
  lsScene.p.audio = { cue: name => sounds.push(name), kitchen: () => {} };
  lsScene.flow = lsFlow;
  lsScene.syncCrew(liveSettle, T3(lot), liveSettle.room.built);
  lsScene.spawnActors(T3(lot), liveSettle.room.built, lsFlow, [oneEv]);
  assert.equal(lsScene.actors.length, 1);
  assert(!sounds.some(k => k === "cash" || k === "qr"));
  for (let step = 0; step < 900 && !lsScene.actors[0]?.settled && lsScene.actors.length; step++) {
    lsScene.moveVisitors(50);
    lsScene.runService(liveSettle, liveSettle.room.built, 50);
  }
  assert.equal(liveSettle.ops.today.dineOrders + liveSettle.ops.today.takeoutOrders + liveSettle.ops.today.deliveryOrders, 1, "exactly one order should settle when customer completes transaction");
  assert(liveSettle.cash > lsCash0 || liveSettle.ops.today.presaleRedeemed > 0, "cash should tick up live on single-order settlement");
  assert.equal(opsSettlePendingTicket(liveSettle, lot, oneEv.ticket.id, liveSettle.room.built), null, "re-settling same ticket must be a no-op");
  assert.equal(sounds.filter(k => k === "cash" || k === "qr").length, 1);
  const cashAfterOne = liveSettle.cash;
  const closeLiveRec = opsCloseDay(liveSettle, lot);
  assert.equal(liveSettle.ops.today.pendingTickets.length, 0);
  // Final cashEnd must reconcile exactly with cashSettled (no double counting of live revenue)
  assert.equal(closeLiveRec.cashEnd, Math.round(lsCash0 + closeLiveRec.cashDelta), "live cash settlement + close reconciliation must equal exact daily cashDelta");
  assert(cashAfterOne >= lsCash0);
  // 1-minute live stepping must not starve capacity with false queue drops
  const oneMinDay = F4(s);
  assert.equal(opsStartDay(oneMinDay, lot), "");
  const omFlow = l7(T3(lot), oneMinDay.room.built, [0]);
  while (oneMinDay.time < oneMinDay.ops.dayCloseAt) opsStep(oneMinDay, lot, 1, omFlow, false);
  const omRec = opsCloseDay(oneMinDay, lot);
  assert(omRec.orders >= 15, "1-minute live stepping should serve healthy daily order count, got " + omRec.orders);
  assert(omRec.queueLost <= omRec.orders * 0.5, "1-minute stepping must not falsely drop orders as queueLost");

  // 3c. Multi-order delivery rider bundling: 1 rider takes up to 3 orders and ONLY settles cash on pickup!
  const dlvState = F4(s);
  dlvState.time = Math.floor(dlvState.time / 1440) * 1440 + 11 * 60;
  assert.equal(opsStartDay(dlvState, lot), "");
  const dlvFlow = l7(T3(lot), dlvState.room.built, [0], true);
  const dlvDish = T4(dlvState).find((d) => d.live && d.channels[2]);
  const dlvCash0 = dlvState.cash;
  const makeDlvTicket = (id) => {
    const tk = { id, ch: 2, dishK: dlvDish.k, dishSlot: dlvDish.slot, unitPrice: dlvDish.prices[2], waitRatio: 0.6, appeal: 60, frontMask: 3, seed: 100 + id };
    dlvState.ops.today.pendingTickets.push(tk);
    return { type: "rider", channel: 2, recipeKind: dlvDish.k, dish: B0(dlvDish), ticket: tk };
  };
  const dEvents = [makeDlvTicket(901), makeDlvTicket(902), makeDlvTicket(903)];
  const dlvScene = new OpsLive({ s: dlvState, lot, overlay: { shopScene: true }, opening: {}, drawer: {}, calc: {}, dirty: false });
  dlvScene.flow = dlvFlow;
  dlvScene.syncCrew(dlvState, T3(lot), dlvState.room.built);
  const unspawnedDlv = dlvScene.spawnActors(T3(lot), dlvState.room.built, dlvFlow, dEvents);
  assert.equal(unspawnedDlv.length, 0);
  assert.equal(dlvScene.actors.length, 1, "3 delivery orders should bundle onto 1 single rider");
  assert.equal(dlvScene.actors[0].tickets.length, 3);
  const riderSign = () => opsNotices({pixel:pt=>pt,people:[]},T3(lot),dlvState.room.built,dlvState.ops,dlvScene)
    .find(sign=>sign.tone==="rider")?.text;
  assert.equal(riderSign(), undefined);
  let bundledSign = false;
  // Before rider finishes pickup, cash & deliveryOrders MUST remain 0!
  assert.equal(dlvState.ops.today.deliveryOrders, 0);
  assert.equal(dlvState.cash, dlvCash0, "delivery cash must NOT settle before rider picks up orders");
  for (let step = 0; step < 900 && !dlvScene.actors[0]?.settled && dlvScene.actors.length; step++) {
    dlvScene.moveVisitors(50);
    dlvScene.runService(dlvState, dlvState.room.built, 50);
    if (riderSign()==="取3单") bundledSign = true;
  }
  assert.equal(dlvState.ops.today.deliveryOrders, 3, "all 3 bundled delivery orders should settle when rider picks up");
  assert(dlvState.cash > dlvCash0, "cash should rise once rider picks up bundled orders");
  assert(bundledSign);
  assert.equal(riderSign(), undefined);
  assert.equal(dlvScene.floats.length, 1);
  assert.equal(dlvScene.floats[0].text, "+" + K(dlvState.ops.today.deliveryNet), "拼单收款只报合计净额");
  assert.equal(dlvState.ops.today.pendingTickets.length, 0);

  // 3c2. Strict zero-ghost-settlement invariant at 3x peak rush: EVERY settled order during live tick MUST come from a physical actor at the counter/pickup!
  const strictState = F4(s);
  strictState.time = Math.floor(strictState.time / 1440) * 1440 + 11 * 60;
  strictState.ops.delivery.couponTier = 2;
  strictState.ops.delivery.adBudget = 150;
  assert.equal(opsStartDay(strictState, lot), "");
  strictState.ops.speed = 3;
  const strictPlay = { s: strictState, lot, overlay: { shopScene: true }, opening: {}, drawer: {}, calc: {}, dirty: false };
  const strictLive = new OpsLive(strictPlay);
  let settledByActor = 0;
  const origSettleActor = strictLive.settleActor.bind(strictLive);
  strictLive.settleActor = (st, ly, actor) => {
    assert(!actor.outside && actor.seg >= actor.serviceIndex, "actor must physically arrive at counter/pickup before settling");
    const res = origSettleActor(st, ly, actor);
    if (res?.okCount) settledByActor += res.okCount;
    return res;
  };
  for (let ts = 100; ts <= 45000 && strictState.ops.phase === "open"; ts += 50) strictLive.tick(ts);
  const liveOrders = strictState.ops.today.dineOrders + strictState.ops.today.takeoutOrders + strictState.ops.today.deliveryOrders;
  assert(liveOrders > 0, "3x live rush should complete real orders");
  assert.equal(liveOrders, settledByActor, "ZERO ghost orders allowed: every settled order must come from a visible actor completing checkout/pickup");
  assert.equal(strictState.ops.today.seatLost + strictState.ops.today.queueLost < liveOrders * 2, true);

  // Real closing bell, paused save/reload, last shift, and a background KOL check.
  const closing = F4(s);
  closing.time = Math.floor(closing.time / 1440) * 1440 + 700;
  autoWeek(closing, 9, 12, "lead");
  closing.ops.delivery.adBudget = 150;
  closing.ops.delivery.couponTier = 2;
  assert.equal(opsStartDay(closing, lot), "");
  const kolCheck = closing.ops.kol.pool[0];
  const initialCash = closing.cash, initialTime = closing.time;
  opsBeginKolCheck(closing, kolCheck);
  opsBeginKolCheck(closing, closing.ops.kol.pool[1]);
  assert.equal(closing.ops.kol.pool[1].checkUntil, undefined);
  assert.equal(closing.time, initialTime);
  assert.equal(closing.cash, initialCash);
  assert.equal(closing.ops.today.cashSettled, 0);
  assert.equal(kolCheck.checkUntil, initialTime + 20);
  const runLive = state => new OpsLive({ ...strictPlay, s: state });
  for (const [speed, scale] of [[1,1],[2,2.5],[3,5.625]]) {
    const speedScene = runLive(F4(closing));
    speedScene.p.s.ops.speed = speed;
    speedScene.tick(100);
    speedScene.tick(200);
    assert.equal(speedScene.clock, 140 * scale);
    assert(Math.abs(speedScene.simAcc - 0.8 * speedScene.clock / 1000) < 1e-8);
  }
  let liveAtBell = runLive(closing);
  let actualSales = 0;
  const watchSales = scene => {
    const settle = scene.settleActor.bind(scene);
    scene.settleActor = (st, ly, a) => {
      assert(!a.outside && a.seg >= a.serviceIndex);
      const res = settle(st, ly, a);
      actualSales += res?.okCount || 0;
      return res;
    };
  };
  watchSales(liveAtBell);
  closing.ops.speed = 3;
  let ts = 100;
  while (closing.time < closing.ops.dayCloseAt && ts < 10000) liveAtBell.tick(ts += 50);
  assert(kolCheck.verified);
  assert.equal(closing.ops.phase, "open");
  assert(closing.ops.today.pendingTickets.length > 0);
  assert(shopRoster(closing).onDuty.length > 0);
  closing.ops.speed = 0;
  const frozen = JSON.stringify(closing);
  liveAtBell.tick(ts += 500);
  assert.equal(JSON.stringify(closing), frozen);
  const resume = JSON.parse(frozen);
  resume.ops.speed = 3;
  liveAtBell = runLive(resume);
  watchSales(liveAtBell);
  const showSummary = openDaySummary;
  let daily;
  try {
    openDaySummary = (_, rec) => { daily = rec; };
    while (ts < 25000 && resume.ops.phase === "open") liveAtBell.tick(ts += 50);
  } finally {
    openDaySummary = showSummary;
  }
  assert(daily && actualSales > 0);
  assert.equal(daily.orders, actualSales);
  assert.equal(daily.skippedOrders, 0);
  assert.equal(daily.cashEnd, Math.round(resume.cash));
  assert.equal(daily.cashDelta, daily.cashEnd - Math.round(initialCash));
  assert.equal(resume.ops.cumNetCash, daily.cashDelta);
  const overdue = JSON.parse(frozen);
  const beforeCogs = overdue.ops.today.cogs;
  const paidCount = overdue.ops.today.dineOrders + overdue.ops.today.takeoutOrders + overdue.ops.today.deliveryOrders;
  const expiredRec = opsCloseDay(overdue, lot);
  assert.equal(expiredRec.orders, paidCount);
  assert.equal(expiredRec.cogs, Math.round(beforeCogs));
  const skip = F4(s);
  skip.time = initialTime - 40;
  opsStartDay(skip, lot);
  const watched=F4(skip), normal=runLive(watched);
  watched.ops.speed=3;
  try {
    openDaySummary=()=>{};
    for(let t=1100;t<400000 && watched.ops.phase==="open";t+=100) normal.tick(t);
  } finally { openDaySummary=showSummary; }
  assert.equal(watched.ops.phase,"prep");
  const skipCash = skip.cash;
  const skipped = opsCloseDay(skip, lot);
  for(const k of ["orders","netRev","dineOrders","queueLost","stockLost","seatLost","cashEnd"])
    assert.equal(skipped[k],watched.ops.days[0][k],"观看与快进 "+k);
  assert(skipped.restockPaid > 0);
  assert.equal(skipped.skippedOrders, skipped.orders);
  assert.equal(skipped.cashEnd, skip.cash);
  assert.equal(skipped.cashDelta, skip.cash - skipCash);
  assert.equal(opsCloseDay(skip, lot), skipped);
  assert.equal(skip.cash, skipped.cashEnd);

  // Customer patience is attached to the pending ticket, never drawn again per frame.
  assert(!canPlanOpening(s));
  assert.deepEqual([0,1,17,5,47].map(k => opsWaitBand(s,k)), [
    [3,8,15], [2,5,10], [4,10,18], [5,12,20], [10,25,45],
  ]);
  const popular = F4(s);
  popular.ops.kol.active = { boost: 2, isFake: false };
  assert.deepEqual(opsWaitBand(popular,0), [15,35,60]);
  popular.ops.kol.active.isFake = true;
  assert.deepEqual(opsWaitBand(popular,0), [3,8,15]);
  const sampleTicket = { id: 333, seed: 4444, dishK: 0, dishSlot: 0, ch: 1, unitPrice: 13 };
  const wet = F4(sampleTicket), qWet = opsPatience(s, wet, {kind:"heavy"}, 12);
  const indoor = F4(qWet);
  opsWaitMore(qWet, 1, true);
  opsWaitMore(indoor, 1, false);
  assert(qWet.effort > indoor.effort);
  assert.equal(opsOutdoorFactor({kind:"clear", season:"summer"}, 13), 1.4);
  assert.deepEqual(opsPatience(s, JSON.parse(JSON.stringify(wet))), qWet);
  assert(!opsBalk({ ...indoor, choice:0, minutes:0 }, 0, 0));
  assert(opsBalk({ ...indoor, choice:0, minutes:0 }, 6, 30));
  const impatient = afternoon(1 << 14);
  const lostLive = runLive(impatient);
  const lineFlow = lostLive.flow = l7(T3(lot), impatient.room.built, [0], true);
  const order = F4(sampleTicket);
  impatient.ops.today.pendingTickets.push(order);
  const lineEntry = { ticket: order, channel: 1, recipeKind: 0, type: "customer" };
  lostLive.spawnActors(T3(lot), impatient.room.built, lineFlow, [lineEntry]);
  const waiter = lostLive.actors[0];
  const beforeLeaving = [impatient.cash, JSON.stringify(impatient.provisions.batches)];
  waiter.seg = waiter.insideStart;
  waiter.pt = waiter.path[waiter.seg].slice();
  waiter.waitingInLine = true;
  const qLine = opsPatience(impatient, order);
  qLine.effort = qLine.limit - 0.01;
  lostLive.runService(impatient, impatient.room.built, 50);
  assert.equal(waiter.state, "leave");
  assert.equal(impatient.ops.today.pendingTickets.length, 0);
  assert.equal(impatient.ops.today.abandonLost, 1);
  assert.equal(impatient.ops.today.queueLost, 1);
  assert.equal(opsSettlePendingTicket(impatient, lot, order.id), null);
  assert.deepEqual([impatient.cash, JSON.stringify(impatient.provisions.batches)], beforeLeaving);
  for (let i = 0; i < 500 && lostLive.actors.length; i++) lostLive.moveVisitors(50);
  assert.equal(lostLive.actors.length, 0);
  const outside = F4(sampleTicket);
  impatient.ops.today.pendingTickets.push(outside);
  lostLive.visitQueue.push({ ...lineEntry, ticket:outside, waitForSeat:true });
  lostLive.waitOutside(impatient, 25000);
  assert.equal(impatient.ops.today.seatLost, 1);
  assert.equal(impatient.ops.today.abandonLost, 1);
  assert.equal(lostLive.visitQueue.length, 0);
  const fastLine = afternoon(1 << 14);
  fastLine.ops.today.fastFreeAt = fastLine.time + 30;
  const first = F4(sampleTicket);
  opsPatience(fastLine, first).choice = 0;
  opsFastTicket(fastLine, lot, first, cap, fastLine.time, 3, 4);
  assert.equal(fastLine.ops.today.balkLost, 1);
  const second = F4(sampleTicket);
  opsPatience(fastLine, second).checked = true;
  fastLine.ops.today.pendingTickets.push(second);
  opsFlushPendingTickets(fastLine, lot, fastLine.room.built, 4);
  assert.equal(fastLine.ops.today.abandonLost, 1);
  assert.equal(fastLine.ops.today.cashSettled, 0);
  const reviewState = afternoon(1 << 14);
  const slowTicket = F4(sampleTicket);
  Object.assign(opsPatience(reviewState, slowTicket), { minutes: 8, limit: 12 });
  const takeout = opsSettleTicket(reviewState,lot,slowTicket,cap);
  assert(takeout.ok && !takeout.comment);
  const inShop = afternoon(1 << 14);
  const slowDiner = {...slowTicket, ch:0, seed:3, presale:false};
  const poor = opsSettleTicket(inShop,lot,slowDiner,cap);
  assert.equal(poor.comment, "排了好久啊");
  assert.equal(inShop.ops.reviews[0].tag, "出餐慢");
  assert(reviewState.ops.today.speedSum < 2);
  // The same lunch rush should have more walkaways when the owner works alone.
  const runRush = headcount => {
    const st = F4(s);
    st.time = Math.floor(st.time / 1440) * 1440 + 600;
    assert.equal(fe(st, { source:0, grade:1, credit:false, quantities:W8(st,cap,150) }, cap, st.time),"");
    st.time += 30;
    st.team.members = st.team.members.slice(0, headcount - 1);
    st.team.window = [10,21];
    for (const w of M3(st)) setHours(w,Array(7).fill(0x1ffc00),st.team,st);
    assert.equal(opsStartDay(st,lot),"");
    st.ops.speed = 3;
    const scene = runLive(st), end = st.time + 120;
    for (let ts=100; st.time < end && ts < 30000; ts+=50) scene.tick(ts);
    assert.equal(st.time,end);
    const t = st.ops.today;
    assert(t.queueLost >= t.balkLost + t.abandonLost);
    assert.equal(t.stockLost,0);
    return t;
  };
  const originalStreet = it;
  try {
    it = (st,time) => {
      const street = originalStreet(st,time);
      return {...street,main:4*street.main,alley:4*street.alley};
    };
    const one = runRush(1), three = runRush(3);
    assert(one.abandonLost > 0 && one.balkLost > 0);
    assert(one.queueLost > three.queueLost);
  } finally { it = originalStreet; }

  // 3c3. Spread seating across empty tables first + y1Full date format + zero fake empty-shop lost events in live mode
  assert.match(y1Full(0), /^\d+月\d+日 星期[日一二三四五六]$/);
  const twoTableShape = { w: 8, h: 6, doors: [[4, 6]], poly: [[0, 0], [8, 0], [8, 6], [0, 6]] };
  const twoTablePlan = {
    pieces: [
      { id: "counter", x: 4, y: 1.2, turn: 0 },
      { id: "set2", x: 2, y: 4.2, turn: 0 },
      { id: "set2", x: 6, y: 4.2, turn: 0 },
    ],
    zones: {},
    style: 0,
  };
  const twoTableFlow = l7(twoTableShape, twoTablePlan, [0], true);
  // 高峰的骑手不占桌。实测进店、离席、服务员交班和最后一次擦桌之后的翻台。
  {
    const state={kind:0,time:720,ops:{phase:"open",active:true,dayOpenAt:600,dayCloseAt:1200,market:{tempLeave:[]}}};
    const team=s2(state);
    team.autoPlan=false;
    team.owner.hourly=true;
    team.owner.rota.fill(0xffffff);
    const waiter={...team.owner,id:301,role:3,skills:[],frontDuties:2,rota:Array(7).fill(0xffffff)};
    team.members=[waiter];
    const live=new OpsLive({s:state});
    live.flow=twoTableFlow;
    const shift=()=>live.syncCrew(state,twoTableShape,twoTablePlan);
    const step=()=>{live.moveVisitors(50); live.runService(state,twoTablePlan,50);};
    shift();
    const server=live.crew.find(c=>c.worker===waiter);
    assert(server.trip?.entering && server.alpha===0 && server.pt[1]>twoTableShape.h);
    for(let i=0;i<400&&server.trip;i++) step();
    assert(!server.trip && server.alpha===1 && opsDist(server.home,server.pt)<.05);
    live.actors=Array.from({length:18},()=>({kind:"rider",outside:true,pt:[1,2]}));
    const seat=()=>live.spawnActors(twoTableShape,twoTablePlan,twoTableFlow,[
      {type:"customer",channel:0,recipeKind:0,orderMode:"qr",partySize:2,dineMin:20}
    ]);
    assert.equal(seat().length,0);
    assert.equal(seat().length,0);
    assert(seat()[0].waitForSeat);
    live.actors.splice(0,18);
    const group=live.actors[0];
    for(let i=0;i<400 && !(group.seated && group.friends[0].seated);i++) live.moveVisitors(50);
    assert(group.seated && group.friends[0].seated);
    group.state="leave";group.meal=true;group.wait=0;
    for(let i=0;i<80 && !server.job;i++) step();
    assert.deepEqual(live.dirtyTables,[opsTableKey(group.chair)]);
    assert.equal(server.job?.action,"clean");
    assert(seat()[0].waitForSeat);
    const here=server.pt.slice();
    waiter.rota.fill(0);
    shift();
    assert(!server.on && server.trip && !server.trip.entering && !server.job);
    assert.deepEqual(server.pt,here);
    let wiping=0;
    for(let i=0;i<600 && (live.dirtyTables.length||live.crew.includes(server));i++){
      step();
      if(live.crew.some(c=>!c.worker.id && c.action==="clean")) wiping++;
    }
    assert(wiping>20 && !live.crew.includes(server) && !live.dirtyTables.length);
    const spare=new OpsLive({s:state});
    spare.flow=twoTableFlow;
    const cashier={...waiter,role:2,frontDuties:1};
    spare.crew=[{worker:cashier,on:true,pt:group.chair.stand.slice()}];
    spare.dirtyTables=[opsTableKey(group.chair)];
    dispatchCleaning(spare,state);
    assert.equal(spare.crew[0].job?.action,"clean");
    assert.equal(server.alpha,0);
    assert.equal(seat().length,0);
    assert.equal(live.actors.at(-1).chair.index,group.chair.index);
  }
  {
    const state=F4(s);
    assert.equal(opsStartDay(state,lot),"");
    const scene=runLive(state);
    scene.flow=twoTableFlow;
    const ev={type:"customer",channel:0,recipeKind:0,orderMode:"counter",partySize:2};
    scene.spawnActors(twoTableShape,twoTablePlan,twoTableFlow,[ev,ev]);
    const a=scene.actors[0];
    a.outside=false;
    a.friends[0].seated=true;
    a.friends[0].sit=1;
    a.state="pay";
    scene.settleActor=()=>({ok:false});
    scene.crew=[{worker:{id:0},on:true,pt:a.counter.stand,job:{action:"cash",station:a.counter,actor:a,path:[],seg:0,remaining:0}}];
    scene.runService(state,twoTablePlan,50);
    assert(a.exiting && a.chair && a.friends[0].seated);
    assert(scene.spawnActors(twoTableShape,twoTablePlan,twoTableFlow,[ev])[0]?.waitForSeat);
  }
  const spreadLive = new OpsLive({});
  spreadLive.spawnActors(twoTableShape, twoTablePlan, twoTableFlow, [
    { type: "customer", channel: 0, recipeKind: 0 },
    { type: "customer", channel: 0, recipeKind: 0 },
  ]);
  assert.equal(spreadLive.actors.length, 2);
  assert.notEqual(spreadLive.actors[0].chair.index, spreadLive.actors[1].chair.index, "two dine-in guests must spread to two different empty tables");
  // Live deferred stepping on an empty shop must NEVER emit fake queue/seat lost events
  const emptyCheck = F4(s);
  emptyCheck.time = Math.floor(emptyCheck.time / 1440) * 1440 + 11 * 60;
  assert.equal(opsStartDay(emptyCheck, lot), "");
  const ecFlow = l7(T3(lot), emptyCheck.room.built, [0], true);
  for (let k = 0; k < 20; k++) {
    const evs = opsStep(emptyCheck, lot, 1, ecFlow, true);
    assert(!evs.some((e) => e.type === "lost"), "live deferred step must never invent fake empty-shop lost events");
  }
  assert.equal(emptyCheck.ops.today.queueLost, 0, "live mode must not fabricate statistical queueLost");
  assert.equal(emptyCheck.ops.today.seatLost, 0, "live mode must not fabricate statistical seatLost");

  // 3d. Reputation 4-dimension diagnosis & one-time bad-review reply recovery
  const repDiag = opsReputationDiagnosis(dlvState);
  assert.equal(repDiag.items.length, 4);
  const badRev = { id: 99, day: 1, stars: 2.0, channel: "外卖", dish: "珍珠奶茶", tag: "出餐慢", author: "测试顾客", text: "等太久", replied: false };
  dlvState.ops.reviews.unshift(badRev);
  const ratingBeforeReply = dlvState.ops.rating;
  const reply1 = opsReplyReview(dlvState, badRev, true);
  assert.equal(reply1.ok, true);
  assert.equal(badRev.replied, true);
  assert(dlvState.ops.rating >= ratingBeforeReply);
  assert.equal(opsReplyReview(dlvState, badRev, false).ok, false, "cannot reply to same bad review twice");

  // Enable delivery coupon + ad budget + auto-restock and run Day 1
  s.ops.delivery.couponTier = 1;
  s.ops.delivery.adBudget = 50;
  s.ops.autoRestock = { enabled: true, mode: "smart", managedV2: true, source: 0, grade: 1, portions: 25, lastNote: "" };
  assert.equal(opsStartDay(s, lot), "");
  assert.equal(s.ops.phase, "open");
  const spawned = opsStep(s, lot, 120);
  assert(Array.isArray(spawned));
  const day1 = opsCloseDay(s, lot);
  assert(day1.orders > 0, "Day 1 should serve real orders");
  assert(day1.dishSold && Object.keys(day1.dishSold).length > 0, "Day 1 record should store dishSold for smart forecast");
  assert(day1.netRev > 0, "Day 1 should generate net revenue");
  assert(day1.cogs > 0, "Day 1 should consume FIFO stock and compute COGS");
  assert.equal(day1.powerRate, Number($1(s).power));
  assert.equal(day1.waterRate, Number($1(s).water));
  assert.equal(day1.utilities, Math.round(18 + s.room.power * 0.9 * day1.powerRate + day1.orders * (0.28 * day1.powerRate + 0.06 * day1.waterRate)));
  assert(day1.dayPayroll > 0, "Day 1 should accrue payroll");
  assert(s.ops.milestones.includes("day1"));
  assert.equal(s.ops.day, 2);
  assert.equal(s.ops.phase, "prep");

  // 4. Multi-day run (32 days) verifies 30-day payday payout & rent warning
  let sawPayday = false;
  for (let d = 0; d < 32; d++) {
    // Keep stocked via manual/auto restock
    const qty = W8(s, cap, 20);
    if (Object.keys(qty).length) fe(s, { source: 0, grade: 1, credit: false, quantities: qty }, cap, s.time);
    assert.equal(opsStartDay(s, lot), "");
    const rec = opsCloseDay(s, lot);
    if (rec.cashEvents.some((e) => e.includes("月度发薪"))) sawPayday = true;
  }
  assert(sawPayday, "30-day monthly payroll payout should trigger");
  assert(s.ops.days.length >= 33);

  // 5. Equipment fault repair (including anti-double-charge on next-day booking), locked drawer & KOL pool
  const fault = { id: "fridge", name: "冷藏冷冻柜", urgentCost: 500, normalCost: 200, untilDay: 0 };
  s.ops.faults.push(fault);
  const cashBeforeNormal = s.cash;
  assert(opsRepairFault(p, fault, false));
  assert.equal(s.cash, cashBeforeNormal - 200);
  assert(!opsRepairFault(p, fault, false), "duplicate next-day repair booking must be blocked");
  assert.equal(s.cash, cashBeforeNormal - 200);
  const cashBeforeRepair = s.cash;
  assert(opsRepairFault(p, fault, true));
  assert.equal(s.ops.faults.length, 0);
  assert.equal(s.cash, cashBeforeRepair - 300);
  assert.equal(s.ops.kol.pool.length, 3);
  p.drawer.present("测试必选弹窗", "测试内容", [["确认", () => {}]], false, void 0, true);
  assert.equal(p.drawer.locked, true);
  p.drawer.clear();

  // 5b. Realistic dining durations, multi-person parties, multi-dish + condiment orders, and table-side QR ordering
  {
    const hotpotMin = opsDineDuration(47, null, 4, () => 0.5);
    const bbqMin = opsDineDuration(35, null, 4, () => 0.5);
    const stirfryMin = opsDineDuration(23, null, 3, () => 0.5);
    const teaMin = opsDineDuration(0, null, 1, () => 0.5);
    assert(hotpotMin >= 90 && hotpotMin <= 135, "4p hotpot should dine 1.5-2h+, got " + hotpotMin);
    assert(bbqMin >= 90 && bbqMin <= 135, "4p BBQ should dine 1.5-2h+, got " + bbqMin);
    assert(stirfryMin >= 55 && stirfryMin <= 85, "3p stir-fry should dine ~1h, got " + stirfryMin);
    assert(teaMin >= 7 && teaMin <= 15, "1p milk tea should be brisk, got " + teaMin);

    // Party size ratio check: hotpot/BBQ overwhelmingly multi-person vs breakfast/milk tea mostly solo
    let seed = 17;
    const detRand = () => ((seed = (seed * 16807) % 2147483647) % 10000) / 10000;
    const sampleSolo = (kind) => {
      const prof = opsDiningProfile(kind, null);
      let solo = 0;
      for (let i = 0; i < 200; i++) if (opsPickPartySize(prof, detRand, 6) === 1) solo++;
      return solo / 200;
    };
    assert(sampleSolo(47) < 0.15, "hotpot solo ratio should be low");
    assert(sampleSolo(35) < 0.15, "BBQ solo ratio should be low");
    assert(sampleSolo(1) > 0.5, "breakfast solo ratio should be >50%");

    // Multi-dish stir-fry + rice & hotpot + dipping sauce baskets + fair value scoring
    const hpState = F4(s);
    hpState.cash = 500000;
    _1(hpState).dishes = [47];
    hpState.provisions.orders = [];
    hpState.provisions.batches = [];
    for (const d of T4(hpState)) assert.equal(s7(hpState, { ...d, live: true, channels: [true, true, true] }), "");
    const hpCap = { dry: 500, cold: 500, frozen: 500 };
    assert.equal(fe(hpState, { source: 0, grade: 1, credit: false, quantities: W8(hpState, hpCap, 25) }, hpCap, hpState.time), "");
    hpState.time += 120;
    hpState.ops.phase = "open";
    hpState.ops.today = opsFreshToday(hpState.ops.day);
    const hpMenu = T4(hpState).filter((d) => d.live);
    const hpBasket = opsBuildOrderItems(opsDiningProfile(47, null), 0, 4, hpMenu, 1, detRand);
    assert(hpBasket.totalDishCount >= 2, "4p hotpot should order pot + extra dish");
    assert(hpBasket.addons.some((a) => a.name === "秘制小料" && a.qty === 4), "4p hotpot should include 4x dipping sauce");
    const hpTicket = {
      id: 7001, ch: 0, dishK: hpBasket.items[0].dishK, dishSlot: hpBasket.items[0].dishSlot,
      unitPrice: hpBasket.unitPrice, items: hpBasket.items, addons: hpBasket.addons,
      partySize: 4, orderMode: "qr", presale: false, dineMin: hotpotMin, appeal: 65, frontMask: 3, seed: 701,
    };
    const hpRes = opsSettleTicket(hpState, lot, hpTicket, hpCap);
    assert(hpRes.ok && hpRes.hasSeasoning);
    assert.equal(hpRes.text, "+" + K(hpRes.amount), "小料仍计入收入，收款只展示实收");
    assert.equal(hpState.ops.today.dineDiners, 4);
    assert.equal(hpState.ops.today.qrOrders, 1);
    assert.equal(hpState.ops.today.addonRev, 24);
    assert(hpState.ops.today.valueSum >= 4.0, "multi-dish table must not be penalized as overpriced");

    const sfState = F4(s);
    sfState.cash = 500000;
    _1(sfState).dishes = [23];
    sfState.provisions.orders = [];
    sfState.provisions.batches = [];
    for (const d of T4(sfState)) assert.equal(s7(sfState, { ...d, live: true, channels: [true, true, true] }), "");
    assert.equal(fe(sfState, { source: 0, grade: 1, credit: false, quantities: W8(sfState, hpCap, 25) }, hpCap, sfState.time), "");
    sfState.time += 120;
    sfState.ops.phase = "open";
    sfState.ops.today = opsFreshToday(sfState.ops.day);
    const sfBasket = opsBuildOrderItems(opsDiningProfile(23, null), 0, 3, T4(sfState).filter((d) => d.live), 1, detRand);
    assert(sfBasket.totalDishCount >= 3, "3p stir-fry should order 3-4 dishes, got " + sfBasket.totalDishCount);
    assert(sfBasket.addons.some((a) => a.name === "米饭" && a.qty === 3), "3p stir-fry should include 3x rice");

    // Order mode split: presale/takeout/delivery never QR; dine-in-heavy shops mostly QR with some cash counter
    const hpProf = opsDiningProfile(47, null);
    assert.equal(opsOrderMode(hpProf, 0, true, 12, true, detRand, 0.88), "presale");
    assert.equal(opsOrderMode(hpProf, 1, true, 12, false, detRand, 0.88), "takeout");
    assert.equal(opsOrderMode(hpProf, 2, true, 12, false, detRand, 0.88), "delivery");
    let qrCnt = 0, cashCnt = 0;
    for (let i = 0; i < 200; i++) {
      if (opsOrderMode(hpProf, 0, true, 12, false, detRand, 0.88) === "qr") qrCnt++;
      else cashCnt++;
    }
    assert(qrCnt > 140 && cashCnt > 5, "hotpot should be mostly QR with some counter cash guests");

    // Universal archetypes: lounge duration, broth dipping sauce, cross-category food+drink combo, and dynamic seat-scale QR
    const cafeMin = opsDineDuration(15, null, 3, () => 0.5);
    assert(cafeMin >= 40 && cafeMin <= 65, "3p dessert/lounge should dine ~45-60m, got " + cafeMin);
    const mixState = F4(s);
    mixState.cash = 500000;
    _1(mixState).dishes = [11, 0]; // 麻辣烫 + 奶茶 跨品类混卖
    for (const d of T4(mixState)) assert.equal(s7(mixState, { ...d, live: true, channels: [true, true, true] }), "");
    const mixMenu = T4(mixState).filter((d) => d.live);
    let sawBrothAddon = false, sawDrinkPair = false;
    for (let i = 0; i < 20; i++) {
      const mb = opsBuildOrderItems(opsDiningProfile(11, null), 0, 2, mixMenu, 1, detRand);
      if (mb.addons.some((a) => a.name === "麻酱小料" && a.qty === 2)) sawBrothAddon = true;
      if (mb.items.some((it) => it.dishK === 0) && mb.items.some((it) => it.dishK === 11)) sawDrinkPair = true;
    }
    assert(sawBrothAddon, "malatang/broth category should include 麻酱小料");
    assert(sawDrinkPair, "cross-category hot-food + drink shop should auto-pair drinks with meals");
    // Pure dine-in shop (even drink/quick) with >=4 seats switches to high QR rate; tiny takeout stall stays mostly counter
    const quickProf = opsDiningProfile(1, null);
    let pureDineQr = 0, tinyStallQr = 0;
    for (let i = 0; i < 200; i++) {
      if (opsOrderMode(quickProf, 0, false, 8, false, detRand, 1) === "qr") pureDineQr++;
      if (opsOrderMode(quickProf, 0, true, 2, false, detRand, 0.4) === "qr") tinyStallQr++;
    }
    assert(pureDineQr > 110 && pureDineQr > tinyStallQr * 3, "pure dine-in shop should use much higher QR rate than tiny takeout stall");

    // 3D OpsLive: 4p QR hotpot group picks 4-seat table, skips counter, settles at seat, waiter serves, eats 1.5h+
    const dineShape = { w: 8, h: 6, doors: [[4, 6]], poly: [[0, 0], [8, 0], [8, 6], [0, 6]] };
    const dinePlan = {
      pieces: [
        { id: "counter", x: 2, y: 1.5, turn: 0 },
        { id: "pass", x: 4, y: 1.5, turn: 0 },
        { id: "gear:电磁炉", x: 6, y: 1.5, turn: 0 },
        { id: "fridge", x: 0.7, y: 0.7, turn: 0 },
        { id: "rack", x: 7.3, y: 0.7, turn: 0 },
        { id: "set2", x: 2, y: 4.4, turn: 0 },
        { id: "set4", x: 5.5, y: 4.4, turn: 0 },
      ],
      zones: {},
      style: 0,
    };
    const dineFlow = l7(dineShape, dinePlan, [47], true);
    const qrState = F4(hpState);
    qrState.room.built = dinePlan;
    qrState.ops.dayCloseAt = qrState.time + 600;
    qrState.ops.today.pendingTickets = [];
    const qrTk = { ...hpTicket, id: 7002, dineMin: 95 };
    qrState.ops.today.pendingTickets.push(qrTk);
    const qrLive = new OpsLive({ s: qrState, lot, overlay: { shopScene: true }, opening: {}, drawer: {}, calc: {}, dirty: false });
    qrLive.flow = dineFlow;
    qrLive.syncCrew(qrState, dineShape, dinePlan);
    for (const c of qrLive.crew) c.on = true;
    const unsp = qrLive.spawnActors(dineShape, dinePlan, dineFlow, [{
      type: "customer", channel: 0, recipeKind: 47, partySize: 4, orderMode: "qr", dineMin: 95,
      itemCount: hpBasket.totalDishCount, hasSeasoning: true, ticket: qrTk,
    }]);
    assert.equal(unsp.length, 0);
    const grp = qrLive.actors[0];
    assert.equal(grp.qr, true);
    assert.equal(grp.serviceIndex, grp.seatIndex, "QR diner goes directly to table without counter stop");
    assert.equal(grp.party.length, 3, "4p party should hold lead + 3 companion chairs");
    assert.equal(dinePlan.pieces[grp.chair.index].id, "set4", "4p party must pick 4-seat table over 2-seat table");
    assert.equal(new Set(grp.friends.map(f=>f.delay)).size,3);
    assert.equal(new Set(grp.friends.map(f=>f.speed)).size,3);
    for(const f of grp.friends) {
      assert(opsDist(f.path[f.seatIndex],f.chair.stand)<.08);
      assert(f.chair!==grp.chair && f.chair.index===grp.chair.index);
    }
    // Second 4p group cannot overlap on the occupied 4-seat table
    const unsp2 = qrLive.spawnActors(dineShape, dinePlan, dineFlow, [{
      type: "customer", channel: 0, recipeKind: 47, partySize: 4, orderMode: "qr", dineMin: 95,
    }]);
    assert.equal(unsp2.length, 1, "second 4p group must wait when only 2-seat table remains");
    const saw = new Set();
    let maxEatWait = 0;
    for (let step = 0; step < 600 && !grp.meal; step++) {
      qrLive.moveVisitors(50);
      qrLive.runService(qrState, dinePlan, 50);
      saw.add(grp.state);
      if (grp.meal) maxEatWait = grp.wait;
    }
    assert(saw.has("qr") && saw.has("cook") && saw.has("serve"), "QR table must go qr -> cook -> serve");
    assert(grp.settled && grp.meal, "QR table should settle at seat and receive meal");
    assert(grp.friends.every(f=>f.seated));
    // 已扣料付款的普通桌即使换班后无人会做，仍能等到餐且不会重复收款。
    const balance=qrState.cash;
    qrState.team.autoPlan=false;
    for(const w of M3(qrState))w.rota.fill(0);
    qrState.ops.speed=1;
    qrState.ops.phase="open";
    qrState.ops.today.eventFired=true;
    grp.state="cook";grp.wait=0;grp.meal=false;
    for(let t=100;t<15000 && !grp.meal;t+=100) qrLive.tick(t);
    assert(grp.meal && grp.seated);
    assert.equal(qrState.cash,balance);
    assert(maxEatWait >= 95 * 1250 - 200, "hotpot meal wait should match 95 game minutes, got " + maxEatWait);
  }

  // 6. Store transfer valuation, listing, buyer reverse haggling, and sale completion
  const val = opsTransferValuation(s, lot);
  assert(val.total >= 3000);
  assert(val.depositBack >= 0 && val.depositBack <= 100000, "depositBack should be realistic RMB amount, got " + val.depositBack);
  const listing = listShopForSale(s, lot, val.total);
  assert(listing.buyers.length >= 1);
  const buyer = listing.buyers[0];
  haggleTransferBuyer(s, buyer, buyer.offer + 200);
  const cashBeforeSale = s.cash;
  const savedSkills = F4(s.venture.skills);
  Object.assign(s.venture,{service:"buffet",buffetType:"pot",diningRate:189,manualRate:true});
  assert(completeShopSale(p, buyer));
  assert.equal(s.sign, false);
  assert(!s.venture.service && !s.venture.diningRate && !s.venture.buffetType);
  assert.deepEqual(s.venture.dishes,[]);
  assert.equal(s.ops, undefined);
  assert.deepEqual(s.venture.skills, savedSkills, "learned skills preserved after transfer sale");
  assert(s.cash !== cashBeforeSale, "net transfer proceeds settled into cash");

  console.log("Phase 3A operations regression tests passed! (Day1 orders:", day1.orders, "netRev:", day1.netRev, ")");
}
