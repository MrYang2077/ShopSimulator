// 寻路仍由装修网格决定。只在直线途经的格子都可走时抄近道，窄巷和隔断保留原拐点。
function walkClear(grid, a, b) {
  const dx = b[0]-a[0], dy = b[1]-a[1];
  const n = Math.ceil(Math.hypot(dx,dy) / (f5*.4));
  for (let i=1; i<n; i++) {
    const x = dx*i/n, y = dy*i/n;
    if (!opsFreeLane(grid,a,x,y) ||
        !opsFreeLane(grid,a,x+.022,y+.022) || !opsFreeLane(grid,a,x-.022,y-.022) ||
        !opsFreeLane(grid,a,x+.022,y-.022) || !opsFreeLane(grid,a,x-.022,y+.022)) return false;
  }
  return true;
}
function walkPath(grid, path, seed=0) {
  if (!path || path.length<2) return path;
  const route=[path[0]];
  for (let i=0; i<path.length-1;) {
    let j=path.length-1;
    while(j>i+1 && !walkClear(grid,path[i],path[j])) j--;
    const a=path[i], b=path[j], dist=opsDist(a,b);
    if (dist>1.5) {
      const bias = (seed%2 ? 1 : -1) * (.16 + (seed%5)*.035);
      const bend = t => [a[0]+(b[0]-a[0])*t-(b[1]-a[1])*bias/dist,
        a[1]+(b[1]-a[1])*t+(b[0]-a[0])*bias/dist];
      const u=bend(.34), v=bend(.66);
      if (opsFreeLane(grid,u,0,0) && opsFreeLane(grid,v,0,0) &&
          walkClear(grid,a,u) && walkClear(grid,u,v) && walkClear(grid,v,b)) route.push(u,v);
    }
    route.push(b);
    i=j;
  }
  // 拐弯前开始转向，贴墙处若会切入障碍就保留原拐点。
  const smooth=[route[0]];
  for (let i=1;i<route.length-1;i++) {
    const corner=route[i];
    const toward=p=>{
      const t=Math.min(.28,.23/(opsDist(p,corner)||1));
      return corner.map((v,j)=>v+(p[j]-v)*t);
    };
    const before=toward(route[i-1]), after=toward(route[i+1]);
    if (opsDist(before,after)>.12 && walkClear(grid,before,after)) smooth.push(before,after);
    else smooth.push(corner);
  }
  smooth.push(route[route.length-1]);
  return smooth;
}

// 同伴各自从入口直奔自己的椅子，领队可单独去收银或取餐。同伴不生成订单和收支。
function partyWalkers(a,shape,grid) {
  return (a.party || []).map((chair,i)=>{
    const tree=opsRouteTree(shape,grid,chair.stand);
    if (!tree) return null;
    const seed=a.id+i+1, side=a.id%2?-1:1;
    const street=opsStreetPath(shape,tree.doorIndex,tree.entry[0],side);
    const outside=street.points.reverse();
    if (a.ev.waiter && street.normal[1]) {
      outside[0]=a.path[0].slice();
      outside[1]=a.path[1].slice();
      outside[2]=a.path[2].slice();
    }
    outside[0][1]+=(i%2 ? .32 : -.16);
    outside[1][1]+=i%2 ? .16 : 0;
    const path=[...outside,...walkPath(grid,tree.entry,seed)];
    const seatIndex=path.length-1;
    const back=walkPath(grid,tree.entry.slice().reverse(),seed+3);
    path.push(...back.slice(1));
    const insideEnd=path.length-1;
    path.push(...opsStreetPath(shape,tree.doorIndex,tree.entry[0],-side).points);
    return {id:seed,kind:"customer",face:(a.face+2+i*3)%16,
      shirt:["#b74845","#34695d","#dc9852","#8674b7","#5c7c99","#c9748f"][seed%6],
      pt:path[0].slice(),path,chair,seg:0,seatIndex,insideEnd,insideStart:outside.length,
      delay:160+i*315+(seed%3)*75, speed:1.11+(seed*7%8)*.045,
      arriveNormal:street.normal,departNormal:street.normal,streetNormal:street.normal,
      alpha:0,sit:0,gait:i*1.7};
  }).filter(Boolean);
}
function moveParty(a,dt) {
  for (const f of a.friends || []) {
    if (f.done) continue;
    if (a.exiting && !f.exiting) {
      f.exiting=true;
      if (f.delay>0) { f.done=true; continue; }
      f.delay=(f.id%4)*180;
      if (f.seg<f.seatIndex) {
        f.path=[f.pt,...f.path.slice(0,f.seg+1).reverse()];
        f.insideEnd=f.seg+1-f.insideStart;
        f.seg=0;
      }
    }
    if (f.delay>0 && (f.delay-=dt)>0) continue;
    if (f.exiting) f.seated=false;
    f.sit=t4(f.sit+(f.seated?1:-1)*dt/420,0,1);
    if (f.exiting && f.sit>0) continue;
    const end=f.path.length-1, stop=f.exiting?end:f.seatIndex;
    let budget=dt*.001*f.speed;
    while (budget>0 && f.seg<stop) {
      const to=f.path[f.seg+1], distance=opsDist(f.pt,to);
      if (!opsWalk(f,to,budget)) break;
      budget-=distance;
      f.seg++;
    }
    if (!f.exiting && f.seg===f.seatIndex) {
      f.seated=true;
      f.facing=opsVector(f.chair.at,f.chair.table);
    }
    f.done=f.seg===end;
    f.streetNormal=f.seg<(f.exiting?0:f.insideStart-1)?f.arriveNormal:f.seg>f.insideEnd?f.departNormal:null;
    f.alpha=f.done?0:f.seg===end-1?t4(opsDist(f.pt,f.path[end]),0,1):
      !f.exiting && !f.seg?t4(opsDist(f.pt,f.path[0])/.65,0,1):1;
    opsPose(f,dt);
  }
}

function crewPassage(c, shape, grid, entering) {
  const point=entering?c.home:c.pt;
  const tree=opsRouteTree(shape,grid,point);
  if (!tree) return null;
  const street=opsStreetPath(shape,tree.doorIndex,tree.entry[0],c.worker.id%2?1:-1);
  const path=[...street.points.reverse(),...walkPath(grid,tree.entry,c.worker.id)];
  path[path.length-1]=point.slice();
  if (!entering) path.reverse();
  return {path,seg:0,entering,normal:street.normal,door:entering?street.points.length-1:path.length-street.points.length};
}
function walkShift(c, dt) {
  const trip=c.trip, {path,entering,door}=trip;
  if (trip.delay>0) { trip.delay-=dt; return; }
  const end=path.length-1;
  let budget=dt*.001*(1.42+(c.worker.id%5)*.055);
  while (budget>0 && trip.seg<end) {
    const to=path[trip.seg+1], distance=opsDist(c.pt,to);
    if (!opsWalk(c,to,budget)) break;
    budget-=distance;
    trip.seg++;
  }
  c.streetNormal=(entering?trip.seg<door:trip.seg>=door)?trip.normal:null;
  c.alpha=t4(opsDist(c.pt,entering?path[0]:path[end])/1.2,0,1);
  if (trip.seg===end) {
    c.trip=null;
    c.gone=!entering;
    c.alpha=entering?1:0;
    c.streetNormal=null;
  }
}

function opsTableKey(seat) {
  return seat.table ? seat.table.map(v=>Math.round(v*10)).join(",") : "p:"+seat.index;
}
function markTableUsed(live, a) {
  if (!a.chair || !a.meal) return;
  const key=opsTableKey(a.chair);
  if (!live.dirtyTables.includes(key)) live.dirtyTables.push(key);
}
// 共享桌最后一组离席才收整桌。服务员优先，兼岗前厅和当班店长也可以收桌。
function dispatchCleaning(live,s) {
  if (!live.dirtyTables.length) return;
  const staff=live.crew.filter(c=>c.on && !c.trip);
  const available=staff.filter(c=>!c.job);
  if (!available.length) return;
  for (const key of live.dirtyTables) {
    if (live.actors.some(a=>a.chair && opsTableKey(a.chair)===key &&
        (!a.exiting || a.sit>0 || a.friends?.some(f=>f.seated || f.sit>0)))) continue;
    if (live.crew.some(c=>c.job?.tableKey===key)) continue;
    const seats=live.flow.stations.filter(st=>st.seat && st.stand && !st.reason && opsTableKey(st)===key);
    const grid=live.flow.staffGrid;
    let best=null;
    for (const c of available) for (const station of seats) {
      const service=frontDuties(s,c.worker)&2;
      const score=(service ? (c.worker.role===3 ? 0 : 50) : 100)+opsDist(c.pt,station.stand);
      if (best && best.score<=score) continue;
      if (live.crew.some(w=>w.job && opsDist(w.job.station.stand,station.stand)<.52)) continue;
      if (!walkClearRegion(grid,c.pt,station.stand)) continue;
      best={c,station,score};
    }
    if (!best) continue;
    const {c,station}=best;
    const path=staffWalkPath(c,grid,station.stand);
    if (!path) continue;
    c.returning=null;
    c.job={action:"clean",station,tableKey:key,path,seg:1,remaining:1700+seats.length*200};
    available.splice(available.indexOf(c),1);
    if (!available.length) break;
  }
}
function walkClearRegion(grid,a,b) {
  const cell=p=>grid.cells[Math.floor(p[1]/f5)*grid.cols+Math.floor(p[0]/f5)];
  return !!cell(a) && cell(a)===cell(b);
}
function staffWalkPath(c,grid,goal) {
  const path=opsRouteTree(null,grid,goal)?.from(c.pt);
  if (!path) return null;
  path[0]=c.pt.slice();
  return walkPath(grid,path,c.worker.id);
}
