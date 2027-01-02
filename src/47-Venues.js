// 铺位仍使用原路网的 networkId。旧街区不改门牌顺序和合同面积。
const largeMinArea = 120;
const mallUnits = [0,1,2,3,4,5,6,7,8,9,10,11,12,13,175,176,177,178,245,246,307,105,106,107,108,109,110,111,225,226,227,228];
const mallWing = ["名品与展车","设计师时装","生活与科技","云端宴飨"];
// 01–08 沿用餐饮租约编号，09–32 是商场自持的主力店和零售专柜。
const mallRestaurants=[
  ["澜庭法餐","松岚板前","云座牛排","白鹭粤府","琉璃花厨","金箔怀石","栖岸海鲜","朗月意餐"],
  ["锦棠官府菜","澄怀淮扬","南阁花胶鸡","御前寿司","兰亭私宴","岚海西餐","壹席炭烧","雁湖江鲜"],
  ["琥珀和牛","金陵宴","山海铁板烧","望潮蟹宴","沐云泰餐","春山精进","翡翠潮宴","璞石炉端烧"],
  ["星河宴会厅","云巅粤宴","天际法餐","臻品海鲜","庭院会席","玺宴烤鸭","暮光牛排","御景私房菜"]
];
// 商场竞品仅用正餐品类估算出餐能力。实际消费抽样和盈亏另按高端餐饮客单计算。
const mallDiningKinds=new Map(mallRestaurants.flat().map(name=>[name,
  /和牛|炭烧|铁板|牛排|烤鸭|炉端/.test(name)?35:/海鲜|江鲜|蟹宴|寿司|板前|怀石/.test(name)?50:
  /花胶|粤|潮宴/.test(name)?47:38]));
function mallCoverPrice(u){
  const base=/板前|怀石|和牛|会席|法餐/.test(u.name)?328:/海鲜|蟹宴|宴会厅|牛排|私宴/.test(u.name)?268:168;
  return base+(u.networkId*13%6)*10;
}
const mallRetailNames=[
  [
    ["market","蔚蓝精品超市"],["car","星驰展车","云翼展厅","峰境座驾"],
    ["lux","珀金珠宝","岚珂皮具","铂悦腕表","星钻世家","白金工坊","缇洛箱包","曜时名表","朗诗珠宝","琥珀金饰","芙洛香水"],
    ["fashion","鎏金高定","绮罗礼服","柏绅男装","织梦女装","北境皮草","曼影丝巾"],
    ["beauty","珊瑚美妆","月桂香氛","初雪护肤","绯色彩妆"]
  ],[
    ["fashion","云帛时装","序章女装","法绒大衣","素野棉麻","风雅旗袍","花间织造","青屿男装","棱角西装","垂云丝绸","灰度设计","流光婚纱","罗曼童装","丘原户外","巡风运动","曦光瑜伽","白鹿鞋履","行山皮鞋","雾岛牛仔"],
    ["lux","蔷薇皮包","浮光眼镜","镜湖珍珠","时光首饰"],["beauty","香榭美妆","青木香室"]
  ],[
    ["life","森屿家居"],["tech","光年数码","极光影像","云上手机","浪潮音响","深空智能","星尘电竞","澄空相机","墨点平板"],
    ["life","山谷书屋","海岸花艺","拾光唱片","漫游玩具","云朵亲子","原木家具","梦境寝具","晴日家纺","白瓷器物","画境艺廊","纸上文具","星野露营","光合绿植","造物空间","艺境灯饰"]
  ],[
    ["life","天幕影城","云端剧场","蓝调琴行","拾音音乐","飞鸟健身","星轨保龄","锋芒击剑","穹顶球馆","长风攀岩","时空乐园","银河电玩","云顶书廊","山海茶器","初见花房","晴空摄影","青禾陶艺","浮生画室","弦月舞社"],
    ["lux","瑰宝玉器","臻藏名酒","恒星腕表","金玉珠宝"],["beauty","山泉水疗","香氛会所"]
  ]
];
const mallSectors={
  car:["汽车展厅","试驾预约与新车展示","周末午后家庭客较多"],
  market:["大型商超","进口食材、酒水与生鲜","傍晚采购客会经过周边店铺"],
  lux:["奢侈精品","精品专柜与预约鉴赏","午后逛店，晚餐时段适合接待"],
  fashion:["时装服饰","新品试穿与个人搭配","午后逛街客多，常结伴用餐"],
  beauty:["美妆护理","个性化护理与香氛体验","午后到店较集中"],
  tech:["科技数码","设备体验与新品展示","午后体验客较多"],
  life:["生活休闲","文化、家居与休闲体验","周末与晚间客流较集中"]
};
function mallRetail(floor){
  const plans=mallPlanUnits(floor);
  return mallRetailNames[floor-1].flatMap(([sector,...names])=>names.map(name=>({sector,name}))).map(({sector,name},i)=>{
    const room=i+9,code=floor*100+room,plan=plans[room-1];
    const area=Math.round(mallPolyArea(plan.poly)*mallAreaScale);
    const u={mall:true,retail:true,sector,floor,room,title:"星港汇 "+code+" 室",name,area};
    return {u,state:"营业",area:String(area),code};
  });
}
function mallPolyArea(poly){
  return Math.abs(poly.reduce((sum,[x,y],i)=>{
    const [a,b]=poly[(i+1)%poly.length];return sum+x*b-y*a;
  },0))/2;
}
function mallPosition(x,y){
  const a=.26917,c=Math.cos(a),s=Math.sin(a);
  return [543+x*c-y*s,422+x*s+y*c];
}
const doubleUnits = {8:[1,36,105,181],9:[1,33,103,179],10:[1,42,99,175],11:[1,45,102,165],12:[46,51,66,123]};
function mallSite(){return [532,449];}
function mallWorldPoint(x,y){
  const [cx,cy]=mallSite(),c=Math.cos(mallAngle),s=Math.sin(mallAngle);
  return [cx+((x-180)*c-(y-235)*s)*mallMetres,cy+((y-235)*c+(x-180)*s)*mallMetres];
}
// 以原地块边界和地图边界为两端，沿射线等比例重排中间的街区。
// 地图外框保持 1000×1000，原有路口、门牌和步行节点的索引均不变。
function mallDistrictProjection(){
  const [ox,oy]=mallPosition(19.5,-19),[cx,cy]=mallSite();
  const c=Math.cos(.26917),s=Math.sin(.26917);
  const oldW=176,oldH=360*470*.183*.18*4/oldW;
  const sx=470*mallMetres/oldW,sy=360*mallMetres/oldH;
  return ([x,y])=>{
    const dx=x-ox,dy=y-oy,u=dx*c+dy*s,v=dy*c-dx*s;
    const inner=Math.max(1,2*Math.abs(u)/oldW,2*Math.abs(v)/oldH);
    const outer=Math.max(dx/(1000-ox),-dx/ox,dy/(1000-oy),-dy/oy);
    const weight=(1-outer)/(inner-outer);
    return [x+weight*((cx-ox)*inner+(sx-1)*u*c-(sy-1)*v*s),
            y+weight*((cy-oy)*inner+(sx-1)*u*s+(sy-1)*v*c)];
  };
}
function mallPlan() {
  const plan = basePlans[2];
  // 会展城单独调整东侧艺术馆、办公楼与建筑标签，旧镜湖新区及路网索引保持原样。
  const houses=plan.houses.slice(),units=plan.units.slice();
  // 只复制本图的节点和边，沿会展路人行道接回原路网，门口编号不变。
  const net={...plan.net,points:plan.net.points.slice(),edges:plan.net.edges.slice()};
  const streetNodes=new Set();
  for(const [a,b,type] of net.edges)if(type===-1){streetNodes.add(a);streetNodes.add(b);}
  const pavement=net.points.map((pt,n)=>({pt,n})).filter(({pt:[px,py],n})=>{
    const dx=px-543,dy=py-422,a=.26917;
    const u=dx*Math.cos(a)+dy*Math.sin(a);
    return u>141&&u<153&&streetNodes.has(n);
  });
  for(const [i,id] of [207,208,209,210,2,1,0].entries()){
    const x=112,y=-85+i*19;
    const ring=[[0,0],[23,0],[23,16],[6,16],[6,13],[0,13]].map(([u,v])=>mallPosition(x+u,y+v));
    houses[id]=[houses[id][0],ring];
    const entry=units[id].slice();
    [entry[2],entry[3]]=mallPosition(x+12,y+8);
    units[id]=entry;
    const door=net.doors[id],turn=door+1;
    net.points[door]=mallPosition(x+23,y+8);
    const target=mallPosition(146,y+8);
    const dist=({pt})=>Math.hypot(pt[0]-target[0],pt[1]-target[1]);
    const road=pavement.reduce((a,b)=>dist(a)<dist(b)?a:b);
    net.points[turn]=mallPosition(138,y+8);
    const link=net.edges.findIndex(([a,b])=>(a===turn&&b!==door)||(b===turn&&a!==door));
    net.edges[link]=[turn,road.n,0];
  }
  const project=mallDistrictProjection();
  // 长路跨越扩建边界时加折点，与路边的步行网保持一致。
  const avenue=([name,width,path])=>{
    const line=[project(path[0])];
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1],dx=path[i][0]-x,dy=path[i][1]-y;
      const count=Math.ceil(Math.hypot(dx,dy)/12);
      for(let j=1;j<=count;j++)line.push(project([x+dx*j/count,y+dy*j/count]));
    }
    return [name,width*.74,line];
  };
  const estates={};
  for(const [name,e] of Object.entries(plan.estates)){
    estates[name]={...e,ring:e.ring.map(project),walk:e.walk.map(project),center:project(e.center),
      gates:e.gates.map(([x,y,a,label,road,w,u,v])=>[...project([x,y]),a,label,road,w,...project([u,v])])};
  }
  net.points=net.points.map(project);
  // 旧艺术馆的内部步道及侧巷绕行新外墙，入口仍连接原来的街道节点。
  const perimeter=[
    [1756,28,477],[1757,38,-6],[1758,-4,36],[1759,132,-3],[1760,88,-3],[1761,36,-3],
    [1779,270,-3],[1770,316,-3],[1771,362,43],
    [2713,362,106],[2714,362,116],[2715,362,125],[2716,362,131],
    [2717,361,138],[2718,363,418],[2720,361,105],[2721,364,243]
  ];
  for(const [id,x,y] of perimeter)net.points[id]=mallWorldPoint(x,y);
  for(const [start,end,x,y] of [[1756,1758,-4,438],[1020,1021,-8,31]]){
    const bend=net.points.push(mallWorldPoint(x,y))-1;
    const link=net.edges.findIndex(([a,b])=>a===start&&b===end);
    const owner=net.edges[link][2];
    net.edges[link]=[start,bend,owner];
    net.edges.push([bend,end,owner]);
  }
  const blocks=houses.map(([type,ring])=>[type,ring.map(project)]);
  // 重新贴合东侧七栋楼的门与外墙。
  for(const id of [207,208,209,210,2,1,0]){
    const [,a,b]=blocks[id][1];
    net.points[net.doors[id]]=a.map((v,j)=>(v+b[j])/2);
  }
  return {...plan,project,net,estates,houses:blocks,
    units:units.map(([group,no,x,y,...rest])=>[group,no,...project([x,y]),...rest]),
    avenues:plan.avenues.map(avenue),trees:plan.trees.map(project),
    water:plan.water.map(r=>r.map(project)),parks:plan.parks.map(r=>r.map(project)),
    patches:plan.patches.map(([type,r])=>[type,r.map(project)]),campus:plan.campus.map(r=>r.map(project)),
    title:"星港会展城", tag:"湖畔会展中心与星港汇",
    places:[["星港汇商场","retail",...mallSite()], ...plan.places.map(([n,k,x,y])=>[n,k,...project([x,y])])],
    attendance:{...plan.attendance, "星港汇商场":18600, "会展中心":9300}};
}
function venueSpec(map, id, area) {
  const pos = map === 12 ? mallUnits.indexOf(id) : -1;
  if (pos >= 0) return {mall:true, floor:1 + Math.floor(pos / 8), room:pos%8+1};
  if (!doubleUnits[map]) return null;
  if (area >= 180 && doubleUnits[map].includes(id)) return {duplex:true, floor:1};
  if ([3,14,24,38,70,84,97,159].includes(id)) return {floor:2};
  if (area >= largeMinArea) return {floor:1};
}
function prepareVenues(strips, map, seed) {
  if (!doubleUnits[map]) return;
  const large = new Set();
  for (const strip of strips) for (const unit of strip.shops) {
    const id = unit.networkId;
    if (doubleUnits[map].includes(id)) unit.area *= 2;
    const spec = venueSpec(map,id,unit.area) || (e2(seed,id,unit.area,map).floor===2?{floor:2}:null);
    if (!spec) continue;
    Object.assign(unit,spec);
    if (spec.mall) {
      const {floor,room} = spec;
      const w = room === 1 ? 15 : room === 5 ? 12 : 6 + ((room + floor) % 4);
      const depth = room === 1 ? 14 : room === 5 ? 12 : 8 + ((room * 3 + floor) % 5);
      unit.shape = [[0,0],[w,0],[w,depth],[0,depth]];
      unit.doors = [[w/2,0]];
      unit.width = w; unit.depth = depth; unit.area = w*depth;
      unit.title = "星港汇 " + (floor * 100 + room) + " 室";
      unit.kind = "商场内铺";
      [unit.x,unit.y]=mallWorldPoint(...mallPlanUnits(floor)[room-1].label);
      unit.vacant = room === 1 || room === 2 + (seed + floor) % 6;
      unit.name = mallRestaurants[floor-1][room-1];
    } else {
      unit.kind = spec.duplex ? "双层整租" : spec.floor === 2 ? "二楼单铺" : "一层大铺";
      unit.title += spec.duplex ? " · 1–2层" : spec.floor === 2 ? " · 2楼" : " · 大铺";
      if (spec.duplex || spec.floor === 2 && (id === 3 || id === 14 || id === 70) ||
          unit.area >= largeMinArea && large.size < 3) unit.vacant = true;
      if (!spec.duplex && unit.area >= largeMinArea) large.add(id);
    }
  }
}
// 按门到门的走廊长度计算距离。四条横廊由两侧内街相接，跨层从扶梯换层。
const mallRouteCache=new Map();
function mallWalkDistance(a,b){
  const key=[a.floor,a.room,b.floor,b.room].join("/");
  if(mallRouteCache.has(key))return mallRouteCache.get(key);
  const door=u=>mallPlanUnits(u.floor)[u.room-1].door;
  const point=(u,x)=>{
    const [px,py,v]=door(u);
    if(v&&(px<180)!==(x<180))return [x,py,Infinity];
    const lane=v?py:[101,369].reduce((r,s)=>Math.abs(s-py)<Math.abs(r-py)?s:r);
    return [x,lane,Math.abs(px-x)*mallMetres+Math.abs(py-lane)*mallMetres];
  };
  let best=Infinity;
  for(const x of [76,284])for(const y of [76,284]){
    const [,ay,ad]=point(a,x),[,by,bd]=point(b,y);
    const via=h=>ad+bd+(mallMetres*(Math.abs(ay-h)+Math.abs(by-h)))+mallMetres*Math.abs(x-y);
    if(a.floor!==b.floor)best=Math.min(best,via(235)+32*Math.abs(a.floor-b.floor)+(x===y?34:0));
    else if(x===y)best=Math.min(best,ad+bd+mallMetres*Math.abs(ay-by));
    else for(const h of [101,184,285,369])best=Math.min(best,via(h));
  }
  const [ax,ay,av]=door(a),[bx,by,bv]=door(b);
  if(a.floor===b.floor&&!av&&!bv&&Math.abs(ay-by)<30)
    best=Math.min(best,mallMetres*Math.abs(ax-bx)+mallMetres*Math.abs(ay-by));
  mallRouteCache.set(key,best);
  return best;
}
const mallDrawCache=new Map();
function mallFootfall(t,h,workday){
  const floor=t.floor,room=t.room??t.shop?.room??venueSpec(12,t.networkId,0)?.room;
  if(!room)return 1;
  const key=floor*100+room;
  const reach=160; // 同步扩展商场引流半径，保留原内街邻铺的覆盖范围。
  if(!mallDrawCache.has(key)){
    const attractions=mallRetail(floor).map(({u})=>({
      sector:u.sector,d:mallWalkDistance({floor,room},u)
    })).filter(item=>item.d<reach);
    mallDrawCache.set(key,attractions);
  }
  let gain=0;
  for(const {sector,d} of mallDrawCache.get(key)){
    const peak=sector==="market"?h>=16&&h<21:sector==="car"?!workday&&h>=12&&h<18:
      sector==="life"?(!workday||h>=17):h>=13&&h<18;
    const boost=sector==="market"?.25:sector==="car"?.14:.07;
    gain+=boost*(1-d/reach)*(peak?1:.32);
  }
  return 1+Math.min(.36,gain);
}
function venueFlow(t, n, flow) {
  if (!t.mall && t.floor !== 2) return flow;
  const h = (n%1440)/60;
  const open = h >= 10 && h < 22;
  const peak = h >= 11 && h < 14 || h >= 17 && h < 20.5;
  const rate = t.mall ? (open ? (peak ? 1.85 : 1.12) * (x2(n).workday ? 1 : 1.48) *
      [1,1,0.92,0.84,0.69][t.floor]*mallFootfall(t,h,x2(n).workday) : 0) : 0.61;
  const adjusted = {...flow, g:flow.g.map(v=>v*rate)};
  for (const key of ["school","home","shopping","total","out","ret","pass","enter","exit","wait","metro","activityTrips"])
    if (typeof flow[key] === "number") adjusted[key] *= rate;
  return adjusted;
}

// 保持商场门牌和市场记录一一对应。切换楼层、查看室内或回到地图时刷新招租状态。
function mallTenants(p,floor){
  const lots=new Map(p.all.filter(l=>l.mall).map(l=>[l.shop.networkId,l]));
  return p.cityData.strips.flatMap(strip=>strip.shops.filter(u=>u.mall&&u.floor===floor).map(u=>{
    const lot=lots.get(u.networkId),sale=p.s.market?.shops[u.networkId]?.sale;
    const mine=p.s.sign&&p.lot.shop.networkId===u.networkId;
    const free=lot&&u.vacant&&!mine&&p.s.leases[lot.id]?.patience!==0;
    const state=mine?"我的店":u.preparing?"筹备中":sale?"转让":free?"招租":u.vacant?"已租":"营业";
    const area=free&&!p.s.leases[lot.id]?.checked ? "约"+p2(lot).advert : String(u.area);
    return {u,lot,strip,sale,state,area,code:floor*100+u.room};
  })).concat(p.cityData.retail?.[floor-1]??mallRetail(floor)).sort((a,b)=>a.code-b.code);
}
function mallNearest(p,floor,room){
  const distance=info=>mallWalkDistance({floor,room},info.u);
  return mallTenants(p,floor).filter(info=>info.state==="招租").sort((a,b)=>distance(a)-distance(b))[0];
}
function openMall(p,floor,view){
  const current=!floor&&!p.walk.active&&p.card&&p.lot?.shop?.mall?p.lot.shop:null;
  view??={floor:floor??current?.floor??1,scale:1,dx:0,dy:0,room:current?.room??0,filter:""};
  const repaint=()=>{p.dirty=true;};
  const pan=(x,y)=>{
    view.dx+=x;view.dy+=y;
    mallProjection(view,p.H);repaint();return true;
  };
  const zoom=(factor,x,y)=>{
    const old=mallProjection(view,p.H);
    const scale=t4(view.scale*factor,1,5);
    const ratio=scale/view.scale;
    view.scale=scale;
    pan(((x??old.cx)-old.cx)*(1-ratio),((y??old.cy)-old.cy)*(1-ratio));
  };
  const change=n=>{view.floor=n;view.room=0;repaint();};
  const back=()=>openMall(p,view.floor,view);
  function visit(info,action){
    const {u,lot,strip,state}=info;
    if(u.retail){
      const nearest=mallNearest(p,view.floor,u.room);
      if(!nearest)return p.toast("本层目前没有可租的餐饮铺位");
      view.room=nearest.u.room;view.filter="";
      const cam=mallProjection(view,p.H),xy=cam.pixel(mallPlanUnits(view.floor)[view.room-1].label);
      pan(cam.cx-xy[0]-view.dx,cam.cy-xy[1]-view.dy);return;
    }
    if(p.walk.active){p.close();return p.walk.shop(strip,u);}
    if(state==="我的店")return p.workshop.open();
    if(action==="inside")return seeInside(p,lot,back);
    if(state==="转让"&&!p.s.sign&&action==="owner")return p.owner(u.networkId,back);
    if(state==="招租"){
      p.locate(lot);
      if(action==="landlord"&&!p.s.sign&&p.lot.shop.networkId===u.networkId)p.landlord();
      return;
    }
    if(state==="已租")return p.toast("这间铺位暂不接受洽谈");
    p.competitor(strip,u);
  }
  function select(info){
    if(p.walk.active&&!info.u.retail)return visit(info);
    if(view.room===info.u.room)return visit(info);
    view.room=info.u.room;
    view.filter="";
    repaint();
  }
  p.show("","");
  p.scrollHook=pan;
  p.planZoom=zoom;
  p.overlay=()=>{
    p.hits=[];
    drawMallMap(p,view,mallTenants(p,view.floor),{select,visit,change,zoom,back:p.close,
      reset:()=>{Object.assign(view,{scale:1,dx:0,dy:0});repaint();},
      clear:()=>{view.room=0;repaint();},
      filter:key=>{view.room=0;view.filter=view.filter===key?"":key;repaint();}});
  };
  p.overlay.mallMap=true;
}

function serviceName(mode){return mode==="buffet"?"自助餐":mode==="banquet"?"酒席":"普通经营";}
function diningRule(mode){return mode==="buffet"?"统一票价 · 分区取餐 · 可多次往返":"按桌收费 · 按桌型迎客 · 分批上菜";}
function servicePortions(mode){return mode==="buffet"?2:mode==="banquet"?6:1;}
function diningPrice(d){return Math.round(menuDefaultPrice(d.k,d.slot)*servicePortions(d.service));}
function serviceDish(d,mode){
  if(!mode&&!d.service)return d;
  const item={...d,service:mode,channels:mode?[true,false,false]:[true,true,true]};
  if(d.service!==mode){
    const price=diningPrice(item);
    item.prices=[price,price,price+Math.max(2,Math.round(price*.12))];
  }
  return item;
}
function clearDining(v,s){
  if(!v.service)return;
  for(const key of Object.keys(v5(s).menu)){
    const item=v5(s).menu[key];
    if(item?.service)v5(s).menu[key]=serviceDish(item);
  }
  delete v.service;
  delete v.diningRate;
  delete v.manualRate;
  delete v.buffetType;
}
function diningSeats(mode,layout,flow){
  const valid=flow.stations.filter(st=>st.seat&&!st.reason&&st.stand);
  if(!mode)return valid;
  if(mode==="buffet")return valid.filter(st=>st.table);
  const counts=new Map();
  for(const st of valid)if(st.table){
    const key=st.table.join(",");
    counts.set(key,(counts.get(key)||0)+1);
  }
  return valid.filter(st=>st.table && counts.get(st.table.join(","))>=2);
}
function checkDining(s,lot,layout,flow){
  const mode=s.venture?.service;
  if(!mode)return "";
  if(lot.area<largeMinArea)return "自助餐与酒席需要至少 120㎡";
  const main=mode==="buffet" ? buffetTypes[buffetType(s)].main : 38;
  if(s.venture.active || s.venture.dishes[0]!==main || s.venture.dishes.some(k=>!p2(lot).allowed(k)))
    return "请在选品里核对大店方案";
  if(!layout||!flow)return "";
  const ids=diningSeats(mode,layout,flow).map(st=>layout.pieces[st.index].id);
  if(mode==="buffet"){
    if(!buffetStations(layout,flow).length)return "请留出可供顾客自取的出餐台";
    if(!ids.length)return "请布置可入座的自助餐桌椅";
  }else if(!ids.length)return "请布置至少一张有两席可用的餐桌或包厢";
  return "";
}
function diningDraft(lot,mode,style=0,type="grill"){
  const dishes=[mode==="buffet"?buffetTypes[type].main:38];
  const plan=autoShopLayout({venture:{dishes,service:mode,buffetType:type}},lot,dishes,style);
  return plan || {...originalDiningDraft(lot,mode,type),style};
}
// 旧存档的空白大店预设只用于识别未手改的布局与特殊铺形兜底。
function originalDiningDraft(lot,mode,type="grill"){
  const shape=T3(lot),plan=I8(),k=mode==="buffet"?buffetTypes[type].main:38;
  const table=type==="grill"?"setGrill":"set4";
  const width=shape.stair?.w||shape.w;
  function add(id,x,y,turn=0){
    const pc={id,x,y,turn};
    if(L5(shape,plan,pc))return false;
    plan.pieces.push(pc);return true;
  }
  const tools=P4([k]).slice(2);
  tools.forEach((id,i)=>add(id,.85+i*1.38,.56));
  add("counter",1.4,2.65);
  add("pass",3.35,2.65);
  const xs=shape.stair?[0,shape.stair.x]:[0];
  for(const start of xs){
    const dx=mode==="buffet"?3.1:3.95,dy=mode==="buffet"?3.35:4.1;
    const count=Math.max(1,Math.floor(width/dx));
    for(let y=start?2.2:Math.min(5.55,shape.h-2.1);y<=shape.h-1.9;y+=dy){
      for(let i=0;i<count;i++){
        const id=mode==="buffet"?table:(i===count-1&&(!shape.stair||start)?"setPrivate":"setHall");
        add(id,start+width*(i+.5)/count,y);
      }
    }
  }
  // 窄面宽或削角铺可能只容得下一排桌子，补齐缺失桌型时仍按真实轮廓查碰撞。
  const must=mode==="buffet"?[table]:["setHall","setPrivate"];
  for(const id of must){
    if(plan.pieces.some(pc=>pc.id===id))continue;
    const replace=plan.pieces.filter(pc=>specialTables.includes(pc.id)||isDiningRoom(pc.id));
    if(replace.length>1){
      for(const pc of replace){
        const idx=plan.pieces.indexOf(pc);
        if(!L5(shape,plan,{...pc,id},idx)){pc.id=id;break;}
      }
    }
    if(plan.pieces.some(pc=>pc.id===id))continue;
    search:for(let y=shape.h-1.65;y>1.6;y-=.35)
      for(let x=1.7;x<shape.w-1.55;x+=.35)if(add(id,x,y))break search;
  }
  return plan;
}
function chooseDining(s,lot,mode,type="grill"){
  const v=_1(s);
  const betweenDays=v.service==="buffet" && mode==="buffet" && s.ops?.phase==="prep";
  if(!s.sign||(!canPlanOpening(s)&&!betweenDays)||s.done)return "请在开业前选择经营模式";
  if(v.active)return "加盟店需遵循品牌经营方案";
  if(mode&&lot.area<largeMinArea)return "总面积满 120㎡ 才能开大店";
  const k=mode==="buffet"?buffetTypes[type]?.main:38;
  if(k===undefined)return "请先选择自助类型";
  if(mode&&!p2(lot).allowed(k))return "该租约不允许此类热食";
  const previous=v.service, oldType=buffetType(s), currentRate=previous==="buffet"?diningRate(s):0, extras=previous==="buffet" ? v.dishes.slice(1).filter(id=>id!==k) : [];
  const manual=v.manualRate;
  clearDining(v,s);
  if(!mode)return "";
  v.service=mode;
  v.manualRate=!!(currentRate && manual!==false);
  v.dishes=mode==="buffet"?[k,...extras]:[k];
  if(mode==="buffet")v.buffetType=type;
  v.diningRate=mode==="buffet" && currentRate || diningPrice({k,slot:0,service:mode});
  j0(s);
  q1(s,"选品/"+k,"经营"+serviceName(mode),diningRule(mode));
  const first=serviceDish(v5(s).menu[D8(k,0)]??N8(k,0),mode);
  s7(s,{...first,live:true,soldOut:false});
  const room=h3(s,lot);
  if(!room.built && !h5(s)){
    const {style,pieces,zones}=room.draft;
    const unzoned=!Object.keys(zones).length;
    const untouched=previous && (unzoned
      ? JSON.stringify(pieces)===JSON.stringify(originalDiningDraft(lot,previous).pieces)
      : JSON.stringify(room.draft)===JSON.stringify(diningDraft(lot,previous,style,oldType)));
    if((!pieces.length && unzoned) || untouched) room.draft=diningDraft(lot,mode,style,type);
  }
  return "";
}
function largeDiningPage(page){
  const {s,p,v}=page,lot=p.lot;
  page.grid(offset=>{
    page.top("餐饮选品",p.workshop.open);
    page.tabs(15,82,402,44,["饮品甜品","早餐轻食","主食快餐","大店模式"],3,k=>k===3?null:page.catalog(k));
    page.viewport(136,page.base-8,495,offset,top=>{
      page.box(15,top,402,49,12,"#ffe6be","#e4bf87");
      page.text(lot.area+"㎡  ·  "+(lot.area<120?"面积不足，需满 120㎡":"大铺自营")+"  ·  当前"+serviceName(v.service),30,top+25,15,X,"left",true,370);
      ["buffet","banquet"].forEach((mode,i)=>{
        const y=top+60+i*190,active=v.service===mode,ok=lot.area>=120&&!v.active;
        page.box(15,y,402,180,15,i?"#fff0e5":"#eaf4e9",i?"#daa380":"#95b99f");
        page.text(serviceName(mode),30,y+28,21,i?"#a34c38":"#276653","left",true);
        page.text(diningRule(mode),30,y+60,15,X,"left",true);
        page.text(i?"普通桌或包厢均可，整桌用餐不拼客。":"烤肉、火锅、综合自助 · 普通桌自动配器具。",30,y+89,14,q);
        page.text(i?"自选菜品、饮料和甜品，按桌收套餐价。":"可配饮料甜品，按位收费，仅限堂食。",30,y+113,14,q);
        page.text(i?(active?"套餐价 ":"起售价 ")+K(active?diningRate(s):diningPrice({k:38,slot:0,service:mode}))+"/桌":active?buffetTypes[buffetType(s)].name:"选择类型后可定价",30,y+150,15,X,"left",true);
        page.button(232,y+130,170,40,active?(i?"查看方案":"切换自助类型"):!ok?v.active?"加盟限制":"需 120㎡":"选择"+serviceName(mode),()=>{
          if(!i && ok)return buffetPicker(page);
          if(active)return page.plan();
          if(!p2(lot).allowed(i?38:35))return p.toast("租约不允许经营该类热食");
          if(!ok)return p.toast(v.active?"加盟店需遵循品牌方案":"请签下至少 120㎡ 的大铺");
          p.popup("经营"+serviceName(mode),"切换为酒席会替换现有选品。首款菜品自动上架，可在方案里加菜、饮料和甜品。空白装修会生成可编辑的草图，已有布置会保留，请自行调整。",["确认选择",()=>p.withLoading("正在安排厨房与堂食动线",()=>{
            const err=chooseDining(s,lot,mode);if(err)return p.toast(err);
            page.plan();
          })],["再看看",()=>largeDiningPage(page)]);
        },active||!ok?"#947c6c":D,"white");
      });
      if(v.service)page.button(15,top+443,402,42,"切回普通经营 · 恢复单份定价",()=>{
        const err=chooseDining(s,lot);if(err)return p.toast(err);page.plan();
      },"white",X);
    });
    page.footer("返回店内",p.workshop.open,"查看我的方案",page.plan);
  });
}

// 商场和二楼单铺共用架空连廊，镜头缩放时地砖、栏杆与店门保持同一比例。
function venueGallery(g,cam,shape,district){
  const {pixel,m,rect:r,world}=cam,{poly,line,rect,dot}=shopArt(g);
  const p=(x,y,z=-.24)=>pixel([x,y],z);
  const color=district.mall?"#f2e4d1":"#dfdfd6";
  rect(r.left,r.top,r.width,r.height,color);
  const corners=[r.left,r.left+r.width].flatMap(x=>[r.top,r.top+r.height].map(y=>world(x,y,-.24)));
  const x0=Math.floor(Math.min(...corners.map(c=>c[0])))-2,x1=Math.ceil(Math.max(...corners.map(c=>c[0])))+2;
  const y0=Math.floor(Math.min(...corners.map(c=>c[1])))-2,y1=Math.ceil(Math.max(...corners.map(c=>c[1])))+2;
  for(let i=x0;i<x1;i++)line([p(i,y0),p(i,y1)],"#b593763e",.65);
  for(let i=y0;i<y1;i++)line([p(x0,i),p(x1,i)],"#b593763e",.65);
  for(const y of [-2,shape.h+2.4]){
    poly([p(x0,y),p(x1,y),p(x1,y+.48),p(x0,y+.48)],"#b9895775");
    for(let i=x0;i<x1;i+=1)poly([p(i,y+.24),p(i+.24,y),p(i+.48,y+.24),p(i+.24,y+.48)],"#f9ecd5");
  }
  const rail=shape.h+3.6;
  poly([p(x0,rail),p(x1,rail),p(x1,y1+rail+10),p(x0,y1+rail+10)],district.mall?"#b6d4cd":"#bbd6e5");
  for(let x=x0;x<x1;x++){
    line([p(x,rail),p(x,rail,.68)],"#678783",Math.max(1,.05*m));
    if(x%5===0){
      const [a,b]=p(x,rail-.55);
      dot(a,b,.4*m,"#8d6551",.22*m);
      for(const sign of [-1,0,1])dot(a+sign*.22*m,b-(sign ? 0.34 : 0.52)*m,.24*m,sign<0?"#71a46a":sign?"#45836a":"#98bc57",.31*m);
    }
  }
  line([p(x0,rail,.68),p(x1,rail,.68)],"#ab7042",.09*m);
  if(district.mall){
    for(let x=Math.floor(x0/5)*5;x<x1;x+=5){
      const top=-3.1;
      poly([p(x,top),p(x+4.9,top),p(x+4.9,top,1.8),p(x,top,1.8)],"#91b4b2","#88634f");
      for(let i=0;i<5;i++)line([p(x+i,top),p(x+i,top,1.8)],"#fff1ce",.07*m);
      poly([p(x,top,1.8),p(x+4.9,top,1.8),p(x+4.9,top,2.5),p(x,top,2.5)],x%2?"#b6543e":"#397a72");
      for(let i=0;i<8;i++)dot(...p(x+.35+i*.6,top,2.18),.07*m,"#ffe8ab");
    }
  }
  if(cam.c<0)return;
  const [a,b]=p(shape.w/2,shape.h+2.65);
  const label=district.mall?"星港汇  "+district.floor+"F  ·  "+mallWing[district.floor-1]:"2F  ·  二楼连廊";
  rect(a-69,b-11,138,22,"#6d4b39ea",8);
  g.save();g.font="bold 12px sans-serif";g.textAlign="center";g.fillStyle="#fff4d8";g.fillText(label,a,b+4);g.restore();
}
