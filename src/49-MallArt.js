// 室外使用同一张首层平面图，沿街坊步道的长边转向。商场中心、面积和门牌不随镜头漂移。
function mallStreetProjection(center,zoom){
  // 长边顺星港大道，保留原楼层图比例附近的轮廓。两轴比例的乘积恰为原来的四倍。
  const angle=.26917+Math.PI/2,c=Math.cos(angle),s=Math.sin(angle);
  const pixel=([x,y])=>{
    const dx=(x-180)*mallAreaScale*470/176*zoom,dy=(y-235)*176/470*zoom;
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
function mallStreetPin(g,x,y,kind,r,street=false){
  const {poly,dot,line,rect}=shopArt(g);
  const color=street?({market:"#39776b",car:"#446e75",tech:"#446e75",fashion:"#a05b42",life:"#667848",beauty:"#b05a49",lux:"#a96b31",food:"#bd5528",shop:"#96502b",sale:"#8150a2",mine:"#33678b",free:"#217d62",lift:"#51777a"})[kind]:({market:"#168798",car:"#436aca",tech:"#547ed6",fashion:"#9960cd",life:"#7f64b6",beauty:"#c069ac",lux:"#af559b",food:"#f78522",shop:"#9860dd",sale:"#955acb",mine:"#317ed4",free:"#19997b",lift:"#6d8dc8"})[kind];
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
  const {poly,line,dot}=shopArt(g);
  const [cx,cy]=center;
  const detailed=zoom>=1.04;
  const plans=mallPlanUnits(1);
  const polygon=(pts,fill,stroke,width=1)=>poly(pts.map(pixel),fill,stroke,width);
  const segment=(pts,color,width)=>line(pts.map(pixel),color,width);
  g.save();g.lineJoin="round";g.lineCap="round";
  // 沿用街铺瓦色、办公楼灰绿玻璃和街区步行道底色。小比例尺只画屋顶和主通道。
  const night=time==="night",edge=t4(zoom*.35,.52,1.6);
  const shadow=outline.map(([x,y])=>[x+zoom*.9,y+zoom*1.35]);
  poly(shadow,"#70401f4d");
  poly(outline,"#f4e3c3","#956f50",edge*1.45);
  const inset=(pts,rate)=>pts.map(([x,y])=>[cx+(x-cx)*rate,cy+(y-cy)*rate]);
  poly(inset(outline,.984),"#fff6de","#c3a37a",edge*.68);
  const tenants=mallTenants(p,1);
  for(const [idx,plan] of plans.entries()){
    const item=tenants[idx],kind=item?.u.sector;
    const cool=kind==="car"||kind==="market";
    const fill=cool?Ue.office[idx%3]:kind==="lux"?"#edc295":kind==="beauty"?"#e6b79a":
      kind?Ue.retail[idx%3]:["#e3aa78","#f1bd87","#edb380"][idx%3];
    const pts=plan.poly.map(pixel);
    const border=cool?"#728681":"#a67851";
    poly(pts,fill,border,edge);
    if(zoom<.84)continue;
    // 朝阳的檐口、背光的屋沿和条窗保持与街上相同的方向。
    const middle=pts.reduce(([x,y],[a,b])=>[x+a/pts.length,y+b/pts.length],[0,0]);
    const rim=pts.map(([x,y])=>{
      const d=Math.hypot(x-middle[0],y-middle[1])||1;
      return [x+(middle[0]-x)*zoom*.84/d,y+(middle[1]-y)*zoom*.84/d];
    });
    for(let j=0;j<rim.length;j++){
      const a=rim[j],b=rim[(j+1)%rim.length];
      line([a,b],b[0]>a[0]?"#fff4cf":"#72402d55",edge*1.35);
    }
    const [x,y,v]=plan.door;
    const sign=Math.sign(v?plan.label[0]-x:plan.label[1]-y);
    const fascia=(a,b)=>v?[x+b*sign,y+a]:[x+a,y+b*sign];
    const roof=(a,b,t,d,color)=>polygon([fascia(a,t),fascia(b,t),fascia(b,d),fascia(a,d)],color);
    const trim=cool?"#4e827c":idx<8?"#b95a31":idx%2?"#98613c":"#a85337";
    roof(-9,9,0,4,trim);
    if(zoom>=1.27){
      for(let j=-7;j<9;j+=4)roof(j,j+2,0,3.5,night?"#ffdf98":"#fff0cd");
      segment([fascia(-9,4),fascia(9,4)],"#7d513e",edge*.85);
    }
    if(zoom>=1.65){
      const len=(v?plan.height:plan.width)*.5-4;
      for(let j=-len;j+3<len;j+=5){
        if(j<10&&j+3> -10)continue;
        roof(j,j+3,1,3,night?"#ffe7a4":"#627e79");
      }
    }
    if(plan.width>100){
      for(let j=0;j<3;j++){
        const x=32+j*37;
        polygon([[x,17],[x+29,17],[x+29,28],[x,28]],"#a2c5bf","#668780",edge);
        for(let k=6;k<29;k+=6)segment([[x+k,17],[x+k,28]],"#fff7de",edge*.9);
      }
    }
  }
  const atrium=[[124,198],[141,181],[219,181],[236,198],[236,270],[219,287],[141,287],[124,270]];
  polygon(atrium,night?"#e7bc78":"#b2d2c9","#7b8877",edge*1.4);
  poly(inset(atrium.map(pixel),.9),night?"#ffe5a6":"#cde2d9","#fff5d6",edge);
  if(detailed){
    for(let x=150;x<=210;x+=15)segment([[x,187],[x,281]],"#87a99f",.9*edge);
    for(let y=205;y<=265;y+=15)segment([[131,y],[229,y]],"#fff4ce",edge);
    for(const x of [80,258,116,226]){
      const y=x===80||x===258?193:207,h=y===193?83:55;
      polygon([[x,y],[x+18,y],[x+18,y+h],[x,y+h]],"#dcc3a2","#99795c",edge);
      if(zoom>2.2)for(let k=y+5;k<y+h;k+=6)segment([[x+2,k],[x+16,k]],"#fff0d4",edge);
    }
    // 沿中庭、入口成组布置树池，不压住店名或门号。
    for(const x of [76,284])for(const y of [103,183,285,369]){
      const [a,b]=pixel([x,y]),r=zoom*1.65;
      dot(a+.7*r,b+.65*r,r,"#7755324a");
      dot(a,b,r,"#799551",r,"#647b48",.4);
      dot(a-r*.25,b-r*.34,r*.8,"#b3c970");
      dot(a-r*.4,b-r*.54,r*.31,"#d8e699");
    }
  }
  for(const [x,y,v,title] of mallExits){
    segment(v?[[x,y-10],[x,y+10]]:[[x-10,y],[x+10,y]],"#fff6dd",Math.max(1.5,zoom*.9));
    if(zoom>=3.5)mallStreetLabel(g,title,...pixel([x,y]),11,"#694832",32);
  }
  if(zoom>=3.7)for(const x of [90,268])mallStreetPin(g,...pixel([x,235]),"lift",7,true);
  const enter=()=>openMall(p);
  p.hits.push([...bounds,enter,(x,y)=>z5(outline,x,y)]);
  // 先放购物中心总名，再按空间显示真实的一楼店铺；标签不随楼体旋转。
  const size=t4(10.5+zoom*1.15,11.5,16);
  const titleW=5*size+4;
  const titleY=cy+(zoom<1?-1:0);
  const compact=zoom<1.9;
  const titleX=cx+(compact?0:6);
  if(compact){
    if(zoom>.62)mallStreetPin(g,cx,titleY-18,"shop",8.2,true);
    mallStreetLabel(g,"星港汇商场",titleX,titleY+1,size,"#783c21",titleW);
  }else{
    mallStreetPin(g,titleX-size*2.5-11,titleY-2,"shop",9,true);
    mallStreetLabel(g,"星港汇商场",titleX,titleY+1,size,"#783c21",titleW);
  }
  const areaHitIndex=p.hits.length;
  p.hits.push([titleX-titleW/2-(compact?0:21),titleY-(compact?26:12),titleW+(compact?0:21),compact?37:24,enter]);
  if(detailed){
    const taken=compact?[[cx-10,titleY-28,20,20],[cx-titleW/2,titleY-8,titleW,19]]
      :[[cx-titleW/2-17,titleY-14,titleW+28,28]];
    const priority=[8,0,10,23,4,13,28,2,18,7,5,25];
    const visible=zoom<1.5?priority.slice(0,5):zoom<2.15?priority:
      [...new Set([...priority,...plans.map((_,idx)=>idx)])];
    for(const idx of visible){
      const info=tenants[idx];
      if(!info)continue;
      const plan=plans[idx], [x,y]=pixel(plan.label);
      const kind=info.u.sector||({"招租":"free","转让":"sale","营业":"food","我的店":"mine"})[info.state]||"shop";
      const name=info.state==="营业"?info.u.name:info.state==="招租"?"招租":info.state;
      const col=({free:"#16634f",sale:"#724680",mine:"#235da2",market:"#245c53",car:"#305e62",food:"#903c1a"})[kind]||"#73422d";
      const sz=t4(9+zoom*.9,10.5,13),r=t4(4.8+zoom,6.4,9);
      const tw=Math.min(74,sz*name.length+2,Math.max(37,zoom*15));
      const box=[x-tw/2-2,y-r-10,tw+4,2*r+sz+9];
      if(taken.some(([a,b,c,d])=>box[0]<a+c&&box[0]+box[2]>a&&box[1]<b+d&&box[1]+box[3]>b))continue;
      taken.push(box);
      mallStreetPin(g,x,y-7,kind,r,true);
      mallStreetLabel(g,name,x,y+r+5,sz,col,tw);
      const room=info.u.room;
      const choose=()=>p.walk.active&&!info.u.retail?p.walk.shop(info.strip,info.u):openMall(p,1,{floor:1,scale:1,dx:0,dy:0,room,filter:""});
      const shape=plan.poly.map(pixel);
      // 名称与图标优先响应，点铺面色块也可以选铺。
      p.hits.splice(areaHitIndex,0,[...bounds,choose,(x,y)=>z5(shape,x,y)]);
      p.hits.push([...box,choose]);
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

