// 室外使用同一张首层平面图，长边与会展路平行。商场中心、面积和门牌不随镜头漂移。
function mallStreetProjection(center,zoom){
  // 与室内同一比例，北门朝星港大道。
  const c=Math.cos(mallAngle),s=Math.sin(mallAngle);
  const pixel=([x,y])=>{
    const dx=(x-180)*mallMetres*zoom,dy=(y-235)*mallMetres*zoom;
    return [center[0]+dx*c-dy*s,center[1]+dy*c+dx*s];
  };
  const outline=mallShell.map(pixel);
  const xs=outline.map(pt=>pt[0]),ys=outline.map(pt=>pt[1]);
  const left=Math.min(...xs),top=Math.min(...ys);
  // 矩形文字框与凸八边形按分离轴判交，街角的留白仍能放置道路名称。
  const bounds=[left,top,Math.max(...xs)-left,Math.max(...ys)-top];
  const axes=outline.map(([x,y],i)=>{
    const [a,b]=outline[(i+1)%outline.length],nx=y-b,ny=a-x;
    const values=outline.map(([u,v])=>nx*u+ny*v);
    return [nx,ny,Math.min(...values),Math.max(...values)];
  });
  const overlaps=(x,y,w,h)=>{
    const a=w/2+3,b=h/2+3;
    if(x+a<left||x-a>left+bounds[2]||y+b<top||y-b>top+bounds[3])return false;
    return axes.every(([nx,ny,lo,hi])=>{
      const d=nx*x+ny*y,r=Math.abs(nx)*a+Math.abs(ny)*b;
      return d+r>=lo&&d-r<=hi;
    });
  };
  return {pixel,outline,bounds,overlaps};
}
function mallStreetLabel(g,text,x,y,size,color,maxWidth){
  g.font="bold "+size+"px 'Microsoft YaHei',sans-serif";
  g.textAlign="center";g.textBaseline="middle";
  g.lineWidth=3;g.strokeStyle="#fffffffa";g.fillStyle=color;
  g.strokeText?.(text,x,y,maxWidth);
  g.fillText(text,x,y,maxWidth);
}
function mallStreetPin(g,x,y,kind,r){
  const {poly,dot,line,rect}=shopArt(g);
  const color=({market:"#39776b",car:"#446e75",tech:"#446e75",fashion:"#a05b42",life:"#667848",beauty:"#b05a49",lux:"#a96b31",food:"#bd5528",shop:"#96502b",sale:"#8150a2",mine:"#33678b",free:"#217d62",lift:"#51777a"})[kind];
  g.save();g.translate(x,y);g.scale(r/9,r/9);
  poly([[-5,6],[0,13],[5,6]],color,"white",1.3);
  dot(0,0,9.1,color,9.1,"white",1.1);
  poly([[-4,6],[0,12.1],[4,6]],color);
  if(kind==="car"){
    line([[-5,0],[-3,-4],[3,-4],[5,0]],"white",1.3);
    rect(-6,-1,12,4.6,"white",1.5);
    for(const k of [-4,4]){dot(k,1,1,color);dot(k,4,1,"white");}
  }else if(kind==="lux"){
    line([[-6,-1],[-3,-4],[3,-4],[6,-1],[0,5],[-6,-1],[6,-1]],"white",1.3);
    line([[-2,-1],[0,5],[2,-1]],"white",1);
  }else if(kind==="market"){
    line([[-6,-5],[-4,-5],[-2,2],[4,2],[6,-3],[-3,-3]],"white",1.5);
    for(const x of [-2,4])dot(x,4.5,1,"white");
  }else if(kind==="fashion"){
    poly([[-6,-2],[-3,-5],[-2,-5],[0,-3],[2,-5],[3,-5],[6,-2],[4,0],[3,-1],[3,5],[-3,5],[-3,-1],[-4,0]],"white");
  }else if(kind==="tech"){
    rect(-4,-6,8,12,"white",1.5);rect(-3,-5,6,8,color,1);dot(0,4.5,.8,color);
  }else if(kind==="shop"||kind==="life"||kind==="beauty"){
    rect(-4.6,-2.7,9.2,7.2,"white",1.2);
    line([[-2,-2],[-2,-4],[0,-5],[2,-4],[2,-2]],"white",1.3);
  }else if(kind==="food"){
    for(const dx of [-4.7,-3,-1.3])line([[dx,-4.4],[dx,-1.5]],"white",1.1);
    line([[-4.7,-1.6],[-3,-.2],[-1.3,-1.6]],"white",1.3);
    line([[-3,-.6],[-3,4.6]],"white",1.65);
    dot(2.6,-1.9,1.9,"white",2.95);line([[2.6,-1],[2.6,4.6]],"white",1.5);
  }else if(kind==="lift"){
    for(const d of [-1,1]){
      line([[d*2.7,4*d],[d*2.7,-4*d]],"white",1.2);
      line([[d*2.7-2,-1*d],[d*2.7,-4*d],[d*2.7+2,-1*d]],"white",1.2);
    }
  }else mallLabel(g,kind==="free"?"租":kind==="sale"?"转":"店",0,.6,10.6,"white",14);
  g.restore();
}
function drawMallPin(p,center,zoom,projection=mallStreetProjection(center,zoom),time){
  const g=p.ctx,{pixel,outline,bounds}=projection;
  const [left,top,w,h]=bounds;
  if(left>474||left+w< -42||top>p.H+35||top+h< -35)return;
  const [cx,cy]=center;
  const detailed=zoom>=.77;
  // 定位已选楼上铺位时显示对应楼层，避免在同一坐标误入一楼同号店。
  const focus=p.drawer?.onMap&&p.previewLot||p.lot;
  const target=(p.card||p.s.sign||p.drawer?.onMap)&&focus?.mall?focus.shop:null;
  const floor=target?.floor||1;
  const plans=mallPlanUnits(floor),tenants=mallTenants(p,floor);
  const m=zoom*mallMetres;
  g.save();g.lineJoin="round";g.lineCap="round";
  // 同一张建筑图纸仅旋转、缩放一次。街区的文字和图标保持正向。
  g.save();g.translate(cx,cy);g.rotate(mallAngle);g.scale(m,m);g.translate(-180,-235);
  mallPublicSpace(g,floor,true);
  for(const [idx,plan] of plans.entries()){
    const info=tenants[idx];
    if(info)mallFacade(g,info,plan,info.u===target,m,time==="night");
  }
  g.restore();
  if(floor===1&&zoom>=1.15)for(const [x,y,,title] of mallExits)
    mallStreetLabel(g,title,...pixel([x,y]),11,"#325c4b",32);
  const enter=()=>openMall(p,floor,{floor,scale:1,dx:0,dy:0,room:target?.room||0,filter:""});
  p.hits.push([...bounds,enter,(x,y)=>z5(outline,x,y)]);
  // 先放购物中心总名，再按空间显示当前楼层的店铺；标签不随楼体旋转。
  const size=t4(10.5+zoom*1.15,11.5,16);
  const title=floor===1?"星港汇商场":"星港汇 · "+floor+"F";
  const titleW=(floor===1?5:6)*size+4;
  const titleY=cy+(zoom<1?-1:0);
  const compact=zoom<1.9;
  const titleX=cx+(compact?0:6);
  if(compact){
    if(zoom>.5)mallStreetPin(g,cx,titleY-18,"shop",8.2);
    mallStreetLabel(g,title,titleX,titleY+1,size,"#783c21",titleW);
  }else{
    mallStreetPin(g,titleX-titleW/2-9,titleY-2,"shop",9);
    mallStreetLabel(g,title,titleX,titleY+1,size,"#783c21",titleW);
  }
  const areaHitIndex=p.hits.length;
  p.hits.push([titleX-titleW/2-(compact?0:21),titleY-(compact?26:12),titleW+(compact?0:21),compact?37:24,enter]);
  if(detailed){
    const choices=tenants.map(({u,strip})=>()=>p.walk.active&&!u.retail?p.walk.shop(strip,u):
      openMall(p,floor,{floor,scale:1,dx:0,dy:0,room:u.room,filter:""}));
    if(zoom>=1.24)for(const [idx,plan] of plans.entries()){
      const shape=plan.poly.map(pixel);
      p.hits.splice(areaHitIndex,0,[...bounds,choices[idx],(x,y)=>z5(shape,x,y)]);
    }
    const taken=compact?[[cx-10,titleY-28,20,20],[cx-titleW/2,titleY-8,titleW,19]]
      :[[cx-titleW/2-17,titleY-14,titleW+28,28]];
    const priority=[8,0,10,23,4,13,28,2,18,7,5,25];
    if(target)priority.unshift(target.room-1);
    const visible=zoom<.92?priority.slice(0,5):zoom<1.24?priority:
      [...new Set([...priority,...plans.map((_,idx)=>idx)])];
    for(const idx of visible){
      const info=tenants[idx];
      if(!info)continue;
      const plan=plans[idx], [x,y]=pixel(plan.label);
      const kind=mallSymbol(info);
      const name=info.state==="营业"?info.u.name:info.state;
      const col=mallPalette(info)[2];
      const sz=t4(9+zoom*.9,10.5,13),r=t4(4.8+zoom,6.4,9);
      const tw=Math.min(74,sz*name.length+2,Math.max(37,zoom*Math.min(plan.width,plan.height)));
      const box=[x-tw/2-2,y-r-10,tw+4,2*r+sz+9];
      if(taken.some(([a,b,c,d])=>box[0]<a+c&&box[0]+box[2]>a&&box[1]<b+d&&box[1]+box[3]>b))continue;
      taken.push(box);
      mallStreetPin(g,x,y-7,kind,r);
      mallStreetLabel(g,name,x,y+r+5,sz,col,tw);
      const shape=plan.poly.map(pixel);
      if(zoom<1.24)p.hits.splice(areaHitIndex,0,[...bounds,choices[idx],(x,y)=>z5(shape,x,y)]);
      p.hits.push([...box,choices[idx],(x,y)=>z5(shape,x,y)]);
    }
  }
  g.restore();
}
function drawStreetStoreys(g,unit,zoom){
  const {rect,line}=shopArt(g),w=unit.width,d=unit.depth;
  const edge=unit.doors[0][1],cx=unit.u;
  g.save();g.translate(cx,edge+.06);
  const story=Math.min(3.05,d*.265);
  const stroke=Math.min(.17,1/zoom);
  for(let j=0;j<2;j++){
    let y=j*story;
    rect(-w/2,y,w,story,j?"#d7894c":"#f0ab6b",.1,"#8a5131",stroke);
    const cols=Math.max(3,Math.round(w/1.7));
    for(let i=0;i<cols;i++){
      let a=-w/2+i*w/cols+.18;
      rect(a,y+.19,w/cols-.36,story*.61,"#4c9391",.08,"#fff1c5",stroke);
      line([[a+.1,y+.42],[a+w/cols-.45,y+.42]],"#c0e2d6",.25);
    }
    rect(-w/2-.07,y+story*.8,w+.14,story*.2,j?"#ffe09c":"#ba5435",.06,"#824128",stroke);
  }
  rect(-w/2,story*2,w,d-story*2,"#d97b49",.14,"#8c4630",stroke);
  for(let i=.45;i<w-.2;i+=.57)line([[i-w/2,story*2+.22],[i-w/2,d-.14]],"#f6b778",stroke);
  if(zoom>2.65&&!unit.vacant){
    const label=unit.duplex?"两层":"二楼";
    g.translate(0,(story*2+d)/2);
    if(g.getTransform?.().a<0)g.rotate(Math.PI);
    rect(-w*.39,-1.25,w*.78,2.5,"#71412c",.6);
    g.textAlign="center";g.textBaseline="middle";g.fillStyle="#fff5ce";g.font="bold 2px sans-serif";
    g.fillText(label,0,.07,w*.73);
  }
  g.restore();
}

