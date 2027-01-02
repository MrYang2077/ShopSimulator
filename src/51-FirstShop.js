// 新手课由当前铺位和开业检查推导。首店状态进存档，解锁标记独立于自动档和三个手动档。
const firstShopKey="first-shop-v1";
function firstShopUnlocked(p,saves){
  try{if(p.read(firstShopKey)==="open")return true;}catch{}
  // 老版本没有教程字段。只认通过 p4 校验的存档。
  return saves.some(s=>s&&(s.firstShop==="complete"||s.firstShop==null));
}
function learningShop(p){
  return p.s?.firstShop==="learning"&&!p.opening.unlocked;
}
function registerFirstShop(p){
  if(p.s.firstShop!=="complete"||p.opening.unlocked)return;
  p.opening.unlocked=true;
  try{p.write(firstShopKey,"open");}catch{
    p.toast("已解锁全部地图，请保留开门后的存档进度","warn");
    return;
  }
  p.toast("首店开张了！下次新开局可选全部街区","ok");
}
function shopLesson(p,report,normalAction){
  const s=p.s,lot=p.lot,page=p.workshop;
  const step=(id,title,hint,button,go,detail)=>({id,title,hint,button,go,detail});
  if(!s.sign){
    const ls=s.leases[lot.id];
    if(p.pickedShop&&(!p.available.some(l=>l.id===lot.id)||s.market?.shops[lot.shop.networkId]?.phase==="let"))
      return step(1,"换一间铺面",ls?.patience===0?"房东已不愿再谈，去看看其他铺":"这间铺已无法签约，去看看其他铺","重新找铺",p.list,
        "可租铺位会随时间改变。换一间尚在招租的铺面，重新核对面积、客流和租约。");
    if(!p.pickedShop)
      return step(1,"挑一间铺面","点橙色空铺，或从列表里找铺","去找铺",p.list,
        "橙色是空铺，紫色是转让铺。先挑一家空铺练手，点开门牌看面积和周边客源。\n别把钱全花在租金上，装修、设备和进货都要留出预算。");
    if(!p.card)return step(1,"回到这间铺","当前关注 · "+lot.title,"看铺面",()=>p.locate(lot),
      "点右侧按钮回到关注铺位。要换一家，点地图底部的「找铺」。");
    if(s.hold&&s.hold.id!==lot.id){
      const held=p.all.find(l=>l.id===s.hold.id);
      if(held)return step(4,"先看已留的铺","已付定金 · "+held.title,"看留铺",()=>p.locate(held),
        "已有留铺定金的情况下不能直接改签其他铺位。先回去核对原铺的签约期限，逾期可能损失定金。");
    }
    if(!ls?.checked)return step(2,"实地量房","核对实际面积、用电和排烟","去量房",()=>p.lease.inspect(()=>p.locate(lot)),
      "挂牌面积只是参考。点「进店量房」核对实际面积和经营限制。想做热食，尤其要看排烟和功率。\n转让铺还要联系原店主看交接清单，确认哪些设备能留下。");
    if(!s.seen.includes("蹲点3:"+lot.id)&&!d2(ls)&&!s.hold)
      return step(3,"看看谁会路过","选「午高峰」或「晚高峰」看客流","去蹲点",p.watch,
        "在店前选一段时间，点「开始蹲点」。看人流高峰、来向和去向，判断顾客是否经过店门。\n蹲点会消耗时间。留铺或抢租快到期时也可以直接联系房东。");
    if(!d2(ls))return step(4,"问清租约","逐项问房东，留意押付与转让费","问房东",p.landlord,
      "点「接着问」逐项问清条件。确认房租、押金、付款周期和允许的品类。\n可以谈价，也可以直接看合同。房东耐心有限，记得留意报价期限。");
    return step(4,"核对合同再付款","预留装修、进货和周转资金","看合同",p.contract,
      "核对本次付款和付款后余额。看合同不会扣款，核对满意后再签约。\n资金紧张时可以先谈价，或回地图另选铺面。");
  }
  if(!p.overlay?.shopScene)return step(5,"回到自己的店","已签约，回店继续筹备","回店内",page.open,"开店筹备在店内操作。");
  if(s.openingRecord){
    const prep=isOperating(s);
    if(prep){
      const check=report||page.report();
      if(check.inProgress)return step(12,"等改造完工",A1(s.room.until)+" 完工","看时间",()=>page.wait(s.room.until),
        "改造完工后才能开门。核对完工时间，快进前留意日常开销和食材保质期。");
      if(!check.menu.listed)return step(12,"恢复营业菜单","至少上架一款餐品才能开门","去菜单",()=>page.stockTab(0),
        "把要卖的餐品重新上架，再回店开门。");
      if(!check.site.built)return step(12,"检查营业动线","设备和通行合格后才能开门","去装修",page.design,
        "在装修中检查动线与站位，修改后重新施工，再回店开门。");
    }
    return step(12,prep?"开门迎客":"准备开业迎客",prep?"开门后留意排队、库存和收款":"进入开店准备，再点开门营业",prep?"开门营业":"开店准备",normalAction,
      "剪彩后先进入开店准备。确认菜单与排班后点「开门营业」，营业时钟就会走起来，其他街区也会同步解锁。\n营业中随时可暂停或调速，留意排队和缺料，打烊后记得看日结。");
  }
  const v=s.venture;
  if(!v?.dishes?.length)return step(5,"决定卖什么","先看租约限制，再选自营或加盟","去选品",p.menu,
    "在「餐饮选品」里挑一个允许经营的品类。初次开店建议先选单一品类，点「选自营」。\n想加盟先核对合同与设备费用。选好后从「我的方案」回到店里。");
  const r=report||page.report(),reason=r.blocked[0]||"",team=s2(s),room=s.room;
  if(/加盟合同|加盟审铺|总部停业/.test(reason))
    return step(5,"核对加盟要求",reason,"看加盟",p.kitchen.license,"先完成加盟审铺、签约与交付，再按总部要求配置菜单和设备。");
  if(!r.menu.listed||/上架|售罄|租约限制/.test(reason)&&!reason.includes("验收"))
    return step(6,"上架第一款餐品","点「上架」选菜，点菜名可调价","去菜单",()=>page.stockTab(0),
      "点菜名查看成本和售价，再点「保存并上架」，也可以直接点「上架首款」。堂食要留座位，外带要备包装。\n此时先不进货，等装修和证照办好，食材才不容易过期。");
  if(r.inProgress)return step(7,"等待完工","预计 "+A1(room.until)+" 完工","看时间",()=>page.wait(room.until),
    "施工时可以先去招聘、排班或办理证照。都安排好后再确认快进，快进会推进时间并产生日常开销。");
  if(!r.site.built||!room.connected||/功率|排烟|热源|空间/.test(reason))
    return step(7,"布置店面并施工",room.built?reason:"点「试摆」放设备，或点「自动装修」","去装修",page.design,
      "在第一个分类点「试摆」，拖到合适位置点「放下」，也可以直接点「自动装修」。红色位置不能落地，可旋转或换位。\n摆齐后切到「查动线」确认通行和站位，再点右下角确认施工。");
  if(/上班|制作人员|不匹配|厨师|手艺/.test(reason))
    return step(8,"安排人手",reason||"给店长安排班次，缺人再招聘","看排班",()=>page.teamTab(1),
      "在排班里设置营业时间，让店长主力顶岗。留意制作技能和空班，缺人去「招聘」选人，再检查到岗时间。");
  if(!s.firstRosterSeen)
    return step(8,"查看当班人手","店长也能顶岗，按缺口招人","看排班",()=>page.teamTab(1),
      "店长也能顶班。看排班是否覆盖营业时间，能否制作上架的餐品。人手够就直接返回店铺。");
  if(/证照|经营许可|总部.*验收|营业登记/.test(reason)){
    const at=reason.includes("总部")?team.approval?.readyAt:team.permit?.readyAt;
    const waiting=/审核|验收中/.test(reason)&&at>s.time;
    return step(9,"办证与验收",waiting?"预计 "+A1(at)+" 审核完成":reason,waiting?"看时间":"去办证",
      waiting?()=>page.wait(at):()=>page.teamTab(2),"点「办理证照」，提交后等待审核。施工完工且动线合格，经营许可才会核发。加盟店还要通过总部验收。");
  }
  if(r.menu.needsStock&&reason===r.menu.blocked[0]){
    const waiting=r.menu.awaitingStock;
    return step(10,"开业前再备料",waiting?"预计 "+A1(r.menu.next)+" 到货":"按首日需求备料，留意保质期",waiting?"等到货":"去采购",
      waiting?()=>page.wait(r.menu.next):()=>page.stockTab(1),
      "按已上架菜单备料，先看采购页的首日需求估算，再按仓容和预算调整。核对供应商和到货时间，再点「一键备齐」。\n在途原料还不能做菜，等送达后再开业。");
  }
  if(reason)return step(11,"处理开业条件",reason,"去处理",()=>page.resolve(reason),"按开业检查逐项处理。开业活动可以选做，留足开业技术费和周转金。");
  return step(11,"准备剪彩","核对开业技术费，开业活动可选","开业检查",page.inspect,
    "点「正式开业」，核对开业技术费和剩余现金，再确认剪彩。剪彩后进入开店准备并正式开门，才会迎来第一位顾客。");
}
function explainLesson(p,step){
  p.popup("首店课堂  ·  "+step.id+"/12  "+step.title,
    step.detail+"\n\n"+["选铺","量房","蹲点","签约","选品","菜单","装修","排班","证照","备料","剪彩","营业"]
      .map((title,i)=>(i%4?" → ":i?"\n":"")+(i+1===step.id?"【"+title+"】":title)).join(""),
    [step.button,step.go],["继续自己看看",()=>{}]);
}
function paintLesson(p,y,step){
  const ui=new Paper(p),ink="#563724",green="#206e5a";
  ui.box(12,y+2,408,57,15,"#986446");
  ui.box(12,y,408,57,15,"#fff6dc","#80512e");
  ui.box(21,y+9,53,25,9,"#ffda88");
  ui.text(step.id+" / 12",47.5,y+22,12,ink,"center");
  ui.box(22,y+40,51,5,2,"#e5d6b3");
  ui.box(22,y+40,51*step.id/12,5,2,green);
  ui.text(step.title,84,y+17,16,ink,"left",true,174);
  ui.text("详解 ›",303,y+17,12,green,"right",true);
  ui.text(step.hint,84,y+39,12.5,"#805535","left",false,222);
  ui.hit(12,y,298,57,()=>explainLesson(p,step));
  ui.button(311,y+8,99,40,step.button+" ›",step.go,green,"white",14);
}
