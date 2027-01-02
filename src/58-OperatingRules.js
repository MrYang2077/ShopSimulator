// 已承诺的退款、整改和处罚按全额登记，现金不足的差额转入借款。
function opsCharge(s,amount,title) {
  const paid=Math.min(Math.max(0,s.cash),amount);
  const loan=A3(amount-paid);
  s.cash=A3(s.cash-paid);
  s.debt=A3((s.debt||0)+loan);
  q1(s,title+"/"+s.time,title,"实付 "+K(paid)+(loan?"，转借款 "+K(loan):""),amount);
}

// 原料基准价不跟随玩家售价或进货渠道浮动。自助每类按可选菜的均价，酒席每人每样一份。
function packageQuote(menu,people=6) {
  const dishes=menu.filter(d=>d.live && !d.soldOut);
  const feast=dishes[0]?.service==="banquet";
  const cost=d=>G2(H0(d,false)).reduce((sum,[name,qty])=>sum+L8(name)*qty,0);
  let total=0;
  for (const section of ["菜品","饮料","甜品"]) {
    const group=dishes.filter(d=>diningSection(d.k)===section);
    if (!group.length) continue;
    const sum=group.reduce((v,d)=>v+cost(d),0);
    total+=feast ? sum*people : sum/group.length*(section==="菜品"?2:1);
  }
  const variety=Math.min(8,Math.max(0,new Set(dishes.map(d=>D8(d.k,d.slot))).size-1));
  const base=dishes.find(d=>diningSection(d.k)==="菜品");
  const floor=base ? diningPrice(base)*(feast?people/6:1) : 0;
  return {cost:A3(total),reference:Math.min(9999,Math.ceil(Math.max(floor,total*2.4))),variety};
}
function opsMealPeak(drinks,h) {
  if(drinks)return h>=11 && h<21 ? 1.25 : .72;
  return (h>=7&&h<10)||(h>=11&&h<14)||(h>=17&&h<21) ? 1.45 : .62;
}
function openingForecast(s,lot) {
  const menu=T4(s).filter(d=>d.live && !d.soldOut && W0(s,d));
  const hours=opsWindow(s,lot);
  let demand=0;
  for (let i=0;i<hours.spanHours;i++) {
    const at=hours.openMin+i*60+30, h=Math.floor(at/60)%24;
    if(lot.mall && (h<10 || h>=22))continue;
    const available=menu.filter(d=>inMealPeriod(d,h));
    if(!available.length)continue;
    const traffic=it(s,at);
    const drinks=counterOnly(available.map(d=>d.k));
    const peak=opsMealPeak(drinks,h);
    const market=opsMarketFit(s,lot,at,traffic.groups,available,false);
    demand+=((traffic.main||0)*.72+(traffic.alley||0)*.28)*(drinks ? .058 : .052)
      *peak*opsFrontExposure(lot)*market.fit*market.competition;
    if(available.some(d=>d.channels[2])) demand+=opsDeliveryReach(lot,at)*4*peak;
  }
  const total=Math.max(1,Math.round(demand));
  const service=s.venture?.service;
  const meals=menu.filter(d=>diningSection(d.k)==="菜品").length;
  const divisor=service==="banquet"?6:service==="buffet"?Math.max(1,meals):menu.length;
  return {total, portions:t4(Math.ceil(total/Math.max(1,divisor)/5)*5,5,150)};
}

function leaseEnd(s) {
  const c=s.contractRecord;
  return c?.years ? c.at+c.years*360*1440+(c.renewalGap||0) : Infinity;
}
function leaseLabel(s) {
  const due=s.ops.billing.nextRentAt;
  if (due>=leaseEnd(s)) return "租期内无后续扣款";
  return Math.max(0,Math.ceil((due-s.time)/1440))+" 天后 · "+K(opsRentDueAmount(s));
}
function renewalAmount(s) {
  const cr=s.contractRecord, months=s.ops.billing.rentPeriodMonths;
  return months*(Math.round(cr.rate*(1+(cr.rise||0)/100)**cr.years)+(cr.management||0));
}
function renewShop(s,lot) {
  const cr=s.contractRecord, billing=s.ops.billing;
  if(!cr || s.ops.phase!=="prep" || leaseEnd(s)>opsNextOpening(s,lot)) return false;
  const price=renewalAmount(s);
  if(s.cash<price) return false;
  const base=Math.max(s.time,leaseEnd(s));
  cr.renewalGap=(cr.renewalGap||0)+base-leaseEnd(s);
  cr.years++;
  billing.nextRentAt=base+billing.rentPeriodMonths*30*1440;
  s.cash-=price;
  s.leaseExtras=(s.leaseExtras||0)+price;
  q1(s,"续租/"+base,"续租一年","预付 "+billing.rentPeriodMonths+" 个月房租与物业",price);
  return true;
}
function opsNextOpening(s,lot) {
  const win=opsWindow(s,lot);
  return s.time>=win.closeMin-15 ? win.openMin+1440 : Math.max(s.time,win.openMin);
}
function checkOpening(s,at,site) {
  if (at>=leaseEnd(s)) return "该铺租约已到期，请续租或转让";
  if (s.cash<0 && (s.ops.deficitDays||0)>=3) return "资金缺口已持续三天，请先处理欠款";
  const active=s.venture?.active;
  if(active) {
    if(!k2({...s,time:at},active))return "加盟授权到期或总部已停业，请处理合同";
    if(!active.site || active.site.unit!==s.local?.networkId || active.city!==s.mapId) return "加盟店需完成审铺交付";
    if(!site.kinds.includes(active.brand.k)) return "请上架加盟品牌的主营产品";
  }
  if(!c6(s,site) || s.team.permit.readyAt>at)
    return "经营许可范围待增补或审核中，请查看团队证照";
  return "";
}
function openingIssue(page,error) {
  const {s,p}=page;
  if(error.includes("租约已到期")) {
    const cost=renewalAmount(s);
    return p.popup("租约已到期","按合同递增条款续租一年，首期房租和物业费 "+K(cost)+"。原押金保留。",
      ["确认续租",()=>{
        if(!renewShop(s,p.lot)) return p.toast("未能续租，请核对余额和租约","warn");
        p.store();page.open();p.toast("已续租一年","ok");
      }],["资金与借款",page.cash],["挂牌转让",()=>openStoreManageHub(page,2)],["返回",()=>{}]);
  }
  if(error.includes("资金缺口"))return page.cash();
  if(error.includes("经营许可"))return page.teamTab(2);
  if(error.includes("加盟授权")) {
    const active=s.venture.active;
    return p.popup("加盟授权失效","处理合同后才能继续营业。脱牌后将失去品牌加成和总部供货。",
      ["确认脱牌自营",()=>{
        if(y8(s,active,"授权到期")) {
          s.ops.autoRestock.source=0;
          p.store();page.open();
        }
      }],["返回",()=>{}]);
  }
  p.toast(error,"warn");
}

// 按实际下单日统计总部货款，排除运费、外采和不在本期内的订单。
function franchisePurchases(s,until) {
  return (s.provisions?.orders||[]).reduce((sum,o)=>
    o.supplierId===4 && o.at>=until-30*1440 && o.at<until
      ? sum+(o.goods??Math.max(0,o.total-(o.freight||0))) : sum,0);
}
function franchiseMinimum(s,act,until) {
  const minimum=act.brand.supply ? act.brand.minimum||0 : 0;
  if (!minimum) return "";
  const amount=franchisePurchases(s,until);
  if(amount>=minimum) return "";
  const reason="总部月采购不足";
  if(!act.violations.includes(reason)) act.violations.push(reason);
  act.nextCheck=Math.min(act.nextCheck,s.time);
  return reason+" "+K(amount)+" / "+K(minimum);
}

function clearRepairedFaults(ops) {
  if(ops.faults?.some(f=>f.untilDay && f.untilDay<=ops.day))
    ops.faults=ops.faults.filter(f=>!f.untilDay || f.untilDay>ops.day);
}

function repairOptions(p,design) {
  const f=p.s.ops.faults[0];
  if(!f)return;
  const booked=!!f.untilDay;
  p.popup("设备维护 · "+f.name,booked?"已付预约费，明日自动恢复。今日抢修只补差价。":"故障期间出餐速度下降 25%。",
    [(booked?"补差抢修 ":"今日抢修 ")+K(f.urgentCost-(booked?f.normalCost:0)),()=>opsRepairFault(p,f,true)],
    ...(!booked?[["明日平价修 "+K(f.normalCost),()=>opsRepairFault(p,f,false)]]:[]),
    ...(design?[["进入店内装修改造",design]]:[]),["返回",()=>{}]);
}

function replyAllReviews(page) {
  const {s,p}=page;
  const pending=s.ops.reviews.filter(r=>r.stars<3.6 && !r.replied);
  const apply=paid=>{
    const todo=pending.filter(r=>!r.replied && s.ops.reviews.includes(r));
    if(paid && s.cash<15*todo.length)return p.toast("余额不足，未发券","warn");
    for (const r of todo) opsReplyReview(s,r,paid);
    p.store();p.toast("已回复 "+todo.length+" 条差评","ok");
  };
  p.popup("批量回复差评","共 "+pending.length+" 条未回复的差评。每条只能回复一次。",
    ["全部免费致歉",()=>apply(false)],["全部致歉并赠券 · "+K(15*pending.length),()=>apply(true)],["取消",()=>{}]);
}

// 快进复用当前场景的客人、收银和翻台。按 3 倍速帧推进，玩家快进遇事件仍须选择。
function advanceClosing(live,ms,events=false) {
  const {s,lot}=live.p, {ops}=s;
  live.interrupted=false;
  const until=Date.now()+ms;
  const speed=ops.speed,player=live.p;
  live.p={s,lot};
  live.skipping=true;
  ops.speed=3;
  try {
    do {
      const before=s.time;
      live.tick((live.lastTs || 1000)+100);
      if (events && s.time!==before && s.time<ops.dayCloseAt && maybeTriggerOpsEvent(player)) {
        live.lastTs=0;
        live.poseVisitors(0);
        live.interrupted=true;
        return false;
      }
    } while (!live.finished && Date.now()<until);
    return live.finished;
  } finally {
    ops.speed=live.interrupted?0:speed;
    live.p=player;
    live.skipping=false;
  }
}
function skipTrading(page,live) {
  const {p,s}=page, today=s.ops.today;
  if(s.ops.phase!=="open" || s.time>=s.ops.dayCloseAt)return;
  const orders=()=>today.dineOrders+today.takeoutOrders+today.deliveryOrders;
  today.skipFrom=orders()-(today.skippedOrders||0);
  live.skipChecked=false;
  live.resumeSpeed=s.ops.speed || s.ops.lastSpeed || 1;
  const step=()=>{
    if(!advanceClosing(live,p.interactive ? 55 : Infinity,true)) {
      if (live.interrupted) {
        today.skippedOrders=orders()-today.skipFrom;
        delete today.skipFrom;
        p.store();
        return;
      }
      p.queue("快进营业 · "+f1(s.time),step);
      return;
    }
    const rec=opsCloseDay(s,p.lot);
    live.reset();
    p.store();
    openDaySummary(page,rec);
  };
  p.withLoading("正在快进营业",step);
}

function opsHubHeader(screen,page,section,back) {
  const {s,p}=page;
  p.box(0,0,432,screen.y+102,0,U1);
  screen.text(A1(s.time)+"   ·   "+K(s.cash),20,19,13,"#ffe1b3","left",true,264);
  screen.button(351,20,63,39,"返回",back,"#845840","white",14);
  const hubs=[openShopHub,openOpsHub,openStoreManageHub];
  ["门店总览","营业中心","账务扩张"].forEach((name,index)=>{
    const selected=index===section;
    screen.button(15+index*92,36,86,38,name,()=>hubs[index](page,0,back),
      selected?"#fff1cc":"#845840",selected?X:"white",14);
  });
}
