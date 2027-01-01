// 票号和耐心属于待结单。人物、站位和行走进度只保存在本轮实时场景里。
function opsVisitorFromTicket(tk) {
  return {
    type: tk.ch===2 ? "rider" : "customer", channel:tk.ch, recipeKind:tk.dishK,
    partySize:tk.partySize,orderMode:tk.orderMode,dineMin:tk.dineMin,
    itemCount:tk.items?.reduce((n,it)=>n+(it.qty||1),0)||1,
    hasSeasoning:tk.addons?.some(ad=>/小料|蘸料/.test(ad.name))||false,ticket:tk
  };
}
function frontTicket(ops, ticket) {
  if (!ticket || ticket.ch!==0 || ops.numbering===false) return "";
  if (!ticket.queueNo) {
    const group = ticket.partySize>4 ? "C" : ticket.partySize>2 ? "B" : "A";
    const today = ops.today;
    today.nextQueueNo=(today.nextQueueNo||0)+1;
    ticket.queueNo=group+String(today.nextQueueNo).padStart(2,"0");
  }
  return ticket.queueNo;
}
function frontLabel(ops,ticket) {
  return ops.numbering!==false && ticket.queueNo || (ticket.ch===0 ? (ticket.partySize||1)+"位" : "外带");
}
function frontLine(shape, live, s, elapsed, restore=false) {
  const [doorX,doorY]=shape.doors[0], width=shape.stair?.w || shape.w;
  const dir=doorX<width/2 ? 1 : -1;
  for (const [i,ev] of live.visitQueue.entries()) {
    const ticket=ev.ticket;
    if (!ticket || restore && !ticket.waitingOutside) continue;
    ticket.waitingOutside=true;
    frontTicket(s.ops,ticket);
    const col=i%3, row=Math.floor(i/3);
    const spacing=Math.min(1.05,Math.max(.65,(Math.max(width-doorX,doorX)-1.1)/2));
    const x=doorX+dir*(.96+col*spacing), y=doorY+.6+row*.86;
    const person=ev.waiter ?? (ev.waiter={
      pt:[restore ? x : x+dir*1.25,y], face:(ticket.id*7)%13, kind:"customer", streetNormal:[0,1],
      shirt:["#e07b53","#58997f","#6a88b8","#c9748f","#8674b7"][ticket.id%5],
      id:ticket.id,alpha:restore ? 1 : 0,
    });
    person.alpha=Math.min(1,person.alpha+elapsed/320);
    person.label=frontLabel(s.ops,ticket);
    person.impatient=ticket.patience?.effort>=ticket.patience?.warn;
    if (opsWalk(person,[x,y],elapsed*.0015)) person.facing=opsVector(person.pt,shape.doors[0]);
    opsPose(person,elapsed);
  }
}
function queuePanel(screen,p,ops,y) {
  const line=p.opsLive?.visitQueue || [], enabled=ops.numbering!==false;
  const waiting=line.length ? line.map(ev=>ev.ticket) : (ops.today?.pendingTickets||[]).filter(tk=>tk.waitingOutside);
  screen.box(15,y,402,104,12,"#fff4df");
  screen.text("门口候位 · "+waiting.length+" 组",29,y+25,16,X);
  screen.button(273,y+9,128,34,enabled?"取号已开":"取号已关",()=>{
    ops.numbering=!enabled;
    for (const tk of waiting) frontTicket(ops,tk);
    if (line.length) frontLine(T3(p.lot),p.opsLive,p.s,0);
    p.toast(ops.numbering?"按空桌大小自动叫号":"继续排队，隐藏号码");
  },enabled?D:"white",enabled?"white":X,14);
  screen.text(enabled?"A 1–2 位  ·  B 3–4 位  ·  C 5 位以上  ·  按桌型叫号":"按到店顺序为能坐下的客人安排座位",29,y+60,13,q);
  screen.text(waiting.map(tk=>frontLabel(ops,tk)).join("  ") ||
    (enabled && ops.today?.lastCalled ? "上次叫号  "+ops.today.lastCalled : "目前无人等位"),29,y+85,14,D,"left",true,365);
}
function drawQueueLabels(g, cam, live) {
  g.save();
  g.font='bold 10px "Microsoft YaHei", sans-serif';
  g.textAlign="center";g.textBaseline="middle";
  const {rect}=shopArt(g);
  // 缩小时把号码排成门口的小号牌，避免遮住店内的餐桌。
  const people=(live.visitQueue||[]).map(ev=>ev.waiter).filter(Boolean);
  if (people.length) {
    const points=people.map(a=>cam.pixel(a.pt,1.38));
    const cols=Math.min(people.length,3), rows=Math.ceil(people.length/cols);
    const mid=points.reduce((sum,pt)=>sum+pt[0],0)/points.length;
    const left=t4(mid-cols*16,cam.rect.left+3,cam.rect.left+cam.rect.width-cols*16*2-3);
    const top=Math.min(...points.map(pt=>pt[1]))-rows*17;
    people.forEach((a,i)=>{
      const x=left+i%cols*32+16,y=top+Math.floor(i/cols)*17+8;
      g.globalAlpha=a.alpha;
      rect(x-15,y-8,30,16,a.impatient?"#b74427":"#205e53",6,"#fff3ce",1);
      g.fillStyle="#fff9df";g.fillText(a.label,x,y+.4,27);
    });
  }
  g.restore();
}
