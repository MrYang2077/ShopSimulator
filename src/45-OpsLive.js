// 第三阶段（上）：3D 店内实时轻挂机驱动、路人/顾客/外卖骑手动画与故障标牌

const routeTrees=new WeakMap();
// 与装修检查共用前厅网格。以收银/取餐站位为终点，为每格记录下一步。
function opsRouteTree(shape, grid, target, blocked) {
  if (!grid || !target) return null;
  const { cells, cols, entrances, point } = grid;
  const index = ([x, y]) => Math.floor(y / f5) * cols + Math.floor(x / f5);
  const root = index(target);
  if (!cells[root]) return null;
  // 同一动线网格中不同人物反复到访同一工位。只复用静态路径树，逐人重新生成路径。
  let cache;
  if (!blocked) {
    cache=routeTrees.get(grid);
    if (!cache) routeTrees.set(grid,cache=new Map());
  }
  const key=shape?root:~root;
  if(cache && cache.has(key))return cache.get(key);
  const remember=tree=>{
    if(cache) {
      if(cache.size>=24)cache.delete(cache.keys().next().value);
      cache.set(key,tree);
    }
    return tree;
  };
  const next = new Int32Array(cells.length).fill(-1);
  const queue = new Int32Array(cells.length);
  next[root] = queue[0] = root;
  let count = 1;
  for (let i = 0; i < count; i++) {
    const cur = queue[i];
    for (const j of [cur - 1, cur + 1, cur - cols, cur + cols]) {
      if (!cells[j] || blocked?.[j] || next[j] !== -1 || Math.abs(cur % cols - j % cols) > 1) continue;
      next[j] = cur;
      queue[count++] = j;
    }
  }
  function trace(from) {
    if (!(next[from] >= 0)) return null;
    const path = [point(from)];
    let direction = 0;
    for (let cell = from; cell !== root; cell = next[cell]) {
      const delta = next[cell] - cell;
      if (direction && delta !== direction) path.push(point(cell));
      direction = delta;
    }
    path.push(point(root));
    return path;
  }
  if (!shape) return remember({ from: (pt) => trace(index(pt)) });
  for (let i = 0; i < entrances.length; i++) {
    const [x, y] = shape.doors[i];
    let start = -1, distance = Infinity;
    for (const cell of entrances[i]) {
      if (next[cell] < 0) continue;
      const [px, py] = point(cell), dist = Math.hypot(x - px, y - py);
      if (dist < distance) { distance = dist; start = cell; }
    }
    if (start >= 0) return remember({doorIndex:i, get entry(){return trace(start);}, seat:pt=>trace(index(pt))?.reverse()});
  }
  return null;
}

function opsDist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
function opsVector(a, b) { return [b[0] - a[0], b[1] - a[1]]; }
function opsWalk(who, to, step) {
  const dist = opsDist(who.pt, to);
  if (dist > 0.001) who.facing = opsVector(who.pt, to);
  who.walking = dist > step;
  who.pt = who.walking ? who.pt.map((v, i) => v + (to[i] - v) * step / dist) : to.slice();
  return !who.walking;
}

// 主门在临街边，侧门在两端。路线接到人行道，转弯后继续走出几米。
function opsStreetPath(shape, doorIndex, inside, sign) {
  const door = shape.doors[doorIndex];
  const normal = doorIndex === 0 ? [0, 1] : [door[0] < shape.w / 2 ? -1 : 1, 0];
  const tangent = [normal[1], -normal[0]];
  const at = (across, out) => door.map((v, i) => v + normal[i] * out + tangent[i] * across);
  const shift = (inside[0] - door[0]) * tangent[0] + (inside[1] - door[1]) * tangent[1];
  if (doorIndex === 0) {
    return {
      normal,
      points: [
        at(shift, 0),
        at(shift, 0.43),
        at(shift + sign * 0.16, 0.72),
        at(shift + sign * 0.48, 0.85),
        at(shift + sign * 4.45, 0.85),
      ],
    };
  }
  // 侧门先沿建筑外侧走向临街人行道（+y），再沿人行道离开，不穿过后院或邻铺。
  const sideX = door[0] + normal[0] * 0.85;
  const curbY = shape.h + 0.85;
  const walkDir = sign || normal[0] || 1;
  return {
    normal,
    points: [
      at(shift, 0),
      at(shift, 0.43),
      [sideX, Math.min(curbY, inside[1] + 0.35)],
      [sideX, curbY],
      [sideX + walkDir * 4.0, curbY],
    ],
  };
}
function opsPose(who, ms) {
  const prev = who.lastPoint || who.pt;
  const distance = opsDist(prev, who.pt);
  const rate = Math.min(1, distance * 1000 / Math.max(ms, 1) / 1.28);
  who.gait = (who.gait || 0) + Math.min(distance, 0.32) * Math.PI / 0.48;
  who.motion = (who.motion || 0) + (rate - (who.motion || 0)) * (1-Math.exp(-ms/82));
  who.lastPoint = who.pt;
  const aim = who.facing;
  if (!aim || Math.hypot(...aim) < 0.001) return;
  const target = Math.atan2(aim[1], aim[0]);
  const previous = who.yaw ?? target;
  const delta = Math.atan2(Math.sin(target-previous), Math.cos(target-previous));
  who.yaw = previous + Math.sign(delta)*Math.min(Math.abs(delta), ms*0.0105);
}
function opsFreeLane(grid, p, dx, dy) {
  if (!grid) return true;
  const col = Math.floor((p[0]+dx)/f5), row = Math.floor((p[1]+dy)/f5);
  return col >= 0 && col < grid.cols && !!grid.cells[row*grid.cols+col];
}

var OpsLive = class {
  constructor(p) {
    this.p = p;
    this.crew = [];
    this.clock = 0;
    this.noticeTime = 0;
    this.nextComment = 0;
    this.lastTs = 0;
    this.simAcc = 0;
    this.actors = [];
    this.visitQueue = [];
    this.deliveryQueue = [];
    this.peds = [];
    this.floats = [];
    this.uid = 1;
    this.dirtyTables = [];
  }
  reset() {
    this.crew = [];
    this.crewKey = null;
    this.dirtyTables = [];
    this.clockingOut = false;
    this.finished=false;
    this.interrupted=false;
    this.state = null;
    this.clock = 0;
    this.noticeTime = 0;
    this.nextComment = 0;
    this.pedBudget = 0;
    this.nextPed = 0;
    this.routeKey = null;
    this.skipChecked=false;
    this.flow = null;
    this.checkedTables=null;
    this.actors = [];
    this.visitQueue = [];
    this.deliveryQueue = [];
    this.peds = [];
    this.floats = [];
    this.simAcc = 0;
    this.lastTs = 0;
  }
  spawnFloat(pt, text, tone) {
    // 连续结账只留最近的实收数，同一条缺货提示不反复刷屏。
    const ttl = tone === "cash" ? 1150 : 2200;
    if (tone === "warn" && this.floats.some(fl => fl.text === text &&
        this.noticeTime - fl.born < ttl && opsDist(fl.pt, pt) < 2)) return;
    if (tone === "cash" || tone === "call") this.floats = this.floats.filter(fl => fl.tone !== tone);
    this.floats.push({ pt: pt.slice(), text, tone, born: this.noticeTime, ttl });
    if (this.floats.length > 16) this.floats.shift();
  }
  mealComment(a, layout) {
    if (!a.meal || !a.seated || !a.chair || !a.ev.comment || a.commented) return;
    if (a.mealSince == null) a.mealSince = this.noticeTime;
    if (this.noticeTime - a.mealSince < 1600) return;
    a.commented = true;
    if (this.noticeTime < this.nextComment) return;
    this.nextComment = this.noticeTime + 9000;
    this.spawnFloat(opsSeatPosition(a, layout), a.ev.comment, "comment");
  }
  settleActor(s, layout, a) {
    const tickets = a?.tickets?.length ? a.tickets : a?.ticket ? [a.ticket] : [];
    if (!a || a.settled || !tickets.length) return null;
    a.settled = true;
    let okCount = 0,
      totalNet = 0,
      lastRes = null,
      anyRedeemed = false;
    for (const tk of tickets) {
      const res = opsSettlePendingTicket(s, this.p.lot, tk.id, layout);
      if (!res) continue;
      lastRes = res;
      if (res.ok) {
        okCount++;
        totalNet = A3(totalNet + (res.amount || 0));
        if (res.redeemed) anyRedeemed = true;
      }
    }
    if (!lastRes) return null;
    if (okCount) this.p.audio?.cue(a.qr ? "qr" : "cash", .28, 2400, "effects", "sale");
    const text = okCount ? opsReceipt(totalNet, anyRedeemed) : lastRes.text || "售罄";
    const summary = {
      ...lastRes,
      ok: okCount > 0,
      okCount,
      amount: totalNet,
      text,
    };
    a.ev = { ...a.ev, ...summary };
    if (text) {
      const pt = a.seated && a.chair ? opsSeatPosition(a, layout) : a.pt;
      this.spawnFloat(pt, text, !okCount ? "warn" : anyRedeemed ? "redeem" : "cash");
    }
    this.p.dirty = true;
    return summary;
  }
  bundleRiderOrder(ev) {
    if (!ev?.ticket || (ev.type !== "rider" && ev.channel !== 2)) return false;
    const existing = this.actors.find(
      (r) =>
        r.kind === "rider" &&
        !r.settled &&
        !r.exiting &&
        r.state !== "leave" &&
        r.state !== "ready" &&
        r.tickets?.length > 0 &&
        r.tickets.length < 3,
    );
    if (!existing) return false;
    existing.tickets.push(ev.ticket);
    // 正在制作时顺带多打包一份，略微延长打包动作，观感更真实。
    const job = this.crew.find((c) => c.job?.actor === existing)?.job;
    if (job && (job.action === "make" || job.action === "collect")) job.remaining += 260;
    return true;
  }
  spawnActors(shape, layout, flow, events) {
    const stations = flow.stations.filter(st => st.customer && st.stand && !st.reason);
    const ofKind = id => stations.filter(st => layout.pieces[st.index].id === id);
    const tills = ofKind("counter"), passes = ofKind("pass");
    const bars = stations.filter(st => isBareBar(layout.pieces[st.index].id));
    const buffet = this.p?.s?.venture?.service==="buffet";
    const pickups = buffet ? buffetCounterOptions(this.p.s,passes,"菜品") : passes.length ? passes : bars.length ? bars : tills;
    // 一单锁定同一个台面，排队、员工派工、餐盘与取餐共用该目标。
    const leastBusy = (choices, field) => {
      let best, min = Infinity;
      for (let j = 0; j < choices.length; j++) {
        const target = choices[(j + this.uid) % choices.length];
        const load = this.actors.filter(a => a[field] === target && !a.exiting &&
          (field === "counter" ? !a.ordered : !a.meal && !a.carry)).length;
        if (load < min) { best = target; min = load; }
      }
      return best;
    };
    const grid = flow.customerGrid;
    // 离店的人不占候位名额，吃过的桌子由前厅收拾完再分配。
    const occupied = new Set();
    for (const a of this.actors) {
      if (a.exiting && !(a.sit>0 || a.friends?.some(f=>f.seated || f.sit>0))) continue;
      if (a.chair) occupied.add(a.chair);
      if (a.party) for (const c of a.party) occupied.add(c);
    }
    const mode = this.p?.s?.venture?.service;
    const tableKey = opsTableKey;
    const seats = diningSeats(mode, layout, flow).filter(st => !occupied.has(st) && !this.dirtyTables.includes(tableKey(st)));
    const privateTables = new Set(this.actors.filter(a=>a.chair && occupied.has(a.chair) && a.noShare).map(a=>tableKey(a.chair)));
    const tableLoad = new Map();
    for (const st of occupied) {
      const tk = tableKey(st);
      tableLoad.set(tk, (tableLoad.get(tk) || 0) + 1);
    }
    const unspawned = [];
    for (const ev of events) {
      const rider = ev.type === "rider", lost = ev.type === "lost", dine = !lost && ev.channel === 0;
      // 外卖单优先合并到尚未取走的同店骑手（单趟最多 3 单），必须骑手取走后再结钱。
      if (rider && ev.ticket && this.bundleRiderOrder(ev)) continue;
      const wantParty = dine
        ? Math.max(1, ev.partySize || ev.ticket?.partySize || (mode === "banquet" ? 6 : 1))
        : 1;
      const isQr = dine && !mode && (ev.orderMode === "qr" || ev.ticket?.orderMode === "qr");
      const profile = typeof opsDiningProfile === "function"
        ? opsDiningProfile(ev.recipeKind ?? ev.ticket?.dishK ?? 0, mode)
        : { noShare: mode === "banquet" || mode === "buffet" };
      ev.waitForSeat = dine && !seats.some(st => !occupied.has(st));
      // 骑手独立调度，不占前厅和桌位。外带客进店等柜台。
      if (rider && this.actors.filter(a=>!a.exiting && a.kind==="rider").length >= 10) {
        unspawned.push(ev);
        continue;
      }
      const counter = leastBusy(tills, "counter");
      const pickup = leastBusy(pickups, "pickup");
      const station = rider || ev.channel === 1 ? pickup : counter;
      if (!station && !isQr) { unspawned.push(ev); continue; }
      const side = this.uid % 2 ? -1 : 1;

      // 堂食同桌选座：按同行人数寻找整桌/足额空位，优先完全空着的合身餐桌。
      let chosenChairs = null;
      if (dine) {
        const freeByTable = new Map();
        for (const st of seats) {
          if (occupied.has(st) || privateTables.has(tableKey(st))) continue;
          const tk = tableKey(st);
          let arr = freeByTable.get(tk);
          if (!arr) freeByTable.set(tk, (arr = []));
          arr.push(st);
        }
        const tableList = Array.from(freeByTable.entries())
          .map(([tk, list], idx) => ({
            tk,
            list,
            load: tableLoad.get(tk) || 0,
            rot: (idx + this.uid * 3) % Math.max(1, freeByTable.size),
          }))
          .filter(g => g.list.length >= wantParty && (!(profile.noShare || isDiningRoom(layout.pieces[g.list[0].index].id)) || !g.load))
          .sort((a, b) =>
            (a.load > 0 ? 1 : 0) - (b.load > 0 ? 1 : 0) ||
            (a.list.length - wantParty) - (b.list.length - wantParty) ||
            a.rot - b.rot,
          );
        if (!tableList.length) {
          ev.waitForSeat = true;
          unspawned.push(ev);
          continue;
        }
        chosenChairs = tableList;
      }

      let path, arrival, exit, insideStart, insideEnd, serviceIndex, seatIndex = -1, pickupIndex = -1, chair = null, party = null;
      if (isQr && chosenChairs) {
        // 桌边扫码点单：直接从门口走向分配好的餐桌，不挤在收银台前排队。
        let directTree = null;
        for (const grp of chosenChairs) {
          const leadSeat = grp.list[0];
          const dt = opsRouteTree(shape, grid, leadSeat.stand);
          if (!dt) continue;
          directTree = dt;
          chair = leadSeat;
          party = grp.list.slice(1, wantParty);
          for (const c of grp.list.slice(0, wantParty)) occupied.add(c);
          tableLoad.set(grp.tk, (tableLoad.get(grp.tk) || 0) + wantParty);
          break;
        }
        if (!chair || !directTree) { ev.waitForSeat = true; unspawned.push(ev); continue; }
        arrival = opsStreetPath(shape, directTree.doorIndex, directTree.entry[0], side);
        const approach = walkPath(grid,directTree.entry,this.uid);
        path = [...arrival.points.reverse(), ...approach];
        insideStart = arrival.points.length;
        seatIndex = path.length - 1;
        serviceIndex = seatIndex;
        exit = opsStreetPath(shape, directTree.doorIndex, directTree.entry[0], -side);
        path.push(...walkPath(grid,directTree.entry.slice().reverse(),this.uid+1).slice(1));
        insideEnd = path.length - 1;
        path.push(...exit.points);
      } else {
        const tree = opsRouteTree(shape, grid, station.customer);
        if (!tree) { unspawned.push(ev); continue; }
        arrival = opsStreetPath(shape, tree.doorIndex, tree.entry[0], side);
        path = [...arrival.points.reverse(), ...walkPath(grid,tree.entry,this.uid)];
        insideStart = arrival.points.length;
        serviceIndex = path.length - 1;
        let seatTree = tree;
        if (dine && mode === "buffet") {
          const via = pickup && tree.seat(pickup.customer);
          seatTree = pickup && opsRouteTree(shape, grid, pickup.customer);
          if (!via || !seatTree) { unspawned.push(ev); continue; }
          path.push(...walkPath(grid,via,this.uid+1).slice(1));
          pickupIndex = path.length - 1;
        }
        if (dine && chosenChairs) {
          for (const grp of chosenChairs) {
            const leadSeat = grp.list[0];
            const seatPath = seatTree.seat(leadSeat.stand);
            if (!seatPath) continue;
            path.push(...walkPath(grid,seatPath,this.uid+2).slice(1));
            chair = leadSeat;
            party = wantParty > 1 ? grp.list.slice(1, wantParty) : null;
            for (const c of grp.list.slice(0, wantParty)) occupied.add(c);
            tableLoad.set(grp.tk, (tableLoad.get(grp.tk) || 0) + wantParty);
            seatIndex = path.length - 1;
            break;
          }
          if (!chair) { ev.waitForSeat = true; unspawned.push(ev); continue; }
        }
        // 返程走最近可达入口，堂食离席不必再绕去排队。
        const back = chair ? opsRouteTree(shape, grid, chair.stand) : tree;
        exit = opsStreetPath(shape, back.doorIndex, back.entry[0], -side);
        path.push(...walkPath(grid,back.entry.slice().reverse(),this.uid+3).slice(1));
        insideEnd = path.length - 1;
        path.push(...exit.points);
      }
      // 叫到号从排队者当前站位走入，侧门沿临街边绕行。路径索引不变。
      if(ev.waiter){
        delete ev.ticket.waitingOutside;
        const pt=ev.waiter.pt;
        path[0]=pt.slice();
        if(arrival.normal[1]) {
          path[1]=[pt[0],shape.h+.87];
          path[2]=[shape.doors[0][0],shape.h+.87];
        }
        if(ev.ticket?.queueNo && this.p.s.ops.numbering!==false) {
          this.p.s.ops.today.lastCalled=ev.ticket.queueNo;
          this.spawnFloat(pt, ev.ticket.queueNo + " 请入座", "call");
          this.p.audio?.cue("arrive",.32,1200);
        }
      }
      const outside = !ev.waiter && this.actors.some(a => !a.outside && opsDist(a.pt, path[0]) < 0.75);
      const id = this.uid++;
      const tickets = ev.ticket ? [ev.ticket] : [];
      if (rider) this.p.audio?.cue("scooter", .16, 14000, "ambience");
      const noShare = chair && (profile.noShare || isDiningRoom(layout.pieces[chair.index].id));
      if (noShare) privateTables.add(tableKey(chair));
      const actor = {
        noShare, speed: 1.17 + (id*7%9)*.026,
        id, kind: rider ? "rider" : "customer", face: ev.waiter?.face ?? (id * 7) % 13,
        shirt: rider ? id % 2 ? "#f5b82e" : "#2f8be6"
          : ev.waiter?.shirt || ["#e07b53", "#58997f", "#6a88b8", "#c9748f", "#cd924b", "#866ca5"][id % 6],
        path, serviceIndex, seatIndex, chair, station, pickup, counter, outside, pickupIndex,
        qr: isQr,
        ...(mode==="banquet" && dine && ev.ticket?.courses ? {courses:ev.ticket.courses, course:0} : {}),
        ...(buffet && dine ? { counters:passes, rounds:ev.ticket?.rounds || ["菜品","菜品"], round:0 } : {}),
        service: dine ? mode : null,
        party: party && party.length ? party : null,
        insideStart, insideEnd, arriveNormal: arrival.normal, departNormal: exit.normal,
        streetNormal: arrival.normal, alpha: ev.waiter ? 1 : 0, seg: 0, pt: [...path[0]], ev,
        ticket: tickets[0] || null, tickets, settled: false, state: "arrival", born: this.clock,
      };
      actor.friends=partyWalkers(actor,shape,grid);
      this.actors.push(actor);
    }
    return unspawned;
  }
  syncCrew(s, shape, layout) {
    const shift = shopRoster(s);
    const roster = this.clockingOut ? shift.workers.filter(w=>!w.id) : shift.workers;
    const key = roster.map(w=>w.id).join(",");
    if (this.crewKey !== key || !this.crew.length || roster.some(w=>!this.crew.some(c=>c.worker===w))) {
      const positions = shopStands(shape, layout, this.flow, roster, s);
      let arrivals=0;
      for (const {worker,pt} of positions) {
        const prev = this.crew.find(c=>c.worker.id===worker.id);
        if (prev) {
          prev.worker=worker;
          prev.home=pt;
          prev.returning=null;
          if (prev.trip && !prev.trip.entering) {
            const trip=prev.trip;
            trip.path=[prev.pt,...trip.path.slice(0,trip.seg+1).reverse()];
            trip.door=trip.seg+1-trip.door;
            trip.seg=0;
            trip.entering=true;
          }
          continue;
        }
        const c={worker,home:pt,pt:pt.slice(),facing:[1,1]};
        if (worker.id) {
          c.trip=crewPassage(c,shape,this.flow.staffGrid,true);
          if (c.trip) {
            c.trip.delay=arrivals++*380;
            c.pt=c.trip.path[0].slice();
            c.streetNormal=c.trip.normal;
            c.alpha=0;
          }
        }
        this.crew.push(c);
      }
      this.crewKey=key;
    }
    for (const c of this.crew) {
      c.on=!this.clockingOut && shift.onDuty.includes(c.worker);
      if (c.on) continue;
      c.job=null; c.action=""; c.carry=false;
      if (c.worker.id && !c.trip) {
        c.returning=null;
        c.trip=crewPassage(c,shape,this.flow.staffGrid,false);
        if (!c.trip) c.gone=true;
      }
    }
  }
  // 空闲人员回到各自的岗位。原站位正在接单时，退到同一连通区的空位。
  parkCrew(c) {
    if (!c.home) return;
    const grid = this.flow.staffGrid;
    const reserved = this.crew.filter(o => o !== c).map(o =>
      o.job?.station?.stand || o.returning?.goal || o.pt);
    const free = pt => reserved.every(target => opsDist(pt,target) >= .52);
    if (c.returning && free(c.returning.goal)) return;
    c.returning = null;
    let goal = c.home;
    if (!free(goal)) {
      if (free(c.pt)) return;
      const {cells, cols, point} = grid;
      const root = Math.floor(c.pt[1]/f5)*cols + Math.floor(c.pt[0]/f5);
      let best = Infinity;
      goal = null;
      for (let j=0; j<cells.length; j++) {
        if (!cells[j] || cells[j]!==cells[root]) continue;
        const pt=point(j), dist=opsDist(pt,c.home)+opsDist(pt,c.pt)*.6;
        if (dist < best && free(pt)) { goal=pt; best=dist; }
      }
    }
    if (!goal || opsDist(c.pt,goal)<.12) return;
    const path=staffWalkPath(c,grid,goal);
    if (path) c.returning={path,seg:1,goal};
  }
  // 每个工位只派一名当班人员。兼岗店长按顺序收款、制作、取餐、送达。
  assign(s, layout, a, action, station, after) {
    if (!station?.stand) return false;
    const make = action === "make", till = action === "cash";
    const candidates = this.crew.filter(c => c.on &&
      (make ? !c.worker.id || c.worker.skills.includes(a.ev.recipeKind) :
        frontDuties(s, c.worker) & (till ? 1 : 2)));
    const available = candidates.length ? candidates : this.crew.filter(c => c.on && !make);
    const score = (c) => (opsDist(c.pt, station.stand) < .42 ? -8 : 0)
      + (c.worker.id && (make ? c.worker.role === 0 : c.worker.role >= 2) ? -6 : 0)
      + opsDist(c.pt, station.stand);
    for (const c of available.filter(c => !c.job && !c.trip).sort((x, y) => score(x) - score(y))) {
      if (this.crew.some(other => other.job && opsDist(other.job.station.stand,station.stand)<.52)) return false;
      const path = staffWalkPath(c, this.flow.staffGrid, station.stand);
      if (!path) continue;
      c.returning = null;
      const bundleExtra = make && a.tickets?.length > 1 ? (a.tickets.length - 1) * 320 : 0;
      const itemCnt = a.courses?.[a.course]?.count || a.ev?.itemCount || a.ticket?.items?.reduce((n, x) => n + (x.qty || 1), 0) || 1;
      const dishExtra = make && itemCnt > 1 ? Math.min(900, (itemCnt - 1) * 180) : 0;
      c.job = { actor: a, action, station, after, path, seg: 1, remaining: (make ? 1100 : till ? 560 : 480) + bundleExtra + dishExtra };
      return true;
    }
    return false;
  }
  turnAway(s, a, reason) {
    if (a.settled || !a.ticket || a.state === "leave") return;
    for (const tk of a.tickets?.length ? a.tickets : [a.ticket])
      if (opsCancelPendingTicket(s, tk.id)) opsQueueLoss(s.ops.today, reason);
    a.settled = true;
    a.waitingInLine = false;
    a.path = [a.pt.slice(), ...a.path.slice(0, a.seg + 1).reverse()];
    a.insideEnd = a.seg + 1 - a.insideStart;
    a.departNormal = a.arriveNormal;
    a.seg = a.insideStart = 0;
    // 同伴可能已入座，起身后再释放桌位。
    a.seatIndex = -1;
    a.state = "leave";
    a.exiting = true;
    const desk = a.ev.channel===0 ? "收银" : "取餐";
    this.spawnFloat(a.pt.slice(), desk + (reason === "balkLost" ? "队太长" : "等太久了"), "warn");
  }
  waitOutside(s, elapsed) {
    for (let i = this.visitQueue.length - 1; i >= 0; i--) {
      const ev = this.visitQueue[i], tk = ev.ticket;
      if (!tk) continue;
      const q = tk.patience || opsPatience(s, tk);
      if (!opsWaitMore(q, elapsed * 0.0008, true)) continue;
      this.visitQueue.splice(i, 1);
      if (!opsCancelPendingTicket(s, tk.id)) continue;
      if (ev.waitForSeat) s.ops.today.seatLost++;
      else opsQueueLoss(s.ops.today, "abandonLost");
    }
  }
  runService(s, layout, elapsed) {
    dispatchCleaning(this,s);
    const makers = this.flow.stations.filter(st => !st.reason && st.stand &&
      (layout.pieces[st.index].id.startsWith("gear:") || layout.pieces[st.index].id === "prep"));
    const staffGrid = this.flow.staffGrid;
    const canReach = (st) => !!st?.stand && opsFreeLane(staffGrid,st.stand,0,0);
    for (const a of this.actors) {
      if (a.outside) continue;
      if (this.crew.some(c => c.job?.actor === a)) { a.serviceWait = 0; continue; }
      // 只计被队伍挡住、等收银或等空闲工位的时间。扫码入座、正常行走与实际服务不消耗前台排队耐心。
      const waiting = a.ticket && !a.settled && !a.qr && a.kind !== "rider" && a.state !== "leave";
      if (waiting && a.seg >= a.insideStart - 1) {
        const q = a.ticket.patience || opsPatience(s, a.ticket);
        if (!q.checked) {
          const ahead = this.actors.filter(b => b.id < a.id && b.station === a.station &&
            !b.outside && !b.exiting && !b.ordered && !b.seated && !b.qr && b.state !== "leave" &&
            (b.waitingInLine || b.seg >= b.serviceIndex)).length;
          const pace = isBarKind(a.ticket.dishK) ? 2.4 : 3.2;
          const expected = ahead * pace / Math.sqrt(Math.max(1, this.crew.filter(c => c.on).length));
          if (opsBalk(q, ahead, expected)) { this.turnAway(s, a, "balkLost"); continue; }
        }
        if (a.waitingInLine && opsWaitMore(q, elapsed * 0.0008, a.seg < a.insideStart)) {
          this.turnAway(s, a, "abandonLost");
          continue;
        }
      }
      let assigned = false;
      if (a.state === "pay") assigned = this.assign(s, layout, a, "cash", a.counter, a.service==="buffet"?"selfPickup":"cook");
      else if (a.state === "cook") {
        const tools = A8(a.ev.recipeKind ?? s.kind);
        const choices = makers.filter(st => tools.includes(layout.pieces[st.index].id));
        const ordered = choices.length
          ? choices.map((_, idx) => choices[(a.id + idx) % choices.length])
          : makers;
        const work = ordered.find(canReach) || makers.find(canReach) || a.pickup;
        assigned = this.assign(s, layout, a, "make", work, "collect");
      } else if (a.state === "collect" && (!a.chair || a.seated)) {
        assigned = this.assign(s, layout, a, "collect", a.pickup, a.chair ? "serve" : "ready");
      } else if (a.state === "serve") {
        if (!canReach(a.chair)) {
          a.state = "ready";
          a.serviceWait = 0;
          continue;
        }
        assigned = this.assign(s, layout, a, "serve", a.chair, "ready");
      }
      if (assigned) a.serviceWait = 0;
      else if (["pay", "cook", "collect", "serve"].includes(a.state) && (!a.chair || a.state === "pay" || a.seated)) {
        if (waiting) {
          const q = a.ticket.patience || opsPatience(s, a.ticket);
          if (opsWaitMore(q, elapsed * 0.0008, false)) this.turnAway(s, a, "abandonLost");
          continue;
        }
        // 已付堂食保留送餐兜底，骑手按整趟处理，不能套用散客的中途弃排。
        a.serviceWait = (a.serviceWait || 0) + elapsed;
        if (a.serviceWait > (a.kind === "rider" ? 48000 : 12000)) {
          if (!a.settled && a.ticket) this.turnAway(s, a, null);
          else a.state = "ready";
          a.serviceWait = 0;
        }
      }
    }
    for (const c of this.crew) {
      if (c.trip) { walkShift(c,elapsed); continue; }
      const job = c.job;
      if (!job || (job.action!=="clean" && !this.actors.includes(job.actor))) {
        c.job = null; c.walking = false; c.action = ""; c.carry = false;
        this.parkCrew(c);
        const ret = c.returning;
        if (ret && ret.seg < ret.path.length && opsWalk(c, ret.path[ret.seg], elapsed * 0.0019)) ret.seg++;
        else if (ret && ret.seg >= ret.path.length) c.returning = null;
        continue;
      }
      const {actor: a, station, action, path} = job;
      c.carry = action === "serve";
      c.action = "";
      if (job.seg < path.length) {
        if (opsWalk(c, path[job.seg], elapsed * (.00212 + (c.worker.id%5)*.000085))) job.seg++;
        continue;
      }
      if (action === "make" && !job.started) {
        job.started = true;
        this.p.audio?.kitchen(a.ev?.recipeKind ?? a.ticket?.dishK ?? s.kind);
      }
      c.action = action;
      c.walking = false;
      c.facing = opsVector(c.pt, station.at);
      job.remaining -= elapsed;
      if (job.remaining > 0) continue;
      if (action === "clean") {
        const index=this.dirtyTables.indexOf(job.tableKey);
        if (index>=0) this.dirtyTables.splice(index,1);
        c.job=null; c.action="";
        this.p.audio?.cue("dishes",.12,1500,"ambience");
        continue;
      }
      if (action === "cash") {
        // 堂食顾客在收银台结账瞬间逐单扣料并入账。
        const res = this.settleActor(s, layout, a);
        if (res && !res.ok) {
          a.seatIndex = -1;
          a.exiting = true;
          a.ordered = false;
          a.path = [a.pt, ...a.path.slice(0, a.seg + 1).reverse()];
          a.insideEnd = a.seg + 1 - a.insideStart;
          a.departNormal = a.arriveNormal;
          a.seg = a.insideStart = 0;
          a.state = "leave";
          a.wait = 480;
          c.job = null; c.carry = false; c.action = "";
          continue;
        }
        a.ordered = true;
        if(a.courses)a.ev.recipeKind=a.courses[0].kind;
      }
      if (action === "serve") this.p.audio?.cue("dishes", .16, 9000, "ambience");
      if (action === "collect" && a.chair) {
        const route = staffWalkPath(c, staffGrid, a.chair.stand);
        if (route && this.crew.some(other => other !== c && other.job && opsDist(other.job.station.stand,a.chair.stand)<.52)) {
          a.state="serve"; c.job=null; c.action=""; continue;
        }
        if (route) {
          c.job = { ...job, station: a.chair, action: "serve", path: route, seg: 1, after: "ready", remaining: 420 };
          a.state = "serve";
          a.serviceWait = 0;
          continue;
        }
        // 后厨与前厅隔离时，餐品在出餐口交接后直接转入用餐态，避免堂食顾客卡死。
        a.state = "ready";
        a.serviceWait = 0;
        c.job = null; c.carry = false; c.action = "";
        continue;
      }
      a.state = job.after;
      a.serviceWait = 0;
      c.job = null; c.carry = false; c.action = "";
    }
    if (this.crew.some(c=>c.gone)) this.crew=this.crew.filter(c=>!c.gone);
  }
  // 每次相遇锁定一个让行方向。保留原有通道和目标点，不反复替换下一步。
  guide(a, to, elapsed) {
    const len = opsDist(a.pt, to);
    if (len < 0.001) return 1;
    const ux = (to[0]-a.pt[0])/len, uy = (to[1]-a.pt[1])/len;
    let speed = 1, nearest = Infinity, side = 0, oncoming = false;
    for (const b of [...this.actors, ...this.crew]) {
      if (a === b || b.seated || b.outside) continue;
      const [x,y] = opsVector(a.pt, b.pt);
      const forward = x*ux + y*uy, cross = y*ux - x*uy;
      if (forward < -0.25 || forward > 1.42 || Math.abs(cross) > 0.59) continue;
      const moving = b.motion > 0.18 || b.walking;
      const dir = moving && b.path?.[b.seg+1] ? opsVector(b.pt,b.path[b.seg+1]) : b.facing || [0,0];
      const heading = (ux*dir[0]+uy*dir[1])/(Math.hypot(...dir)||1);
      if (heading < -0.58 && moving && Math.abs(cross) < 0.44) {
        oncoming = true;
        nearest = Math.min(nearest, forward);
      }
      if (heading > 0.78 && moving && forward > 0.03 && Math.abs(cross)<0.42) {
        speed = Math.min(speed, t4((forward-0.40)/0.56, 0.12, 1));
        continue;
      }
      if (forward < nearest) {
        nearest = forward;
        side = heading < -0.65 && b.walking ? 1 : Math.abs(cross) < 0.08 ? 1 : -Math.sign(cross);
      }
      if (forward > 0 && forward < 0.84 && Math.abs(cross) < 0.38) {
        const yields = !a.exiting && (b.exiting || b.worker || b.id < a.id);
        speed = Math.min(speed, yields ? 0.45 : 0.8);
      }
    }
    if (oncoming) {
      // 迎面相遇统一靠各自右手边，不能沿用上一次绕开静止人员的侧向。
      a.lane = side = 1;
      a.keepSide = 560;
    } else if (side && !(a.keepSide > 0)) {
      a.lane = side;
      a.keepSide = 770;
    }
    a.keepSide = Math.max(0, (a.keepSide || 0) - elapsed);
    const strength = side ? t4((1.48-nearest)/0.94,0,1) : 0;
    const width = strength * (a.lane || 0) * (oncoming ? 0.335 : 0.30);
    a.offsetGoal = [-uy*width, ux*width];
    a.pace = (a.pace ?? 1) + (speed - (a.pace ?? 1))*(1-Math.exp(-elapsed/150));
    return a.pace;
  }
  poseVisitors(elapsed) {
    for (const a of this.actors) {
      if (a.outside) continue;
      opsPose(a, elapsed);
      a.sit = t4((a.sit || 0) + elapsed*(a.seated ? 1 : -1)/330, 0, 1);
      if(this.skipping)continue;
      const active = a.seg < a.insideStart || a.seg >= a.insideEnd;
      const offset = a.offset || [0,0], target = a.offsetGoal || [0,0];
      const f = 1-Math.exp(-elapsed/132);
      let next = offset.map((v, i) => v + (target[i]-v)*f);
      if (!active) {
        // 在墙边或窄道中收肩，不把人物中心挤进家具。
        const grid = this.flow?.customerGrid;
        for (let k=1; k<=5; k++) {
          if (!opsFreeLane(grid, a.pt, next[0]*k/5, next[1]*k/5)) {
            next = next.map(v => v*(k-1)/5);
            break;
          }
        }
      }
      a.offset = next;
      a.streetNormal = a.seg < a.insideStart-1 ? a.arriveNormal : a.seg > a.insideEnd ? a.departNormal : null;
      const end = a.path.length-1;
      a.alpha = !a.exiting && !a.ev?.waiter && !a.refilling && a.seg === 0 ? t4(opsDist(a.pt,a.path[0])/1.05,0,1)
        : a.seg === end-1 ? t4(opsDist(a.pt,a.path[end])/1.15,0,1) : a.seg >= end ? 0 : 1;
    }
    if (this.skipping) return; // 只省略视觉侧移，保留步速、起身和碰撞判定。
    // 刚拐弯或两条队伍汇合时，沿双方现有间距微调，保留既定前进方向。
    const walkers = [];
    const join = (p,grid) => {
      if (p.seated || p.done || p.alpha===0 || p.sit>0) return;
      if (!p.ev) {
        const decay=Math.exp(-elapsed/165);
        p.offset=(p.offset || [0,0]).map(v=>v*decay);
        if (!p.streetNormal && !opsFreeLane(grid,p.pt,...p.offset)) p.offset=[0,0];
      }
      walkers.push(p);
    };
    for (const a of this.actors) if (!a.outside) {
      join(a,this.flow?.customerGrid);
      for(const f of a.friends || []) join(f,this.flow?.customerGrid);
    }
    for (const c of this.crew) if (c.walking) join(c,this.flow?.staffGrid);
    else c.offset=null;
    for (let i=0; i<walkers.length; i++) for (let j=i+1; j<walkers.length; j++) {
      const a = walkers[i], b = walkers[j];
      const dx = a.pt[0]+a.offset[0]-b.pt[0]-b.offset[0];
      const dy = a.pt[1]+a.offset[1]-b.pt[1]-b.offset[1];
      const distance = Math.hypot(dx,dy);
      if (distance >= 0.49 || distance < 0.001) continue;
      const delta = Math.min(elapsed*0.00115, (0.49-distance)*0.55)/distance;
      for (const who of [a,b]) {
        const step = who===a ? delta : -delta;
        const x = who.offset[0]+dx*step, y = who.offset[1]+dy*step;
        if (Math.hypot(x,y) > 0.39) continue;
        const grid = who.worker ? this.flow?.staffGrid : this.flow?.customerGrid;
        const clear = (u,v) => who.streetNormal || (opsFreeLane(grid,who.pt,u,v) && opsFreeLane(grid,who.pt,u/2,v/2));
        if (clear(x,y)) who.offset = [x,y];
        else if (clear(x,who.offset[1])) who.offset[0] = x;
        else if (clear(who.offset[0],y)) who.offset[1] = y;
      }
    }
  }
  moveVisitors(elapsed) {
    const closingBell = !!(this.p?.s?.ops?.active && this.p.s.time >= this.p.s.ops.dayCloseAt);
    for (let i = this.actors.length - 1; i >= 0; i--) {
      const a = this.actors[i], lost = a.ev.type === "lost";
      if (!a.outside) moveParty(a,elapsed);
      a.walking = false;
      a.waitingInLine = false;
      a.offsetGoal = null;
      if (a.outside) {
        if (this.actors.some(b => b !== a && !b.outside && opsDist(a.pt, b.pt) < 0.65)) continue;
        a.outside = false;
      }
      if (a.state === "ready") {
        let soldOut = false;
        const hasTickets = a.tickets?.length > 0 || !!a.ticket;
        if (hasTickets && !a.settled && this.p?.s && this.p?.lot) {
          const room = h3(this.p.s, this.p.lot);
          const res = this.settleActor(this.p.s, room.built || room.draft, a);
          if (res && !res.ok) soldOut = true;
        } else if (!hasTickets && a.ev.text) {
          this.spawnFloat(a.pt, a.ev.text, lost ? "warn" : a.ev.redeemed ? "redeem" : "cash");
        }
        a.state = "leave";
        let eatMs = 650;
        if (soldOut) {
          eatMs = 480;
        } else if (a.chair) {
          // 1 游戏分钟 = 1250 动画毫秒，火锅/烤肉/宴席真实用餐可达 75–120 分钟（1.25–2 小时）。
          const dineMin = a.ev?.dineMin || a.ticket?.dineMin || (
            typeof opsDineDuration === "function"
              ? opsDineDuration(a.ev?.recipeKind ?? a.ticket?.dishK ?? 0, a.service, 1 + (a.party?.length || 0))
              : 15
          );
          eatMs = Math.max(4200, dineMin * 1250);
        }
        if (a.courses && a.chair && !soldOut) {
          a.servedCourse=a.course;
          a.state=a.course+1<a.courses.length ? "nextCourse" : "leave";
          eatMs/=a.courses.length;
        }
        a.wait = eatMs;
        a.meal = !soldOut && !!a.chair;
        a.carry = !soldOut && !a.chair && !lost;
      }
      if (a.wait > 0) {
        a.wait -= closingBell && a.state === "leave" && a.meal ? elapsed * 2.2 : elapsed;
        continue;
      }
      if(a.state==="nextCourse"){
        a.course++;
        a.ev.recipeKind=a.courses[a.course].kind;
        a.state="cook";
        continue;
      }
      if (a.state === "qr") {
        // 桌边扫码完成：直接在线下单扣料入账，然后后厨制作、服务员上菜。
        let soldOut = false;
        const hasTickets = a.tickets?.length > 0 || !!a.ticket;
        if (hasTickets && !a.settled && this.p?.s && this.p?.lot) {
          const room = h3(this.p.s, this.p.lot);
          const res = this.settleActor(this.p.s, room.built || room.draft, a);
          if (res && !res.ok) soldOut = true;
        } else if (!hasTickets && a.ev.text) {
          this.spawnFloat(a.pt, a.ev.text, a.ev.redeemed ? "redeem" : "cash");
        }
        if (soldOut) {
          a.state = "leave";
          a.wait = 450;
          continue;
        }
        a.ordered = true;
        a.state = "cook";
        continue;
      }
      if (a.state === "leave") {
        if (!a.exiting) markTableUsed(this,a);
        a.seated = false; a.meal = false; a.exiting = true;
        if (a.sit > 0) continue;
      }
      // 同一柜台前已有更早到达的顾客在办理时，后来的顾客在柜台前一步位置可见排队，不叠在同一格也不隐身卡在门外。
      if (!a.exiting && !a.ordered && !a.qr && a.seg < a.serviceIndex && a.seg >= a.insideStart - 1) {
        const ahead = this.actors.find(
          (b) =>
            b !== a &&
            !b.outside &&
            !b.exiting &&
            !b.ordered &&
            !b.seated &&
            !b.qr &&
            b.station === a.station &&
            b.id < a.id &&
            opsDist(a.pt, b.pt) < 0.72,
        );
        if (ahead) {
          a.waitingInLine = true;
          a.facing = opsVector(a.pt, ahead.pt);
          continue;
        }
      }
      if (!a.exiting && !a.qr && a.seg === a.serviceIndex && !a.ordered) {
        a.facing = opsVector(a.pt, a.station.at);
        if (a.state === "arrival") a.state = lost ? "ready" : a.chair ? "pay" : "cook";
        continue;
      }
      if(!a.exiting&&a.state==="selfPickup"&&a.seg===a.pickupIndex){
        a.facing=opsVector(a.pt,a.pickup.at);
        a.state="toTable"; a.carry=true; a.wait=1350;
        this.p.audio?.cue("dishes",.16,9000,"ambience");
        continue;
      }
      if (!a.exiting && a.seg === a.seatIndex) {
        if (a.qr && a.state === "arrival") {
          a.seated = true;
          a.facing = opsVector(a.chair.at, a.chair.table || a.station.at);
          a.state = "qr";
          a.wait = 700;
          continue;
        }
        if(a.state==="toTable"){
          const type=buffetType(this.p.s);
          const cook=a.rounds[a.round]==="菜品" && type!=="mixed";
          a.refilling=false; a.carry=false;
          a.state=cook ? (type==="pot"?"boiling":"grilling") : "dining";
          a.wait=cook ? 3600 : 900;
          if(cook) this.p.audio?.cue(type==="pot"?"boil":"grill",.20,9500,"ambience","kitchen");
        } else if(["grilling","boiling","dining"].includes(a.state)){
          a.meal=true;
          a.state=a.round+1<a.rounds.length?"refill":"leave";
          a.wait=Math.max(2000,(a.ev.dineMin || a.ticket?.dineMin || 85)*1250/a.rounds.length-3600);
        } else if(a.state==="refill"){
          a.round++;
          if(buffetReturnTrip(a,this.flow,this.p.s)) continue;
          a.state="leave";
        }
        a.seated = true;
        a.facing = opsVector(a.chair.at, a.chair.table || a.station.at);
        continue;
      }
      const to = a.path[a.seg + 1];
      if (!to) {
        if (!a.friends?.some(f=>!f.done)) this.actors.splice(i,1);
        continue;
      }
      const pace = this.guide(a, to, elapsed);
      const stop = a.exiting ? a.path.length - 1 : a.qr ? a.seatIndex : a.state==="selfPickup" ? a.pickupIndex : a.ordered ? a.seatIndex : a.serviceIndex;
      let budget = elapsed * (a.exiting ? 0.00148 : .001*(a.speed || 1.26)) * pace;
      while (budget > 0 && a.seg < stop) {
        const next = a.path[a.seg+1], remaining = opsDist(a.pt,next);
        if (!opsWalk(a, next, budget)) break;
        a.seg++;
        if (!a.exiting && a.seg === a.insideStart && a.kind === "customer")
          this.p.audio?.cue("door", .16, 8000, "ambience");
        budget -= remaining;
      }
    }
    this.poseVisitors(elapsed);
  }
  tick(now) {
    const p = this.p,
      s = p.s,
      ops = s?.ops;
    if (!ops?.active) {
      if (this.state || this.actors.length || this.crew.length) this.reset();
      this.lastTs = now;
      return false;
    }
    const lot = p.lot,
      shape = T3(lot),
      room = h3(s, lot),
      layout = room.built || room.draft;
    const kinds = s.venture?.dishes?.length ? s.venture.dishes : [s.kind];
    const routeKey = this.skipping && this.routeKey && this.state===s && this.skipChecked
      ? this.routeKey : JSON.stringify([shape.poly, shape.doors, layout, kinds]);
    this.skipChecked=!!this.skipping;
    if (this.routeKey == null && this.state == null) {
      this.state = s;
      this.routeKey = routeKey;
    } else if (this.routeKey !== routeKey || this.state !== s) {
      this.reset();
      this.state = s;
      this.routeKey = routeKey;
    }
    if (!this.skipping && (!p.overlay?.shopScene || p.opening.active || p.drawer.active || p.calc.open || p.pending)) {
      this.lastTs = now;
      return false;
    }
    if (ops.phase==="open" && ops.today) {
      this.dirtyTables=ops.today.dirtyTables || [];
      if (this.dirtyTables.length && !this.flow) this.flow=l7(shape,layout,kinds,true);
      if (ops.speed && !ops.today.dirtyTables) ops.today.dirtyTables=this.dirtyTables;
    }
    if (ops.phase === "open" && !ops.speed) {
      if(!this.visitQueue.length && ops.today?.pendingTickets?.some(t=>t.waitingOutside)){
        for(const tk of ops.today.pendingTickets.filter(t=>t.waitingOutside))
          this.visitQueue.push(opsVisitorFromTicket(tk));
        frontLine(shape,this,s,0,true);
        this.lastTs=now;
        return true;
      }
      this.lastTs = now;
      return false;
    }
    const dt = this.lastTs ? Math.min(250, Math.max(0, now - this.lastTs)) : 40;
    this.lastTs = now;

    const minPerSec = ops.speed >= 3 ? 4.5 : ops.speed === 2 ? 2 : 0.8;
    const animScale = ops.phase === "open" ? minPerSec / 0.8 : 1;
    this.noticeTime += dt;
    const elapsed = dt * animScale;
    this.clock += elapsed;
    if (!this.flow) this.flow = l7(shape, layout, kinds, true);
    if (this.dirtyTables.length && this.checkedTables!==this.flow) {
      const keys=new Set(diningSeats(s.venture?.service,layout,this.flow).map(opsTableKey));
      for(let i=this.dirtyTables.length-1;i>=0;i--)
        if (!keys.has(this.dirtyTables[i])) this.dirtyTables.splice(i,1);
      this.checkedTables=this.flow;
    }
    if (ops.phase==="open" && s.time>=ops.dayCloseAt && !ops.today.pendingTickets?.length &&
        !this.actors.length && !this.dirtyTables.length) this.clockingOut=true;
    this.syncCrew(s, shape, layout);

    // 读档或重置动画后，未绑定画面人物的待结单统一重新排入进店/骑手队列，绝不无声扣款或幽灵收钱。
    if (ops.phase === "open" && ops.today?.pendingTickets?.length) {
      const activeIds = new Set();
      for (const a of this.actors) {
        if (a.settled) continue;
        for (const tk of a.tickets?.length ? a.tickets : a.ticket ? [a.ticket] : []) activeIds.add(tk.id);
      }
      for (const ev of this.deliveryQueue) if (ev.ticket) activeIds.add(ev.ticket.id);
      for (const ev of this.visitQueue) if (ev.ticket) activeIds.add(ev.ticket.id);
      for (const tk of ops.today.pendingTickets.slice()) {
        if (activeIds.has(tk.id)) continue;
        const ev = opsVisitorFromTicket(tk);
        if (tk.ch === 2) this.deliveryQueue.push(ev);
        else this.visitQueue.push(ev);
        activeIds.add(tk.id);
      }
    }

    // 换班时未进入画面的订单可以撤下，已经进场的人应自行离开。
    if (ops.phase === "open") {
      const onDuty = this.crew.filter(c => c.on);
      const skills = staffedSkills(s, onDuty.map(c => c.worker));
      this.actors = this.actors.filter(a => {
        const actorKinds = a.tickets?.length ? a.tickets.map((tk) => tk.dishK) : [a.ev.recipeKind];
        if (a.settled || a.state === "leave" || a.state === "ready" || a.ev.type === "lost" ||
            actorKinds.some((k) => skills.includes(k)) || (onDuty.length && ["serve","collect"].includes(a.state))) return true;
        if (!a.settled) for (const tk of a.tickets?.length ? a.tickets : a.ticket ? [a.ticket] : []) opsCancelPendingTicket(s, tk.id);
        a.settled = true;
        if (a.outside) return false;
        for (const c of this.crew) if (c.job?.actor === a) c.job = null;
        if (!a.seated) {
          a.path = [a.pt, ...a.path.slice(0, a.seg + 1).reverse()];
          a.insideEnd = a.seg + 1 - a.insideStart;
          a.departNormal = a.arriveNormal;
          a.seg = a.insideStart = 0;
        }
        a.state = "leave";
        return true;
      });
      // 无人值班或无对应手艺时，清空尚未进店的候位/外卖队列，不空挂待结单。
      for (const qList of [this.visitQueue, this.deliveryQueue]) {
        for (let i = qList.length - 1; i >= 0; i--) {
          const ev = qList[i];
          if (ev.ticket && !skills.includes(ev.ticket.dishK)) {
            opsCancelPendingTicket(s, ev.ticket.id);
            qList.splice(i, 1);
          }
        }
      }
    }
    // 门外候位顾客与等待骑手取餐的外卖单：有空座/空位立刻派真实人物进店，绝不无声结钱。
    if (ops.phase === "open" && this.deliveryQueue.length) {
      const rest = this.spawnActors(shape, layout, this.flow, this.deliveryQueue.splice(0));
      if (rest.length) this.deliveryQueue.unshift(...rest);
    }
    if (ops.phase === "open" && this.visitQueue.length) {
      if (this.visitQueue.some(ev=>ev.ticket?.waitingOutside && !ev.waiter))
        frontLine(shape,this,s,0,true);
      const rest = this.spawnActors(shape, layout, this.flow, this.visitQueue.splice(0));
      if (rest.length) this.visitQueue.unshift(...rest);
      this.waitOutside(s, elapsed);
      frontLine(shape,this,s,elapsed);
    }
    // 按本时段的铺前流量安排路人，不以全天累计人数推高深夜街景。
    // 常速 75 秒等于游戏一小时，拥挤时只展示部分行人。
    if (this.pedMinute !== s.time || this.pedLot !== lot) {
      this.pedMinute = s.time;
      this.pedLot = lot;
      this.prepRate = ops.phase === "open" ? 0 : it(s, s.time).main;
    }
    const walkRate = ops.phase === "open" ? ops.today?.walkRate ?? 0 : this.prepRate;
    this.pedBudget = walkRate > 0 ? Math.min(1, (this.pedBudget || 0) + walkRate * elapsed / 75000) : 0;
    if (this.peds.length < 6 && this.pedBudget >= 1 && this.clock >= (this.nextPed ?? 0)) {
      const dir = this.lastDir === 1 ? -1 : 1;
      this.lastDir = dir;
      this.nextPed = this.clock + 1020;
      this.pedBudget = 0;
      const id = this.uid++;
      this.peds.push({
        id, dir,
        x: dir > 0 ? -2.2 : shape.w + 2.2,
        y: shape.h + (dir > 0 ? 0.62 : 1.28),
        spd: dir > 0 ? 0.94 : 1.04,
        face: (id * 7) % 13,
        shirt: ["#7d9e8a", "#c98b5b", "#6c89ad", "#b87687", "#a5966a"][id % 5],
      });
    }
    for (let i = this.peds.length - 1; i >= 0; i--) {
      const ped = this.peds[i];
      const travel = ped.spd * elapsed / 1000;
      ped.x += ped.dir * travel;
      ped.gait = (ped.gait || 0) + travel * Math.PI / 0.44;
      ped.alpha = t4(Math.min(ped.x+2.2, shape.w+2.2-ped.x)/1.2,0,1);
      if (ped.x < -2.2 || ped.x > shape.w + 2.2) this.peds.splice(i, 1);
    }

    // 2. Update in-shop customer & rider movement
    // 高倍速分小步移动，避免一帧越过站位或丢掉大段制作时间。
    const steps = Math.max(1, Math.ceil(elapsed / 50));
    for (let i = 0; i < steps; i++) {
      const slice = elapsed / steps;
      this.moveVisitors(slice);
      this.runService(s, layout, slice);
      for (const c of this.crew) opsPose(c, slice);
    }
    this.floats = this.floats.filter(fl => this.noticeTime - fl.born < fl.ttl);
    for (const a of this.actors) this.mealComment(a, layout);

    // 实时同步真实在座人数与真实排队人数到营运中心，绝不虚报排队或满座。
    if (ops.phase === "open" && ops.today) {
      ops.today.seatedNow = this.actors.reduce((n,a)=>n+Number(!!a.seated)+(a.friends || []).filter(f=>f.seated).length,0);
      const beingServed = new Set(this.crew.filter((c) => c.job?.actor).map((c) => c.job.actor));
      const queuedInShop = this.actors.filter(
        (a) =>
          !a.exiting &&
          !a.seated &&
          a.state !== "leave" &&
          !beingServed.has(a) &&
          (a.waitingInLine || ["pay", "cook", "collect"].includes(a.state)),
      ).length;
      ops.today.indoorQueue = queuedInShop;
      ops.today.queueNow = queuedInShop + this.visitQueue.length;
    }

    // 3. Advance operating simulation clock if open and unpaused
    if (ops.phase !== "open" || !ops.speed) return this.actors.length > 0 || this.peds.length > 0 || this.floats.length > 0 || this.crew.some(c=>c.trip || c.walking);
    // 参考动物园之星/过山车之星三档节奏，且人物动作倍速与时钟倍速匹配，避免高倍速产生假性积压：
    // 1x = 0.8分/秒（1小时≈75秒），2x = 2.0分/秒（1小时=30秒），3x = 4.5分/秒（1小时≈13秒）。
    if (s.time >= ops.dayCloseAt) {
      // 不再接新单。保留角色、取餐、送餐与离场动画，暂停/读档不重置宽限时间。
      const today = ops.today;
      today.closingMs = (today.closingMs || 0) + elapsed;
      if (today.closingMs < 60000 &&
          (today.pendingTickets?.length || this.actors.length || this.floats.length ||
            this.dirtyTables.length || this.crew.some(c=>c.worker.id))) return true;
      if (this.skipping) { this.finished=true; return true; }
      const rec = opsCloseDay(s, lot);
      this.reset();
      p.store?.();
      openDaySummary(p.workshop, rec);
      return true;
    }
    this.simAcc += (dt / 1000) * minPerSec;
    if (this.simAcc >= 1) {
      const stepMin = Math.floor(this.simAcc);
      this.simAcc -= stepMin;
      const spawned = opsStep(s, lot, stepMin, this.flow, true);
      // 本帧刚收完的桌先叫老号，再接本批新客。
      if (spawned.length && this.visitQueue.length) {
        const rest=this.spawnActors(shape,layout,this.flow,this.visitQueue.splice(0));
        this.visitQueue.push(...rest);
      }
      if (spawned.length) {
        if (spawned.some(ev => ev.ticket && ev.channel === 2)) p.audio?.cue("order", .26, 6000);
        const overflow = this.spawnActors(shape, layout, this.flow, spawned);
        if (overflow.length) {
          for (const ev of overflow) {
            if (!ev.ticket) continue;
            // 实时画面中绝不允许“人没来就收钱”：外卖排骑手队，堂食/外带排门外候位队，候位超限则真实流失撤单。
            if (ev.type === "rider" || ev.channel === 2) {
              if (this.deliveryQueue.length < 9) {
                this.deliveryQueue.push(ev);
              } else {
                opsCancelPendingTicket(s, ev.ticket.id);
                ops.today.queueLost++;
              }
            } else if (ev.waitForSeat && ev.partySize>opsTableCapacities(layout,this.flow,s.venture?.service).maxTable) {
              // 店内根本没有匹配桌型，不发永远叫不到的号。
              if (opsCancelPendingTicket(s,ev.ticket.id)) ops.today.seatLost++;
            } else if (this.visitQueue.length < 6) {
              ev.ticket.waitingOutside=true;
              frontTicket(ops,ev.ticket);
              this.visitQueue.push(ev);
              ops.today.queueNow++;
            } else {
              if (opsCancelPendingTicket(s, ev.ticket.id)) {
                if (ev.waitForSeat) ops.today.seatLost++;
                else opsQueueLoss(ops.today, "balkLost");
              }
            }
          }
        }
      }
      const checked = opsFinishKolCheck(s);
      if (checked && !this.skipping) {
        p.store?.();
        p.toast?.(checked.name + " 核查完成 · " + checked.clue, checked.isFake ? "warn" : "ok");
      }
      if (s.time >= ops.dayCloseAt) return true;
      if (!this.skipping && maybeTriggerOpsEvent(p)) return true;
    }
    return true;
  }
};

// 收银和短评使用独立的显示时钟。布局只读取实时人物，不改变订单、队列或存档。
function opsNotices(cam, shape, layout, ops, live) {
  const signs = [];
  const add = (pt, text, tone, age = 0) => {
    if (onStorey(shape, pt[0])) {
      const [x, y] = cam.pixel(pt, 1.55);
      signs.push({ x, y, text, tone, age });
    }
  };
  for (const fault of ops.faults) {
    const pc = layout.pieces.find(p => p.id === fault.id);
    if (pc) add([pc.x, pc.y], "设备故障", "fault");
  }
  if (ops.phase === "open") {
    const sign = shape.level !== 2 && frontQueueSign(live);
    if (sign) add(sign.pt, sign.text, sign.tone);
    const recent = live.floats.slice().reverse();
    function addFloats(tone) {
      for (const fl of recent) {
        if (fl.tone !== tone || !onStorey(shape, fl.pt[0])) continue;
        const age = ((live.noticeTime || 0) - fl.born) / fl.ttl;
        if (age < 1) add(fl.pt, fl.text, tone, age);
      }
    }
    addFloats("warn");
    addFloats("call");
    let urgent, ratio = 0, rider;
    for (const a of live.actors) {
      if (a.outside || a.exiting || a.settled || !onStorey(shape, a.pt[0]) || (shape.level === 2 && a.streetNormal)) continue;
      if (a.kind === "rider") {
        if (a.seg >= a.serviceIndex && a.tickets?.length > 1) rider = a;
        continue;
      }
      const q = a.ticket?.patience;
      if (q && q.effort >= q.warn && q.effort / q.limit > ratio &&
          (a.waitingInLine || ["pay", "cook", "collect"].includes(a.state)) &&
          !live.crew.some(c => c.job?.actor === a)) {
        urgent = a;
        ratio = q.effort / q.limit;
      }
    }
    if (urgent) add(urgent.pt, ratio >= .76 ? "快等不及了" : "还要多久？", "wait");
    addFloats("redeem");
    addFloats("cash");
    addFloats("comment");
    if (rider) add(rider.pt, "取" + rider.tickets.length + "单", "rider");
  }
  const boss = cam.people.find(p => !p.worker.id);
  if (boss) signs.push({x:boss.x, y:boss.y-boss.h, text:"店长", tone:"boss", age:0});
  return signs;
}

// 号牌、故障与店长共用同一组占位。保留工具栏和楼层按钮，优先提示需要处理的事。
function placeOpsNotices(g, cam, shape, signs) {
  const area = cam.noticeArea || cam.rect;
  const left = area.left + 3, right = area.left + area.width - 3;
  const top = area.top, bottom = top + area.height;
  const placed = [], shown = new Set();
  let count = 0;
  for (const sign of signs) {
    const {x:px, y:py, tone, text, age} = sign;
    const fixed = ["queue","late","fault","boss"].includes(tone);
    if (!fixed && (count >= 3 || shown.has(tone))) continue;
    if (px < area.left || px > right+3 || py < top || py > bottom+28) continue;
    const width = Math.min(146, Math.ceil(g.measureText(text).width) + (tone === "boss" ? 10 : 16));
    const x = t4(px, left + width/2, right - width/2);
    const lift = tone === "cash" ? 10 * age : 0;
    const base = t4(py - 14 - lift, top + 11, bottom - 14);
    let fallback;
    for (const dy of (tone === "boss" ? [0] : [0, -26, -52])) {
      const y = base + dy;
      if (y < top+11 || (cam.noticeArea && (
        (cam.rect.height >= 740 && x+width/2 >= 380 && y < 234) ||
        (shape.landing && x-width/2 <= 62 && y < 250)))) continue;
      if (placed.some(p => Math.abs(p.x-x) < (p.width+width)/2+3 && Math.abs(p.y-y) < 25)) continue;
      const slot = {...sign, x, y, width, tip: px};
      if (cam.heads?.some(h => Math.abs(h.x-x) < width/2+h.radius && Math.abs(h.y-y) < 10+h.radius)) {
        // 满店时，紧急消息和号牌仍保留最近的无重叠位置。
        if (!fallback && ["queue","late","fault","warn","call","wait"].includes(tone)) fallback = slot;
        continue;
      }
      fallback = slot;
      break;
    }
    if (fallback) {
      placed.push(fallback);
      if (!fixed) count++;
      shown.add(tone);
    }
  }
  return placed;
}

const opsNoticeColors = {
  fault:["#a73721","#fff7e3"], late:["#a73721","#fff7e3"],
  queue:["#205e53","#fff8de"], boss:["#644131e8","#fff8de"],
  warn:["#ffeddd","#9f341d"], wait:["#ffeddd","#9f341d"],
  call:["#e7f8e8","#196453"], cash:["#21634e","#fffbdc"],
  redeem:["#375e84","#f6fbff"], rider:["#fff0c2","#804217"],
  comment:["#fff9ec","#65422c"],
};
function drawOpsOverlayInScene(g, cam, shape, layout, s, live) {
  if (!s.ops?.active) return;
  const signs = opsNotices(cam, shape, layout, s.ops, live);
  const {rect, poly} = shopArt(g);
  g.save();
  g.font = 'bold 11px "Microsoft YaHei", sans-serif';
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (const {x,y,width,tip,tone,text,age} of placeOpsNotices(g, cam, shape, signs)) {
    const [paper, ink] = opsNoticeColors[tone];
    g.globalAlpha = t4((1-age)*4, 0, 1);
    const h = tone === "boss" ? 8 : 9;
    rect(x-width/2, y-h+2, width, 2*h, "#49251133", h);
    rect(x-width/2, y-h, width, 2*h, paper, h, ink, 1);
    if (["comment","wait","warn","call"].includes(tone)) {
      const tx = t4(tip, x-width/2+10, x+width/2-10);
      poly([[tx-4,y+h],[tx,y+h+4],[tx+4,y+h]],ink);
      poly([[tx-4,y+h-1],[tx,y+h+2.5],[tx+4,y+h-1]],paper);
    }
    g.fillStyle = ink;
    g.fillText(text, x, y+.5, width-8);
  }
  g.restore();
}
