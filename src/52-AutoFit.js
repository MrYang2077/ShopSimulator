// 四套格局共用摆放、营业寻路和报价规则，模板只定义优先顺序。
const fitThemes = [
  {name:"暖木散座", tables:["set2","set4","set2"], trim:["chalk","library","plant"], divider:"wall"},
  {name:"花园茶座", tables:["setCafe","setCafe","setSolo"], trim:["bloom","flowers","plant"], divider:"flowers"},
  {name:"砖巷围桌", tables:["setSix","set4","set2"], trim:["lantern","lucky","radio"], divider:"wall"},
  {name:"屏风卡座", tables:["setDiner","setCafe","setDiner"], trim:["lamp","fish","bloom"], divider:"screen"}
];

// 厨房会沿后墙或侧墙展开。所有摆放都转换回实铺坐标再检查门、缺角和楼梯。
function fitCandidate(shape, required, mode, style, turn, variant, buffetTable="setGrill") {
  const W=shape.stair?.w || shape.w, H=shape.h, w=turn?H:W, h=turn?W:H;
  const theme=fitThemes[style], plan=I8(), pieces=plan.pieces, lanes=[];
  plan.style=style;
  const at=(u,v)=>turn===0?[u,v]:turn===1?[W-v,u]:[v,H-u];
  const local=([x,y])=>turn===0?[x,y]:turn===1?[y,W-x]:[H-y,x];
  const [doorX,doorY]=local(shape.doors[0]);
  const pc=(id,u,v,rot=0,left=0,length)=>{
    const [x,y]=at(u,v);
    const p={id,x:i0(x+left),y:i0(y),turn:(turn+rot)%4};
    if (length) p.length=length;
    return p;
  };
  const empty={pieces:[]}, occupied=[];
  const bounds=obj=>{
    const [width,height]=A2(obj);
    return [obj.x,obj.y,width/2,height/2];
  };
  function fits(obj,gap=0,keepLane=true) {
    const [x,y,hw,hh]=bounds(obj);
    if(keepLane)for(const lane of lanes) {
      if(Math.abs(x-lane[0])<hw+lane[2]-.001 && Math.abs(y-lane[1])<hh+lane[3]-.001)return false;
    }
    for(const prev of occupied) {
      if(Math.abs(x-prev[0])<hw+prev[2]+gap-.001 && Math.abs(y-prev[1])<hh+prev[3]+gap-.001)return false;
    }
    return !L5(shape,empty,obj);
  }
  function put(obj,gap=0,keepLane=true) {
    if (!fits(obj,gap,keepLane))return false;
    pieces.push(obj);occupied.push(bounds(obj));return true;
  }
  // 通道只在生成过程中占位，保存的仍是普通可编辑家具和划区。
  function reserve(u,v,a,b,left=0){
    const [x,y]=at(u,v);
    lanes.push([x+left,y,(turn?b:a)/2,(turn?a:b)/2]);
  }
  const split=required.includes("pass");
  const tools=required.filter(id=>id!=="counter" && id!=="pass");
  const rank=id=>id==="fridge"?0:id==="sink"?1:id==="prep"?2:3;
  tools.sort((a,b)=>rank(a)-rank(b));
  // 沿墙找到可连续操作的最长区段，避开凹口。窄铺允许设备在操作台两侧折返。
  let start=0,end=0,run=-1;
  for(let t=0;t<=Math.ceil(w*10);t++){
    const u=t/10;
    const good=u<w && [.12,.8,1.6,2.32].every(v=>z5(shape.poly,...at(u+.025,v)));
    if(good && run<0)run=u;
    if(!good && run>=0){if(u-run>end-start){start=run;end=Math.min(u,w);}run=-1;}
  }
  if(end-start<3.35)return;
  const side=(style===1 || style===3)!==!!variant;
  const ordered=side?tools.slice().reverse():tools.slice();
  const len=id=>Math.ceil(l2(id)[1]*10)/10+.06;
  const bank=ordered.slice(), wings=[[],[]], depth=[0,0];
  const lineWidth=()=>bank.reduce((sum,id)=>sum+len(id),0);
  // 暖木以后墙直排为主，花园折出一翼，砖巷将备餐区包入矮隔断，轻奢两翼围合。
  const fold=variant===0 && h>=5.8 ? [0,1,0,2][style] : 0;
  const first=Number(side);
  while(bank.length>1 && (lineWidth()>end-start-.16 || (wings[0].length+wings[1].length)<fold)){
    const wing=depth[first]<=depth[1-first]?first:1-first;
    const id=wing?bank.pop():bank.shift();
    wings[wing].push(id);
    depth[wing]+=len(id);
  }
  const gap=style===2 ? .18:.08;
  const runWidth=split?2.9+gap:1.5;
  const extraWidth=wings.map(ids=>ids.length ? .89:0);
  const span=Math.min(end-start,Math.max(lineWidth()+.16,split?4.08:3.35)+extraWidth[0]+extraWidth[1]);
  const offset=start+(end-start-span)*[.5,side?1:0,side?0:1,side ? .23:.77][style];
  const a=offset,b=offset+span;
  // 转角有空间时把侧排推到墙角。窄铺先沿背墙排满，再从两端向前延伸。
  const recess=lineWidth()+.14+extraWidth[0]+extraWidth[1]<=span;
  const origin=recess ? .06:.9;
  const top=Math.max([2.1,2.15,2.25,2.25][style],
    ...depth.map(d=>d+origin+.43));
  if(h-top<1.28 && (mode || variant===0))return;
  let cursor=a+(span-lineWidth()+(recess?extraWidth[0]-extraWidth[1]:0))/2;
  for(const id of bank){
    if(!put(pc(id,cursor+len(id)/2,.45)))return;
    cursor+=len(id);
  }
  for(const [j,wing] of wings.entries()){
    cursor=origin;
    for(const id of wing){
      if(!put(pc(id,j?b-.45:a+.45,cursor+len(id)/2,j?1:3)))return;
      cursor+=len(id);
    }
  }
  // 收银靠近顾客通道，出餐靠近制作设备，中间保留一条贯通的员工走廊。
  const middle=Math.max(a+runWidth/2+.1,Math.min(b-runWidth/2-.1,
    (a+b)/2+(style===0?0:side ? .32:-.32)));
  const counterX=split?middle+(side?1:-1)*(.7+gap/2):middle;
  if(!put(pc("counter",counterX,top)))return;
  if(split&&!put(pc("pass",middle+(side?-1:1)*(.75+gap/2),top)))return;
  // 柜面两翼扩展自取区，保留顾客和后厨各自站位。
  if(mode==="buffet") {
    for(const dir of [side?-1:1,side?1:-1]){
      const u=middle+dir*(runWidth/2+.78);
      if(u<.74 || u>w-.74)continue;
      if(put(pc("pass",u,top),.02)) reserve(u,top+.74,1.48,.82);
    }
  }
  const doorClear=turn?Math.abs(doorY-top):h-top;
  if(doorClear<.8 && (turn===1?middle+runWidth/2>w-1:turn===3?middle-runWidth/2<1:false))return;
  C8(shopLevel(shape,1),plan,1,at(a,0),at(b,top-.12));
  const tail=side?middle-runWidth/2:middle+runWidth/2;
  const sign=side?-1:1;
  const pathWidth=Math.min(1.2,Math.max(.92,w*.115));
  // 厨房实物分隔仅封一端，另一端为员工出口。靠门的外带等候区不摆桌。
  const extra=side?tail-a:b-tail;
  // 双翼靠近柜面时，从短翼放行，不能用隔断封掉员工唯一出口。
  const shortExit=depth[first] && top-origin-depth[first]<1.12;
  const lip=shortExit ? 0 : Math.floor((extra-.08)*10)/10;
  if(lip>=.42){
    const id=style===1 && lip>=1.3?"flowers":style===3 && lip>=1.42?"screen":"wall";
    const span=id==="wall"?Math.min(2.5,lip):l2(id)[1];
    put(pc(id,tail+sign*(span/2+.05),top,0,0,id==="wall"?span:0));
  }
  if(!shortExit && style===2 && !wings[1-first].length && span>=4.4){
    const wallLen=Math.floor((top-1.15)*10)/10;
    put(pc("wall",side?a+.12:b-.12,1+wallLen/2,1,0,wallLen));
  }
  reserve((a+b)/2,top/2,b-a,top+.75);
  reserve(middle,top+.77,runWidth+.4,.88);
  const floors=shape.stair?[0,shape.stair.x]:[0];
  for(const left of floors){
    const center=left || turn?w/2:doorX;
    const aisle=turn && !left?Math.max(top+.78,doorY):top+.92;
    if(!left && turn)reserve(w/2,aisle,w,pathWidth,left);
    if(!turn || left)reserve(center,h/2,pathWidth,h,left);
    if(!left && !turn)reserve(doorX,h-.65,1.66,1.3);
    if(shape.stair){
      if(!turn)reserve(left?w/4:w*.75,h/2,w/2+1,1.1,left);
      else reserve(w/2,h/2,1.1,h,left);
    }
    if(!left)for(const [x,y] of shape.doors.slice(1)){
      const [u,v]=local([x,y]);
      reserve(u,v,2.6,2);
    }
  }
  // 每层留出迎宾点，放置各风格的标志陈设。
  for (const left of floors) {
    const trim=theme.trim[0];
    const [u,v]=left?[w/2,h]:[doorX,doorY];
    const edge=turn && !left ? (u>w/2?w-.44:.44):v;
    const spots=turn && !left ? [[edge,v+1.42],[edge,v-1.42]]:[[u+1.42,h-.43],[u-1.42,h-.43]];
    spots.push([w-.5,h-.45],[.5,h-.45],[.48,.44],[w-.48,.44]);
    for(const [x,y] of spots)if(put(pc(trim,x,y,turn?1:0,left),.12))break;
  }
  const seatsStart=pieces.length;
  let halls=0,rooms=0;
  const roomType=roomCatalog[style];
  for(const left of floors) {
    const startV=left?0:top+1.28;
    const privateSide=style%2===0?1:0;
    // 主通道两边分别排布，整列优先对齐；短列和临窗余量使用双人或单人桌。
    const banks=[];
    if(turn && !left){
      const cross=Math.max(top+.78,doorY);
      banks.push([.08,w-.08,startV,cross-pathWidth/2,0],[.08,w-.08,cross+pathWidth/2,h-.08,1]);
    }else{
      const center=left?w/2:doorX;
      banks.push([.08,center-pathWidth/2,startV,h-.08,0],[center+pathWidth/2,w-.08,startV,h-.08,1]);
    }
    function choose(order,region,west,north,rotFirst,slack=.52) {
      const [x0,x1,y0,y1]=region;
      for(const id of order)for(const rot of [rotFirst,1-rotFirst]){
        const [dx,dy]=A2({id,turn:rot});
        if(dx>x1-x0+.01 || dy>y1-y0+.01)continue;
        const chairs=["setHall","setSix","setDiner","set4"].includes(id);
        const gap=chairs ? .34:0;
        let x=west?x0+dx/2:x1-dx/2,y=north?y0+dy/2:y1-dy/2;
        if(rot && (x<dx/2+.3 || x>w-dx/2-.3))x+=west?gap:-gap;
        if(!rot && (y<dy/2+.3 || y>h-dy/2-.3))y+=north?gap:-gap;
        if(x-dx/2<x0-.01 || x+dx/2>x1+.01 || y-dy/2<y0-.01 || y+dy/2>y1+.01)continue;
        const obj=pc(id,x,y,rot,left);
        if(put(obj,slack)){
          if(id==="setHall")halls++;
          if(isDiningRoom(id))rooms++;
          return {dx,dy};
        }
      }
    }
    function tableList(row,col,bank){
      if(mode==="buffet")return [buffetTable,"set4","set2"];
      if(mode==="banquet"){
        const priv=shape.stair ? left && (col===0 || !rooms) : bank===privateSide && col===0 && (!rooms || halls>rooms*2);
        return priv?[roomType,"setPrivate","setBamboo","setHall"]:["setHall"];
      }
      const first=theme.tables[(row+col+bank+(left?1:0))%3];
      return [...new Set([first,...theme.tables,style===1 || style===3?"setCafe":"set2","setSolo"])];
    }
    for(const [x0,x1,y0,y1,bank] of banks){
      if(x1-x0<.85 || y1-y0<.82)continue;
      const west=bank===0, north=style===1 || style===3;
      let col=0;
      for(let pos=0;pos<x1-x0-.8;col++){
        let used=0,row=0;
        for(let off=0;off<y1-y0-.8;){
          const bounds=[x0+(west?pos:0),x1-(west?0:pos),y0+(north?off:0),y1-(north?0:off)];
          const rot=style===1 && x1-x0>2.48 || style===3 && x1-x0>3.6 || style===2 && bank===1?1:0;
          const hit=choose(tableList(row,col,bank),bounds,west,north,rot);
          if(!hit){ off+=.24; continue; }
          used=Math.max(used,hit.dx);
          off+=hit.dy+(style===3 ? .85:.64);
          row++;
        }
        pos+=used?used+.64:.28;
      }
    }
    // 宽店后厨两翼与缺角余地也可用作堂食。优先在周边补位，避开预留走道。
    const fill = (id,rotate,step=.36) => {
      const [dx,dy]=A2({id,turn:rotate});
      for(let y=h-dy/2-.08;y>=dy/2;y-=step){
        for(let x=dx/2+.08;x<=w-dx/2;x+=step){
          const obj=pc(id,x,y,rotate,left);
          if(!put(obj,.5)) continue;
          if(id==="setHall")halls++;
          if(isDiningRoom(id))rooms++;
          x+=dx+.18;
        }
      }
    };
    if(mode==="banquet"){
      if (!rooms && (left || !shape.stair)) fill(roomType,0);
      if (!halls || w>8) fill("setHall",0);
    } else if(mode==="buffet") fill(buffetTable,style%2);
    else {
      const id=style===0 || style===2?"set2":"setCafe";
      fill(id,0);fill(id,1);
      if(w*h<85 || style===1)fill("setSolo",style===1?1:0,.44);
    }
  }
  if(pieces.length===seatsStart && (mode || !variant))return;
  const bare=pieces.length;
  // 两组卡座间加屏风，花园用花箱；砖巷用短隔墙，暖木保留开放通道。
  for(const left of floors){
    let count=0;
    for(const t of pieces.slice(seatsStart,bare)){
      if(!onStorey(shopLevel(shape,left?2:1),t.x))continue;
      const [x,y]=local([t.x-left,t.y]),[dx,dy]=A2({...t,turn:(t.turn+turn)%4});
      const sep=theme.divider, length=sep==="wall"?Math.min(1.65,dx-.1):l2(sep)[1];
      if(style===0 && pieces.some(o=>o.id==="wall")) break;
      for(const sign of [1,-1]){
        const obj=pc(sep,x,y+sign*(dy/2+.34),0,left,sep==="wall"?length:0);
        if(put(obj,sep==="flowers" ? .05:.15)){
          count++;break;
        }
      }
      if(count>=Math.max(1,Math.floor(w*h/38)))break;
    }
    const pool=theme.trim.slice(1).concat(theme.trim.slice(0,Math.floor(w*h/55)));
    for(const [i,id] of pool.entries()){
      const anchors=[[.42,h-.44],[w-.45,h-.45],[.44,.48],[w-.45,.45],[.46,h*.52],[w-.46,h*.52]];
      const targets=anchors.slice(i).concat(anchors.slice(0,i));

      search:for(const [x,y] of targets)for(const rot of [0,1]){
        const [dx,dy]=A2({id,turn:rot});
        const obj=pc(id,t4(x,dx/2+.08,w-dx/2-.08),t4(y,dy/2+.08,h-dy/2-.08),rot,left);
        if(put(obj,.12))break search;
      }
    }
  }
  return {plan,bare,seatsStart};
}

// 站位要落在同一连通区，并按真实网格距离比较收银、制作、取餐和送餐的绕行。
function fitWalks(shape,plan,flow,mode) {
  const all=flow.stations.filter(st=>!st.reason && st.stand);
  const devices=all.filter(st=>!st.seat);
  const counter=devices.find(st=>plan.pieces[st.index].id==="counter");
  const pass=devices.find(st=>plan.pieces[st.index].id==="pass")||counter;
  if(!counter?.customer || !pass?.customer) return;
  const front=opsRouteTree(shape,flow.customerGrid,counter.customer);
  const staff=opsRouteTree(null,flow.staffGrid,pass.stand);
  if(!front || !staff || !front.seat(pass.customer))return;
  const distance=path=>{
    let d=0;
    if(!path)return Infinity;
    for(let j=1;j<path.length;j++)d+=opsDist(path[j-1],path[j]);
    return d;
  };
  const self=mode==="buffet";
  const guestStart=self?opsRouteTree(shape,flow.customerGrid,pass.customer):front;
  if(!guestStart)return;
  const line=distance(front.entry),via=self?distance(front.seat(pass.customer)):0;
  let cook=0,served=0,walk=0,worst=0;
  for(const st of devices) {
    const d=distance(staff.from(st.stand));
    if(!Number.isFinite(d))return;
    cook+=d;
  }
  for(const st of all)if(st.seat){
    const guest=distance(guestStart.seat(st.stand)), worker=distance(staff.from(st.stand));
    if(!Number.isFinite(guest+worker))return;
    walk+=guest+(self?via:worker); worst=Math.max(worst,self?guest:worker); served++;
  }
  return {line,via,cook:cook/devices.length,serve:walk/Math.max(1,served),worst};
}
function autoShopLayout(s,lot,kinds,style) {
  const shape=T3(lot),mode=s.venture?.service,required=P4(kinds);
  const options=style===1?[1,0,3]:style===3?[3,0,1]:[0,3,1];
  const buffetTable=mode==="buffet" && buffetType(s)==="grill" ? "setGrill" : "set4";
  let best,score=-Infinity, takeout;
  function rate({plan,bare,seatsStart}){
    const trial=(p)=>{
      const flow=l7(shape,p,kinds,true);
      if (flow.issues.length || flow.problems.length || flow.missing.length ||
        flow.usable.length!==kinds.length || checkDining(s,lot,p,flow))return {flow};
      const walks=fitWalks(shape,p,flow,mode);
      if(!walks)return {flow};
      const seats=diningSeats(mode,p,flow).length;
      const trim=p.pieces.filter(pc=>isDecoration(pc.id)||pc.id==="wall").length;
      const counters=mode==="buffet" ? buffetStations(p,flow).length : 0;
      const roomBonus=mode==="banquet" && p.pieces.some(pc=>isDiningRoom(pc.id)) ? 10 : 0;
      const value=roomBonus+counters*12+seats+Math.min(5,trim)*.36 - walks.cook*.5-walks.line*.12-walks.serve*.11-walks.worst*.08;
      if(!seats && !mode && !takeout) takeout=p;
      if(value>score && seats) { best=p;score=value; }
      return {flow,valid:!!seats};
    };
    let status=trial(plan);
    if(status.valid)return;
    // 装饰若占用必需站位，仅移除冲突附近的物件。保留可用桌组。
    const conflicts=status.flow.issues.map(st=>plan.pieces[st.index]);
    if(conflicts.length && bare<plan.pieces.length){
      plan={...plan,pieces:plan.pieces.filter((pc,i)=>i<bare || !conflicts.some(other=>ro(pc,other,.86)))};
      status=trial(plan);
      if(status.valid)return;
    }
    const remove=new Set(status.flow.issues.filter(st=>st.seat).map(st=>st.index));
    if(remove.size && remove.size<bare-seatsStart){
      trial({...plan,pieces:plan.pieces.filter((pc,i)=>!remove.has(i))});
    }
  }
  for(const turn of options){
    const candidate=fitCandidate(shape,required,mode,style,turn,0,buffetTable);
    if(candidate)rate(candidate);
  }
  if(!best || (mode==="buffet" && best.pieces.filter(pc=>pc.id==="pass").length<2))for(const turn of options){
    const next=fitCandidate(shape,required,mode,style,turn,1,buffetTable);
    if(next)rate(next);
    if(best && (mode!=="buffet" || best.pieces.filter(pc=>pc.id==="pass").length>=2))break;
  }
  return best || takeout;
}

// 与营业寻路用同一批站点。指向设备的短线用于区分并排设备的操作侧。
function drawFitStands(g,cam,shape,layout,flow,selected) {
  const seen=new Set(), labels=[];
  const hasPass=flow.stations.some(st=>!st.reason && layout.pieces[st.index].id==="pass");
  for(const st of flow.stations) {
    if (!onStorey(shape,st.at[0])) continue;
    const pc=layout.pieces[st.index],focus=st.index===selected;
    if (hasPass && isBareBar(pc.id)) continue;
    if (st.seat && !isDiningRoom(pc.id) && !focus && !st.reason) continue;
    const add=(pt,ch,col)=>{
      if (!pt) return;
      const key=pt.join(",")+ch;
      if(seen.has(key))return;
      seen.add(key);
      const [x,y]=cam.pixel(pt,.04),[a,b]=cam.pixel(st.table||st.at,.04);
      labels.push({x,y,a,b,ch,col,focus});
    };
    if(st.reason) add(isDiningRoom(pc.id)?st.table:st.at,"!","#b93b2a");
    else if(st.seat) add(st.stand, isDiningRoom(pc.id)?"门":"客","#107357");
    else {
      add(st.stand,"员","#345eae");
      add(st.customer,"客","#107357");
    }
  }
  g.save();
  g.textAlign="center";g.textBaseline="middle";g.lineCap="round";
  for(const {x,y,a,b,ch,col,focus} of labels.sort((a,b)=>Number(a.focus)-Number(b.focus))){
    const size=focus?10:t4(cam.m*.21,7,9);
    const k=Math.min(.94,(size+8)/(Math.hypot(a-x,b-y)||1));
    g.globalAlpha=focus||selected<0||ch==="!"?1:.67;
    if(ch!=="!"){
      g.beginPath();g.moveTo(x,y);g.lineTo(x+(a-x)*k,y+(b-y)*k);
      g.strokeStyle="#fff7da";g.lineWidth=4;g.stroke();
      g.strokeStyle=col;g.lineWidth=2;g.stroke();
    }
    g.beginPath();g.arc(x,y,size,0,Math.PI*2);
    g.fillStyle=col;g.fill();g.strokeStyle=focus?"#ffdf76":"#fff9e9";g.lineWidth=focus?2.4:1.4;g.stroke();
    g.font="bold "+Math.round(size*1.4)+"px Microsoft YaHei,sans-serif";
    g.fillStyle="white";g.fillText(ch,x,y+.7);
  }
  g.restore();
}
