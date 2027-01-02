// 星港会展城。路口、人行道、地块、建筑和铺门共用米制坐标，商场是独立的中央街区。
function mallPlan(){
  const avenues=[],houses=[],groups=[],units=[],places=[],trees=[],water=[],parks=[],estates={};
  const points=[],edges=[],doors=[],shops=[],index=new Map();
  function node(x,y){
    const key=x.toFixed(4)+","+y.toFixed(4);
    if(!index.has(key))index.set(key,points.push([x,y])-1);
    return index.get(key);
  }
  const link=(a,b,type)=>{if(a!==b)edges.push([a,b,type]);};
  const road=(name,width,a,b)=>avenues.push([name,width,[a,b]])-1;
  const X=[0,142,282,718,858,1000],Y=[0,108,220,410,590,780,892,1000];
  const vertical=["湖滨路","星港西路","会展路","科技路"].map((name,i)=>
    road(name,[12,18,18,12][i],[X[i+1],-10],[X[i+1],1010]));
  const horizontal=["银沙街","星港大道","花园街","春风路","云帆大道","南屏街"].map((name,i)=>{
    const y=Y[i+1],w=[12,22,12,12,20,12][i];
    if(i!==2&&i!==3){
      const id=road(name,w,[-10,y],[1010,y]);
      return [id,id];
    }
    return [road(name,w,[-10,y],[282,y]),road(i===2?"文体路":"创智街",w,[718,y],[1010,y])];
  });
  const names=[
    ["银沙苑","银沙中学","双塔金融城","科技中心","云帆里"],
    ["湖畔公寓","星港艺术馆","会展中心","会展酒店","新城医院"],
    ["镜湖公园","星港大道商办楼","星港汇商场","会展东馆","文体仓储园"],
    ["白鹭湖","湖景花园",null,"星港创客园","高新公寓"],
    ["春风家园","海棠里",null,"云帆广场","创智工坊"],
    ["西岸名邸","滨水书院","国际会议中心","科创大厦","晴川里"],
    ["南屏新村","南屏商街","滨海公寓","远洋中心","南屏家园"]
  ];
  const rect=(l,t,r,b)=>[[l,t],[r,t],[r,b],[l,b]];
  const sides=[],corners=new Set(),blocks=[],slots=[];
  const half=id=>id==null?2.5:avenues[id][1]/2;
  function side(axis,fixed,lo,hi,id,sign){
    const nodes=new Set();
    const add=v=>{
      const k=axis?node(fixed,v):node(v,fixed);
      nodes.add(k);return k;
    };
    corners.add(add(lo));corners.add(add(hi));
    const s={axis,fixed,lo,hi,id,sign,add,nodes,rows:[],used:0};
    sides.push(s);return s;
  }
  for(const [j,row] of names.entries())for(const [i,name] of row.entries()){
    if(!name)continue;
    const mall=name==="星港汇商场",k=mall?5:j+1;
    const west=vertical[i-1],east=vertical[i],north=horizontal[j-1]?.[+(i>2)],south=horizontal[k-1]?.[+(i>2)];
    const l=X[i]+half(west)+1.5,r=X[i+1]-half(east)-1.5;
    const t=Y[j]+half(north)+1.5,b=Y[k]-half(south)-1.5;
    const w=side(1,l,t,b,west,1),e=side(1,r,t,b,east,-1);
    const n=side(0,t,l,r,north,1),s=side(0,b,l,r,south,-1);
    if(mall){
      // 丁字路口在广场一侧增设过街落点，横街止于商场两侧。
      for(const path of [w,e])for(const y of [410,590])for(const d of [-7.5,7.5])corners.add(path.add(y+d));
      const ring=mallShell.map(pt=>mallWorldPoint(...pt));
      const nodes=[],gates=[];
      for(const [id,path] of [n,s,w,e].entries()){
        const [u,v,a,label]=mallExits[id], [x,y]=mallWorldPoint(u,v);
        const dest=path.add(500),gate=node(x+Math.sin(a),y-Math.cos(a));
        link(gate,dest,0);nodes.push(gate);
        gates.push([...points[gate],a,label,...avenues[path.id].slice(0,2),...points[dest]]);
        for(let z=path.lo+10;z<path.hi-5;z+=13){
          if(Math.abs(z-500)<12)continue;
          const d=path.fixed+path.sign*7;
          trees.push(path.axis?[d,z]:[z,d]);
        }
      }
      estates[name]={ring,walk:ring,area:W7(ring),center:mallSite(),retail:[],nodes,gates};
      places.push([name,"retail",...mallSite()]);
    }else if(name==="白鹭湖"||name==="镜湖公园"){
      parks.push(rect(l,t,r,b));
      const cx=(l+r)/2,cy=(t+b)/2;
      water.push(Array.from({length:32},(_,a)=>{
        const angle=a*Math.PI/16;
        return [cx+Math.cos(angle)*(43+6*Math.sin(3*angle)),cy+Math.sin(angle)*(b-t)*.38];
      }));
      for(let y=t+6;y<b;y+=11)trees.push([l+7,y],[r-9,y+2]);
      const ring=rect(l+2,t+2,r-2,b-2),gate=node(r-2,cy);
      link(gate,e.add(cy),0);
      estates[name]={ring,walk:ring,area:W7(ring),center:[cx,cy],retail:[],nodes:[gate],
        gates:[[r-2,cy,Math.PI/2,"东门",...avenues[e.id].slice(0,2),r,cy]]};
      places.push([name,"park",cx,cy]);
    }else{
      const along=b-t>140;
      for(const slot of along?[w,e]:[n,s])if(slot.id!=null)slots.push(slot);
      blocks.push({name,w,e,n,s,along});
    }
  }
  for(const a of corners)for(const b of corners)if(a<b){
    const [x,y]=points[a],[u,v]=points[b];
    if(x!==u&&y!==v||D3(points[a],points[b])>25)continue;
    // 横街尽头的两个落点之间是连续人行道，不能再画一条斑马线。
    if(avenues.some(([,width,[[l,t],[r,h]]])=>
      x===u?t===h&&t===(y+v)/2&&x>=l&&x<=r:l===r&&l===(x+u)/2&&y>=t&&y<=h))
      link(a,b,-2);
  }

  // 仅复用旧合同的形状和顺序。沿街铺按完整排长分配到街坊的一侧，整排只旋转和平移。
  const strips=[],rows=[];
  function register(lots,zone,halfLength){
    const first=shops.length,id=strips.length;
    const row=[0,0,0,0,6,lots.length,zone,halfLength,-1,lots];
    strips.push(row);
    for(let k=0;k<lots.length;k++)shops.push([]);
    if(first>=mallExpansionStart||mallUnits.includes(first)){
      const entrances=estates["星港汇商场"].nodes;
      for(let k=0;k<lots.length;k++){
        const key=first+k;
        const position=mallUnits.indexOf(key);
        const floor=position<0?1+Math.floor((key-mallExpansionStart)/16):1+Math.floor(position/8);
        const room=position<0?(key-mallExpansionStart)%16+33:position%8+1;
        shops[key]=[entrances[mallRoomGate(floor,room)]];
      }
      [row[0],row[1]]=points[shops[first][0]];
    }else rows.push({id,row,first,len:halfLength*2});
  }
  for(const strip of basePlans[2].strips)register(strip[9],strip[6],strip[7]);
  for(let f=1;f<=4;f++){
    const rooms=Array.from({length:16},(_,i)=>{
      const x=i*8-64;
      return [x,x+8,4,14,0,rect(x,4,x+8,14)];
    });
    register(rooms,"high",64);
  }
  for(const entry of rows.sort((a,b)=>b.len-a.len)){
    const path=slots.filter(p=>p.hi-p.lo>=p.used+entry.len+10)
      .sort((a,b)=>a.used-b.used||a.hi-a.lo-(b.hi-b.lo))[0];
    path.rows.push(entry);path.used+=entry.len+4;
  }
  for(const path of slots){
    const {axis,fixed,sign,id}=path,gap=half(id);
    let pos=(path.lo+path.hi-path.used+4)/2;
    for(const {row,first,len} of path.rows){
      const c=pos+len/2,d=fixed-sign*(gap+1.5);
      const [cx,cy]=axis?[d,c]:[c,d],a=axis?-sign*Math.PI/2:sign===1?0:Math.PI;
      row.splice(0,5,cx,cy,a,id,gap);
      row[9].forEach(([l,r,front,,,,door],i)=>{
        const xy=Z5({cx,cy,a},(l+r)/2,gap+(door??front)),k=node(...xy);
        shops[first+i]=[k];link(k,path.add(xy[axis]),0);
      });
      pos+=len+4;
    }
  }
  for(const {name,w,e,n,s,along} of blocks){
    const inset=path=>path.fixed+path.sign*(path.used?18:5);
    const l=inset(w),t=inset(n),r=inset(e),b=inset(s),cx=(l+r)/2,cy=(t+b)/2;
    const ring=rect(l,t,r,b);
    const type=/中学|书院/.test(name)?"school":/医院/.test(name)?"hospital":
      /家园|苑|里$|公寓|花园|名邸|新村/.test(name)?"home":/仓储|工坊/.test(name)?"work":
      /艺术馆|广场|商街|酒店/.test(name)?"retail":"office";
    const group=groups.length,owner=group+1;
    groups.push([name,type,houses.length,true]);places.push([name,type,cx,cy]);
    const nodes=[],gates=[];
    const xy=(a,b)=>along?[b,a]:[a,b];
    const [start,top]=xy(l,t),[end,bottom]=xy(r,b),mid=(top+bottom)/2;
    let prev;
    function gate(path,u,a,title){
      const k=node(...xy(u,mid)),dest=path.add(mid);
      nodes.push(k);link(k,dest,0);
      gates.push([...points[k],a,title,...avenues[path.id].slice(0,2),...points[dest]]);
      return k;
    }
    const [enter,exit]=along?[n,s]:[w,e];
    if(enter.id!=null)prev=gate(enter,start,along?0:Math.PI/2,along?"北门":"西门");
    const publicHall=/会展|会议|艺术|仓储/.test(name);
    const count=Math.max(1,Math.floor((end-start)/(publicHall?65:type==="home"?35:44)));
    const pitch=(end-start)/count;
    let no=0;
    for(let i=0;i<count;i++){
      const u=start+pitch*(i+.5),junction=node(...xy(u,mid));
      if(prev!=null)link(prev,junction,owner);
      prev=junction;
      for(const sign of [-1,1]){
        const depth=Math.min((mid-top)-11,publicHall?35:type==="home"?15:23);
        const a=mid+sign*6,h=a+sign*depth,len=Math.min(pitch-10,publicHall?70:36)/2;
        const door=node(...xy(u,a));
        const shape=[[u-len,a],[u+len,a],[u+len,h],[u-len,h]].map(p=>xy(...p));
        const floors=publicHall?3:type==="office"?14+i%6:type==="home"?8+no%5:4;
        doors.push(door);link(junction,door,owner);
        houses.push([4,shape]);
        units.push([group,++no,...xy(u,(a+h)/2),floors,Math.round(len*depth*floors/12)]);
        trees.push(xy(u-pitch/2+3,a),xy(u+pitch/2-3,h));
        if(mid-top>depth+18)for(const off of [-9,0,9])trees.push(xy(u+off,h+sign*7));
      }
    }
    if(exit.id!=null)link(prev,gate(exit,end,along?Math.PI:-Math.PI/2,along?"南门":"东门"),owner);
    estates[name]={center:[cx,cy],area:W7(ring),ring,walk:ring,retail:[],nodes,gates};
  }
  for(const path of sides){
    const ids=[...path.nodes].sort((a,b)=>points[a][path.axis]-points[b][path.axis]);
    for(let j=1;j<ids.length;j++)link(ids[j-1],ids[j],-1);
  }
  return {title:"星港会展城",tag:"湖畔会展中心与星港汇",avenues,houses,groups,units,places,
    attendance:{"星港汇商场":18600,"会展中心":9300},trees,water,parks,estates,strips,
    patches:[],paths:[],campus:[],net:{points,edges,doors,shops}};
}
