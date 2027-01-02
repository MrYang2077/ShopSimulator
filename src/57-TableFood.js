// 桌面只表现已经上桌的菜，不从正在编辑的菜单重新抽菜。
function tableFoodKind(who, seat, s) {
  const course=who.courses?.[who.servedCourse];
  const round=who.refilling ? who.round-1 : who.round;
  const section=who.rounds?.[round];
  const items=who.ticket?.items || [];
  if (course?.kinds?.length) return course.kinds[seat%course.kinds.length];
  if (course) return course.kind ?? (course.name==="饮品"?33:15);
  if (section) {
    const picked=who.ticket?.roundKinds?.[round];
    if (picked?.length) return picked[seat%picked.length];
    const match=items.find(it=>diningSection(it.dishK)===section);
    if (match) return match.dishK;
    if (section!=="菜品") return section==="饮料"?33:15;
  }
  return items[seat%(items.length || 1)]?.dishK ?? who.ticket?.dishK ?? who.ev?.recipeKind ?? s?.kind;
}
function dishArt(k) {
  if (k===3) return "coffee";
  if (diningSection(k)==="甜品") return "sweet";
  if (isBarKind(k)) return "drink";
  if (k===47 || k===38) return "pot";
  if (k===35) return "grill";
  if (k===44) return "skewer";
  if (k===53) return "pizza";
  if (k===50) return "fish";
  if ([5,11,14,16,20,26,29,37,52].includes(k)) return "bowl";
  if ([4,34,40,41,43].includes(k)) return "basket";
  if ([1,7,10,13,17,19,22,25,28,31,49].includes(k)) return "bread";
  if (k===46) return "salad";
  return "rice";
}
function tableSurface(layout,seat) {
  const [x,y]=seat.table;
  const obj=layout.pieces.find(p=>p.x===x && p.y===y &&
    (standaloneTables.has(p.id)||isBareBar(p.id)||p.id.startsWith("set")));
  const turn=obj?.turn||0;
  const place=obj?.id==="setSolo" ? [x+[0,.22,0,-.22][turn],y+[-.22,0,.22,0][turn]] : seat.table;
  return {place, z:isDiningRoom(obj?.id) ? .9 : obj && isBareBar(obj.id) ? .78 : .64, turn};
}
function paintDish(g,cam,plate) {
  const {dot,line,rect,poly}=shopArt(g);
  const [x,y]=cam.pixel(plate.place,plate.z);
  const r=cam.m*(plate.shared ? .235 : .145);
  const type=plate.type, k=plate.kind;
  const cream="#fff4d6", ink="#653926", red="#c54728", leaf="#71a23a", gold="#fac158";
  g.save();
  g.translate(x,y);
  g.scale(r,r);
  const oval=(x,y,w,h,color,stroke)=>dot(x,y,w,color,h,stroke,.12);
  const stroke=(a,b,color,w=.12)=>line([a,b],color,w);
  oval(0,.14,1.07,.62,"#49281455");
  if (type==="reserved") {
    poly([[-.83,.2],[-.56,-.98],[.68,-.98],[.95,.2]],"#eaa944",ink,.1);
    stroke([-.34,-.52],[.46,-.52],cream,.21);
  } else if (type==="drink" || type==="coffee") {
    const coffee=type==="coffee", h=coffee?1.26:1.88;
    const tint=coffee?cream:({0:"#d7a172",6:"#f59c26",9:"#f7db49",21:"#f3e6bc",24:"#f58064",30:"#f3a0b5",42:"#f4e9d8",45:"#a0b748"})[k]||"#d4814b";
    if (coffee) oval(.7,-.57,.52,.42,ink,cream);
    rect(-.71,-h,1.42,h,tint,.3,ink,.115);
    oval(0,-h,.7,.29,coffee?"#814022":cream,ink);
    if (coffee) oval(-.09,-h,.3,.16,cream);
    else {
      stroke([.15,-h],[.51,-h-.79],red,.19);
      if (k===0) for (const i of [-1,0,1]) oval(i*.34,-.36-.1*i*i,.14,.13,ink);
      else oval(-.3,-1,.12,.48,"#ffffff99");
    }
  } else if (type==="grill" || type==="skewer") {
    rect(-1.15,-.8,2.3,1.47,"#4f332b",.23,ink,.13);
    for(let j=-2;j<=2;j++)stroke([j*.43,-.67],[j*.43,.54],"#be9983",.07);
    for(let j=-1;j<=1;j++){
      const a=j*.62;
      if(type==="skewer")stroke([a-.15,-.82],[a+.31,.96],gold);
      rect(a-.24,-.6,.48,1,j?red:gold,.1);
      stroke([a-.18,-.32],[a+.18,-.16],cream,.09);
    }
  } else {
    const pot=type==="pot", bowl=pot || type==="bowl", deep=bowl || type==="basket";
    if(pot)stroke([-1.28,-.53],[1.28,-.53],"#493531",.31);
    const rim=pot?"#463330":type==="basket"?"#c0823d":cream;
    const z=deep?-.56:-.12;
    oval(0,0,deep ? .87 : 1,.56,rim,ink);
    if (deep) rect(-.92,z,1.84,-z,rim,.08);
    oval(0,z,1,.63,rim,ink);
    if (type==="dirty") {
      oval(0,-.1,.68,.42,"#dfc29c");
      for(let i=0;i<2;i++)stroke([-.51+i*.22,-.65],[.53+i*.22,.47],ink,.11);
      oval(-.54,.13,.17,.1,"#bb6646");
    } else if (type==="sweet") {
      oval(0,-.55,.77,.64,k===36?cream:"#f599af",ink);
      oval(-.22,-.94,.52,.43,cream);
      oval(.09,-1.28,.25,.23,red);
    } else if (type==="pizza") {
      oval(0,z,.88,.55,gold,red);
      for(let j=0;j<3;j++) oval(Math.cos(j*2)*.49,z+Math.sin(j*2)*.29,.2,.14,red);
      stroke([-.47,-.56],[.41,.37],ink,.07);
    } else if (type==="fish") {
      oval(0,z,.89,.49,gold);
      oval(-.17,z,.58,.25,"#7d928e");
      poly([[.34,z],[.75,z-.3],[.75,z+.3]],"#475e66");
      oval(-.5,z,.1,.1,ink);
    } else if (type==="bread") {
      rect(-.78,-.75,1.56,.96,"#c87a31",.27,ink,.1);
      stroke([-.77,-.36],[.77,-.36],k===17||k===31?leaf:cream,.2);
      oval(0,-.81,.78,.43,gold,ink);
      oval(-.25,-.93,.23,.08,cream);
    } else {
      if (bowl) oval(0,z,.84,.49,k===47||k===11||k===29?red:k===16?cream:"#be792e");
      if (type==="bowl") for(let i=0;i<3;i++)
        line([[-.59,z-.15+i*.15],[-.22,z-.34+i*.15],[.39,z-.08+i*.15]],cream,.1);
      if (type==="rice") oval(-.29,-.34,.58,.4,"#fffef7","#d5ad73");
      for (let i=0;i<4;i++) {
        const px=.54*Math.sin(i*1.57), py=z-.13+.28*Math.cos(i*1.57);
        if (type==="basket") oval(px,py,.33,.28,cream,"#b58255");
        else oval(px,py,.24,.16,type==="salad" && i!==1?leaf:[leaf,red,gold,pot?cream:leaf][i]);
      }
    }
  }
  g.restore();
}
