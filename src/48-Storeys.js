// 物理网格和存档使用连续坐标。两端平台是同一段楼梯，视图只投影当前楼层。
function shopLevel(shape,level=1){
  if(!shape.stair)return shape;
  const {w,x,a,b}=shape.stair,upper=level===2,left=upper?x:0,right=left+w,h=shape.h;
  const poly=upper?[[left,0],[right,0],[right,h],[left,h],[left,b],[left,a]]:
    [[0,0],[w,0],[w,a],[w,b],[w,h],[0,h]];
  return {poly,doors:upper?[]:shape.doors,w,h,left,level,area:shape.area/2,
    landing:{...shape.stair,edge:upper?left:w,sign:upper?-1:1,mid:(w+x)/2}};
}
function onStorey(shape,x){
  return !shape.landing || (shape.level===2 ? x>=shape.landing.mid : x<shape.landing.mid);
}
function shopLevelButtons(draw,shape,top,select){
  if(!shape.landing)return;
  for(const floor of [2,1]){
    const active=shape.level===floor;
    draw(11,top+(2-floor)*45,48,39,floor+"F",()=>{if(!active)select(floor);},
      active?"#277965":"#fff4d6",active?"#fffbe6":"#69422f",16);
  }
}
function rememberStorey(p,lot,floor){
  p.roomFloor={unit:lot.shop.networkId,seed:lot.seed,map:lot.mapId,level:floor};
  p.dirty=true;
}
function currentStorey(p,lot){
  const current=p.roomFloor;
  return current&&current.unit===lot.shop.networkId&&current.map===lot.mapId&&current.seed===lot.seed?current.level:1;
}
function storeyCamera(shape,rect,view,pad=9){
  if(!shape.landing)return shopCamera(shape,rect,view,pad);
  const {edge,sign,a,b}=shape.landing;
  const expanded={...shape,poly:[...shape.poly,[edge+sign*2.6,a],[edge+sign*2.6,b]]};
  return shopCamera(expanded,rect,view,pad);
}
function stairPerson(shape,person){
  const l=shape.landing;
  if(!l||person.streetNormal)return person;
  const [x,y]=person.pt;
  if(x<=l.w||x>=l.x||y<l.a-.1||y>l.b+.1)return person;
  const t=(x-l.edge)*l.sign/(l.mid-l.w);
  return {...person,pt:[l.edge+l.sign*t*2.35,y],z:l.sign*t*1.48,alpha:(person.alpha??1)*t4((1-t)*5,0,1)};
}
function storeyBase(g,cam,shape,district,edit){
  if(shape.level!==2)return shopGarden(g,cam,shape,edit,district);
  const {m,pixel,depth}=cam,{poly,line}=shopArt(g);
  const below={...cam,pixel:([x,y],z=0)=>pixel([x+shape.left,y],z-2.95)};
  shopGarden(g,below,{...shape,doors:[]},edit,district);
  const [w,h]=[shape.w,shape.h];
  const walls=[[[0,0],[w,0]],[[w,0],[w,h]],[[w,h],[0,h]],[[0,h],[0,0]]];
  for(const [[x,y],[u,v]] of walls){
    if(depth([x+u-w,y+v-h])<=0)continue;
    const at=(f,z)=>below.pixel([x+(u-x)*f,y+(v-y)*f],z);
    const face=(l,r,a,b,color,stroke)=>poly([at(l,a),at(r,a),at(r,b),at(l,b)],color,stroke,.75);
    face(0,1,0,2.95,"#cf8551","#73412f");
    const n=Math.round(Math.hypot(u-x,v-y)/1.65);
    for(let i=0;i<n;i++){
      face((i+.09)/n,(i+.91)/n,.38,2.12,"#fff0cc");
      face((i+.15)/n,(i+.85)/n,.48,2.01,"#71aaa8","#664e39");
      face((i+.15)/n,(i+.85)/n,1.53,2,"#aed7cb");
      line([at((i+.5)/n,.45),at((i+.5)/n,2)],"#fff6da",.045*m);
    }
    face(0,1,2.17,2.48,"#317269");face(0,1,2.5,2.72,"#fff0c5");
  }
}
function drawFlight(g,cam,shape,flat=false){
  const {edge,sign,a,b}=shape.landing,{m,pixel}=cam;
  const {poly,line,dot,rect}=shopArt(g),upper=sign<0;
  const p=(d,y,z)=>pixel([edge+sign*d,y],flat?0:z);
  const tread=(j)=>j/9*2.38,height=(j)=>flat?0:sign*j*.166;
  const quad=(pts,fill)=>poly(pts,fill,"#79492e",Math.max(.42,m*.018));
  const near=flat||cam.c>0?b:a;
  function rail(y){
    for(const i of [0,3,6,9])line([p(tread(i),y,height(i)),p(tread(i),y,height(i)+.65)],"#75412b",m*.079);
    const ends=[p(0,y,.65),p(tread(9),y,height(9)+.65)];
    line(ends,"#69351f",m*.118);line(ends,"#eda35f",m*.065);
    for(const pt of ends)dot(...pt,m*.083,"#ffce73",m*.085,"#7b4128",.8);
  }
  if(!flat){
    const y=near===a?b:a;
    for(const edgeY of [a,b]){
      const stop=tread(9),z=height(9);
      quad([p(0,edgeY,0),p(stop,edgeY,z),p(stop,edgeY,z-.22),p(0,edgeY,-.22)],"#9d573b");
      line([p(stop,edgeY,z-.12),p(stop,edgeY,upper?-3.15:-.22)],"#80442d",m*.11);
    }
    quad([p(2.38,a,height(9)),p(2.38,b,height(9)),p(2.89,b,height(9)),p(2.89,a,height(9))],"#eaa75f");
    rail(y);
  }
  for(let k=0;k<9;k++){
    const j=!flat&&cam.s*sign<0?8-k:k,l=tread(j),r=tread(j+1),z=height(j+1);
    quad([p(l,a,height(j)),p(l,b,height(j)),p(l,b,z),p(l,a,z)],"#aa6042");
    quad([p(l,a,z),p(l,b,z),p(r,b,z),p(r,a,z)],j%2?"#ffcd85":"#efb269");
    quad([p(l,a+.42,z),p(l,b-.42,z),p(r,b-.42,z),p(r,a+.42,z)],j%2?"#588e82":"#79a897");
  }
  if(!flat)rail(near);
  const [xx,yy]=p(flat?1.18:1.3,(a+b)/2,upper ? .4 : 2.02);
  g.save();g.textAlign="center";g.textBaseline="middle";g.font="bold 11px sans-serif";
  rect(xx-21,yy-9,42,18,"#5b392aeb",7,"#ffe4b9",1);
  g.fillStyle="#fff7dc";g.fillText(upper?"下 1F":"上 2F",xx,yy+1);g.restore();
}
