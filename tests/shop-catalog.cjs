const fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict");
const source = fs.readFileSync(path.join(__dirname, "../cocos/assets/scripts/Play.ts"), "utf8").split("export { Play };")[0];
const sample = JSON.parse(fs.readFileSync(path.join(__dirname, "room-sample.json"), "utf8"));
new Function("assert", "sample", source + "\n(" + test.toString() + ")()")(assert, sample);
function test() {
  const cap = { dry: 500, cold: 500, frozen: 500 };
  let total=0;
  for (let k=0;k<g1.length;k++) {
    const s=K3(0);
    s.cash=500000;
    _1(s).dishes=[k];
    const all=T4(s);
    assert.equal(all.length,k===0 || k===3 ? 10 : 7);
    assert.equal(new Set(all.map(B0)).size, all.length);
    assert.equal(all.length,c2(k).items.length);
    for (const dish of all) {
      total++;
      assert(B0(dish) && dish.prices.every(n=>Number.isFinite(n)&&n>0));
      assert.equal(s7(s,{...dish,live:true}),"");
      const food=G2(H0(dish,true));
      assert(food.length>=2 && food.every(([name,qty])=>ho.has(name) && qty>0));
      assert(s7(s,{...dish,combo:dish.slot}));
      assert(s7(s,{...dish,combo:all.length}));
    }
    const combo = {...all[0],live:true,combo:all.length-1,prices:[11,12,15],size:2,extra:true};
    assert.equal(s7(s,combo),"");
    const copy=F4(s);
    assert.deepEqual(T4(copy)[0],combo);
    const quantities=W8(copy,cap,2);
    const order={source:0,grade:1,credit:false,quantities};
    assert.equal(fe(copy,order,cap,copy.time),"");
    const store=u3(copy,cap);
    assert.equal(A4(copy,cap).ready,all.length);
    for(const dish of T4(copy)) assert(Number.isFinite(ce(dish,store,true).total));
    assert.equal(G2(W8(copy,cap,2)).length,0);
  }
  const room={w:8,h:8,poly:[[0,0],[8,0],[8,8],[0,8]],doors:[[4,8]]};
  for(const id of [...Object.keys(extraTables),...Object.keys(extraDecor)]) {
    assert(l2(id)[3]>0);
    for(let turn=0;turn<4;turn++) {
      const layout=I8(), item={x:4,y:4,id,turn};
      assert(!L5(room,layout,item));
      layout.pieces.push(item);
      const seats=l2(id)[4]||0;
      if(seats && !tableSets[id]) layout.pieces.push({id:"communal",turn,x:4+(turn%2?1:0),y:4+(turn%2?0:1)});
      const flow=l7(room,layout,[]);
      assert.equal(flow.seats,seats,id+" "+turn);
      assert.equal(flow.total,seats);
    }
  }
  assert.equal(new Set(seatingCatalog).size,26);
  assert.equal(new Set(decorCatalog).size,15);
  const p=new Play();
  p.load(sample);
  const s=sample,lot=p.lot;
  re(s);
  assert.equal(oe(s,lot,[0]),"");
  assert(K8(s,lot).inProgress);
  y2(s,s.room.until-s.time+60,0);
  const early=K8(s,lot);
  assert(early.menu.needsStock);
  assert(early.blocked.some(note=>note.includes("经营许可")));
  assert(!early.blocked.includes(early.menu.blocked[0]));
  U9(s,early.site);
  y2(s,480,0);
  const late=K8(s,lot);
  assert.deepEqual(late.blocked,late.menu.blocked);
  assert(!pe(s,lot));
  const stock={source:3,grade:1,credit:false,quantities:W8(s,late.capacity,2)};
  assert.equal(fe(s,stock,late.capacity,s.time),"");
  assert(K8(s,lot).menu.awaitingStock);
  y2(s,61,0);
  assert.equal(K8(s,lot).menu.needsStock,false);
  console.log(total,"menu entries,",Object.keys(extraTables).length+Object.keys(extraDecor).length,"furnishings in four directions, prep and delivery passed");
}
