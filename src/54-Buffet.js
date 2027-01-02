// 旧档只有 service，沿用原主营和首款定价。新方案统一管理每位票价或整桌套餐价。
const buffetTypes = {
  grill: { name: "烤肉自助", main: 35, gear: "烤盘" },
  pot: { name: "火锅自助", main: 47, gear: "汤锅" },
  mixed: { name: "综合自助", main: 2, gear: "餐盘" },
};
function buffetType(s) {
  return s?.venture?.buffetType || "grill";
}
function diningRate(s) {
  const v = s.venture, k = v.dishes[0];
  return v.diningRate || v5(s).menu[D8(k,0)]?.prices?.[0] || diningPrice({ k, slot:0, service:v.service });
}
function diningSection(k) {
  if ([12,15,18,27,36,39,48,51].includes(k)) return "甜品";
  return isBarKind(k) ? "饮料" : "菜品";
}
function diningStockFactor(d) {
  if (d.service==="banquet") return 6;
  return d.service==="buffet" && diningSection(d.k)==="菜品" ? 2 : 1;
}
function buffetPicker(page) {
  const {s,p,v} = page;
  if(s.ops?.phase==="open")return p.toast("请在打烊后调整类型","warn");
  p.popup("选择自助类型", "普通餐桌自动配器具，整桌不拼客。选好后可搭配其他菜品、饮料和甜品。",
    ...Object.entries(buffetTypes).map(([key,t]) => pantryChoice(v.service==="buffet" && buffetType(s)===key,
      t.name + " · " + t.gear, () => {
        if (v.service==="buffet" && buffetType(s)===key) return page.plan();
        if (!p2(p.lot).allowed(t.main)) return p.toast("租约不允许经营该类热食","warn");
        p.popup(t.name, "切换到"+g1[t.main]+"主营，首款自动上架。可在方案里加品类，菜单里统一调价。已有装修保留，请核对设备。",
          ["确认选择",()=>p.withLoading("正在安排自助餐动线",()=>{
            const error=chooseDining(s,p.lot,"buffet",key);
            if (error) return p.toast(error,"warn");
            page.plan();
          })],["返回",()=>buffetPicker(page)]);
      })));
}
function diningAdd(page,k) {
  const {s,p,v} = page;
  if (s.ops?.phase==="open") return p.toast("请在打烊后调整品类","warn");
  if (!v.service || !p2(p.lot).allowed(k) || v.dishes.includes(k)) return;
  v.dishes.push(k);
  const d = v5(s).menu[D8(k,0)] || N8(k,0);
  s7(s,{...d, live:true, soldOut:false});
  q1(s,"选品/"+k,serviceName(v.service)+"加品 · "+g1[k],"包含在套餐内");
  page.plan();
  p.toast("首款已上架，记得核对设备、排班和备货","ok");
}
function diningExtras(page) {
  const {v,p} = page;
  const picks=[6,33,0,15,27,12,23,32,46].filter(k=>!v.dishes.includes(k)&&p2(p.lot).allowed(k));
  if (page.s.ops?.phase==="open") return p.toast("请在打烊后调整品类","warn");
  p.popup(v.service==="banquet"?"酒席加品":"自助加品", "首款自动上架。请配齐设备、人员和食材。"+(canPlanOpening(page.s)?"剪彩时按品类结算技术费。":""),
    ...picks.map(k=>[g1[k],()=>diningAdd(page,k)]),
    ["全部品类",()=>page.catalog(0)]);
}

// 酒席以本时段上架餐品组成整桌套餐。先送饮品和前菜，最后上甜品。
function banquetBasket(pool, people, discount, sold=()=>0) {
  const sections=name=>pool.filter(d=>diningSection(d.k)===name);
  const food=sections("菜品"), drinks=sections("饮料"), sweets=sections("甜品");
  if (!food.length || pool.some(d=>d.limit && sold(d)+people>d.limit)) return null;
  const courses=[];
  const batch=(name,dishes)=>{
    if (dishes.length) courses.push({name,kind:dishes[0].k,count:dishes.length,kinds:dishes.map(d=>d.k)});
  };
  batch("饮品",drinks);
  if(food.length>1) batch("前菜",food.slice(0,Math.floor(food.length/2)));
  batch("热菜",food.slice(Math.floor(food.length/2)));
  batch("甜品",sweets);
  if(courses.length===1){
    courses[0].name="首盘";
    courses.push({name:"续盘",kind:food[0].k,count:1});
  }
  const items=[...food,...drinks,...sweets].map(d=>({
    dishK:d.k,dishSlot:d.slot,name:B0(d),qty:people,unitPrice:0
  }));
  return {items,courses,unitPrice:A3(food[0].prices[0]*discount),addons:[],totalDishCount:items.length};
}

// 每位取两轮餐食，另可取饮料与甜品。入场时整桌一次备料，走动和重复取餐不再结账。
function buffetBasket(pool, people, discount, rand, sold = () => 0) {
  const items = [], rounds = [], roundKinds = [], remaining = new Map();
  for (const d of pool) remaining.set(d, d.limit ? d.limit - sold(d) : Infinity);
  for (const section of ["菜品","饮料","菜品","甜品"]) {
    const choices = pool.filter(d=>diningSection(d.k)===section);
    const picked = [];
    for (let i=0; i<people; i++) {
      const available = choices.filter(d=>remaining.get(d)>0);
      if (!available.length) break;
      const d = available[Math.floor(rand()*available.length)];
      remaining.set(d,remaining.get(d)-1);
      const entry = items.find(it=>it.dishK===d.k && it.dishSlot===d.slot);
      if (entry) entry.qty++;
      else items.push({dishK:d.k,dishSlot:d.slot,name:B0(d),qty:1,unitPrice:0});
      picked.push(d.k);
    }
    if (section==="菜品" && picked.length<people) return null;
    if (picked.length) { rounds.push(section); roundKinds.push(picked); }
  }
  const perGuest = A3(pool[0].prices[0]*discount);
  return {items, rounds, roundKinds, perGuest, unitPrice:A3(perGuest*people), addons:[], totalDishCount:items.reduce((n,it)=>n+it.qty,0)};
}

// 采用现有出餐台，按摆放顺序分区，单台旧店共享台面。额外餐台轮流分担第二轮。
function buffetStations(layout, flow) {
  return flow.stations.filter(st=>st.customer && st.stand && !st.reason && layout.pieces[st.index]?.id==="pass");
}
function buffetCounterKinds(s, count) {
  const sections = ["菜品"];
  for (const name of ["饮料","甜品"])
    if (s.venture.dishes.some(k=>diningSection(k)===name)) sections.push(name);
  return Array.from({length:count},(_,i)=>sections[i%sections.length]);
}
function buffetCounterOptions(s, stations, section) {
  const labels = buffetCounterKinds(s,stations.length);
  const match = stations.filter((st,i)=>labels[i]===section);
  return match.length ? match : stations;
}
// 沿可达网格建立往返。保留原座位及最终返程，队员在桌旁等候。
function buffetReturnTrip(a, flow, s) {
  const route = opsRouteTree(null,flow.customerGrid,a.chair.stand);
  const section=a.rounds[a.round];
  const stations=buffetCounterOptions(s,a.counters,section);
  const ordered=stations.filter(st=>st!==a.pickup).concat(stations.filter(st=>st===a.pickup));
  for (const counter of ordered) {
    const back=route?.from(counter.customer);
    if (!back) continue;
    const outward=walkPath(flow.customerGrid,back.slice().reverse(),a.id+a.round);
    const exit=a.path.slice(a.seatIndex+1);
    const indoors=a.insideEnd-a.seatIndex;
    const inward=walkPath(flow.customerGrid,back,a.id+a.round+1);
    a.path=[...outward,...inward.slice(1),...exit];
    a.seg=0;
    a.insideStart=0;
    a.serviceIndex=0;
    a.pickupIndex=outward.length-1;
    a.seatIndex=a.pickupIndex+inward.length-1;
    a.insideEnd=a.seatIndex+indoors;
    a.pickup=counter;
    a.seated=false;
    a.meal=false;
    a.state="selfPickup";
    a.refilling=true;
    return true;
  }
  return false;
}
