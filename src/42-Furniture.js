// Catalogue dimensions in metres. Composite tables share seat offsets with the path checker.
const specialTables=["setGrill","setHall","setPrivate"];
const feastChairs=[-.94,.94].flatMap(y=>[-.76,0,.76].map(x=>[x,y]));
const tableSets = {
  setGrill:[-.77,.77].flatMap(y=>[-.46,.46].map(x=>[x,y])),
  setHall:feastChairs, setPrivate:feastChairs,
  setSolo: [[0, 0.35]],
  setCafe: [[-0.61, 0], [0.61, 0]],
  setDiner: [[-0.34, -0.73], [0.34, -0.73], [-0.34, 0.73], [0.34, 0.73]],
  setSix: [-0.72, 0.72].flatMap(y => [-0.73, 0, 0.73].map(x => [x, y])),
};
const extraTables = {
  setGrill:["四人自烤桌",2,2.15,2300,4],
  setHall:["大厅宴席桌",2.55,2.55,1880,6],
  setPrivate:["独立包厢",3.05,2.8,3980,6],
  setSolo: ["单人窗景桌组", 0.9, 1.25, 295, 1],
  setCafe: ["双人茶桌组", 1.7, 0.85, 550, 2],
  setDiner: ["四人卡座组", 1.5, 2.1, 1380, 4],
  setSix: ["六人长桌组", 2.3, 2, 1290, 6],
  bistro: ["小圆茶桌", 0.75, 0.75, 195],
  communal: ["原木长桌", 2.15, 0.9, 495],
  windowDesk: ["靠窗窄桌", 1.6, 0.48, 310],
  weave: ["藤编椅", 0.55, 0.55, 135, 1],
  pouf: ["软垫圆凳", 0.52, 0.52, 105, 1],
  squareSeat: ["木方凳", 0.45, 0.45, 49, 1],
  tallSeat: ["高脚凳", 0.48, 0.48, 115, 1],
  loveSeat: ["双人沙发", 1.4, 0.75, 610, 2],
};
const extraDecor = {
  chalk: ["手写餐牌", 0.7, 0.45, 98],
  flowers: ["木质花槽", 1.25, 0.48, 268],
  library: ["绘本书架", 1.1, 0.42, 428],
  fish: ["观赏鱼缸", 1.1, 0.5, 780],
  lantern: ["纸灯笼", 0.5, 0.5, 188],
  orange: ["金桔树", 0.8, 0.8, 318],
  radio: ["复古唱机", 0.9, 0.55, 550],
  bloom: ["鲜花架", 0.85, 0.48, 248],
  lucky: ["招财猫", 0.58, 0.58, 168],
};
Object.assign(Qt, extraTables, extraDecor);
const seatingCatalog = ["set2", "set4", "setSolo", "setCafe", "setSix",
  "table", "round", "bistro", "communal", "windowDesk",
  "chair", "weave", "stool", "squareSeat", "tallSeat",
  "bench", "booth", "setDiner", "loveSeat", "pouf"];
const decorCatalog = ["plant", "screen", "mat", "lamp", "flowers",
  "chalk", "library", "fish", "lantern", "orange",
  "radio", "bloom", "lucky", "counter", "pass"];
const standaloneTables = new Set(["table", "round", "bistro", "communal", "windowDesk"]);
const isDecoration = id => !!extraDecor[id] || ["plant", "screen", "mat", "lamp"].includes(id);
for (const name of [...Object.keys(tableSets), "bistro", "pouf", "orange", "lantern", "tallSeat"]) fo.add(name);

function shopCollection(id, tools) {
  const {B,C,R,p,dot,order,chair,table,herb,feet,cup,wood,leg,cream,dark,trim,accent,ink,w,d,m,front} = tools;
  const teal = "#377876", red = "#d96648", sun = "#ffc558", green = "#669249";
  const colors = [red, sun, teal, "#8f9e63", "#df906b", cream];
  const spot = (x,y,z,r,t,h=r) => dot(...p(x,y,z), r*m,t,h*m,"#67361955",0.5);
  function cushion(x,y) {
    C(x,y,0,0.214,0.08,dark);
    C(x,y,0.08,0.236,0.31,trim);
    C(x,y,0.39,0.249,0.1,accent,cream);
    C(x,y,0.49,0.045,0.01,wood);
  }
  function sofa(y, side, width) {
    B(0,y,0.05,width-0.1,0.51,0.28,dark);
    B(0,y,0.24,width,0.61,0.22,trim);
    const back = () => B(0,y+side*0.255,0.4,width,0.12,0.65,accent,trim);
    if (front !== (side > 0)) back();
    for (const sign of [-1,1]) {
      B(sign*width*0.233,y-side*0.055,0.46,width*0.44,0.46,0.105,wood,cream);
      B(sign*(width/2-0.046),y,0.42,0.092,0.58,0.26,accent,trim);
      B(sign*width*0.238,y+side*0.159,0.59,0.35,0.085,0.32,sign>0?sun:teal);
    }
    if (front === (side > 0)) back();
  }
  if (tableSets[id]) {
    const list = [[0,0,() => table(id==="setSix"?2.23:1.38,0.83)]];
    if (id==="setGrill") list[0][2]=()=>{
      table(1.86,.92);
      B(0,0,.81,.96,.58,.06,dark,ink);
      for(let i=-3;i<=3;i++)B(.12*i,0,.87,.03,.51,.015,trim);
      for (let i of [-1,1])C(i*.7,0,.82,.116,.04,cream,red);
    };
    if (id==="setHall"||id==="setPrivate") {
      list[0][2]=()=>{
        C(0,0,0,.35,.68,leg); C(0,0,.68,.94,.13,"#963a32","#ce5140");
        C(0,0,.81,.51,.05,sun,cream);
        for(const [x,y] of feastChairs) C(x*.58,y*.6,.817,.103,.026,cream);
        herb(0,0,.87,.14);
      };
      if(id==="setPrivate")for(const side of [-1,1]){
        list.push([side*1.39,0,()=>{
          B(side*1.39,0,0,.09,2.7,1.52,"#ae583e",sun);
          for(let j=-3;j<=3;j++) B(side*1.39,j*.36,.3,.115,.29,1.09,"#f3bd85",cream);
        }]);
        list.push([0,side*1.32,()=>{
          for(let j of [-1,1]) B(j*.94,side*1.32,0,.88,.08,1.04,"#b95b46",sun);
        }]);
      }
    }
    if (id==="setSolo") {
      list[0] = [0,-0.29,()=>{
        B(0,-0.3,0,0.65,0.13,0.74,leg);
        B(0,-0.3,0.72,0.87,0.56,0.1,leg,wood);
        cup(-0.18,-0.28,0.825);
        herb(0.21,-0.4,0.83,0.11);
      }];
    }
    if (id==="setCafe") list[0][2] = () => table(0.73,0.73,true);
    if (id==="setDiner") {
      for (const side of [-1,1]) list.push([0,side*0.73,()=>sofa(side*0.73,side,1.45)]);
    } else for (const [x,y] of tableSets[id])
      list.push([x,y,()=>id==="setCafe"?cushion(x,y):chair(x,y,Math.sign(y),true)]);
    list.sort(order).forEach(item=>item[2]());
    return;
  }
  if (id==="bistro") return table(w,d,true);
  if (id==="communal") {
    table(w,d);
    for (const side of [-1,1]) {
      B(side*0.74,0,0.82,0.42,0.56,0.013,trim,cream);
      cup(side*0.75,0.11,0.84);
    }
    return;
  }
  if (id==="windowDesk") {
    for (const i of [-1,1]) B(i*0.69,0,0,0.09,0.43,0.79,dark);
    B(0,0,0.79,w,d,0.105,leg,wood);
    herb(-0.6,0,0.9,0.13);
    cup(0.45,0,0.9);
    return;
  }
  if (id==="loveSeat") return sofa(0,-1,w);
  if (id==="pouf") return cushion(0,0);
  if (id==="tallSeat") {
    C(0,0,0,0.21,0.055,ink);
    C(0,0,0.055,0.046,0.56,ink);
    C(0,0,0.25,0.158,0.035,wood);
    C(0,0,0.61,0.23,0.11,dark,red);
    return;
  }
  if (id==="squareSeat") {
    feet(w,d,0.39);
    B(0,0,0.39,w,d,0.09,leg,wood);
    for (const x of [-0.07,0.07]) R([[x,-0.21,0.485],[x,0.21,0.485]],dark,0.014);
    return;
  }
  if (id==="weave") {
    feet(w,d,0.44);
    C(0,0,0.42,0.26,0.098,leg,cream);
    const arc=[];
    for (let j=-4;j<=4;j++) {
      const x=0.248*Math.sin(j*0.34),y=-0.245*Math.cos(j*0.34);
      const z=0.99-0.015*j*j;
      R([[x,y,0.47],[x,y,z]],leg,0.04);
      arc.push([x,y,z]);
    }
    for(const z of [0.635,0.714]) R(arc.map(([x,y])=>[x,y,z]),wood,0.031);
    R(arc,dark,0.064); return;
  }
  function flower(x,y,z) {
    R([[x,y,z],[x,y,z+0.3]],green,0.04);
    spot(x,y,z+0.31,0.092,x>0?red:cream);
    spot(x,y,z+0.31,0.046,sun);
  }
  if (id==="flowers" || id==="bloom") {
    const height=id==="flowers"?0.41:0.86;
    feet(w,d,height);
    B(0,0,height-0.29,w,d,0.32,leg,wood);
    B(0,0,height,w+0.025,d+0.026,0.063,wood,dark);
    for(const i of [-1,0,1]) herb(i*w*0.306,0,height+0.05,0.14);
    for (let i=-2;i<=2;i++) flower(i*w*0.168,0,height+0.21+(i%2)*0.074);
    return;
  }
  if (id==="orange") {
    C(0,0,0,0.27,0.4,red); C(0,0,0.34,0.305,0.1,wood,dark);
    C(0,0,0.41,0.066,0.72,leg);
    for(let j=0;j<9;j++) spot(Math.sin(j*2)*0.22,Math.cos(j*2)*0.19,1.08+j*0.067,0.29,["#52834c",green,"#94ad48"][j%3]);
    for(let j=0;j<8;j++) spot(Math.sin(j*2.4)*0.32,Math.cos(j*2.4)*0.26,1.04+j*0.089,0.069,"#ff9933");
    return;
  }
  if (id==="chalk") {
    for(const a of [-1,1]) for(const b of [-1,1]) R([[a*0.29,b*0.19,0],[a*0.29,0,1.21]],leg,0.077);
    B(0,0,0.23,w,0.1,1.03,leg,wood);
    const y = front ? 0.062 : -0.062;
    B(0,y,0.32,w-0.12,0.02,0.85,"#305852");
    for(let j=0;j<4;j++) R([[-0.19,y*1.2,0.49+j*0.126],[0.185-j*0.04,y*1.2,0.49+j*0.126]],cream,0.028);
    spot(0,y*1.3,1.012,0.088,sun);return;
  }
  if (id==="library") {
    for(let i of [-1,1]) B(i*0.51,0,0,0.081,d,1.52,leg);
    for(let j=0;j<3;j++){
      const z=j*0.47+0.07;
      B(0,0,z,w,d,0.078,leg,wood);
      for(let i=0;i<7;i++) {
        const x=-0.399+i*0.131;
        B(x,0,z+0.08,0.121,0.31,0.27+((i+j)%4)*0.034,colors[(i+j)%6]);
        B(x,0,z+0.147,0.122,0.315,0.027,cream);
      }
    }
    B(0,0,1.48,w,d,0.08,leg,wood);
    herb(0.282,0,1.57,0.143); return;
  }
  if(id==="fish"){
    B(0,0,0,w,d,0.65,trim,wood);
    B(0,0,0.65,w,d,0.064,ink);
    B(0,0,0.71,w-0.03,d-0.03,0.61,"#6cc4c7","#b1ece3");
    for (const j of [-1,1]) {
      const y=(front?1:-1)*0.245,x=0.22*j,z=1.016+j*0.094;
      spot(x,y,z,0.125,j===1?sun:red,0.071);
      spot(x+0.13*j,y,z,0.042,cream,0.074);
      spot(x-0.054*j,y,z+0.01,0.016,ink);
      spot(x*0.45,y,z+0.09,0.024,cream);
    }
    B(0,0,1.322,w,d,0.065,ink,wood);return;
  }
  if(id==="lantern"){
    C(0,0,0,0.218,0.094,dark);C(0,0,0.08,0.043,1.04,leg);
    C(0,0,1.06,0.14,0.074,dark);
    for(let j=0;j<7;j++) C(0,0,1.123+j*0.083,0.247-0.009*(3-j)**2,0.082,j%2?"#f37643":"#e4533c",sun);
    C(0,0,1.706,0.14,0.073,dark);return;
  }
  if(id==="radio"){
    feet(w,d,0.4);
    B(0,0,0.34,w,d,0.42,dark,wood);
    C(-0.137,0,0.76,0.242,0.064,ink,ink);
    C(-0.137,0,0.825,0.056,0.015,red);
    R([[0.29,0,0.76],[0.29,0,1.19],[0,0,1.29]],sun,0.074);
    for(let i=0;i<4;i++) C(0.04,0,1.23+i*0.077,0.091+i*0.056,0.082,wood,sun);
    C(0.04,0,1.55,0.203,0.02,dark);return;
  }
  if(id==="lucky"){
    B(0,0,0,0.55,0.53,0.53,leg,wood);
    B(0,0,0.52,w,d,0.07,red);
    C(0,0,0.6,0.214,0.32,cream);
    C(0,0,0.89,0.209,0.056,red);
    C(0,0,0.946,0.223,0.284,cream,cream);
    const sign = order([1,0],[0,0]) > 0 ? 1 : -1;
    const paw = -sign*0.233;
    C(paw,0,0.705,0.071,0.392,cream);
    C(paw,0,1.072,0.073,0.04,red);
    for (const x of [-0.139,0.139]) {
      B(x,-0.045,1.21,0.102,0.11,0.126,cream,red);
      if (front) spot(x,-0.001,1.266,0.042,"#ffac86");
    }
    if(front){
      for(const x of [-0.084,0.084]) {
        spot(x*1.44,0.17,1.066,0.032,"#f59a7c");
        spot(x,0.17,1.128,0.023,ink,0.03);
      }
      spot(0,0.192,1.078,0.022,red);
      spot(0,0.21,0.782,0.091,sun);
      spot(0,0.21,0.907,0.049,wood);
    }
  }
}

// Plan view uses the same metre offsets and rotation as the 3D editor.
function collectionPlan(g,id,w,d,style){
  const [,a,b] = l2(id), [wood,cream,trim,accent] = shopPalette[style];
  g.save();
  g.translate(w/2,d/2);
  g.scale(w/a,d/b);
  const {rect,dot,line}=shopArt(g);
  const edge="#86462c", leafy="#709347";
  function box(x,y,u,v,color) {rect(x-u/2,y-v/2,u,v,color,0.045,edge,0.021)}
  function disk(x,y,r,col) {dot(x,y,r,col,r,edge,0.019)}
  if (tableSets[id] || standaloneTables.has(id)) {
    const layout=tableSets[id];
    if (layout) for (const [x,y] of layout) {
      if(id==="setCafe") disk(x,y,0.227,trim);
      else {
        const span=id==="setDiner"?0.66:0.466;
        box(x,y,span,0.48,cream);
        box(x,y+Math.sign(y)*0.195,span,0.099,trim);
      }
    }
    const y=id==="setSolo"?-0.29:0;
    if(id==="setCafe"||id==="bistro") disk(0,y,0.356,wood);
    else box(0,y,a-0.07,layout?(id==="setSolo"?0.56:0.85):b-0.04,wood);
    disk(-0.133,y,0.094,cream);disk(0.113,y,0.081,accent);
  } else if (l2(id)[4]) {
    if(["pouf","weave","tallSeat"].includes(id)) disk(0,0,a*0.464,id==="tallSeat"?"#da6c54":cream);
    else box(0,0,a-0.035,b-0.035,id==="squareSeat"?wood:cream);
    if(id==="loveSeat" || id==="weave") box(0,-b*0.375,a*0.87,0.11,trim);
    if(id==="loveSeat") line([[0,-b*0.29],[0,b*0.42]],accent,0.035);
    if(id==="pouf") disk(0,0,0.055,accent);
  } else if (id==="orange") {
    disk(0,0,0.383,leafy);
    for (const x of [-0.2,0.11]) for (const y of [-0.13,0.16]) disk(x,y,0.065,"#ffa230");
  } else if(id==="lantern"){
    disk(0,0,0.23,"#f3623b");disk(0,0,0.126,"#ffce70");
  } else {
    box(0,0,a-0.03,b-0.03,wood);
    if(id==="flowers"||id==="bloom") for(const i of [-1,0,1]){
      disk(i*a*0.31,0,a*0.138,leafy);disk(i*a*0.31,0,0.077,i?cream:"#e76c6e");
    }
    if(id==="fish"){
      box(0,0,0.98,0.38,"#91d8dd");
      disk(-0.27,0.07,0.069,"#ffb347");disk(0.149,-0.069,0.093,"#ee7642");
    }
    if(id==="library") for(let i=-3;i<=3;i++) box(i*0.137,0,0.124,0.32,[cream,trim,accent][(i+3)%3]);
    if(id==="chalk"){box(0,0,0.566,0.344,"#31584a");for(const y of [-0.072,0.072])line([[-0.2,y],[0.12,y]],cream,0.034);}
    if(id==="radio"){disk(-0.15,0,0.21,"#3b3130");disk(-0.15,0,0.06,cream);disk(0.225,0,0.15,"#f3b452");}
    if(id==="lucky"){disk(0,0,0.21,cream);for(const x of [-0.14,0.14])disk(x,-0.132,0.062,"#e87660");}
  }
  g.restore();
}
