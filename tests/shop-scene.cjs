const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const source = fs
  .readFileSync(path.join(__dirname, "../cocos/assets/scripts/Play.ts"), "utf8")
  .split("export { Play };")[0];
const sample = JSON.parse(fs.readFileSync(path.join(__dirname, "room-sample.json"), "utf8"));
new Function("assert", "sample", source + "\n(" + test.toString() + ")()")(assert, sample);
function test() {
  assert.deepEqual(playableMaps.map(m=>m.id),[0,8,9,10,11,12]);
  let count = 0,
    extra = 0;
  for (const map of o5) {
    const cityData = i4(0, [], {}, map.id),
      lots = cityData.lots;
    assert(lots.length);
    if(map.id===12){
      const site=mallSite(),ground=mallStreetProjection(site,1);
      const footprintArea=mallPolyArea(ground.outline);
      assert(footprintArea>=1000*1000/6);
      assert(Math.abs(footprintArea-mallPolyArea(mallShell)*mallAreaScale)<1e-6);
      assert(ground.outline.every(pt=>pt.every(n=>n>0&&n<1000)));
      const district=i2[map.plan];
      const outside=pt=>!z5(ground.outline,...pt);
      const crosses=(a,b)=>ground.outline.some((c,i)=>{
        const d=ground.outline[(i+1)%ground.outline.length];
        const side=([x,y],[u,v],[p,q])=>(u-x)*(q-y)-(v-y)*(p-x);
        return side(a,b,c)*side(a,b,d)<0 && side(c,d,a)*side(c,d,b)<0;
      });
      assert(district.net.points.every(outside));
      for(const [a,b] of district.net.edges)
        assert(!crosses(district.net.points[a],district.net.points[b]),"步行线路穿过商场 "+a+"-"+b);
      for(const [name,,path] of district.avenues){
        assert(path.every(outside),name);
        assert(path.slice(1).every((pt,i)=>!crosses(path[i],pt)),name);
      }
      for(const strip of cityData.strips)for(const u of strip.shops){
        if(u.mall){
          const plan=mallPlanUnits(u.floor)[u.room-1];
          assert(opsDist(ground.pixel(plan.label),[u.x,u.y])<1e-6);
        }else{
          const corners=u.shape.map(pt=>Z5(strip,...pt));
          for(const [i,pt] of corners.entries()){
            const next=(i+1)%corners.length;
            assert(Math.abs(opsDist(pt,corners[next])-opsDist(u.shape[i],u.shape[next]))<1e-6);
          }
          assert(corners.every(outside));
          assert(corners.every((p,i)=>!crosses(p,corners[(i+1)%corners.length])));
          assert(z5(corners,u.x,u.y));
        }
      }
      for(const [,footprint] of i2[map.plan].houses){
        assert(footprint.every(pt=>!z5(ground.outline,...pt)));
        assert(ground.outline.every(pt=>!z5(footprint,...pt)));
      }
      const {points,doors,edges,shops}=district.net;
      const walk=E2(district).solve([shops[0][0]],Infinity);
      assert(walk.every(Number.isFinite));
      assert.equal(shops.length,372);
      const boxes=[];
      for(const [id,[,shape]] of district.houses.entries()){
        const pt=points[doors[id]];
        assert.equal(shape.length,4);
        for(const [j,[x,y]] of shape.entries()){
          const [u,v]=shape[(j+1)%4];
          assert((x===u||y===v)&&Math.hypot(x-u,y-v)>=8,"楼体边界必须规整");
        }
        assert(opsDist(pt,shape[0].map((a,i)=>(a+shape[1][i])/2))<1e-6);
        assert(edges.some(([a,b])=>a===doors[id]||b===doors[id]));
        boxes.push(shape);
      }
      for(const strip of cityData.strips)for(const shop of strip.shops)
        if(!shop.mall)boxes.push(shop.shape.map(pt=>Z5(strip,...pt)));
      const bounds=boxes.map(poly=>{
        const x=poly.map(p=>p[0]),y=poly.map(p=>p[1]);
        return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];
      });
      for(const [i,[l,t,r,b]] of bounds.entries()){
        assert(l>=0&&r<=1000&&t>=0&&b<=1000);
        for(const [x,y,u,v] of bounds.slice(i+1))
          assert(l>=u-1e-6||r<=x+1e-6||t>=v-1e-6||b<=y+1e-6,"街铺或楼房重叠 "+i);
      }
      for(const [a,b,k] of edges){
        if(k!==-2)continue;
        const [x,y]=points[a],[u,v]=points[b];
        assert(x===u||y===v);
        assert(district.avenues.some(([,width,[[l,t],[r,h]]])=>
          Math.abs(width+3-opsDist(points[a],points[b]))<1e-6 &&
          (x===u?t===h&&t===(y+v)/2&&x>=l&&x<=r:l===r&&l===(x+u)/2&&y>=t&&y<=h)));
      }
      for(const zoom of [.422,1.08,1.28,1.65,1.82,2.7,4.6]){
        const center=[211,355],view=mallStreetProjection(center,zoom);
        assert.deepEqual(view.pixel([180,235]),center);
        assert(view.overlaps(...center,15,15));
        assert(!view.overlaps(view.bounds[0]-30,center[1],24,16));
        for(const [x,y] of view.outline)assert(view.overlaps(x,y,42,21));
        if(zoom>=1.08)for(const id of [1,cityData.buildings.length-1]){
          const {x,y}=cityData.buildings[id];
          const px=center[0]+(x-site[0])*zoom,py=center[1]+(y-site[1])*zoom;
          assert([0,4,8,12,16,20,24].some(dx=>!view.overlaps(px+dx,py,id===1?36:46,27)));
        }
        for(const unit of mallPlanUnits(1)){
          const point=view.pixel(unit.label),base=ground.pixel(unit.label);
          assert(z5(view.outline,...point));
          assert(z5(unit.poly.map(view.pixel),...point));
          for(let axis=0;axis<2;axis++)
            assert(Math.abs(point[axis]-center[axis]-(base[axis]-site[axis])*zoom)<1e-6);
        }
      }
      const units=cityData.strips.flatMap(s=>s.shops).filter(u=>u.mall);
      assert.equal(new Set(units.map(u=>u.title)).size,96);
      const allRooms=new Set(),brands=new Set();
      const mallPlayer={all:lots,cityData,s:{leases:{}}};
      for(let floor=1;floor<=4;floor++){
        assert.equal(units.filter(u=>u.floor===floor).length,24);
        const info=mallTenants({all:lots,cityData,s:{leases:{}}},floor);
        const plans=mallPlanUnits(floor);
        assert.equal(info.length,96);
        assert.equal(info.filter(u=>mallMatches(u,"零售")).length,72);
        assert.equal(info.filter(u=>mallMatches(u,"餐饮")).length,24);
        assert.equal(plans.length,96);
        assert.equal(info.filter(v=>v.state==="招租").length,6);
        assert.equal(info.filter(v=>v.state==="招租"&&v.u.networkId>=308).length,4);
        for(const plan of plans)for(const pt of plan.poly)assert(z5(mallShell,...pt));
        for(const [i,unit] of info.entries()){
          assert.equal(unit.code,floor*100+i+1);
          allRooms.add(unit.code);
          brands.add(unit.u.name);
          assert(!/包子|煎饼|果汁|小吃/.test(unit.u.name));
          if(!unit.u.retail){
            assert.equal(unit.u,units.find(u=>u.floor===floor&&u.room===i+1));
            assert.equal(D1[C5(unit.u.name)][1],2);
            assert(mallCoverPrice(unit.u)>=168);
            assert(mallFootfall(unit.u,17,false)>=1);
          }else{
            assert(unit.u.retail&&unit.u.area>0&&mallSectors[unit.u.sector]);
            const near=mallNearest(mallPlayer,floor,unit.u.room);
            assert(near&&near.state==="招租"&&near.u.floor===floor);
            for(const vacant of info.filter(u=>u.state==="招租"))
              assert(mallWalkDistance(near.u,unit.u)<=mallWalkDistance(vacant.u,unit.u)+1e-6);
          }
          if(unit.state==="招租")assert.equal(unit.lot.shop,unit.u);
          const center=plans[i].label;
          assert.deepEqual(plans.map(p=>z5(p.poly,...center)),plans.map((_,j)=>i===j));
          for(const H of [700,920]){
            for(const scale of [1,2.1,3.5,5]){
              const view={scale,dx:scale===1?0:60,dy:scale===1?0:-55};
              const cam=mallProjection(view,H),point=cam.pixel(center);
              assert(opsDist(cam.world(...point),center)<1e-5);
              assert(z5(plans[i].poly.map(cam.pixel),...point));
              if(scale===1)assert(point[0]>50&&point[0]<432&&point[1]>cam.top&&point[1]<cam.bottom);
            }
          }
        }
        for(const publicPt of [[180,234],[125,234],[235,234],[90,235],[270,235],[56,150]])
          assert(!plans.some(plan=>z5(plan.poly,...publicPt)));
        const anchor=lots.find(l=>l.mall&&l.floor===floor&&l.area>=120);
        assert(anchor && anchor.shop.vacant);
        assert(w3(anchor,720).total>w3(anchor,540).total);
        assert.equal(e2(anchor.seed,anchor.shop.networkId,anchor.area,12).floor,floor);
      }
      const origin=lots.find(l=>l.mall&&l.floor===1);
      const walker=new Walking({lot:origin,s:{seed:0,mapId:12,time:570},z:1,H:740,dx:0,dy:0,pan(){}});
      for(const shop of units){
        if(shop===origin.shop)continue;
        walker.shop(null,shop);
        const route=walker.route();
        assert(route.length>1&&v3(route)>0);
        assert(Math.abs(v3(route)+walker.liftMetres-mallWalkDistance(origin.shop,shop))<=.51);
        assert.deepEqual(route.at(-1),mallWorldPoint(...mallPlanUnits(shop.floor)[shop.room-1].door));
      }
      assert.equal(allRooms.size,384);
      assert.equal(brands.size,384);
      // 读取旧商场的市场记录并跑过交铺、重开，门牌和签约面积不能被新增商户挤走。
      const seed=Q4(12),s=K3(seed,12);
      const old=new Play(),previous=K3(seed,12);
      previous.roadEdition=2;
      previous.archive=[{path:[[100,110],[110,125]],body:"原步行笔记"}];
      old.load(previous);
      assert(previous.archive[0].oldRoute);
      assert.equal(previous.archive[0].body,"原步行笔记");
      assert.equal(previous.roadEdition,Z4(12));
      const trial={s,cityData:i4(seed,[],{},12),get all(){return this.cityData.lots;}};
      ct(trial);
      const lease=trial.all.find(l=>l.shop.networkId>=308),network=lease.shop.networkId;
      const legacy=JSON.parse(JSON.stringify(s));
      legacy.roadEdition=3;
      const saved=trial.all.filter(l=>l.shop.networkId<308).map(l=>l.shop.networkId);
      for(const id of Object.keys(legacy.market.shops))if(+id>=308)delete legacy.market.shops[id];
      const migrated=new Play();
      migrated.load(legacy);
      assert.deepEqual(migrated.all.slice(0,saved.length).map(l=>l.shop.networkId),saved);
      assert.equal(migrated.all.length,saved.length+16);
      s.market.shops[network]={phase:"let",name:"煎饼",since:s.time,next:s.time+30,history:[]};
      s.time+=65;
      ct(trial);
      assert.equal(s.market.shops[network].phase,"open");
      assert(mallDiningKinds.has(s.market.shops[network].name));
      s.market.shops[network].name="包子铺";
      const restored=i4(seed,s.openings,s.market.shops,12,s.time,s.originalListings,true).lots[lease.id];
      assert.equal(restored.shop.networkId,network);
      assert.equal(restored.area,lease.area);
      assert(mallDiningKinds.has(restored.shop.name));
      assert(cityData.retail[0].some(({u})=>u.sector==="market"&&u.area>1500));
      for(const sector of ["fashion","lux","car"])assert(cityData.retail[0].some(({u})=>u.sector===sector));
      assert(units.some(u=>mallFootfall(u,17,false)>mallFootfall(u,10,true)));
    }
    if(map.id>=8){
      assert(lots.some(l=>l.shop.vacant&&l.floor===2&&!l.mall));
      assert(lots.some(l=>l.shop.vacant&&l.area>=120&&!l.duplex&&!l.mall));
      const duplex=lots.find(l=>l.duplex);
      assert(duplex);
      const shape=T3(duplex),st=shape.stair;
      assert.match(L5(shape,I8(),{id:"chair",x:(st.x+st.w)/2,y:shape.h/2,turn:0}),/楼梯/);
      const lower=shopLevel(shape,1),upper=shopLevel(shape,2);
      assert.deepEqual(lower.doors,shape.doors);
      assert.equal(upper.doors.length,0);
      assert.equal(lower.area+upper.area,duplex.area);
      assert.equal(upper.w,lower.w);
      const draft=I8(),rect={left:0,top:100,width:432,height:400};
      for(const floor of [lower,upper]){
        const piece=R8(floor,draft,"setHall");
        assert(piece&&onStorey(floor,piece.x));
        assert(!onStorey(floor===upper?lower:upper,piece.x));
        assert(!L5(shape,draft,piece));
        draft.pieces.push(piece);
        const point=[piece.x,piece.y];
        for(const cam of [Y8(floor,rect,Y0(),65),...[0,1,2,3].map(spin=>storeyCamera(floor,rect,{...Y0(),spin}))]){
          const [px,py]=cam.pixel(point);
          assert(px>=0&&px<432&&py>=100&&py<500);
          assert(opsDist(cam.world(px,py),point)<1e-5);
        }
        const a=[floor.landing.edge,floor.h/2];
        assert.match(L5(floor,draft,{id:"chair",x:a[0],y:a[1],turn:0}),/楼梯/);
        assert(C8(floor,draft,1,[floor.left+1.5,2],[floor.left+3,3]));
      }
      assert(draft.pieces[0].x<st.w&&draft.pieces[1].x>st.x);
      assert.equal(Y5(draft,upper.left+2,2.5),1);
      assert.equal(Y5(draft,2,2.5),1);
      assert.equal(Y5(draft,st.w+.85,shape.h/2),0);
      for(const service of ["buffet","banquet"]){
        const kinds=service==="buffet"?[35]:[38],draft=diningDraft(duplex,service);
        const flow=l7(shape,draft,kinds,true);
        assert.deepEqual(flow.usable,kinds);
        assert.equal(checkDining({venture:{dishes:kinds,service}},duplex,draft,flow),"");
        assert(draft.pieces.every((pc,j)=>!L5(shape,draft,pc,j)));
        const upstairs=diningSeats(service,draft,flow).find(station=>station.at[0]>st.x);
        const route=opsRouteTree(shape,flow.customerGrid,upstairs.stand);
        // 寻路会合并共线段，检查横跨楼梯中线的路段。
        const mid=(st.w+st.x)/2;
        assert(route.entry.some(([x,y],i,path)=>i>0&&path[i-1][0]<mid&&x>=mid&&y>=st.a&&y<=st.b));
      }
    }else assert(!lots.some(l=>l.duplex));
    if(map.id===8){
      const original=i4(0,[],{},8,570,undefined,false);
      assert(!original.lots.some(l=>l.duplex));
      assert.equal(original.strips[0].shops[1].area*2,cityData.strips[0].shops[1].area);
    }
    for (const lot of lots) {
      const shape = T3(lot);
      const district = shopDistrict({ cityData, s: {} }, lot);
      assert.equal(district.street, lot.street);
      let greenLayout;
      const ground=shopLevel(shape);
      const blocks=district.blocks.map(b=>({...b,cy:b.y+(b.shop?-1:1)*b.d/2}));
      assert.equal(district.blocks.filter((b) => b.shop).length, lot.shops.length - 1);
      assert(district.blocks.every((b) => [b.x, b.y, b.w, b.d].every(Number.isFinite)));
      for (let spin = 0; spin < 4; spin++) {
        const cam = shopCamera(
          shape,
          { left: 0, top: 165, width: 432, height: 310 },
          { spin, zoom: 1, dx: 0, dy: 0 },
        );
        if(!district.mall&&district.floor!==2){
          const sites=blocks.filter(b=>cam.depth([b.x,b.cy])<=cam.depth([ground.w/2,ground.h/2])+.5);
          const plants=shopPlantings(ground,district,false,cam,sites);
          const coords=plants.map(p=>[p.x,p.y,p.k]).sort();
          if(greenLayout)assert.deepEqual(coords,greenLayout);
          greenLayout=coords;
          for(const {x,y,k,bush} of plants){
            const [px,py]=cam.pixel([x,y],-.24);
            // 树冠外缘与根部都不能穿过主店地板或台基。
            for(const dir of [-1,1])for(const dy of [0,bush?1.7:3.1]){
              const pt=cam.world(px+dir*1.3*k*cam.m,py-dy*k*cam.m,-.24);
              assert(!z5(ground.poly,...pt));
            }
          }
          if(cam.c<0){
            const facade={x:ground.w/2,cy:district.road+district.width+3.8,w:6,d:4};
            const row=shopPlantings(ground,{...district,blocks:[]},false,cam,[facade]);
            const tree=row.find(p=>p.y>district.road&&p.x===ground.w/2);
            assert(tree&&!tree.bush&&tree.layer===1,"对街树冠应画在后方建筑之前的视野内");
          }
        }
        for (const point of [...shape.poly, ...shape.doors, [shape.w * 0.43, shape.h * 0.39]]) {
          for (const z of [0, 2.42]) {
            const [x, y] = cam.pixel(point, z);
            const [a, b] = cam.world(x, y, z);
            assert(Math.abs(point[0] - a) < 1e-6 && Math.abs(point[1] - b) < 1e-6);
            if (shape.poly.includes(point)) assert(x > 0 && x < 432 && y > 165 && y < 475);
          }
        }
      }
      shape.doors.forEach((door,index) => {
        for (const direction of [-1,1]) {
          const route = opsStreetPath(shape,index,door,direction);
          assert(route.points.slice(1).every(pt => !z5(shape.poly,...pt)));
          assert(opsDist(route.points.at(-1),door) > 4);
        }
      });
      if (shape.doors.length > 1) extra++;
      count++;
    }
  }
  const cut = [[2,0],[6,0],[6,6],[0,6],[0,2],[2,2]];
  assert(supportsShopWall(cut, 2, 0, 1, 0));
  assert(!supportsShopWall(cut, 0, 2, 1, 0));
  assert(!supportsShopWall(cut, 2, 2, 0, -1));
  assert(!supportsShopWall(cut, 0, 2, 0.707, -0.707));
  const legacy = {pieces:[{id:"wc"},{id:"rack"}],zones:{"2,3":3,"5,6":2}};
  const migrated = {room:{draft:legacy, built:F4(legacy), owned:{wc:1, rack:1}}};
  migrateShopLayout(migrated);
  assert.deepEqual(legacy, {pieces:[{id:"rack"}],zones:{"5,6":2}});
  assert.deepEqual(migrated.room.built,legacy);
  assert.deepEqual(migrated.room.owned,{rack:1});
  assert(!Qt.wc && Y6.length === 3);
  const t = new Play(),
    s = sample;
  t.load(s);
  assert(t.overlay.shopScene);
  const lot = t.lot,
    shape = T3(lot);
  // 首批饮品送到包厢后，四个视角都要实际绘制杯子。
  {
    const room=I8(), shape={w:8,h:8,poly:[[0,0],[8,0],[8,8],[0,8]],doors:[[4,8]]};
    room.pieces.push({id:"setBamboo",turn:0,x:4,y:4});
    const chair=l7(shape,room,[],true).stations.find(st=>st.seat);
    const a={id:1,kind:"customer",chair,pt:chair.stand,meal:true,seated:true,sit:1,alpha:1,shirt:"#345e5e",service:"banquet",courses:[{name:"饮品"}],servedCourse:0};
    const live={clock:0,actors:[a],crew:[],floats:[],visitQueue:[]};
    let cups=0;
    const gradient=()=>({addColorStop(){}});
    const g=new Proxy({
      measureText:t=>({width:t.length*10}), createLinearGradient:gradient, createRadialGradient:gradient
    }, {
      get:(obj,k)=>obj[k]??(()=>{}),
      set:(o,k,v)=>{if(v==="#d4814b")cups++;o[k]=v;return true;}
    });
    for(let spin=0;spin<4;spin++)renderShop(g,shopCamera(shape,{left:0,top:0,width:432,height:500},{...Y0(),spin}),shape,room,{s:{ops:{active:true,phase:"open",faults:[]}},liveActors:live});
    assert(cups>=4);
    const cam=shopCamera(shape,{left:0,top:0,width:432,height:500},Y0());
    for(let kind=0;kind<54;kind++) paintDish(g,cam,{place:chair.table,z:.83,type:dishArt(kind),kind});
    assert.deepEqual([0,3,5,15,35,47,53].map(dishArt),["drink","coffee","bowl","sweet","grill","pot","pizza"]);
    assert.equal(tableFoodKind({ticket:{items:[{dishK:5},{dishK:3}]}},1,{kind:47}),3);
    const buffet={rounds:["菜品","饮料"],ticket:{roundKinds:[[47,35],[33,33]]},round:1,refilling:true};
    assert.equal(tableFoodKind(buffet,1),35);
    buffet.refilling=false;
    assert.equal(tableFoodKind(buffet,1),33);
    assert.equal(tableFoodKind({servedCourse:1,courses:[{}, {kinds:[44,50]}]},1),50);
  }
  // 贴两面墙的包厢，转向后的任一门可通就能用满六席，堵住最后一扇门则不可用。
  {
    const wide={w:16,h:8,poly:[[0,0],[16,0],[16,8],[0,8]],doors:[[8,8]]};
    const row=I8();
    let edge=0;
    for (const id of roomCatalog) {
      const [,w,h]=l2(id);
      const room=T8(wide,row,{id,turn:0,x:edge+w/2+.08,y:h/2+.08},-1,.16);
      assert(Math.abs(room.x-w/2-edge)<1e-6 && Math.abs(room.y-h/2)<1e-6);
      assert.equal(L5(wide,row,room),"");
      row.pieces.push(room);
      assert(L5(wide,row,{...room,x:room.x+.1}));
      edge+=w;
    }
    const check=l7(wide,row,[],true);
    assert.equal(check.seats,24);
    assert.deepEqual(opsTableCapacities(row,check,"banquet").sizes,[6,4,6,8]);
    for(const id of roomCatalog)for(let turn=0;turn<4;turn++){
      const draft=I8(),[w,h]=A2({id,turn});
      const pc={id,turn,x:w/2,y:h/2};
      draft.pieces.push(pc);
      const neighbor=te(wide,draft,pc);
      assert(neighbor && Math.abs(neighbor.x-w*1.5)<1e-6);
      const flow=l7(wide,draft,[],true);
      assert.equal(flow.seats,l2(id)[4]);
      const stand=flow.stations[0].stand;
      assert(opsRouteTree(wide,flow.customerGrid,stand));
      draft.pieces.push({id:"wall",x:turn%2?w+.18:w/2,y:turn%2?h/2:h+.18,turn,length:turn%2?h:w});
      assert.equal(l7(wide,draft,[]).seats,0);
    }
    const box = {w:8,h:8,poly:[[0,0],[8,0],[8,8],[0,8]],doors:[[4,8]]};
    for (let turn=0; turn<4; turn++) {
      const plan=I8();
      plan.pieces.push({id:"setPrivate",x:turn%2?1.4:1.525,y:turn%2?1.525:1.4,turn});
      const flow=l7(box,plan,[],true);
      assert.equal(flow.seats,6);
      assert(flow.stations.every(st=>st.stand===flow.stations[0].stand));
      assert(opsRouteTree(box,flow.customerGrid,flow.stations[0].stand));
      plan.pieces.push({id:"wall",x:turn%2?3:1.6,y:turn%2?1.6:3,turn,length:3});
      assert.equal(l7(box,plan,[]).seats,0);
    }
    const sim=F4(s);
    const room=h3(sim,lot);
    const cash=sim.cash;
    const signatures=[new Set(),new Set(),new Set()];
    for (let style=0;style<4;style++) {
      const draft=autoShopLayout(sim,lot,[0],style);
      assert.equal(draft.style,style);
      assert(!draft.pieces.some((pc,i)=>L5(shape,draft,pc,i)));
      const check=l7(shape,draft,[0],true);
      assert(check.seats && !check.issues.length && check.usable.includes(0));
      const routes=fitWalks(shape,draft,check);
      assert(routes && routes.line>0 && routes.cook>0 && routes.serve>0 && routes.worst>0);
      const parts=[pc=>P4([0]).includes(pc.id),pc=>pc.id.startsWith("set"),pc=>isDecoration(pc.id)||pc.id==="wall"];
      parts.forEach((test,i)=>{
        const list=draft.pieces.filter(test);
        assert(list.length>0);
        signatures[i].add(JSON.stringify(list));
      });
    }
    assert(signatures.every(set=>set.size===4));
    // 异形铺的后厨要能折返，主通道不能靠增加座位来堵死。
    const cutLot=i4(0).lots[0],cutShape=T3(cutLot);
    for (const kinds of [[0],[0,1,2]]) {
      const plan=autoShopLayout({},cutLot,kinds,0);
      assert(plan);
      const nav=l7(cutShape,plan,kinds,true);
      assert.equal(nav.usable.length,kinds.length);
      assert(fitWalks(cutShape,plan,nav));
      if(kinds.length===1)assert(nav.seats>=10);
    }
    assert(autoShopLayout({},lot,[],0));
    assert.equal(sim.cash,cash);
    room.draft=autoShopLayout(sim,lot,[0],0);
    assert.equal(oe(sim,lot,[0]),"");
    y2(sim,room.until-sim.time+1,0);
    const sink=room.draft.pieces.find(pc=>pc.id==="sink");
    const old=sink.x;
    sink.x+=.1;
    if(L5(shape,room.draft,sink,room.draft.pieces.indexOf(sink)))sink.x=old-.1;
    sink.turn=(sink.turn+2)%4;
    const paid=sim.cash;
    const move=Z6(sim,lot,room.draft,[0]);
    assert(move.changed && !move.total && !move.hours);
    assert.equal(oe(sim,lot,[0]),"");
    assert.equal(sim.cash,paid);
    assert.equal(room.built.pieces.find(pc=>pc.id==="sink").x,sink.x);
    assert(!h5(sim));
    const table=room.draft.pieces.find(pc=>pc.id==="set2");
    const qty=room.owned[table.id];
    room.draft.pieces.splice(room.draft.pieces.indexOf(table),1);
    const rebate=Z6(sim,lot,room.draft,[0]);
    assert.equal(rebate.total,-Math.floor(l2(table.id)[3]*.45));
    assert.equal(sim.cash,paid);
    assert.equal(oe(sim,lot,[0]),"");
    assert.equal(sim.cash,paid+rebate.refund);
    assert.equal(room.owned[table.id]||0,qty-1);
    assert.equal(Z6(sim,lot,room.draft,[0]).refund,0);
    assert(oe(sim,lot,[0]));
    room.draft.pieces.push(table);
    assert.equal(Z6(sim,lot,room.draft,[0]).purchase[table.id],1);
    const gifted=F4(sim);
    gifted.room.owned={};
    gifted.room.reused=O0(room.built);
    assert.equal(Z6(gifted,lot,I8(),[0]).refund,0);
  }
  const blank = I8();
  for (const id of ["barLong","barShort"]) {
    const item = R8(shape,blank,id);
    assert(item && !L5(shape,blank,item));
    blank.pieces.push(item);
    assert(!P4([0]).includes(id));
  }
  assert.equal(l7(shape,blank,[0]).stations.length,0);
  assert.equal(Z6(s,lot,blank,[0]).furniture,650);
  assert.equal(oe(s, lot, [0]), "");
  re(s);
  U9(s, K8(s, lot).site);
  const dates = preparationRows(t.workshop);
  assert.equal(dates.next, s.team.permit.readyAt);
  assert(dates.rows.some((d) => d.title === "店内施工" && d.at === s.room.until));
  assert(
    dates.rows.some(
      (d) => d.title === "经营许可核发" && d.at === Math.max(s.room.until, s.team.permit.readyAt),
    ),
  );
  y2(s, s.room.until - s.time + 1200, 0);
  for (const role of [0, 2]) {
    const c = B9(s, role, false, 0).inbox.find((n) => n.wait === 0);
    const w = q9(s, c, c.ask);
    w.rota.fill(role === 0 ? 6 : 3);
  }
  const roster = shopRoster(s);
  assert.equal(roster.workers.length, 3);
  const report = K8(s, lot),
    layout = s.room.built,
    flow = report.route;
  const crew = shopStands(shape, layout, flow, roster.workers);
  assert.equal(crew.length, 3);
  for (const { pt } of crew) {
    assert(z5(shape.poly, ...pt));
    assert(
      flow.stations.some((station) => station.stand === pt && !station.reason) ||
        flow.walkable.some((p) => Math.hypot(p[0] - pt[0], p[1] - pt[1]) < 0.001),
    );
    assert(!layout.pieces.some((p) => !mo.has(p.id) && $6(p, ...pt)));
  }
  const shift = F4(s);
  shift.time += 75;
  assert.equal(shopRoster(shift).slot, 2);
  assert.deepEqual(
    shopRoster(shift).workers.map((w) => w.role),
    [4, 0],
  );
  shift.team.members[0].at = shift.time + 1;
  assert.equal(shopRoster(shift).workers.length, 1);
  shift.time++;
  assert.equal(shopRoster(shift).workers.length, 2);
  shift.team.members[0].leaveAt = shift.time;
  assert.equal(shopRoster(shift).workers.length, 1);
  shift.time = Math.floor(shift.time / 1440) * 1440 + 1439;
  assert.equal(shopRoster(shift).workers.length, 1);
  const sim = F4(s),
    team = sim.team,
    clerk = team.members[1];
  for (const worker of M3(sim)) {
    const migrated = F4(worker);
    setHours(
      migrated,
      worker.rota.map((_, d) => dailyHours(worker, d, team.hours)),
      team,
      sim,
    );
    assert.equal(t3(migrated, team.hours), t3(worker, team.hours));
    assert.equal(a4(migrated, team.hours), a4(worker, team.hours));
  }
  clerk.part = true;
  clerk.pay = 20;
  autoWeek(sim, 22, 2);
  assert.equal(t3(clerk, team.hours), 24);
  for (const w of team.members) {
    assert(w.hourly);
    assert(w.rota.every((mask) => (mask & ~0xc00003) === 0));
    assert(w.rota.every((mask, i) => !!(mask & (1 << 23)) === !!(w.rota[(i + 1) % 7] & 1)));
  }
  assert.equal(Y7(clerk, team.hours, 7 * 1440), 480);
  const night = F4(sim);
  const mid = Math.floor(night.time / 1440) * 1440 + 1440;
  night.time = mid + 119;
  assert(shopRoster(night).workers.some((w) => w.id === clerk.id));
  night.time++;
  assert(!shopRoster(night).workers.some((w) => w.id === clerk.id));
  autoWeek(sim, 9, 17);
  assert.equal(t3(team.members[0], team.hours), 48);
  assert(team.members[0].rota.every((v) => v === 0 || v === 0x1fe00));
  autoWeek(sim, 0, 24);
  assert(team.members.every((w) => !w.leaveAt));
  const cap = report.capacity;
  assert.equal(
    fe(s, { source: 0, grade: 1, credit: false, quantities: W8(s, cap, 10) }, cap, s.time),
    "",
  );
  assert.deepEqual(K8(s, lot).blocked, []);
  const starting = s.cash, fee = K8(s,lot).tech.total;
  assert(fee > 0);
  const low = F4(s);
  low.cash = fee - 1;
  assert(!pe(low,lot));
  assert.equal(low.cash,fee-1);
  assert(pe(s, lot));
  assert.equal(s.cash,starting-fee);
  assert.equal(s.openingRecord.breakdown.find(([key])=>key==="开业技术费")[1],fee);
  assert.equal(s.openingRecord.cash,s.cash);
  assert.equal(s.openingRecord.breakdown.reduce((sum,entry)=>sum+entry[1],0),s.openingRecord.net);
  t.load(F4(s));
  assert(t.overlay.shopScene);
  assert(!pe(t.s, lot));
  console.log(
    "Shop checks passed:",
    o5.length,
    "maps,",
    count,
    "lots,",
    extra,
    "with additional doors, four views, staffing, opening and reload",
  );
}
