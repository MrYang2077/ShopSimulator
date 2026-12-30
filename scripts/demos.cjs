const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const file=s=>path.join(root,s);
const page=fs.readFileSync(file('dist/index.html'),'utf8');
const state=JSON.parse(fs.readFileSync(file('tests/room-sample.json'),'utf8'));
const a=page.indexOf('// DEMO_STORAGE_START'),b=page.indexOf('// DEMO_STORAGE_END',a);
const bootA=page.indexOf('// DEMO_BOOT_START'),bootB=page.indexOf('// DEMO_BOOT_END',bootA);
if(a<0||b<0||bootA<0||bootB<0)throw Error('Demo entry mismatch');
const bootEnd=bootB+'// DEMO_BOOT_END'.length;
const source=page.slice(0,a)+'const tempSave=[];function Ye(i=0){return tempSave[i]||""}function $e(i,v){tempSave[i]=v}\n'+page.slice(b+'// DEMO_STORAGE_END'.length);
const original=page.slice(bootA,bootEnd);
if(!source.includes(original)||source.includes('localStorage'))throw Error('Demo entry mismatch');
const header='t.read=Ye;t.write=$e;const trial='+JSON.stringify(state)+';\n';
function write(name,title,code){
 const demo=source.replace(/<title>.*?<\/title>/,()=>'<title>'+title+'</title>').replace(original,()=>header+code);
 fs.writeFileSync(file('dist/'+name.toLowerCase()+'.html'),demo);
}
write('Room','青禾路 136 号 · 装修体验','t.load(trial);t.workshop.design();t.toast("样例草图 · 刷新还原，不影响正式存档");');
write('Demo','开店模拟器 · 三项新玩法',`
 t.load(K3(0,0));
 const showMenu=()=>{t.load(K3(0,0));t.close();t.popup("开店模拟器 · 三项新玩法","选一个场景直接体验。刷新页面回到这里，正式存档不受影响。",
 ["看转让铺 · 核对原店装修",()=>{
   const lot=t.transfers.find(l=>t.s.market.shops[l.shop.networkId].sale?.mode&&C5(t.s.market.shops[l.shop.networkId].sale.merchant)>=0)||t.transfers.find(l=>t.s.market.shops[l.shop.networkId].sale?.mode);
   if(lot){t.owner(lot.shop.networkId);t.drawer.clear();seeInside(t,lot,()=>t.owner(lot.shop.networkId));}else t.saleList();
 }],
 ["奶茶店 · 招人和兼岗",()=>{t.load(trial);t.workshop.teamTab(0)}],
 ["奶茶店 · 查看开业费用",()=>{t.load(trial);t.kitchen.product(0,0,0,showMenu)}],
 ["继续逛地图",t.close])};showMenu();
`);
write("Shop","开店模拟器 · 立体店铺",`
 t.load(trial);
 const kinds=t.workshop.report().kinds;
 const problem=oe(trial,t.lot,kinds);if(problem)throw Error(problem);
 y2(trial,trial.room.until-trial.time+1200,0);
 for (let role of [0,2]){
   const list=B9(trial,role,false,0).inbox;
   const candidate=list.find(c=>!c.wait)||list[0];
   const member=q9(trial,candidate,candidate.ask);
   member.rota.fill(role===0?6:3);
 }
 t.workshop.open();
`);

write("Service","开店模拟器 · 青禾小馆营业体验",`
 t.load(trial);
 const lot = t.lot;
 re(trial);
 const issue = oe(trial,lot,[0]);
 if (issue) throw Error(issue);
 U9(trial,K8(trial,lot).site);
 y2(trial,trial.room.until-trial.time+600,0);
 for(const role of [0,2]) {
   const list = B9(trial,role,false,0).inbox;
   const candidate = list.find(n=>!n.wait) || list[0];
   const w = q9(trial,candidate,candidate.ask);
   w.at = trial.time;
 }
 autoWeek(trial, 10, 21, "cover");
 const cap = K8(trial,lot).capacity;
 const err = fe(trial,{source:0,grade:1,credit:false,quantities:W8(trial,cap,30)},cap,trial.time);
 if(err || !pe(trial,lot) || !enterOperations(t)) throw Error(err || "样例开业失败");
 trial.time = Math.floor(trial.time/1440)*1440 + 11*60;
 const openError = opsStartDay(trial,lot);
 if(openError) throw Error(openError);
 t.workshop.open();
 t.toast("青禾小馆营业中 · 演示局刷新还原","ok");
`);


