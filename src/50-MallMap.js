// 星港汇室内导览。四层共用垂直交通核，分铺线随楼层变化。坐标只用于导览，装修仍取租约轮廓。
const mallShell=[[0,40],[40,0],[315,0],[360,45],[360,424],[314,470],[38,470],[0,432]];
const mallExits=[[175,0,0,"东门"],[196,470,Math.PI,"西门"],[0,235,-Math.PI/2,"北门"],[360,235,Math.PI/2,"南门"]];
const mallLayouts=new Map();
function mallPlanUnits(floor){
  if(mallLayouts.has(floor))return mallLayouts.get(floor);
  const plans=Array(32);
  // 门号按原合同固定。外圈主力店、临街店和两条内街围绕挑空中庭。
  function unit(room,l,t,r,b,edge,corner=0){
    const x=(l+r)/2,y=(t+b)/2;
    const poly=corner===1?[[l,t+37],[l+37,t],[r,t],[r,b],[l,b]]:
      corner===2?[[l,t],[r-42,t],[r,t+42],[r,b],[l,b]]:
      corner===3?[[l,t],[r,t],[r,b-42],[r-42,b],[l,b]]:
      corner===4?[[l,t],[r,t],[r,b],[l+35,b],[l,b-35]]:[[l,t],[r,t],[r,b],[l,b]];
    const door=edge==="W"?[l,y,1]:edge==="E"?[r,y,1]:[x,edge==="N"?t:b,0];
    plans[room-1]={poly,door,label:[x,y+(corner?(corner<=2?10:-10):0)],width:r-l,height:b-t};
  }
  const cut=([2,0,3,-2])[floor-1];
  const row=(rooms,edges,top,bottom,side,first=0,last=0)=>{
    rooms.forEach((room,i)=>unit(room,edges[i]+1,top,edges[i+1]-1,bottom,side,
      i===0?first:i===rooms.length-1?last:0));
  };
  // 首层东北翼连排展车，西北翼整租给大型超市。
  unit(9,5,5,165,91+cut,"S",1);
  row([10,11,12,2],[183,227+cut,268,309,356],5,91+cut,"S",0,2);
  row([6,22,23],[4,62,115+cut,180],379+cut,465,"N",4);
  row([24,25,26,7],[209,243,276+cut,308,356],379+cut,465,"N",0,3);
  for(const [i,[top,bottom]] of [[111,167],[169,222],[248,300],[302,359]].entries()){
    unit([1,13,14,8][i],5,top,68,bottom,"E");
    unit([3,15,16,5][i],292,top,355,bottom,"W");
  }
  for(const [i,[top,bottom,edge]] of [[112,175,"N"],[294,358,"S"]].entries()){
    row(i?[27,28,29]:[17,18,19],[84,116+cut,147,180],top,bottom,edge);
    row(i?[30,31,32]:[20,21,4],[180,212,244+cut,276],top,bottom,edge);
  }
  mallLayouts.set(floor,plans);
  return plans;
}
function mallProjection(view,H){
  const top=82,bottom=H-112,scale=view.scale;
  const m=Math.min(1.01,(bottom-top-46)/470)*scale;
  const xRange=scale===1?0:Math.max(56,180*m-90);
  const yRange=scale===1?0:Math.max(60,235*m-(bottom-top)/2+90);
  view.dx=t4(view.dx,-xRange,xRange);
  view.dy=t4(view.dy,-yRange,yRange);
  const cx=238+view.dx,cy=(top+bottom)/2+view.dy;
  return {top,bottom,cx,cy,m,pixel:([x,y])=>[cx+(x-180)*m,cy+(y-235)*m],
    world:(x,y)=>[(x-cx)/m+180,(y-cy)/m+235]};
}
const mallTones={
  "营业":["#f4bd86","#bf8054","#7f3a17"],
  "招租":["#a9ebd6","#3db592","#005e49"],
  "转让":["#dfcff9","#ae91e0","#613995"],
  "我的店":["#b9dafe","#488ee4","#184fa6"],
  "已租":["#e8ebed","#c6cdd1","#68757e"],
  "筹备中":["#e8ebed","#c6cdd1","#68757e"]
};
function mallMatches(info,state){
  if(state==="零售")return !!info.u.retail;
  if(state==="餐饮")return !info.u.retail;
  return info.state===state;
}
function mallRetailTone(sector){
  return sector==="market"||sector==="car"||sector==="tech"?["#c0d9d3","#769c91","#225851"]:
    sector==="lux"?["#f1c99a","#c49663","#764421"]:
    sector==="beauty"?["#efbda2","#c48969","#783e2d"]:
    ["#f5d9b4","#cc9f74","#754129"];
}
function mallPalette(info){
  return info.u.retail?mallRetailTone(info.u.sector):mallTones[info.state];
}
function mallSymbol(info){
  return info.u.sector||({"招租":"free","转让":"sale","营业":"food","我的店":"mine"})[info.state]||"shop";
}
// 室内外共用檐口、条窗和雨棚，经营状态与图例始终取同一套颜色。
function mallFacade(g,info,plan,selected,m,night=false){
  const {poly,line,rect}=shopArt(g);
  const [fill,border,ink]=mallPalette(info);
  const edge=t4(.9/m,.56,1.55);
  poly(plan.poly,selected?"#c3e6ff":fill,selected?"#1675d3":border,selected?2.7:edge);
  const [x,y,v]=plan.door;
  const sign=Math.sign(v?plan.label[0]-x:plan.label[1]-y);
  const fascia=(a,b)=>v?[x+b*sign,y+a]:[x+a,y+b*sign];
  const band=(a,b,t,d,color)=>poly([fascia(a,t),fascia(b,t),fascia(b,d),fascia(a,d)],color);
  const trim=info.state==="营业"&&!info.u.retail?"#b75931":ink;
  band(-9,9,0,4,trim);
  if(m<.68)return;
  for(let j=-7;j<9;j+=4)band(j,j+2,0,3.5,night?"#ffdf98":"#fff6db");
  line([fascia(-9,4),fascia(9,4)],trim,edge*.75);
  if(!selected){
    const rim=plan.poly.map(([a,b])=>[a+Math.sign(plan.label[0]-a)*1.6,b+Math.sign(plan.label[1]-b)*1.6]);
    for(let i=0;i<rim.length;i++){
      const a=rim[i],b=rim[(i+1)%rim.length];
      line([a,b],b[0]>a[0]?"#fff4cf":"#72402d44",edge);
    }
  }
  if(plan.width>100){
    for(let j=0;j<3;j++){
      const x=37+j*37;
      rect(x,15,29,10,"#a2c5bf",1,"#668780",edge);
      for(let k=6;k<29;k+=6)line([[x+k,15],[x+k,25]],"#fff7de",edge);
    }
  }
  if(m<1.25)return;
  const len=(v?plan.height:plan.width)*.5-4;
  for(let j=-len;j+3<len;j+=5){
    if(j<10&&j+3> -10)continue;
    band(j,j+3,1,3,night?"#ffe7a4":"#627e79");
  }
}
function mallLabel(g,text,x,y,size,color,width=260,weight=600,align="center"){
  g.font=weight+" "+size+"px 'Microsoft YaHei',sans-serif";
  g.textAlign=align;g.textBaseline="middle";g.fillStyle=color;
  g.fillText(text,x,y,width);
}
function indoorSymbol(g,x,y,type,size=1){
  const {rect,line,dot,poly}=shopArt(g);
  g.save();g.translate(x,y);g.scale(size,size);
  const c="#477a74";
  rect(-11,-11,22,22,c,5);
  if(type==="escalator"){
    line([[-7,5],[-4,5],[4,-4],[7,-4]],"white",2.2);
    line([[-7,1],[-5,1],[3,-8]],"white",1.3);
    dot(-4,-5,1.6,"white");
  }else if(type==="lift"){
    for(const i of [-1,1]){line([[i*4,i*6],[i*4,-i*6]],"white",1.8);
      line([[i*4-3,-i*2],[i*4,-i*6],[i*4+3,-i*2]],"white",1.7);}
  }else if(type==="wc"){
    for(const i of [-4,4]){dot(i,-5,1.85,"white");line([[i,-1],[i,6]],"white",2);
      if(i<0)rect(i-2.3,-2,4.6,5,"white",1);else poly([[i,-3],[i-3,4],[i+3,4]],"white");}
  }else mallLabel(g,"i",0,0,17,"white",18,700);
  g.restore();
}
function mallPublicSpace(g,floor,street=false){
  const {poly,line,rect,dot}=shopArt(g);
  const shell=mallShell;
  poly(shell.map(([x,y])=>[x+2,y+4]),"#70401f40","#70401f22",3);
  poly(shell,"#fff4d9","#926a4d",2);
  poly(shell.map(([x,y])=>[180+(x-180)*.984,235+(y-235)*.984]),null,"#d7b487",1);
  for(const x of [76,284])for(const y of [102,182,286,368]){
    rect(x-4.5,y-4.5,9,9,"#d5b78a",2,"#fff9ef",1);
    dot(x+1,y+1,4.6,"#99745255");
    dot(x,y,4.2,"#658856");
    dot(x-1,y-1,3.2,"#9fbd68");
    dot(x-2,y-2,1.6,"#dce894");
  }
  // 两侧门厅的休息长椅与花池沿通道布置，留出中央的直行空间。
  for(const x of [53,307])for(const y of [228,242]){
    rect(x-11,y-2,22,4,"#ad7244",1.5,"#f4dcaf",.8);
    line([[x-10,y],[x+10,y]],"#f1bf7d",.8);
    for(const dx of [-13,13]){
      dot(x+dx,y,3,"#60845a");
      dot(x+dx-1,y-1,2,"#9ab96e");
    }
  }
  // 东西走廊直通两侧的垂直交通，内街两端留出绕行通道。
  for(const x of [91,269]){
    rect(x-11,193,22,83,"#e7dbc0",4,"#bc9e72",1);
    indoorSymbol(g,x,206,x===91?"wc":"info",.72);
    indoorSymbol(g,x,235,"lift",.75);
    if(!street)mallLabel(g,"客梯",x,259,8,"#2e6558",22);
  }
  // 中庭挑空，环廊内侧栏杆和两部相向扶梯。
  const cut=[[124,198],[141,181],[219,181],[236,198],[236,270],[219,287],[141,287],[124,270]];
  poly(cut,"#a9ccc0","#698c80",1.4);
  poly(cut.map(([x,y])=>[180+(x-180)*.9,234+(y-234)*.9]),"#d4e9dd","#fffdf4",1.6);
  for(let x=150;x<=210;x+=15)line([[x,187],[x,281]],"#87a99f47",.8);
  for(let y=205;y<=265;y+=15)line([[131,y],[229,y]],"#fff4ce99",1);
  for(const sign of [-1,1]){
    const x=180+sign*55;
    rect(x-9,207,18,55,"#dcc3a2",3,"#99795c",1);
    for(let j=210;j<260;j+=4)line([[x-6,j],[x+6,j]],"#f7fafb",1.35);
    indoorSymbol(g,x,234,"escalator",.93);
    for(const y of [193,275]){
      const u=180+sign*20;
      rect(u-11,y-3,22,6,"#96c3ab",3);
      for(const k of [-7,0,7])dot(u+k,y,3.8,k?"#8dbea5":"#73ab8c");
    }
  }
  if(!street)mallLabel(g,"中庭",180,231,15,"#2e6558",78,700);
  if(!street)mallLabel(g,floor===1?"花园广场":"挑空区",180,250,10.5,"#446f64",70,500);
  // 仅首层直通室外。
  for(const [x,y,rot,title] of mallExits){
    g.save();g.translate(x,y);g.rotate(rot);
    if(floor===1){
      rect(-10,-2,20,4,"white");
      poly([[-5,-8],[0,0],[5,-8]],"#38886e");
      if(street){g.restore();continue;}
      if(!rot||rot===Math.PI){g.rotate(-rot);mallLabel(g,title,0,rot?17:-17,11,"#377762");}
      else {g.rotate(-rot);mallLabel(g,title,rot<0?22:-22,0,10,"#377762");}
    }else{
      line([[-10,6],[-4,6],[0,2],[4,6],[10,6]],"#a7bec7",1.5);
    }
    g.restore();
  }
}

function mallSurroundings(g){
  const {poly,line,rect}=shopArt(g);
  const walk="#fff8e9",edge="#dfcbad",block="#ecdbbf";
  // 室外街区压低对比度，商场外轮廓和店内走廊保持清楚。
  for(let x=-480;x<=750;x+=112)for(let y=-550;y<=1060;y+=128)
    if(x<-120||x>400||y<-140||y>540)rect(x,y,98,104,block,6,edge,.9);
  for(const pts of [[[-500,-53],[90,-53],[420,-53],[810,-120]],[[-80,-450],[-80,449],[-170,760]],[[423,-400],[423,420],[540,680]],[[-320,529],[780,529]]]){
    line(pts,"#d3c7b7",26);line(pts,walk,23);line(pts,"#f9ebcc",1.5);
  }
  poly([[-60,-26],[16,-26],[-22,20],[-22,94],[-60,104]],"#d1e7d6");
  poly([[361,494],[405,445],[430,504],[324,504]],"#d6ead8");
  for(const pts of [[[-19,380],[-19,445],[26,490],[155,490]],[[201,-20],[322,-20],[380,38],[380,228]]])
    line(pts,"#f9fbf6",6);
}
function mallMapUnit(g,info,plan,selected,muted,m){
  const {rect}=shopArt(g),{state,code,u}=info;
  const ink=mallPalette(info)[2];
  const [x,y]=plan.label;
  const open=state==="营业",available=state==="招租"||state==="转让";
  g.save();
  if(muted)g.globalAlpha=.35;
  mallFacade(g,info,plan,selected,m);
  const detail=m>=1.32,k=t4(1/m,.4,1.14);
  const title=available?(state==="招租"?"招租":u.name):open?u.name:state;
  const shade=selected?"#135584":ink;
  const symbol=mallSymbol(info);
  const textWidth=plan.width-3;
  const split=title.length>=4&&textWidth<44*k;
  const hasSymbol=open||available||state==="我的店";
  if(hasSymbol){
    const yy=y-(detail?18:split?13:10)*k;
    mallStreetPin(g,x,yy,symbol,7.3*k);
  }
  const mid=y+(detail?0:hasSymbol?8:0)*k;
  const size=(plan.width>=58?12:10.6)*k;
  if(split){
    const n=Math.ceil(title.length/2);
    mallLabel(g,title.slice(0,n),x,mid-5.3*k,size,shade,textWidth,700);
    mallLabel(g,title.slice(n),x,mid+5.3*k,size,shade,textWidth,700);
  }else mallLabel(g,title,x,mid,size,shade,textWidth,700);
  if(detail)mallLabel(g,String(code),x,y+17*k,10*k,shade,textWidth,500);
  if(selected){
    const north=Math.min(...plan.poly.map(p=>p[1]));
    const bottom=Math.max(...plan.poly.map(p=>p[1]));
    rect(x-10,plan.door[1]===north?bottom-6:north+2,20,4,"#217ed1",2);
  }
  g.restore();
}
function mallMapButton(p,x,y,w,h,text,action,fill="white",fg="#335068",size=14){
  const g=p.ctx,{rect}=shopArt(g);
  rect(x,y+2,w,h,"#1f40511b",9);
  rect(x,y,w,h,fill,9,"#4e627217",1);
  mallLabel(g,text,x+w/2,y+h/2+.7,size,fg,w-6,700);
  p.hits.push([x,y,w,h,action]);
}
function drawMallMap(p,view,units,actions){
  const g=p.ctx,H=p.H,cam=mallProjection(view,H),{top,bottom,m,cx,cy}=cam;
  const {rect,poly,line,dot}=shopArt(g),floor=view.floor;
  const plans=mallPlanUnits(floor);
  const selected=units.find(info=>info.u.room===view.room);
  const ink="#523528",teal="#187b6b",grey="#80654c";
  const button=(...args)=>mallMapButton(p,...args);
  g.save();g.lineJoin="round";g.lineCap="round";
  rect(0,0,432,H,"#f5ecd8");
  p.hits.push([0,top,432,bottom-top,actions.clear]);
  g.save();g.beginPath();g.rect(0,top,432,bottom-top);g.clip();
  g.translate(cx,cy);g.scale(m,m);g.translate(-180,-235);
  mallSurroundings(g);mallPublicSpace(g,floor);
  for(const info of units){
    const plan=plans[info.u.room-1];
    mallMapUnit(g,info,plan,info===selected,view.filter&&!mallMatches(info,view.filter),m);
    const points=plan.poly.map(cam.pixel);
    const xs=points.map(v=>v[0]),ys=points.map(v=>v[1]);
    const x=Math.max(0,Math.min(...xs)),y=Math.max(top,Math.min(...ys));
    const w=Math.min(432,Math.max(...xs))-x,h=Math.min(bottom,Math.max(...ys))-y;
    if(w>0&&h>0)p.hits.push([x,y,w,h,()=>actions.select(info),(px,py)=>z5(points,px,py)]);
  }
  g.restore();
  // 中庭两侧的扶梯连接相邻楼层，首层与顶层均提示实际去向。
  for(const side of [-1,1]){
    const [x,y]=cam.pixel([180+side*55,234]);
    const to=floor===1?2:floor===4?3:floor+side;
    if(y<top+14||y>bottom-14||x<0||x>432)continue;
    const w=Math.min(43,34*m),h=Math.min(65,52*m);
    p.hits.push([x-w/2,y-h/2,w,h,()=>actions.change(to)]);
    if(view.scale>1.15 && y+19*m<bottom-8 && y+19*m>top+8)
      mallLabel(g,(to>floor?"↑ ":"↓ ")+to+"F",x,y+19*m,Math.min(12,9*m),"#254f4a",w);
  }
  // 楼层控制固定在左侧，换层时保持缩放与对齐，便于比较同一位置。
  const switchY=Math.min(bottom-185-142,Math.round((top+bottom)/2)-92);
  rect(8,switchY+2,43,184,"#24434d21",12);
  rect(7,switchY,43,184,"#ffffff",12,"#d5dfe1",1);
  for(let k=0;k<4;k++){
    const f=4-k,y=switchY+46*k;
    if(f===floor)rect(10,y+3,37,40,teal,9);
    mallLabel(g,f+"F",29,y+23,15,f===floor?"white":ink,34,700);
    p.hits.push([7,y,43,46,()=>actions.change(f)]);
  }
  // 指北针、缩放和全层复位。
  dot(29,top+30,19,"#ffffffeb",19,"#d5e0e0",1);
  mallLabel(g,"N",29,top+20,9,ink);
  g.save();g.translate(29,top+31);g.rotate(-mallAngle);g.translate(-29,-top-31);
  poly([[29,top+25],[22,top+41],[29,top+37],[36,top+41]],"#d95a4b");
  poly([[29,top+25],[29,top+37],[36,top+41]],"#a93831");
  g.restore();
  button(8,bottom-133,42,37,"＋",()=>actions.zoom(1.35),"white",ink,20);
  button(8,bottom-93,42,37,"−",()=>actions.zoom(1/1.35),"white",ink,22);
  button(8,bottom-49,42,39,"全层",actions.reset,"white",teal,13);
  rect(0,0,432,top,"#fffdf7");
  line([[0,top],[432,top]],"#c6d7d4",1);
  button(12,18,68,43,"‹ 街区",actions.back,"#edf4ef",teal,15);
  mallLabel(g,"星港汇商场",95,29,20,ink,195,700,"left");
  mallLabel(g,"室内地图",211,30,13,teal,100,600,"left");
  // 比例尺按楼层实际距离随缩放更新。
  const metres=m<1.12?50:m<2.7?20:10;
  const length=metres*m/mallMetres;
  mallLabel(g,metres+" 米",302,23,10,grey,55);
  line([[302-length/2,30],[302-length/2,33],[302+length/2,33],[302+length/2,30]],grey,1.4);
  mallLabel(g,floor+"F  "+mallWing[floor-1]+"   ·   10:00 – 22:00",96,55,13,grey,242,500,"left");
  rect(0,bottom-1,432,118,"#fffefb",15,"#d3dedd",1);
  if(selected){
    const {state,u,code,area}=selected;
    const title=(state==="营业"||state==="转让")?u.name:state==="招租"?"招租铺位":state;
    mallLabel(g,code+"  "+title,18,bottom+25,18,ink,215,700,"left");
    mallLabel(g,area+"㎡"+(state==="转让"?" · 转让中":""),361,bottom+25,14,grey,135,600,"right");
    button(368,bottom+6,39,36,"×",actions.clear,"#f0f4f4",grey,20);
    const action=(x,w,label,key,primary=false)=>button(x,bottom+52,w,43,label,
      ()=>actions.visit(selected,key),primary?teal:"#e9f3ef",primary?"white":teal,15);
    if(u.retail){
      const [type,,peak]=mallSectors[u.sector];
      mallLabel(g,type,16,bottom+54,14,teal,200,700,"left");
      mallLabel(g,peak,16,bottom+80,12.8,grey,236,500,"left");
      button(251,bottom+47,154,48,"附近可租餐饮铺",()=>actions.visit(selected,"near"),teal,"white",14);
    }else if(state==="招租"&&!p.s.sign){
      action(13,105,"看店内","inside");
      action(126,125,"铺位详情","detail");
      action(259,146,"联系房东","landlord",true);
    }else if(state==="转让"&&!p.s.sign){
      action(13,190,"调查同行","detail");
      action(211,194,"洽谈转让","owner",true);
    }else action(13,392,state==="我的店"?"返回我的店":state==="招租"?"查看铺位":"查看店铺","detail",true);
  }else{
    let x=15;
    for(const [state,w] of [["招租",91],["转让",88],["餐饮",92],["零售",95]]){
      const n=units.filter(t=>mallMatches(t,state)).length;
      const [fill,border,col]=state==="零售"?mallRetailTone("fashion"):mallTones[state==="餐饮"?"营业":state],active=view.filter===state;
      rect(x,bottom+14,w,38,active?fill:"#f7f8f7",9,active?border:"#e7ece9",1);
      rect(x+16,bottom+26,14,14,fill,4,border,1);
      mallLabel(g,state+" "+n,x+w/2+10,bottom+34,13,col,w-32);
      p.hits.push([x,bottom+14,w,38,()=>actions.filter(state)]);x+=w+8;
    }
    mallLabel(g,p.walk.active?"点铺位选择步行目的地":"点铺位查看详情，可拖动或双指缩放",216,bottom+80,14,grey,395,500);
  }
  g.restore();
}
