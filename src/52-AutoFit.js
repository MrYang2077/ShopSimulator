// 依照铺面轮廓试排。只返回草图，扣款、回收和竣工均走施工单。
function autoShopLayout(s, lot, kinds, style) {
  const shape=T3(lot), W=shape.stair?.w || shape.w, H=shape.h;
  const mode=s.venture?.service;
  const required=P4(kinds);
  const tools=required.filter(id=>id!=="counter" && id!=="pass");
  const doorway=shape.doors[0] || [W/2,H];
  const turns=style%2 ? [0,1,3,2] : [0,3,1,2];
  if (H<5.6 && W>H) turns.unshift(turns.splice(1,1)[0]);
  let best, score=-Infinity;
  function grade(plan) {
    let flow=l7(shape,plan,kinds);
    // 不以牺牲通行换座位。若桌椅挡住设备或自身无法入座，退回可用的方案。
    const failures=new Set(flow.issues.filter(st=>st.seat).map(st=>st.index));
    if (failures.size) {
      plan.pieces=plan.pieces.filter((pc,i)=>!failures.has(i));
      flow=l7(shape,plan,kinds);
    }
    if (flow.issues.length || flow.problems.length || flow.missing.length ||
        flow.usable.length!==kinds.length || checkDining(s,lot,plan,flow)) return false;
    const seats=diningSeats(mode,plan,flow).length;
    if (seats>score) { best=plan; score=seats; }
    return seats>=Math.min(8,Math.max(1,Math.floor(lot.area/12)));
  }
  for(const turn of turns) {
    const w=turn%2?H:W, h=turn%2?W:H;
    const plan=I8();
    plan.style=style;
    const at=(u,v)=>turn===0?[u,v]:turn===1?[W-v,u]:turn===2?[W-u,H-v]:[v,H-u];
    const piece=(id,u,v,rot=0,left=0)=>{
      const [x,y]=at(u,v);
      return {id,x:i0(x+left),y:i0(y),turn:(turn+rot)%4};
    };
    const fits=(pc,space=0)=>!L5(shape,plan,pc) && (!space || plan.pieces.every(prev=>{
      const [pw,ph]=A2(prev),[cw,ch]=A2(pc);
      return Math.abs(prev.x-pc.x)>=(pw+cw)/2+space ||
        Math.abs(prev.y-pc.y)>=(ph+ch)/2+space;
    }));
    // 台面沿同一条操作走廊排列。削角、楼梯或门挡住目标时就近换位。
    const place=(id,x,y,back)=>{
      let found, price=Infinity;
      for(const rot of [0,1]){
        const [a,b]=A2({id,turn:rot});
        for(let v=b/2+.06;v<=h-b/2;v+=.2){
          const base=Math.abs(v-y)*(back?2:1)+rot*.45;
          if(base>=price) continue;
          for(let u=a/2+.06;u<=w-a/2;u+=.2){
            const cost=base+Math.abs(u-x);
            if(cost>=price)continue;
            const pc=piece(id,u,v,rot);
            if(fits(pc)){price=cost;found=pc;}
          }
        }
      }
      if(found)plan.pieces.push(found);
      return !!found;
    };
    const front=Math.min(h*.57,Math.max(2.15,Math.min(3,h*.32)));
    const split=required.includes("pass"), flip=style%2;
    // 宽铺把设备收拢在操作通道附近，避免为了取单横穿整面墙。
    const span=Math.min(w,Math.max(4.5,tools.reduce((n,id)=>n+l2(id)[1]+.26,0)));
    const inset=(w-span)/2;
    const register=inset+(split ? .87 : Math.min(span*.39,1.95));
    if(!place("counter",flip?w-register:register,front,false))continue;
    if(split&&!place("pass",flip ? inset+.86:w-inset-.86,front,false))continue;
    if(!tools.every((id,i)=>place(id,inset+span*(i+.5)/tools.length,.47,true)))continue;
    if (kinds.length) C8(shopLevel(shape,1),plan,1,at(inset,0),at(w-inset,front-.45));
    // 保留入口和楼梯通道。二楼优先排包厢，首层保留散台。
    const floors=shape.stair?[0,shape.stair.x]:[0];
    const baseId=mode==="buffet"?"setGrill":mode==="banquet"?"setHall":
      ["set2","setCafe","set4","setDiner"][style];
    const [tw,th]=A2({id:baseId,turn:0});
    const dx=(mode==="banquet"?3.05:tw)+.74, dy=(mode==="banquet"?2.8:th)+.79;
    for(const left of floors) {
      const start=left ? .12:front+.8, depth=h-start;
      const cols=Math.max(1,Math.floor(w/dx)), rows=Math.max(1,Math.floor(depth/dy));
      for(let row=0;row<rows;row++){
        for(let col=0;col<cols;col++){
          const priv=mode==="banquet" && (left || !shape.stair) && (col===cols-1 && (cols>1 || row===rows-1));
          const id=priv?"setPrivate":baseId;
          const u=(col+.5)*w/cols,v=start+(row+.5)*depth/rows;
          const options=mode?[id]:[id,...(id!=="set2"?["set2"]:[]),"setSolo"];
          let seat;
          search:for(const table of options)for(const rot of [0,1]) {
            for(const shift of [0,-.38,.38,-.78,.78]){
              const pc=piece(table,u+shift,v,rot,left);
              const [pw,ph]=A2(pc);
              if(!left && Math.abs(pc.x-doorway[0])<pw/2+.46 && Math.abs(pc.y-doorway[1])<ph/2+1.06) continue;
              if(fits(pc,.38)){seat=pc;break search;}
            }
          }
          if(seat)plan.pieces.push(seat);
        }
      }
    }
    const furnished=F4(plan);
    for (const left of floors) {
      for(const edge of [.4,w-.4]) {
        const pc=piece(style===3 || (style===2 && edge>.4)?"lamp":"plant",edge,h-.4,0,left);
        if(fits(pc,.09))plan.pieces.push(pc);
      }
    }
    if(grade(plan) || (plan.pieces.length!==furnished.pieces.length && grade(furnished))) break;
    if(!mode && !best){
      const simple={...furnished,pieces:furnished.pieces.filter(p=>required.includes(p.id)),zones:{}};
      grade(simple);
    }
  }
  if(!best && mode){
    const plan=diningDraft(lot,mode);
    plan.style=style;
    if(!plan.pieces.some((p,i)=>L5(shape,plan,p,i)))grade(plan);
  }
  return best;
}

// 与营业寻路用同一批站点。指向设备的短线用于区分并排设备的操作侧。
function drawFitStands(g,cam,shape,layout,flow,selected) {
  const seen=new Set(), labels=[];
  const hasPass=flow.stations.some(st=>!st.reason && layout.pieces[st.index].id==="pass");
  for(const st of flow.stations) {
    if (!onStorey(shape,st.at[0])) continue;
    const pc=layout.pieces[st.index],focus=st.index===selected;
    if (hasPass && isBareBar(pc.id)) continue;
    if (st.seat && pc.id!=="setPrivate" && !focus && !st.reason) continue;
    const add=(pt,ch,col)=>{
      if (!pt) return;
      const key=pt.join(",")+ch;
      if(seen.has(key))return;
      seen.add(key);
      const [x,y]=cam.pixel(pt,.04),[a,b]=cam.pixel(st.table||st.at,.04);
      labels.push({x,y,a,b,ch,col,focus});
    };
    if(st.reason) add(pc.id==="setPrivate"?st.table:st.at,"!","#b93b2a");
    else if(st.seat) add(st.stand, pc.id==="setPrivate"?"门":"客","#107357");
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
