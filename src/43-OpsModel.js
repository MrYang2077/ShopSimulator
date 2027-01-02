// 第三阶段（上）：单店实时经营、真实口碑与复购、外卖平台、达人探店与高真实账期引擎
const OPS_COUPONS = [
  { id: 0, name: "不设满减", threshold: 0, off: 0, share: 0, lift: 1.0, desc: "原价售卖，保毛利但自然流量偏低" },
  { id: 1, name: "满20减3", threshold: 20, off: 3, share: 0.8, lift: 1.22, desc: "温和引流，商家承担 ¥2.4/单" },
  { id: 2, name: "满25减6", threshold: 25, off: 6, share: 0.85, lift: 1.44, desc: "拉单明显，商家承担 ¥5.1/单，客单偏低时易压薄毛利" },
  { id: 3, name: "满20减8", threshold: 20, off: 8, share: 0.9, lift: 1.68, desc: "激进冲量，商家承担 ¥7.2/单，极易赔本赚吆喝" },
];
const OPS_ADS = [0, 50, 150, 300];
const OPS_MILESTONES = [
  { id: "day1", title: "顺利开张", desc: "完成正式营业第 1 天" },
  { id: "profit1", title: "首个盈利日", desc: "单日经营净利转正" },
  { id: "month1", title: "稳健首月", desc: "累计营业满 30 天且累计经营净利为正" },
  { id: "payback", title: "正式回本", desc: "累计经营净回款覆盖全部前期开店投入" },
  { id: "chain_ready", title: "分店资格解锁", desc: "累计盈利、现金储备充足且已有资深员工可提拔为店长（分店扩张敬请期待）" },
];

function activeStore(s) {
  return s?.ops;
}

function isOperating(s) {
  return !!s?.ops?.active;
}

function opsWindow(s, lot) {
  const team = s2(s);
  const [ws, we2] = shopWorkWindow(team);
  const spec = e2(lot.seed, lot.shop.networkId, lot.area, lot.mapId);
  const leaseOpen = Math.floor(spec.open / 60);
  const leaseClose = Math.ceil(spec.close / 60);
  const allowsOvernight = spec.close >= 1440;
  let start = ws,
    end = we2;
  if (end > start) {
    start = Math.max(start, leaseOpen);
    end = Math.min(end, leaseClose);
    if (end <= start) {
      start = leaseOpen;
      end = Math.max(leaseOpen + 4, leaseClose);
    }
  } else if (!allowsOvernight) {
    start = Math.max(start, leaseOpen);
    end = Math.min(24, leaseClose);
    if (end <= start) {
      start = leaseOpen;
      end = Math.max(leaseOpen + 4, leaseClose);
    }
  }
  const spanHours = end > start ? end - start : 24 - start + end;
  const dayBase = Math.floor(s.time / 1440) * 1440;
  let openMin = dayBase + start * 60;
  let closeMin = openMin + spanHours * 60;
  return { start, end, openMin, closeMin, spanMin: spanHours * 60, spanHours };
}

function opsBuildKolPool(s, day) {
  const seed = (s.seed || 1) * 97 + day * 31 + (s.mapId || 0) * 13;
  const pick = (arr, k) => arr[Math.abs(seed + k * 19) % arr.length];
  const n1 = pick(["小满爱吃", "阿远逛街", "林记寻味", "早八打工人", "街角饭搭子"], 1);
  const n2 = pick(["街头吃货局", "城南探店王", "本地周末榜", "老街觅食记", "小城干饭团"], 2);
  const n3 = pick(["大胃阿凯", "百万食探团", "爆款美食官", "全城必吃榜", "热榜探店姐"], 3);
  const fake2 = Math.abs(seed + 7) % 4 === 0;
  const fake3 = Math.abs(seed + 13) % 3 === 0;
  return [
    {
      id: "kol-" + day + "-0",
      tier: 0,
      tierName: "素人置换",
      name: n1,
      fans: (1.2 + (Math.abs(seed) % 18) * 0.2).toFixed(1) + "万",
      fee: 120,
      cut: 0,
      days: 2,
      boost: 1.18,
      isFake: false,
      verified: false,
      clue: "粉丝互动自然，多为周边真实街坊。",
    },
    {
      id: "kol-" + day + "-1",
      tier: 1,
      tierName: "本地探店号",
      name: n2,
      fans: (8 + (Math.abs(seed + 3) % 16)) + "万",
      fee: 880 + (Math.abs(seed) % 5) * 120,
      cut: 0.05,
      days: 3,
      boost: 1.48,
      isFake: fake2,
      verified: false,
      clue: fake2
        ? "点赞很高但评论清一色模板，过往合作店反馈到店转化极差（疑似刷量）。"
        : "本地粉丝占比高，评论区常有人问地址，带流较稳。",
    },
    {
      id: "kol-" + day + "-2",
      tier: 2,
      tierName: "头部网红",
      name: n3,
      fans: (45 + (Math.abs(seed + 5) % 60)) + "万",
      fee: 2600 + (Math.abs(seed + 2) % 6) * 350,
      cut: 0.08,
      days: 3,
      boost: 2.05,
      isFake: fake3,
      verified: false,
      clue: fake3
        ? "粉丝虽多但多为异地泛娱乐粉，近期接单频繁，到店率极低（高风险水军）。"
        : "爆发力极强，上线首日可能涌入 2 倍客流，务必提前备足人手和原料。",
    },
  ];
}

// 营业中核查与迎客共用游戏时钟，暂停、读档都不额外推进营业。
function opsFinishKolCheck(s) {
  const k = s.ops?.kol?.pool?.find(k => !k.verified && k.checkUntil != null && k.checkUntil <= s.time);
  if (!k) return;
  k.verified = true;
  delete k.checkUntil;
  return k;
}
function opsBeginKolCheck(s, k) {
  opsFinishKolCheck(s);
  if (k.verified) return k.clue;
  const checking = s.ops.kol.pool.find(x => x.checkUntil > s.time);
  if (checking) return checking.name + " 核查中，还需 " + Math.ceil(checking.checkUntil - s.time) + " 分钟";
  if (s.ops.phase === "open") {
    if (s.time >= s.ops.dayCloseAt) return "正在收尾，请在打烊后核查";
    k.checkUntil = s.time + 20;
    return "已开始核查，回店继续营业，20 分钟后出结果";
  }
  if (!y2(s, 20, 0)) return "当前现金不足以支付跨日开销，暂无法推进核查";
  k.verified = true;
  return k.clue;
}

// 三个数依次为开始焦躁、典型弃排、最长耐心，单位为游戏分钟。
function opsWaitBand(s, kind) {
  const ops = s.ops, kol = ops.kol.active;
  if ((kol && !kol.isFake && kol.boost >= 1.48) || (ops.rating >= 4.65 && ops.regulars >= 60))
    return [15,35,60];
  if (isBarKind(kind)) return [3,8,15];
  if ([1,4,7,10,16,19,22,25,28,34,37,40,43,49].includes(kind)) return [2,5,10];
  if ([35,38,44,47].includes(kind)) return [10,25,45];
  if ([13,15,17,31,32,46,48,51,53].includes(kind)) return [4,10,18];
  return [5,12,20];
}
function opsOutdoorFactor(weather, hour) {
  if (weather.kind === "heavy") return 1.8;
  if (weather.kind === "light") return 1.3;
  return weather.kind === "clear" && weather.season === "summer" && hour >= 11 && hour < 16 ? 1.4 : 1;
}
function opsPatience(s, tk, weather = H2(s.seed, s.mapId ?? 0, s.time), hour = (s.time % 1440) / 60) {
  if (tk.patience) return tk.patience;
  const [warn, typical, max] = opsWaitBand(s, tk.dishK);
  // 固定每单的偏好与进店意愿，避免按帧抽签或重读存档刷新耐心。
  let state = co("line/" + tk.seed + "/" + tk.id) || 1;
  const draw = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
  const roll = draw();
  const type = roll < Math.min(0.3, s.ops.regulars / 250) ? "熟客"
    : draw() < (hour < 10 || (hour >= 12 && hour < 14) ? 0.45 : 0.25) ? "赶时间"
    : draw() < 0.35 ? "悠闲" : "普通";
  const bias = { 熟客: 1.28, 赶时间: 0.68, 悠闲: 1.22, 普通: 1 }[type];
  const limit = t4(typical * (0.65 + draw() * 0.8) * bias * (1 + (s.ops.rating - 4) * 0.15), warn + 0.5, max);
  return tk.patience = {
    type, warn, typical, limit, choice: draw(), outdoor: opsOutdoorFactor(weather, hour),
    minutes: 0, effort: 0, checked: false,
  };
}
function opsBalk(q, ahead, expected) {
  if (q.checked) return false;
  q.checked = true;
  if (ahead < 2 || q.minutes > 0) return false;
  const chance = t4((expected / q.limit - 0.38) * 0.52 + (ahead - 2) * 0.045, 0, 0.94);
  return q.choice < chance;
}
function opsWaitMore(q, minutes, outside) {
  q.minutes += minutes;
  q.effort += minutes * (outside ? q.outdoor : 1);
  return q.effort >= q.limit;
}
function opsQueueLoss(today, reason) {
  today.queueLost++;
  if (reason) today[reason] = (today[reason] || 0) + 1;
}
const OPS_FEAST_KINDS = new Set([35, 38, 47]); // 锅烤炖煮长时聚餐类：烤肉馆、铁锅炖、火锅
const OPS_DINNER_KINDS = new Set([23, 44, 50, 53]); // 正餐桌餐/分享类：小碗菜(炒菜)、夜市烧烤、酸菜鱼、披萨
const OPS_LOUNGE_KINDS = new Set([3, 15, 48, 51]); // 下午茶/社交慢坐类：咖啡、甜品、港式糖水、芋圆豆花
const OPS_CASUAL_KINDS = new Set([2, 5, 8, 11, 17, 20, 26, 29, 32, 41, 46]); // 简餐/粉面/烫冒/拼盘类
const OPS_BROTH_DIP_KINDS = new Set([11, 29]); // 烫冒小火锅类（麻辣烫、冒菜）：常配麻酱/秘制小料
const OPS_PLATTER_KINDS = new Set([17, 32, 41]); // 拼盘/组合点单类（炸鸡汉堡、卤味熟食、手工水饺）
const OPS_PAIR_SNACK_KINDS = new Set([1, 4, 7, 13, 34, 40]); // 早餐点心拼单类（综合早餐、包子、豆浆油条、烘焙、生煎锅贴、烧麦）

function opsDiningProfile(kind, service) {
  if (service === "banquet") {
    return {
      group: "banquet", style: "banquet", dineRange: [85, 115],
      partyWeights: [[6, 1]], avgParty: 6, qrRate: 0, noShare: true,
    };
  }
  if (service === "buffet") {
    return {
      group: "buffet", style: "buffet", dineRange: [75, 110],
      partyWeights: [[1, 0.05], [2, 0.35], [3, 0.25], [4, 0.35]], avgParty: 2.9, qrRate: 0, noShare: true,
    };
  }
  if (OPS_FEAST_KINDS.has(kind)) {
    return {
      group: "feast",
      style: kind === 47 ? "hotpot" : kind === 35 ? "bbq" : "stew",
      dineRange: [75, 120],
      partyWeights: [[1, 0.06], [2, 0.34], [3, 0.24], [4, 0.28], [5, 0.05], [6, 0.03]],
      avgParty: 3.01,
      qrRate: 0.85,
      noShare: true,
    };
  }
  if (OPS_DINNER_KINDS.has(kind)) {
    return {
      group: "dinner",
      style: kind === 23 ? "stirfry" : kind === 44 ? "skewer" : kind === 50 ? "fish" : "pizza",
      dineRange: [45, 75],
      partyWeights: [[1, 0.14], [2, 0.38], [3, 0.24], [4, 0.20], [5, 0.04]],
      avgParty: 2.62,
      qrRate: 0.80,
      noShare: false,
    };
  }
  if (OPS_LOUNGE_KINDS.has(kind)) {
    return {
      group: "lounge",
      style: "lounge",
      dineRange: [32, 58],
      partyWeights: [[1, 0.28], [2, 0.44], [3, 0.18], [4, 0.10]],
      avgParty: 2.10,
      qrRate: 0.65,
      noShare: false,
    };
  }
  if (OPS_CASUAL_KINDS.has(kind)) {
    const style = OPS_BROTH_DIP_KINDS.has(kind) ? "broth" : OPS_PLATTER_KINDS.has(kind) ? "platter" : "casual";
    return {
      group: "casual", style, dineRange: [25, 42],
      partyWeights: [[1, 0.44], [2, 0.36], [3, 0.13], [4, 0.07]],
      avgParty: 1.83, qrRate: 0.62, noShare: false,
    };
  }
  if (isBarKind(kind)) {
    return {
      group: "drink", style: "drink", dineRange: [7, 13],
      partyWeights: [[1, 0.62], [2, 0.30], [3, 0.06], [4, 0.02]],
      avgParty: 1.48,
      qrRate: 0.08,
      noShare: false,
    };
  }
  return {
    group: "quick",
    style: OPS_PAIR_SNACK_KINDS.has(kind) ? "pairSnack" : "quick",
    dineRange: [10, 20],
    partyWeights: [[1, 0.62], [2, 0.28], [3, 0.07], [4, 0.03]],
    avgParty: 1.51, qrRate: 0.10, noShare: false,
  };
}

function opsDineDuration(kind, service, partySize = 1, rand) {
  const p = opsDiningProfile(kind, service);
  const [lo, hi] = p.dineRange;
  const r = typeof rand === "function" ? rand() : 0.3;
  const extra = partySize > 2 ? (partySize - 2) * (p.group === "feast" ? 7 : p.group === "dinner" || p.group === "lounge" ? 5 : 3) : 0;
  return Math.round(Math.min(hi + 15, lo + (hi - lo) * r + extra));
}

function opsTableCapacities(layout, flow, service) {
  const seats = diningSeats(service, layout, flow);
  const byTable = new Map();
  for (const st of seats) {
    const key = opsTableKey(st);
    byTable.set(key, (byTable.get(key) || 0) + 1);
  }
  const sizes = Array.from(byTable.values());
  return {
    totalSeats: seats.length,
    sizes, tableCount: sizes.length,
    maxTable: sizes.length ? Math.max(...sizes) : 0,
  };
}

function opsPickPartySize(profile, rand, maxTable = 0) {
  if (profile.group === "banquet") return maxTable || 6;
  const roll = rand();
  let acc = 0, picked = 1;
  for (const [sz, w] of profile.partyWeights) {
    acc += w;
    if (roll <= acc) { picked = sz; break; }
  }
  if (maxTable > 0 && picked > maxTable) {
    // 饮品、早餐、简餐、下午茶若店内只有双人/单人座，优先按现有桌型适配，不无故制造大桌流失；
    // 火锅/烤肉/铁锅炖/炒菜/自助等聚餐品类仍保留 3-4 人客群，体现大桌/卡座布局价值。
    if (profile.group === "drink" || profile.group === "quick" || profile.group === "casual" || profile.group === "lounge") {
      return maxTable;
    }
    if (maxTable <= 2 && picked > 4) return 4;
  }
  return picked;
}

function opsOrderMode(profile, ch, hasTakeout, places, presale, rand, dineShare = 0) {
  if (ch === 2) return "delivery";
  if (ch === 1) return "takeout";
  if (presale) return "presale";
  if (profile.group === "banquet" || profile.group === "buffet" || !places) return "counter";
  // 按店铺实际堂食规模动态决定桌边扫码率：纯堂食店或堂食多、座位数大的店高比例桌边扫码；
  // 极小座外带档口偏向前台排队，且始终保留部分现金/传统顾客继续排队。
  let qrProb = profile.qrRate;
  if (!hasTakeout && places >= 4) {
    qrProb = Math.max(0.68, qrProb + 0.25);
  } else if (places >= 10 && (dineShare >= 0.55 || profile.group !== "drink" && profile.group !== "quick")) {
    qrProb = Math.max(qrProb + (places >= 12 ? 0.08 : 0.04), dineShare >= 0.65 ? 0.52 : qrProb);
  } else if (hasTakeout && places <= 4) {
    qrProb = Math.max(0.06, qrProb - 0.16);
  }
  qrProb = Math.min(0.92, qrProb);
  return rand() < qrProb ? "qr" : "counter";
}

function opsBuildOrderItems(profile, ch, partySize, eligible, firstDayDiscount, rand, sold) {
  if (profile.group==="banquet") return banquetBasket(eligible,partySize,firstDayDiscount,sold);
  if (profile.group==="buffet") return buffetBasket(eligible,partySize,firstDayDiscount,rand,sold);
  const mergeItems = (target, extras) => {
    for (const ex of extras) {
      const hit = target.find((x) => x.dishK === ex.dishK && x.dishSlot === ex.dishSlot);
      if (hit) hit.qty += ex.qty;
      else target.push(ex);
    }
  };
  const pickDistinct = (pool, count) => {
    const out = [];
    const avail = pool.slice();
    for (let i = 0; i < count; i++) {
      if (!avail.length) avail.push(...pool);
      const idx = Math.floor(rand() * avail.length);
      const chosen = avail.splice(idx, 1)[0];
      const existing = out.find((x) => x.dishK === chosen.k && x.dishSlot === chosen.slot);
      if (existing) existing.qty++;
      else out.push({
        dishK: chosen.k,
        dishSlot: chosen.slot,
        qty: 1,
        unitPrice: A3(chosen.prices[ch] * firstDayDiscount),
        name: B0(chosen),
      });
    }
    return out;
  };
  const addons = [];
  let items = [];
  const foodPool = eligible.filter((d) => !isBarKind(d.k));
  const drinkPool = eligible.filter((d) => isBarKind(d.k));
  const mainPool = foodPool.length ? foodPool : eligible;

  if (ch === 0) {
    const style = profile.style;
    if (style === "hotpot") {
      const pots = mainPool.filter((d) => d.k === 47);
      const sides = mainPool.filter((d) => d.k !== 47);
      items = pickDistinct(pots.length ? pots : mainPool, 1);
      // 火锅多人同桌加涮菜/配菜，并按人头点小料
      const extraCnt = partySize >= 5 ? 2 : partySize >= 3 ? 1 : sides.length && rand() < 0.55 ? 1 : 0;
      if (extraCnt > 0) mergeItems(items, pickDistinct(sides.length ? sides : mainPool, extraCnt));
      addons.push({ name: "秘制小料", qty: partySize, unitPrice: 6, unitCost: 1.5 });
    } else if (style === "bbq") {
      const cnt = partySize === 1 ? 1 : Math.min(5, Math.max(2, Math.ceil(partySize * 0.9)));
      items = pickDistinct(mainPool, cnt);
      addons.push({ name: "烤肉蘸料", qty: partySize, unitPrice: 5, unitCost: 1.2 });
    } else if (style === "stirfry") {
      // 炒菜馆常点多道菜配米饭（1人2菜，2人2-3菜，3人3-4菜，4人4-5菜）
      const cnt = partySize === 1 ? 2 : Math.min(6, partySize + (rand() < 0.65 ? 1 : 0));
      items = pickDistinct(mainPool, cnt);
      addons.push({ name: "米饭", qty: partySize, unitPrice: 2, unitCost: 0.45 });
    } else if (style === "skewer") {
      const cnt = Math.min(8, Math.max(2, partySize * 2 - (partySize > 2 && rand() < 0.5 ? 1 : 0)));
      items = pickDistinct(mainPool, cnt);
      if (partySize >= 2) addons.push({ name: "烧烤蘸料", qty: partySize, unitPrice: 3, unitCost: 0.8 });
    } else if (style === "stew" || style === "fish") {
      const extra = partySize >= 4 ? 2 : 1;
      items = pickDistinct(mainPool, extra);
      addons.push({ name: style === "stew" ? "贴饼主食" : "米饭", qty: partySize, unitPrice: 3, unitCost: 0.7 });
    } else if (style === "pizza") {
      const pizzas = mainPool.filter((d) => d.k === 53);
      const sides = mainPool.filter((d) => d.k !== 53);
      items = pickDistinct(pizzas.length ? pizzas : mainPool, partySize >= 3 ? 2 : 1);
      if (sides.length && (partySize >= 2 || rand() < 0.45)) mergeItems(items, pickDistinct(sides, Math.min(2, partySize)));
    } else if (style === "broth") {
      // 麻辣烫、冒菜：每人主烫/冒菜 + 按人头麻酱小料，多人偶加配菜
      items = pickDistinct(mainPool, Math.max(1, partySize + (partySize >= 3 && rand() < 0.4 ? 1 : 0)));
      addons.push({ name: "麻酱小料", qty: partySize, unitPrice: 3, unitCost: 0.75 });
    } else if (style === "platter") {
      // 炸鸡汉堡、卤味熟食、手工水饺：常多拼分享（如汉堡+薯条鸡翅、卤味拼多款、水饺加配菜）
      const cnt = Math.min(6, partySize + (rand() < 0.65 ? 1 : 0));
      items = pickDistinct(mainPool, cnt);
    } else if (style === "lounge") {
      // 咖啡、甜品、港式糖水、豆花：结伴常每人 1 份再加 1 份共享甜品/饮品
      const cnt = Math.min(5, partySize + (partySize >= 2 && rand() < 0.55 ? 1 : 0));
      items = pickDistinct(eligible, cnt);
    } else if (style === "pairSnack") {
      // 早餐点心、烘焙、生煎锅贴、烧麦：常顺手拼 2 样（如包子+粥、生煎+馄饨、面包多买两样）
      const cnt = Math.min(5, partySize + (rand() < 0.42 ? 1 : 0));
      items = pickDistinct(mainPool, cnt);
    } else {
      // 常规简餐/粉面/轻饮：每位同行各点 1 份，2人以上简餐偶加 1 份配菜
      const extra = profile.group === "casual" && partySize >= 2 && rand() < 0.35 ? 1 : 0;
      items = pickDistinct(mainPool, Math.max(1, partySize + extra));
    }
    // 跨品类混卖自动搭单：热餐店同时上架饮品时，堂食顾客顺手加点饮品；饮品店同时上架小食/甜品时顺手搭点心
    if (foodPool.length && drinkPool.length) {
      if (profile.group !== "drink" && rand() < (partySize >= 2 ? 0.72 : 0.48)) {
        mergeItems(items, pickDistinct(drinkPool, Math.min(2, partySize)));
      } else if (profile.group === "drink" && rand() < 0.52) {
        mergeItems(items, pickDistinct(foodPool, 1));
      }
    }
  } else {
    // 外带/外卖：炒菜/烧烤/拼盘常点 2 份，火锅/烫冒带小料，跨品类混卖偶搭饮品
    if (profile.style === "stirfry" || profile.style === "skewer" || profile.style === "platter") {
      items = pickDistinct(mainPool, rand() < 0.7 ? 2 : 1);
      if (profile.style === "stirfry") addons.push({ name: "米饭", qty: 1, unitPrice: 2, unitCost: 0.45 });
    } else if (profile.style === "hotpot" || profile.style === "broth") {
      items = pickDistinct(mainPool, 1);
      addons.push(profile.style === "hotpot"
        ? { name: "秘制小料", qty: 2, unitPrice: 6, unitCost: 1.5 }
        : { name: "麻酱小料", qty: 1, unitPrice: 3, unitCost: 0.75 });
    } else {
      items = pickDistinct(eligible, 1);
    }
    if (foodPool.length && drinkPool.length && profile.group !== "drink" && rand() < 0.35) {
      mergeItems(items, pickDistinct(drinkPool, 1));
    }
  }
  const totalDishCount = items.reduce((s, it) => s + it.qty, 0);
  const itemsPrice = A3(items.reduce((s, it) => s + it.unitPrice * it.qty, 0));
  const addonPrice = A3(addons.reduce((s, ad) => s + ad.unitPrice * ad.qty, 0));
  return {
    items,
    addons,
    totalDishCount,
    unitPrice: A3(itemsPrice + addonPrice),
    addonPrice,
  };
}

function opsFreshToday(day) {
  return {
    dirtyTables: [],
    day,
    pass: 0,
    dineOrders: 0,
    takeoutOrders: 0,
    deliveryOrders: 0,
    dineDiners: 0,
    dishesServed: 0,
    qrOrders: 0,
    counterDineOrders: 0,
    addonRev: 0,
    dineMinSum: 0,
    dineMinCount: 0,
    dineRev: 0,
    takeoutRev: 0,
    deliveryGross: 0,
    couponSub: 0,
    platformFee: 0,
    adSpend: 0,
    deliveryNet: 0,
    cogs: 0,
    presaleRedeemed: 0,
    queueLost: 0,
    balkLost: 0,
    abandonLost: 0,
    seatLost: 0,
    stockLost: 0,
    kolCut: 0,
    dishSold: {},
    queueNow: 0,
    seatedNow: 0,
    speedSum: 0,
    valueSum: 0,
    qualitySum: 0,
    envSum: 0,
    ratedCount: 0,
    events: [],
    lastAlert: "",
    cashSettled: 0,
    fastFreeAt: 0,
    nextTicketId: 1,
    pendingTickets: [],
  };
}

function ensureOps(s, lot) {
  if (s.ops?.active) {
    // 旧档一次性切换为托管补货，之后尊重玩家开关。
    clearRepairedFaults(s.ops);
    const cfg = s.ops.autoRestock || (s.ops.autoRestock = { source: 0, grade: 1, portions: 15, lastNote: "" });
    if (!cfg.managedV2) {
      cfg.managedV2 = true;
      cfg.enabled ??= true;
      cfg.mode = cfg.mode || "smart";
    }
    if (!s.ops.dims) {
      const r = s.ops.rating || 4.2;
      s.ops.dims = { speed: r, value: r, quality: r, env: r };
    }
    return s.ops;
  }
  const cr = s.contractRecord;
  const periodMonths = cr ? (cr.annual ? 12 : cr.months || 3) : 3;
  let nextRentAt = cr ? cr.at + periodMonths * 30 * 1440 : s.time + 90 * 1440;
  while (nextRentAt <= s.time) nextRentAt += periodMonths * 30 * 1440;
  const openedAt = s.openingRecord?.at ?? s.time;
  const purchase = s.provisions?.purchase;
  const site = s.venture?.active?.site;
  const source = purchase?.source === 4 && !site ? 0 : purchase?.source ?? 0;
  const initialInvest = Math.max(0, s.openingRecord?.net ?? Math.max(0, s.capital - s.cash));
  const presaleUnits =
    s.team?.presale && !s.team.presale.cancelled ? Math.max(0, s.team.presale.count || 0) : 0;
  s.ops = {
    active: true,
    phase: "prep",
    day: 1,
    speed: 1,
    openedAt,
    initialInvest,
    cumNetCash: 0,
    cumAccruedProfit: 0,
    rating: 4.2,
    ratingCount: 6,
    dims: { speed: 4.3, value: 4.2, quality: 4.3, env: 4.2 },
    regulars: 4,
    reviews: [],
    presaleRemaining: presaleUnits,
    delivery: {
      commission: 0.2,
      couponTier: 0,
      adBudget: 0,
      adSpentToday: 0,
    },
    kol: {
      active: null,
      pool: opsBuildKolPool(s, 1),
      refreshDay: 1,
      history: [],
    },
    autoRestock: {
      enabled: true,
      mode: "smart",
      managedV2: true,
      source: site && s.venture.active.brand.supply ? 4 : source,
      grade: purchase?.grade ?? 1,
      portions: purchase?.portions ?? 15,
      lastNote: "",
    },
    billing: {
      nextRentAt,
      rentPeriodMonths: periodMonths,
      accruedPayroll: 0,
      lastPayrollAt: s.time,
      lastLivingDay: Math.floor(s.time / 1440),
      nextPaydayAt: s.time + 30 * 1440,
      nextFranchiseAt: s.time + 30 * 1440,
      franchiseRevPool: 0,
      franchiseSupplyPool: 0,
      lateFeePaid: 0,
    },
    faults: [],
    market: {
      rivalWarUntil: 0,
      extraRivals: 0,
      priceShock: null,
      brandDecay: 1.0,
      nextEventDay: 2,
      tempLeave: [],
      log: [],
    },
    listing: null,
    milestones: [],
    today: opsFreshToday(1),
    days: [],
  };
  return s.ops;
}

function enterOperations(p) {
  const s = p.s,
    lot = p.lot;
  if (!s.openingRecord || !s.room?.built) return false;
  s.done = void 0;
  const ops = ensureOps(s, lot);
  const win = opsWindow(s, lot);
  if (s.time >= win.closeMin - 30) {
    // Advance cleanly to next morning open time for Day 1 prep
    const nextOpen = Math.floor(s.time / 1440 + 1) * 1440 + win.start * 60;
    s.time = nextOpen;
  } else if (s.time < win.openMin) {
    s.time = win.openMin;
  }
  pantryWriteOff(s);
  ops.billing.lastPayrollAt = s.time;
  ops.billing.lastLivingDay = Math.floor(s.time / 1440);
  ops.phase = "prep";
  ops.today = opsFreshToday(ops.day);
  p.store?.();
  return true;
}

function opsRentDueAmount(s) {
  const cr = s.contractRecord;
  if (!cr) return 0;
  const ops = s.ops;
  const elapsedYears = Math.max(0, Math.floor((ops.billing.nextRentAt - cr.at - (cr.renewalGap||0)) / (360 * 1440)));
  const monthlyRate = Math.round(cr.rate * (1 + (cr.rise || 0) / 100) ** elapsedYears);
  return ops.billing.rentPeriodMonths * (monthlyRate + (cr.management || 0));
}

function opsDailyRentAmort(s) {
  const cr = s.contractRecord;
  if (!cr) return 0;
  const elapsedYears = Math.max(0, Math.floor((s.time - cr.at - (cr.renewalGap||0)) / (360 * 1440)));
  const monthlyRate = Math.round(cr.rate * (1 + (cr.rise || 0) / 100) ** elapsedYears);
  return Math.round((monthlyRate + (cr.management || 0)) / 30);
}

function opsUpcomingWarnings(s) {
  const ops = s.ops;
  if (!ops?.active) return [];
  const list = [];
  const brand=s.venture?.active;
  if (brand && !k2(s,brand)) list.push({kind:"brand",urgent:true,text:"加盟授权失效，请在开门前处理合同"});
  else if (brand?.brand.supply && ops.billing.nextFranchiseAt-s.time<=7*1440) {
    const gap=brand.brand.minimum-franchisePurchases(s,ops.billing.nextFranchiseAt);
    if(gap>0)list.push({kind:"brand",urgent:true,text:"本期总部进货尚差 "+K(gap)+"，不含运费"});
  }
  const daysToRent = Math.ceil((ops.billing.nextRentAt - s.time) / 1440);
  if (s.cash<0) list.push({kind:"cash",urgent:true,text:"现金缺口 "+K(-s.cash)+" · "+Math.max(0,3-(ops.deficitDays||0))+" 天后暂停开门，点现金处理"});
  if (leaseEnd(s)-s.time<=7*1440) list.push({kind:"lease",urgent:true,text:"租约"+(s.time>=leaseEnd(s)?"已到期，开门时可续租":A1(leaseEnd(s))+"到期")});
  if (daysToRent <= 7 && ops.billing.nextRentAt<leaseEnd(s)) {
    const amt = opsRentDueAmount(s);
    list.push({
      kind: "rent",
      urgent: daysToRent <= 2 || s.cash < amt,
      text: (daysToRent <= 0 ? "今日" : daysToRent + "天后") + "应付房租物业 " + K(amt),
    });
  }
  const daysToPay = Math.ceil((ops.billing.nextPaydayAt - s.time) / 1440);
  if (daysToPay <= 5 && ops.billing.accruedPayroll > 0) {
    list.push({
      kind: "payday",
      urgent: daysToPay <= 2 || s.cash < ops.billing.accruedPayroll,
      text: (daysToPay <= 0 ? "今日" : daysToPay + "天后") + "发薪约 " + K(Math.round(ops.billing.accruedPayroll)),
    });
  }
  const bills = (s.provisions?.orders || []).filter((o) => o.debt > 0 && o.due && o.due <= s.time + 2880);
  for (const late of [true, false]) {
    const amount = bills.reduce((sum, o) => sum + ((o.due < s.time) === late ? o.debt : 0), 0);
    if (amount > 0) list.push({ kind: "credit", urgent: true,
      text: "供应商赊账 " + K(amount) + (late ? " 已逾期，每日每笔收 1%（至少 5 元）" : " 将在两天内到期") });
  }
  if (ops.faults.length)
    list.push({ kind: "fault", urgent: true, text: ops.faults.map((f) => f.name).join("、") + "故障，出餐变慢" });
  return list;
}

function opsRepayCredit(s) {
  const orders = s.provisions?.orders || [];
  const unpaid = X2(s);
  if (!unpaid) return { paid: 0, error: "当前没有待结货款" };
  if (s.cash < unpaid) return { paid: 0, error: "现金不足 " + K(unpaid) };
  let paid = 0;
  orders.forEach((ord, idx) => {
    if (ord.debt > 0) {
      const amt = ord.debt;
      s.cash -= amt;
      ord.debt = 0;
      paid += amt;
      q1(s, "货款/" + idx, ord.source + " · 结清货款", "结清第 " + (idx + 1) + " 单", amt);
    }
  });
  return { paid, error: "" };
}

function opsStartDay(s, lot) {
  const ops = ensureOps(s, lot);
  if (ops.phase === "open") return "";
  if (typeof ensureAutoPlan === "function") ensureAutoPlan(s);
  if (h5(s)) return "装修改造尚未完工（预计 " + A1(h3(s, lot).until) + "），完工后再开门";
  const rep = K8(s, lot);
  if(s.venture?.service&&!rep.site.built)return rep.blocked.find(x=>/自助|宴席|包厢|自烤|大店|自取/.test(x))||"请检查大店装修与通行";
  if (!rep.site.built) return "店铺尚未完工或通行不达标，请先处理装修";
  if(s.venture?.service){
    const menu=T4(s).filter(d=>d.live&&!d.soldOut&&W0(s,d));
    if(!menu.some(d=>diningSection(d.k)==="菜品"))return serviceName(s.venture.service)+"至少要供应一款菜品";
  }
  if (!rep.menu.listed) return "菜单暂无上架餐品，请先上架至少 1 款";
  const at=opsNextOpening(s,lot);
  const issue=checkOpening(s,at,rep.site);
  if (issue) return issue;
  s.time=at;
  if(s.cash>=0) ops.deficitDays=0;
  pantryWriteOff(s);
  ops.billing.lastPayrollAt ??= s.time;
  ops.billing.lastLivingDay ??= Math.floor(s.time / 1440);
  ops.phase = "open";
  if(s.firstShop==="learning")s.firstShop="complete";
  ops.speed = ops.speed || 1;
  ops.dayOpenAt = s.time;
  const win=opsWindow(s,lot);
  ops.dayCloseAt = win.closeMin;
  if (ops.dayCloseAt <= ops.dayOpenAt) ops.dayCloseAt = ops.dayOpenAt + win.spanMin;
  ops.dayCloseAt=Math.min(ops.dayCloseAt,leaseEnd(s));
  ops.today = opsFreshToday(ops.day);
  ops.today.openingCash = s.cash;
  opsFinishKolCheck(s);
  ops.delivery.adSpentToday = 0;
  // Clean expired faults / shocks / tempLeave
  if (ops.market.priceShock && ops.market.priceShock.untilDay < ops.day) ops.market.priceShock = null;
  ops.market.tempLeave = ops.market.tempLeave.filter((x) => x.day >= ops.day);
  if (ops.kol.active && ops.kol.active.untilDay < ops.day) {
    ops.kol.history.unshift({ ...ops.kol.active, endedDay: ops.day });
    ops.kol.active = null;
  }
  if (ops.day >= ops.kol.refreshDay + 7) {
    ops.kol.pool = opsBuildKolPool(s, ops.day);
    ops.kol.refreshDay = ops.day;
  }
  // Franchise brand heat decay for trendy/influencer brands
  const act = s.venture?.active;
  if (act?.brand) {
    const decayRate = act.brand.trap === 2 || /网红|爆款/.test(act.brand.tier || "") ? 0.012 : 0.002;
    ops.market.brandDecay = Math.max(0.55, Number((ops.market.brandDecay - decayRate).toFixed(3)));
  }
  return "";
}

function opsConsumeDish(s, dish, isPack, cap) {
  const req = H0(dish, isPack);
  const prov = v5(s);
  const store = u3(s, cap);
  for (const [item, need] of G2(req)) {
    if ((store.stock[item] || 0) < need) return null;
  }
  // Deduct FIFO from earliest-expiring usable batches
  let cogs = 0,
    usedSoon = false,
    gradeSum = 0,
    gradeCnt = 0;
  const priceShock = s.ops?.market?.priceShock;
  for (const [item, need] of G2(req)) {
    let rem = need;
    const batches = prov.batches
      .filter((b) => !b.removed && b.item === item && b.qty > 0 && b.expires > s.time && (prov.orders[b.id]?.arrival ?? 0) <= s.time)
      .sort((a, b) => a.expires - b.expires);
    for (const b of batches) {
      if (rem <= 0) break;
      const take = Math.min(b.qty, rem);
      b.qty = A3(b.qty - take);
      if (b.qty <= 0.001) {
        b.qty = 0;
        if (!(b.sealed > 0)) b.removed = true;
      }
      const shockMult = priceShock && priceShock.item === item ? priceShock.mult : 1;
      cogs += take * (b.price || L8(item)) * shockMult;
      if (b.expires - s.time <= I4) usedSoon = true;
      const purchase = prov.orders[b.id];
      const grade = purchase?.grade ?? j8.indexOf(purchase?.label);
      gradeSum += (grade < 0 ? 1 : grade) * take;
      gradeCnt += take;
      rem = A3(rem - take);
    }
  }
  return { cogs: A3(cogs), usedSoon, avgGrade: gradeCnt ? gradeSum / gradeCnt : 1 };
}

function opsAddReview(ops, s, entry) {
  ops.reviews.unshift({
    id: (ops.reviewSeq = (ops.reviewSeq || 0) + 1),
    day: ops.day,
    time: s.time,
    timeText: f1(s.time),
    author: "街坊食客",
    replied: false,
    ...entry,
  });
  if (ops.reviews.length > 60) ops.reviews.length = 60;
}

function opsReplyReview(s, rev, compensate = false) {
  const ops = s?.ops;
  if (!ops || !rev) return { ok: false, error: "评价不存在" };
  if (rev.replied) return { ok: false, error: "该差评已回复过" };
  if (rev.stars >= 3.6) return { ok: false, error: "好评无需补偿安抚" };
  if (compensate) {
    if (s.cash < 15) return { ok: false, error: "现金不足 ¥15" };
    s.cash = A3(s.cash - 15);
    q1(s, "客诉安抚/" + ops.day + "/" + (rev.id || ops.reviews.length), "差评回复赠券", "安抚「" + (rev.author || "顾客") + "」", 15);
    ops.rating = Number(Math.min(5, ops.rating + 0.05).toFixed(2));
    rev.replied = true;
    rev.replyText = "已致歉并赠送 ¥15 券，口碑回升 +0.05";
    return { ok: true, gain: 0.05, cost: 15 };
  }
  ops.rating = Number(Math.min(5, ops.rating + 0.02).toFixed(2));
  rev.replied = true;
  rev.replyText = "已诚恳致歉并记录整改，口碑回升 +0.02";
  return { ok: true, gain: 0.02, cost: 0 };
}

function opsReputationDiagnosis(s) {
  const ops = s?.ops;
  const base = ops?.rating || 4.2;
  const d = ops?.dims || { speed: base, value: base, quality: base, env: base };
  const items = [
    { key: "speed", name: "出餐速度", score: d.speed, advice: "高峰出餐偏慢，建议调整排班或增补人手", action: "调排班", target: "team" },
    { key: "value", name: "性价比", score: d.value, advice: "部分顾客觉得售价偏高，可微调价格或设轻满减", action: "调菜单", target: "menu" },
    { key: "quality", name: "食材鲜度", score: d.quality, advice: "原料品质或临期拖分，建议切优选品质并清临期", action: "换品质", target: "pantry" },
    { key: "env", name: "门店环境", score: d.env, advice: "店内氛围或前台接待偏弱，可添置绿植装饰", action: "去装修", target: "design" },
  ];
  const weakest = items.slice().sort((a, b) => a.score - b.score)[0];
  const healthy = weakest.score >= 4.2;
  return {
    dims: d,
    items,
    weakest,
    healthy,
    summary: healthy ? "四维口碑均衡健康，街坊熟客正稳步增长" : weakest.advice,
  };
}

function opsReceipt(amount, redeemed) {
  if (redeemed && !amount) return "核销";
  return (redeemed ? "核销 " : "") + "+" + K(amount);
}

function opsSettleTicket(s, lot, ticket, cap) {
  const ops = s.ops,
    today = ops?.today;
  if (!ops || !today || !ticket) return null;
  const ch = ticket.ch;
  const allMenu = T4(s);
  const firstDayDiscount = s.team?.promos?.includes(2) && ops.day === 1 ? 0.8 : 1;
  const rawItems = ticket.items?.length
    ? ticket.items
    : [{ dishK: ticket.dishK, dishSlot: ticket.dishSlot, qty: 1, unitPrice: ticket.unitPrice }];
  const findDish = (it) =>
    allMenu.find((d) => d.k === it.dishK && d.slot === it.dishSlot) ||
    allMenu.find((d) => d.live && !d.soldOut && d.channels[ch]);
  const primaryDish = findDish(rawItems[0]);
  // 整桌预检通过才统一扣料。旧版自助、酒席待结单分别按两份、六份换算。
  const buffet = s.venture?.service==="buffet" && ch===0;
  const banquet = s.venture?.service==="banquet" && ch===0;
  const portions = it => (it.qty || 1) * (buffet && !ticket.rounds ? 2 : banquet && !ticket.courses ? 6 : 1);
  if (buffet || banquet) {
    const stock = u3(s,cap).stock;
    for (const it of rawItems) {
      const d = allMenu.find(d=>d.k===it.dishK && d.slot===it.dishSlot);
      if (!d || !d.live || d.soldOut || G2(H0(d,false)).some(([item,need])=>{
        stock[item]=A3((stock[item]||0)-need*portions(it));
        return stock[item]<0;
      })) {
        today.stockLost++;
        if(d) { today.stockKey=D8(d.k,d.slot); today.lastAlert=B0(d)+" 无法备齐整桌"; }
        return {ok:false,type:"lost",mood:"stock",text:"整桌备料不足"};
      }
    }
  }
  if (!primaryDish) {
    today.stockLost++;
    return { ok: false, type: "lost", mood: "stock", text: "暂无供应" };
  }
  let totalCogs = 0,
    usedSoon = false,
    gradeSum = 0,
    gradeCnt = 0,
    servedCount = 0,
    servedItemsPrice = 0,
    servedRefPrice = 0;
  let dish = primaryDish;
  for (let i = 0; i < rawItems.length; i++) {
    const it = rawItems[i];
    const target = i === 0 ? primaryDish : findDish(it);
    if (!target) continue;
    const qty = Math.max(1, portions(it));
    const eachPrice = it.unitPrice ?? A3(target.prices[ch] * firstDayDiscount);
    const eachRef = diningPrice(target);
    for (let q = 0; q < qty; q++) {
      const c = opsConsumeDish(s, target, ch !== 0, cap);
      if (!c) {
        if (servedCount === 0) {
          today.stockLost++;
          today.stockKey = D8(target.k, target.slot);
          today.lastAlert = B0(target) + " 原料不足已临时断货";
          return { ok: false, type: "lost", mood: "stock", text: "" + B0(target) + "售罄", dish: B0(target) };
        }
        break;
      }
      const dKey = D8(target.k, target.slot);
      if (today.stockKey === dKey) today.lastAlert = today.stockKey = "";
      today.dishSold[dKey] = (today.dishSold[dKey] || 0) + 1;
      totalCogs = A3(totalCogs + c.cogs);
      if (c.usedSoon) usedSoon = true;
      gradeSum += c.avgGrade;
      gradeCnt++;
      servedCount++;
      servedItemsPrice = A3(servedItemsPrice + eachPrice);
      servedRefPrice = A3(servedRefPrice + eachRef);
    }
  }
  const consumed = { cogs: totalCogs, usedSoon, avgGrade: gradeCnt ? gradeSum / gradeCnt : 1 };

  // 配套小料、蘸料、米饭/贴饼等附加项
  let addonRev = 0,
    addonCogs = 0,
    hasSeasoning = false;
  if (ticket.addons?.length) {
    for (const ad of ticket.addons) {
      const q = Math.max(1, ad.qty || 1);
      addonRev = A3(addonRev + (ad.unitPrice || 0) * q);
      addonCogs = A3(addonCogs + (ad.unitCost || 0) * q);
      if (/小料|蘸料/.test(ad.name || "")) hasSeasoning = true;
    }
  }
  today.cogs = A3(today.cogs + consumed.cogs + addonCogs);
  today.dishesServed = (today.dishesServed || 0) + servedCount;
  if (addonRev > 0) today.addonRev = A3((today.addonRev || 0) + addonRev);

  let rng = Math.abs(ticket.seed || 1) % 2147483647 || 137;
  const rand = () => {
    rng = (rng * 16807) % 2147483647;
    return (rng % 10000) / 10000;
  };

  const orderTotal = banquet ? (ticket.unitPrice ?? A3(diningRate(s)*firstDayDiscount)) : buffet ? (ticket.unitPrice ?? A3(diningRate(s)*firstDayDiscount*(ticket.partySize||1))) : ticket.items?.length
    ? A3(servedItemsPrice + addonRev)
    : (ticket.unitPrice ?? servedItemsPrice);
  let redeemed = false;
  let redeemOffset = 0;
  const wantsPresale = ticket.presale != null ? !!ticket.presale : rand() < 0.22;
  if (ch !== 2 && ops.presaleRemaining > 0 && ops.day <= 7 && wantsPresale) {
    ops.presaleRemaining--;
    today.presaleRedeemed++;
    redeemed = true;
    // 一张券实收 29 元，面值 50 元，不找零。
    redeemOffset = Math.min(50, orderTotal);
  }
  const payableTotal = Math.max(0, A3(orderTotal - redeemOffset));

  let netIn = 0;
  const coupon = OPS_COUPONS[ops.delivery.couponTier] || OPS_COUPONS[0];
  if (ch === 0) {
    today.dineOrders++;
    const diners = Math.max(1, ticket.partySize || (s.venture?.service === "banquet" ? 6 : 1));
    today.dineDiners = (today.dineDiners || 0) + diners;
    if (ticket.orderMode === "qr") today.qrOrders = (today.qrOrders || 0) + 1;
    else today.counterDineOrders = (today.counterDineOrders || 0) + 1;
    if (ticket.dineMin > 0) {
      today.dineMinSum = (today.dineMinSum || 0) + ticket.dineMin;
      today.dineMinCount = (today.dineMinCount || 0) + 1;
    }
    if (payableTotal > 0) {
      today.dineRev = A3(today.dineRev + payableTotal);
      netIn = payableTotal;
    }
  } else if (ch === 1) {
    today.takeoutOrders++;
    if (payableTotal > 0) {
      today.takeoutRev = A3(today.takeoutRev + payableTotal);
      netIn = payableTotal;
    }
  } else {
    today.deliveryOrders++;
    today.deliveryGross = A3(today.deliveryGross + orderTotal);
    const sub = coupon.off > 0 && orderTotal >= coupon.threshold ? A3(coupon.off * coupon.share) : 0;
    const effPaid = Math.max(0, orderTotal - (coupon.off > 0 && orderTotal >= coupon.threshold ? coupon.off : 0));
    const comm = A3(Math.max(effPaid * ops.delivery.commission, 1.5));
    const dlvNet = Math.max(0, A3(orderTotal - sub - comm));
    today.couponSub = A3(today.couponSub + sub);
    today.platformFee = A3(today.platformFee + comm);
    today.deliveryNet = A3(today.deliveryNet + dlvNet);
    netIn = dlvNet;
    if (ops.delivery.adBudget > 0 && ops.delivery.adSpentToday < ops.delivery.adBudget) {
      const clickCost = Math.min(ops.delivery.adBudget - ops.delivery.adSpentToday, A3(1.8 + rand() * 1.4));
      ops.delivery.adSpentToday = A3(ops.delivery.adSpentToday + clickCost);
      today.adSpend = ops.delivery.adSpentToday;
    }
  }

  // 一单成交立刻入账到现金，打烊仅补差额与扣日结费用，防重复记账。
  if (netIn > 0) {
    s.cash = A3(s.cash + netIn);
    today.cashSettled = A3((today.cashSettled || 0) + netIn);
  }

  const kol = ops.kol.active;
  if (kol && !kol.isFake && kol.cut > 0 && payableTotal > 0) {
    today.kolCut = A3(today.kolCut + payableTotal * kol.cut * 0.4);
    kol.orders = (kol.orders || 0) + 1;
  }

  // Satisfaction & rating update
  const patience = ticket.patience;
  const waitRatio = patience ? patience.minutes / patience.warn : ticket.waitRatio ?? 0.6;
  const appeal = ticket.appeal ?? 55;
  const frontMask = ticket.frontMask ?? 3;
  const slow = patience && patience.minutes >= Math.max(patience.warn * 1.5, patience.typical * 0.85);
  const speedScore = slow ? 1.5 : waitRatio > 1.25 ? 2.4 : waitRatio > 0.95 ? 3.6 : 4.8;
  const unitPrice = banquet ? orderTotal : buffet ? orderTotal / (ticket.partySize || 1) : ticket.items?.length ? A3(servedItemsPrice / Math.max(1, servedCount)) : orderTotal;
  const pack = buffet || banquet ? ticket.packageQuote || packageQuote(allMenu,ticket.partySize||6) : null;
  const refP = pack ? pack.reference : ticket.items?.length ? A3(servedRefPrice / Math.max(1, servedCount)) : diningPrice(dish);
  const pRatio = unitPrice / Math.max(1, refP);
  const valueScore = pRatio > 1.35 ? 2.5 : pRatio > 1.15 ? 3.7 : pRatio < 0.92 ? 4.9 : 4.5;
  const qualityScore = consumed.usedSoon ? 2.3 : Math.min(5,
    (consumed.avgGrade >= 1.5 ? 4.9 : consumed.avgGrade < .5 ? 3.5 : 4.4)+(pack?.variety||0)*.06);
  const envScore = ch === 2 ? 4.4 : t4(3.2 + appeal * 0.017 - (frontMask < 3 ? 0.6 : 0), 2.2, 5.0);
  const orderStar = t4(speedScore * 0.3 + valueScore * 0.28 + qualityScore * 0.25 + envScore * 0.17, 1.2, slow ? 3.4 : 5.0);

  today.speedSum += speedScore;
  today.valueSum += valueScore;
  today.qualitySum += qualityScore;
  today.envSum += envScore;
  today.ratedCount++;

  const weight = Math.min(80, ops.ratingCount);
  ops.rating = Number(((ops.rating * weight + orderStar) / (weight + 1)).toFixed(2));
  ops.ratingCount = weight + 1;
  const dims = ops.dims || (ops.dims = { speed: ops.rating, value: ops.rating, quality: ops.rating, env: ops.rating });
  const dw = Math.min(60, weight);
  dims.speed = Number(((dims.speed * dw + speedScore) / (dw + 1)).toFixed(2));
  dims.value = Number(((dims.value * dw + valueScore) / (dw + 1)).toFixed(2));
  dims.quality = Number(((dims.quality * dw + qualityScore) / (dw + 1)).toFixed(2));
  dims.env = Number(((dims.env * dw + envScore) / (dw + 1)).toFixed(2));

  if (orderStar >= 4.35 && rand() < 0.16) ops.regulars = Math.min(600, ops.regulars + 1);
  else if (orderStar < 3.0 && ops.regulars > 0 && rand() < 0.25) ops.regulars--;

  let comment = "";
  const revChance = orderStar < 3.6 ? 0.34 : ops.reviews.length < 3 ? 0.45 : 0.16;
  if (rand() < revChance) {
    const authors = ["街坊林姐", "早八阿明", "巷口老周", "写字楼小莉", "宝妈晴晴", "附近小陈", "爱逛吃的阿杰", "加班小吴", "下班小唐", "邻居晓雯"];
    const recent = ops.reviews.slice(0,6);
    const pick = (arr) => {
      const start=Math.floor(rand()*arr.length);
      const choices=arr.slice(start).concat(arr.slice(0,start));
      return choices.find(v=>!recent.some(r=>r.text===v || r.author===v)) ||
        choices.sort((a,b)=>recent.findIndex(r=>r.text===b)-recent.findIndex(r=>r.text===a))[0];
    };
    const author = pick(authors);
    const isRegular = patience ? patience.type === "熟客" : orderStar >= 4.2 && ops.regulars > 4 && rand() < 0.35;
    const dn = B0(dish);
    const isDrink = isBarKind(dish.k);
    const roundedStars = Math.round(orderStar * 2) / 2;
    let tag = isRegular ? "熟客好评" : "好评",
      text = "";
    if (orderStar < 3.6) {
      const minDim = Math.min(speedScore, valueScore, qualityScore, envScore);
      if (minDim === qualityScore) {
        tag = "食材不鲜";
        text = consumed.usedSoon
          ? pick([
              dn + "尝着不够新鲜，像放久了的原料，希望后厨注意效期。",
              "这次点的" + dn + "口感发闷，感觉用料不太新鲜，扣分。",
            ])
          : pick([
              dn + "用料一般，香味淡了点，提升下品质会更好。",
              dn + (isDrink ? "喝着" : "吃着") + "略显普通，品质和预期有点落差。",
            ]);
      } else if (minDim === speedScore) {
        tag = "出餐慢";
        text = slow ? "排了约 " + Math.round(patience.minutes) + " 分钟才轮到我，" + (patience.type === "赶时间" ? "差点迟到。" : "希望高峰期能快一点。") : ch === 2
          ? pick([
              "外卖等太久骑手都在催单，送到手都凉了一半。",
              dn + "出餐偏慢，午高峰等了挺久才等到骑手取餐。",
            ])
          : pick([
              "高峰期排队等得有点久，店里忙不过来建议加人。",
              "点完" + dn + "等了好一会儿才出餐，赶时间有点焦急。",
            ]);
      } else if (minDim === valueScore) {
        tag = "价格偏贵";
        text = pick([
          dn + "卖 " + K(unitPrice) + " 偏贵，分量和隔壁比性价比一般。",
          "味道还行但 " + K(unitPrice) + " 一份略贵，平时不太舍得天天买。",
        ]);
      } else {
        tag = "服务环境";
        text = frontMask < 3
          ? pick([
              "进店站了一会儿才有人招呼收银，服务响应还能更快些。",
              "前台忙着做餐顾不上接待，体验稍微差点意思。",
            ])
          : pick([
              "店里有点素，添点绿植和小装饰会更温馨舒服。",
              "座位略紧凑，整理布置下环境会更愿意常来坐。",
            ]);
      }
    } else if (roundedStars >= 4.5) {
      tag = isRegular ? "熟客力荐" : roundedStars >= 5 ? "五星好评" : "高分好评";
      text = ch === 2
        ? pick([
            "外卖封口严实保温好，" + dn + "送到还是热乎顺口，点赞！",
            ops.delivery.couponTier > 0
              ? "骑手送得快，包装一点没洒，" + dn + "配满减挺划算！"
              : "骑手送得快，包装一点没洒，" + dn + "性价比挺不错！",
            "已经是回头点过好几次外卖了，" + dn + "每次出品都很稳。",
          ])
        : ch === 1
          ? pick([
              "顺路带走一" + (isDrink ? "杯" : "份") + dn + "，出餐利索打包结实，好评！",
              "打包很快不用久等，" + dn + "味道很正，路过还会买。",
            ])
          : pick([
              ticket.orderMode === "qr"
                ? "入座扫码点单很方便，" + dn + (hasSeasoning ? "配秘制小料" : "") + "上桌热乎，体验很赞！"
                : "店里挺温馨干净，" + dn + "新鲜顺口，已经成固定回头客！",
              servedCount >= 3
                ? "和朋友一起点了 " + servedCount + " 道菜，分量实在味道稳，聚餐很舒服。"
                : "店里招呼热情，" + dn + "现做香喷喷，坐着很舒服。",
              "街坊推荐来的，" + dn + "真材实料性价比高，值得常来！",
            ]);
    } else {
      text = ch === 2
        ? pick([
            dn + "外卖包装不错，味道在线，下回试试店里别的招牌。",
            "送到温度还行，" + dn + "口味稳定，" + (isDrink ? "下午续命省心之选。" : "工作餐省心之选。"),
          ])
        : pick([
            dn + "味道在线、出餐挺顺，价格公道，下次还会再来。",
            "路过进来尝了" + dn + "，整体挺满意，街坊小店挺实在。",
          ]);
    }
    if (recent.some(r=>r.text===text)) {
      const alternatives=tag==="出餐慢"
        ? ["等得有点久，能提前说一声还要多久就好了。","要赶时间的话，建议避开这家的高峰。","下次想提前点好，到店就能拿。","出餐要是快一点，我会更常来。","等这份"+dn+"花的时间比我预计的长。","后厨今天有点忙，等餐等得着急。"]
        : tag==="价格偏贵"
        ? ["这个价位，分量再多一点就好了。","偶尔尝鲜还行，常来有点超预算。","要是有优惠，我愿意再试试。","和周围几家比，价格高了些。","这次花了"+K(unitPrice)+"，比预想的贵。","希望能多几样实惠的选择。"]
        : tag==="食材不鲜"
        ? ["食材的口感还有提升空间。","原料的香味不太足。","今天的用料有些影响口感。","这份"+dn+"没有我期待的鲜味。","食材品质再讲究些会更好。","希望店家多留意原料品质。"]
        : tag==="服务环境"
        ? ["要是前厅更有条理就好了。","店里的安排还可以更周到些。","这次到店体验一般。","希望多照顾一下刚进门的客人。","前厅还有改进的地方。","用餐体验没达到预期。"]
        : ["这回选了"+dn+"，下次想换个口味试试。","第一口就觉得挺合胃口。","今天这份"+dn+"值得再点。","打算推荐给附近的朋友。","平常想吃点好的，这家就挺合适。","下次路过还会惦记这家的味道。","这份"+dn+"比预想的更对我胃口。"];
      text=alternatives.find(v=>!recent.some(r=>r.text===v)) || text;
    }
    // 只让写过评价的堂食客人在用餐时说一句，不额外抽签或写第二条评价。
    if (ch === 0) {
      if (tag === "出餐慢") comment = "排了好久啊";
      else if (tag === "价格偏贵") comment = "有点贵呀";
      else if (tag === "食材不鲜") comment = consumed.usedSoon ? "好像不太新鲜" : "味道有点淡";
      else if (tag === "服务环境") comment = frontMask < 3 ? "招呼得有点慢" : "店里有点空";
      else if (roundedStars >= 4.5) {
        const praise = [];
        if (qualityScore >= 4.4) praise.push(isDrink ? "真好喝！" : "这味道真不错！");
        if (valueScore >= 4.5) praise.push("挺划算的");
        if (envScore >= 4.3) praise.push("坐着真舒服");
        if (speedScore >= 4.5 && frontMask === 3) praise.push("招呼得真快");
        comment = praise.length ? praise[(ticket.id || 0) % praise.length] : "下次还来！";
      }
    }
    opsAddReview(ops, s, {
      stars: roundedStars,
      channel: E8[ch],
      dish: dn,
      tag,
      author,
      isRegular,
      text,
    });
  }

  return {
    ok: true,
    type: ch === 2 ? "rider" : "customer",
    channel: ch,
    recipeKind: dish.k,
    amount: netIn,
    redeemed,
    servedCount,
    hasSeasoning,
    mood: orderStar >= 4.2 ? "happy" : orderStar < 3.3 ? "bad" : "ok",
    comment,
    text: opsReceipt(netIn, redeemed),
    dish: B0(dish),
  };
}

function opsSettlePendingTicket(s, lot, ticketId, layout) {
  const list = s.ops?.today?.pendingTickets;
  if (!list?.length) return null;
  const idx = list.findIndex((x) => x.id === ticketId);
  if (idx < 0) return null;
  const [ticket] = list.splice(idx, 1);
  const plan = layout || h3(s, lot).built || h3(s, lot).draft;
  return opsSettleTicket(s, lot, ticket, ee(plan));
}

function opsCancelPendingTicket(s, ticketId) {
  const list = s.ops?.today?.pendingTickets;
  if (!list?.length) return false;
  const idx = list.findIndex((x) => x.id === ticketId);
  if (idx < 0) return false;
  list.splice(idx, 1);
  return true;
}

function opsServiceMinutes(s, workers, recipes) {
  const front = workers.reduce((mask, w) => mask | frontDuties(s, w), 0);
  const fault = Math.max(0.35, 1 - s.ops.faults.length * 0.25);
  const bar = counterOnly(shopKinds(s)), solo = workers.length === 1;
  let capacity = 0;
  for (const w of workers) {
    if (w.id && !recipes.some(k => w.skills.includes(k))) continue;
    const dual = w.id && frontDuties(s, w) && !bar ? 0.85 : 1;
    const owner = bar ? (solo ? 20 : 23) : (solo ? 14 : 17);
    capacity += (!w.id ? owner : w.role === 0 ? 18 : 12) * dual;
  }
  return 60 / Math.max(1, Math.round(capacity * fault * (front === 3 ? 1 : front ? 0.78 : 0.45)));
}
// 先消耗旧队伍剩余耐心，再排后续新单。弃排不占生产时间、不进入扣料结算。
function opsFastTicket(s, lot, ticket, cap, arrival, serviceMinutes, seats) {
  const today = s.ops.today;
  const start = Math.max(today.fastFreeAt || 0, arrival);
  const wait = start - arrival;
  if (ticket.ch === 2) {
    if (wait > 25) { opsQueueLoss(today); return; }
    ticket.waitRatio = wait / 12;
  } else if (ticket.orderMode === "qr") {
    // 桌边扫码点单不挤前台收银队，直接入座等待后厨出餐
    if (wait > 35) { opsQueueLoss(today, "abandonLost"); return; }
    ticket.waitRatio = Math.min(2, wait / Math.max(8, serviceMinutes * 4));
  } else {
    const q = ticket.patience || opsPatience(s, ticket);
    const ahead = Math.floor(wait / serviceMinutes);
    if (opsBalk(q, ahead, wait)) { opsQueueLoss(today, "balkLost"); return; }
    const outside = Math.max(0, wait - Math.max(4, seats + 2) * serviceMinutes);
    if (opsWaitMore(q, outside, true) || opsWaitMore(q, wait - outside, false)) {
      opsQueueLoss(today, "abandonLost");
      return;
    }
  }
  const res = opsSettleTicket(s, lot, ticket, cap);
  if (res?.ok) {
    const dishFactor = ticket.items?.length ? 1 + Math.min(0.6, (ticket.items.length - 1) * 0.14) : 1;
    const modeFactor = ticket.orderMode === "qr" ? 0.72 : 1;
    today.fastFreeAt = start + serviceMinutes * modeFactor * dishFactor;
  }
  return res;
}

function opsFlushPendingTickets(s, lot, layout, seats = 0) {
  const list = s.ops?.today?.pendingTickets;
  if (!list?.length) return 0;
  const plan = layout || h3(s, lot).built || h3(s, lot).draft;
  const cap = ee(plan);
  const workers = shopRoster(s).onDuty;
  const skills = staffedSkills(s, workers);
  const minutes = opsServiceMinutes(s, workers, list.map(t => t.dishK));
  let count = 0;
  while (list.length) {
    const ticket = list.shift();
    if (!skills.includes(ticket.dishK)) { opsQueueLoss(s.ops.today); continue; }
    if (opsFastTicket(s, lot, ticket, cap, s.time, minutes, seats)?.ok) count++;
  }
  return count;
}

function opsStep(s, lot, dtMin, liveFlow, deferSettle = false) {
  const ops = s.ops;
  if (!ops?.active || ops.phase !== "open" || dtMin <= 0) return [];
  const end = Math.min(s.time + dtMin, ops.dayCloseAt);
  if (end <= s.time) return [];
  const room = h3(s, lot);
  const layout = room.built || room.draft;
  const cap = ee(layout);
  const kinds = s.venture?.dishes?.length ? s.venture.dishes : [s.kind];
  const flow = liveFlow || l7(T3(lot), layout, kinds);
  const events = [];
  // 快进和实时营业都在换班、到离职和供餐时段边界重新判断。
  while (s.time < end) {
    let until = Math.min(end, (Math.floor(s.time / 60) + 1) * 60);
    for (const w of s.team.members) {
      if (w.at > s.time) until = Math.min(until, w.at);
      if (w.leaveAt > s.time) until = Math.min(until, w.leaveAt);
    }
    events.push(...opsServeSlice(s, lot, until, layout, cap, kinds, flow, deferSettle));
  }
  return events;
}

// 按当前渠道实际在售的品类取均值，避免同一品类多上几款就放大权重。
function opsMarketFit(s, lot, at, groups, listed, delivery) {
  const menu = new Map();
  const pack=listed[0]?.service ? packageQuote(listed) : null;
  for (const dish of listed) {
    if (delivery ? !dish.channels[2] : !(dish.channels[0] || dish.channels[1])) continue;
    const item = menu.get(dish.k) || { sum: 0, count: 0 };
    const price=dish.prices[delivery ? 2 : dish.channels[0] ? 0 : 1];
    // 整套价格换算为等价单品，再与当地单品消费预算比较。
    item.sum += pack ? price*D1[dish.k][2]/Math.max(1,pack.reference) : price;
    item.count++;
    menu.set(dish.k, item);
  }
  if (!menu.size) return { fit: 1, competition: 1 };
  const minute = n2(at, 1440);
  const spending = lot.side?.spending ?? s.local?.side?.spending ?? 1;
  const weights = (groups || []).map(v => Math.max(0, v));
  const total = i5(weights);
  const budgets = [9, 13, 20, 32, 36, 18, 30, 21]; // 顺序同 U7
  let fit = 0, competition = 0;
  for (const [kind, item] of menu) {
    const price = item.sum / item.count;
    let match = 0;
    for (let i = 0; i < weights.length; i++) {
      const premium = Math.max(0, price / (budgets[i] * spending) - 1);
      match += weights[i] * gn[kind][i] / (1 + premium * 0.65);
    }
    fit += total ? t4((0.4 + 0.6 * match / total) * Math.pow(spending, xn[kind] - 1), 0.35, 1.55) : 1;
    let pressure = 0;
    for (const peer of lot.peers || []) {
      const status = s.market?.shops?.[peer.id];
      if (status && (!["open", "sale"].includes(status.phase) || status.since > at)) continue;
      if (minute < peer.open || minute >= peer.close || !K7(peer.kind, D1[peer.kind][1], minute / 60)) continue;
      const same = peer.name === "火锅店" ? kind === 47 : peer.kind === kind;
      if (!same && D1[peer.kind][1] !== D1[kind][1]) continue;
      const peerPrice = peer.price ?? D1[peer.kind][2];
      const overlap = Math.min(peerPrice, price) / Math.max(1, peerPrice, price);
      pressure += (same ? 1 : 0.18) * peer.quality * overlap * Math.exp(-peer.d / (delivery ? 230 : 91));
    }
    competition += 1 / (1 + pressure * 0.16);
  }
  return { fit: fit / menu.size, competition: competition / menu.size };
}

function opsFrontExposure(lot) {
  // 看铺时的可见度已计入转角、窄面宽和树遮招牌，不再叠加街角客流。
  const site = lot.site || {};
  const wideSign = site.narrow ? 0 : t4(((lot.shop?.width ?? 6) - 6) * 0.018, 0, 0.1);
  return t4((site.visibility ?? 1) * (1 + wideSign + (site.awning ? 0.03 : 0)), 0.4, 1.3);
}

function opsDeliveryReach(lot, at) {
  const pop = lot.deliveryPop;
  if (!pop) return 1;
  const h = n2(at, 1440) / 60, workday = x2(at).workday;
  const office = workday && h >= 8 && h < 19 ? 1 : 0.12;
  const home = workday && h >= 9 && h < 17 ? 0.62 : 1;
  return Math.min(1.7, Math.sqrt((pop.home * home + pop.office * office) / 7200));
}

function opsServeSlice(s, lot, until, layout, cap, kinds, flow, deferSettle = false) {
  const ops = s.ops, today = ops.today, curTime = s.time, step = until - curTime;
  const workers = shopRoster(s).onDuty;
  const skills = staffedSkills(s, workers);
  const hour = n2(curTime, 1440) / 60;
  const available = T4(s).filter(d=>d.live && !d.soldOut && inMealPeriod(d,hour) && W0(s,d));
  let listed = available.filter((d) => skills.includes(d.k) && flow.usable.includes(d.k));
  if(s.venture?.service && (!listed.some(d=>diningSection(d.k)==="菜品") ||
      s.venture.service==="banquet" && listed.length!==available.length)) listed=[];
  today.scheduleTarget = workers.length && !available.length ? "menu" : "team";
  today.scheduleAlert = !workers.length ? "当前无人值班，请检查排班"
    : !available.length ? "当前时段没有供应的餐品"
    : !listed.length ? "当前班次无法制作在售餐品，请检查人员和设备"
    : flow.seats && !workers.some(w=>frontDuties(s,w)&2) ? "无人负责服务，当班员工将临时帮忙收桌" : "";
  s.time = until;
  pantryWriteOff(s);
  const spawned = [];

  // 1. Pedestrian traffic & environment multipliers
  const at = curTime + step / 2;
  const tFlow = it(s, at);
  const mallClosed = lot.mall && (hour < 10 || hour >= 22);
  const hourTraffic = mallClosed ? 0 : Math.max(0, (tFlow.main ?? 0) * 0.72 + (tFlow.alley ?? 0) * 0.28);
  const weather = H2(s.seed, s.mapId ?? 0, curTime);
  // w3 已按天气修正各客群。只有缺少街面数据的旧档需要额外修正。
  const weatherWalk = tFlow.groups ? 1 : weather.kind === "heavy" ? 0.58 : weather.kind === "light" ? 0.78 : 1;
  const weatherDlv = weather.kind === "heavy" ? 1.52 : weather.kind === "light" ? 1.3 : 1;
  const appeal = Math.min(100, 40 + (layout.style || 0) * 7 + Math.min(20, layout.pieces.filter((pc) => isDecoration(pc.id)).length * 4));
  const appealMult = 0.82 + appeal * 0.0042;
  const ratingMult = 0.55 + Math.max(1, ops.rating) * 0.14;
  const rivalMult = (ops.market.rivalWarUntil >= ops.day ? 0.82 : 1) * (1 / (1 + ops.market.extraRivals * 0.12));
  const franchiseMult = s.venture?.active && k2(s,s.venture.active) ? Math.max(0.65, (s.boost || 1.15) * ops.market.brandDecay) : 1;
  const promoMult =
    (s.team?.promos?.includes(0) && ops.day <= 3 ? 1.12 : 1) *
    (s.team?.promos?.includes(1) && ops.day <= 2 ? 1.15 : 1) *
    (s.team?.promos?.includes(2) && ops.day === 1 ? 1.32 : 1);
  const kol = ops.kol.active;
  const kolMult = kol ? (kol.isFake ? 1.04 : kol.boost) : 1;

  // Deterministic pseudo-random helper per slice
  let rng = Math.abs(Math.sin((s.seed + 1) * 12.9898 + curTime * 0.7823 + ops.day * 4.13)) * 10000;
  const rand = () => {
    rng = (rng * 16807) % 2147483647;
    return (rng % 10000) / 10000;
  };
  const poisson = (lambda) => {
    if (lambda <= 0) return 0;
    if (lambda > 18) return Math.max(0, Math.round(lambda + (rand() - 0.5) * Math.sqrt(lambda) * 1.4));
    let n = Math.floor(lambda);
    if (rand() < lambda - n) n++;
    return n;
  };

  const passExpected = (hourTraffic * weatherWalk * step) / 60;
  const passInSlice = poisson(passExpected);
  today.pass += passInSlice;
  today.walkRate = hourTraffic * weatherWalk;
  if (!listed.length || mallClosed) {
    if (!deferSettle) today.seatedNow = today.queueNow = 0;
    return spawned;
  }

  // 2. Price attractiveness across listed dishes
  const pack=s.venture?.service ? packageQuote(listed) : null;
  let avgPriceRatio = 0;
  for (const d of listed) {
    const ref = pack?.reference || diningPrice(d);
    avgPriceRatio += d.prices[0] / Math.max(1, ref);
  }
  avgPriceRatio /= listed.length;
  const priceMult = t4(1.38 - avgPriceRatio * 0.38, 0.35, 1.35);

  const frontMask = workers.reduce((m, w) => m | frontDuties(s, w), 0);
  const serviceMinutes = deferSettle ? 0 : opsServiceMinutes(s, workers, listed.map(d => d.k));

  // 4. Demand by channel (with realistic party sizes & dining turnover)
  const isDrink = counterOnly(kinds);
  const curHr = Math.floor(n2(curTime, 1440) / 60);
  const mealPeak = opsMealPeak(isDrink,curHr);
  const walkMarket = opsMarketFit(s, lot, at, tFlow.groups, listed, false);
  const walkLift = opsFrontExposure(lot) * walkMarket.fit * walkMarket.competition;
  const baseConvert = (1+(pack?.variety||0)*.035) * walkLift * (isDrink ? 0.058 : 0.052) * mealPeak * appealMult * ratingMult * priceMult * rivalMult * franchiseMult * promoMult * kolMult;
  const regularBoost = (ops.regulars * 0.14 * mealPeak * step) / Math.max(60, opsWindow(s, lot).spanMin);
  const service = s.venture?.service;
  const primaryKind = listed.find((d) => OPS_FEAST_KINDS.has(d.k))?.k
    ?? listed.find((d) => OPS_DINNER_KINDS.has(d.k))?.k
    ?? listed.find((d) => OPS_LOUNGE_KINDS.has(d.k))?.k
    ?? listed.find((d) => OPS_CASUAL_KINDS.has(d.k))?.k
    ?? kinds[0];
  const primaryProfile = opsDiningProfile(primaryKind, service);
  const tableCaps = opsTableCapacities(layout, flow, service);
  const totalSeats = tableCaps.totalSeats;

  const hasDine = listed.some((d) => d.channels[0]);
  const hasTakeout = listed.some((d) => d.channels[1]);
  const hasDelivery = listed.some((d) => d.channels[2]);

  const coupon = OPS_COUPONS[ops.delivery.couponTier] || OPS_COUPONS[0];
  const adRem = Math.max(0, ops.delivery.adBudget - ops.delivery.adSpentToday);
  const adLift = adRem > 0 ? 1 + Math.min(0.65, ops.delivery.adBudget / 360) * (0.6 + ops.rating * 0.08) : 1;
  const deliveryMarket = opsMarketFit(s, lot, at, null, listed, true);
  const reach = opsDeliveryReach(lot, at);
  const dlvBaseHr = reach * deliveryMarket.competition * (3.6 + (lot.area > 45 ? 1.4 : 0.6) + ops.regulars * 0.04) * mealPeak * weatherDlv * ratingMult * priceMult * coupon.lift * adLift * rivalMult * franchiseMult * (kol && !kol.isFake ? 1.25 : 1);
  const dlvDemand = hasDelivery ? poisson((dlvBaseHr * step) / 60) : 0;

  // Seat capacity & turnover derived directly from category dining duration
  const avgDineMin = (primaryProfile.dineRange[0] + primaryProfile.dineRange[1]) / 2;
  const seatTurnover = 60 / Math.max(12, avgDineMin);
  const groupDivisor = service === "banquet"
    ? totalSeats / Math.max(1,tableCaps.tableCount) || 6
    : (primaryProfile.group === "drink" || primaryProfile.group === "quick" || primaryProfile.group === "casual" || primaryProfile.group === "lounge") && tableCaps.maxTable > 0
      ? Math.min(primaryProfile.avgParty, tableCaps.maxTable)
      : primaryProfile.avgParty;
  const tableSlots = totalSeats > 0 ? totalSeats / Math.max(1, groupDivisor) : 0;
  const maxDineSlice = tableSlots > 0 ? Math.max(Math.min(Math.ceil(tableSlots), 2), Math.round((tableSlots * seatTurnover * step) / 60)) : 0;

  const rawWalk = passInSlice * baseConvert + (hourTraffic > 0 ? regularBoost : 0);
  const dineShare = hasDine && totalSeats > 0
    ? (!hasTakeout ? 1 : primaryProfile.group === "feast" ? 0.88 : primaryProfile.group === "dinner" ? 0.78 : primaryProfile.group === "lounge" ? 0.72 : isDrink ? 0.42 : 0.65)
    : 0;
  let dineWant = dineShare > 0 ? poisson((rawWalk * dineShare) / Math.max(1, groupDivisor)) : 0;
  let takeWant = hasTakeout ? poisson(rawWalk * (1 - dineShare)) : 0;
  if (!hasTakeout && !hasDine) {
    dineWant = 0;
    takeWant = 0;
  }
  // 实时 3D 观看（deferSettle）由 OpsLive 按真实空座与真实排队判定流失，不再按统计公式在空店里虚报满座或排队太久。
  if (!deferSettle && dineWant > maxDineSlice) {
    const excess = dineWant - maxDineSlice;
    dineWant = maxDineSlice;
    const convertTake = hasTakeout ? Math.round(excess * 0.45) : 0;
    takeWant += convertTake;
    const lost = excess - convertTake;
    if (lost > 0) {
      today.seatLost += lost;
      if (rand() < 0.35) spawned.push({ type: "lost", mood: "seat", text: "没空座" });
    }
  }

  const totalWant = dineWant + takeWant + dlvDemand;
  // 实时队列只由现场角色推进。快进时用下一次可接单时刻估算积压，按同一套耐心逐单判断。
  if (today.lastAlert && today.stockKey) {
    const alertDish = listed.find((d) => D8(d.k, d.slot) === today.stockKey);
    if (!alertDish) today.lastAlert = today.stockKey = "";
    else {
      const curStore = u3(s, cap);
      const req = H0(alertDish, !alertDish.channels[0]);
      if (G2(req).every(([item, need]) => (curStore.stock[item] || 0) >= need))
        today.lastAlert = today.stockKey = "";
    }
  }

  const serveOrderList = [];
  for (let i = 0; i < dineWant; i++) serveOrderList.push(0);
  for (let i = 0; i < takeWant; i++) serveOrderList.push(1);
  for (let i = 0; i < dlvDemand; i++) serveOrderList.push(2);

  if (!deferSettle) {
    for (let i = totalWant - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [serveOrderList[i], serveOrderList[j]] = [serveOrderList[j], serveOrderList[i]];
    }
  }
  const firstDayDiscount = s.team?.promos?.includes(2) && ops.day === 1 ? 0.8 : 1;
  const pendingList = today.pendingTickets || (today.pendingTickets = []);
  const pendingByDish = {};
  for (const tk of pendingList) {
    if (tk.items?.length) {
      for (const it of tk.items) {
        const pk = D8(it.dishK, it.dishSlot);
        pendingByDish[pk] = (pendingByDish[pk] || 0) + (it.qty || 1);
      }
    } else {
      const pk = D8(tk.dishK, tk.dishSlot);
      pendingByDish[pk] = (pendingByDish[pk] || 0) + 1;
    }
  }

  for (let idx = 0; idx < totalWant; idx++) {
    const ch = serveOrderList[idx];
    const eligible = listed.filter((d) => {
      if (!d.channels[ch]) return false;
      const key = D8(d.k, d.slot);
      const sold = (today.dishSold[key] || 0) + (pendingByDish[key] || 0);
      if (d.limit && sold >= d.limit) return false;
      return true;
    });
    if (!eligible.length) {
      today.stockLost++;
      continue;
    }
    const baseDish = eligible[Math.floor(rand() * eligible.length)];
    const profile = opsDiningProfile(primaryKind, service);
    const partySize = service==="banquet" && tableCaps.sizes.length
      ? tableCaps.sizes[Math.floor(rand()*tableCaps.sizes.length)]
      : ch === 0 ? opsPickPartySize(profile, rand, tableCaps.maxTable) : 1;
    if(service==="banquet" && eligible.length!==available.length){ today.stockLost++; continue; }
    const isPresale = ch !== 2 && ops.presaleRemaining > 0 && ops.day <= 7 && rand() < 0.22;
    const orderMode = opsOrderMode(profile, ch, hasTakeout, totalSeats, isPresale, rand, dineShare);
    const basket = opsBuildOrderItems(profile, ch, partySize, eligible, firstDayDiscount, rand, d=>{
      const key=D8(d.k,d.slot);
      return (today.dishSold[key]||0)+(pendingByDish[key]||0);
    });
    if(!basket){ today.stockLost++; continue; }
    const leadItem = basket.items[0] || { dishK: baseDish.k, dishSlot: baseDish.slot, qty: 1, unitPrice: A3(baseDish.prices[ch] * firstDayDiscount), name: B0(baseDish) };
    const dineMin = ch === 0 ? opsDineDuration(primaryKind, service, partySize, rand) : 0;
    const ticket = {
      id: (today.nextTicketId = (today.nextTicketId || 0) + 1),
      ch,
      dishK: leadItem.dishK,
      dishSlot: leadItem.dishSlot,
      unitPrice: basket.unitPrice,
      ...(pack ? {packageQuote:packageQuote(eligible,partySize)} : {}),
      ...(basket.courses ? {courses:basket.courses} : {}),
      ...(basket.rounds ? {rounds:basket.rounds,roundKinds:basket.roundKinds,perGuest:basket.perGuest} : {}),
      items: basket.items,
      addons: basket.addons,
      partySize,
      orderMode,
      presale: isPresale,
      dineMin,
      waitRatio: ch === 2 ? Math.min(2, (today.queueNow || 0) / Math.max(2, workers.length * 2)) : 0,
      appeal,
      frontMask,
      seed: Math.floor(rand() * 1e6) + 1,
    };
    if (ch !== 2) opsPatience(s, ticket, weather, hour);
    if (deferSettle) {
      pendingList.push(ticket);
      for (const it of basket.items) {
        const k = D8(it.dishK, it.dishSlot);
        pendingByDish[k] = (pendingByDish[k] || 0) + (it.qty || 1);
      }
      spawned.push({
        type: ch === 2 ? "rider" : "customer",
        channel: ch,
        recipeKind: leadItem.dishK,
        dish: leadItem.name,
        partySize,
        orderMode,
        dineMin,
        itemCount: basket.totalDishCount,
        hasSeasoning: basket.addons.some((ad) => /小料|蘸料/.test(ad.name)),
        ticket,
      });
    } else {
      const arrival = curTime + step * (idx + 0.5) / totalWant;
      const res = opsFastTicket(s, lot, ticket, cap, arrival, serviceMinutes, flow.seats);
      if (res && spawned.length < 5) {
        if (res.ok || rand() < 0.35) spawned.push(res);
      }
    }
  }

  if (!deferSettle) {
    today.seatedNow = Math.min(totalSeats, Math.round(dineWant * 1.4 * Math.max(1, groupDivisor)));
    today.queueNow = Math.max(0, Math.floor(((today.fastFreeAt || 0) - until) / serviceMinutes));
  }
  return spawned;
}

// 按近 3 天实际销量预估每款明日需求。断货当天的需求被压低，适当上调。
function opsDishForecast(s, dish, fallback) {
  const recent = (s.ops?.days || []).slice(0, 3).filter((d) => d.dishSold);
  if (!recent.length) return fallback;
  const key = D8(dish.k, dish.slot);
  const avg = recent.reduce((sum, d) => sum + (d.dishSold[key] || 0), 0) / recent.length;
  const short = recent.some((d) => (d.stockLost || 0) > 0) ? 1.3 : 1;
  return Math.max(3, Math.ceil(avg * 1.2 * short));
}
// 易坏食材只备 1 天，短保质备 1.5 天，耐放的干货备 2 天。
function opsSmartNeeds(s, cap, cfg) {
  const store = u3(s, cap);
  const need = {};
  for (const dish of T4(s).filter((d) => d.live && !d.soldOut && W0(s, d))) {
    let units = opsDishForecast(s, dish, (cfg.portions || 15) * diningStockFactor(dish));
    if (dish.limit) units = Math.min(units, dish.limit);
    for (const [item, per] of G2(H0(dish, dish.channels[1] || dish.channels[2]))) {
      const shelf = se(item);
      const cover = shelf <= 1 ? 1 : shelf <= 3 ? 1.5 : 2;
      f3(need, item, per * units * cover);
    }
  }
  for (const [item, total] of G2(need))
    need[item] = Math.max(
      0,
      Math.ceil(total - (store.stock[item] || 0) - (store.pending[item] || 0) - (store.sealed[item] || 0)),
    );
  // 保留仍在菜单上的零缺口项，方便应用玩家更高的单项补货目标。
  return need;
}
function restockNeeds(s, cap, cfg) {
  const qty = cfg.mode === "smart" ? opsSmartNeeds(s, cap, cfg) : W8(s, cap, cfg.portions);
  if (cfg.targets) {
    const store = u3(s, cap);
    for (const [item, target] of Object.entries(cfg.targets)) {
      if (Object.prototype.hasOwnProperty.call(qty, item))
        qty[item] = Math.max(0, Math.ceil(target - (store.stock[item] || 0) - (store.pending[item] || 0) - (store.sealed[item] || 0)));
    }
  }
  for (const item of Object.keys(qty)) if (!qty[item]) delete qty[item];
  return qty;
}
// 各温区独立分配整包。先按需求比例分配，再把可用余量让给缺口比例较大的原料。
function opsFitRestock(quote, cap) {
  const qty = {};
  for (const zone of X6) {
    const rows = quote.rows.filter(r => r.zone === zone).map(r => ({
      item: r.name, want: r.qty / quote.pack, ml: shopMl(r.name) * quote.pack,
    }));
    if (!rows.length) continue;
    const total = rows.reduce((sum, r) => sum + r.want * r.ml, 0);
    let free = Math.max(0, Math.min(total, total + Math.round((cap[zone] - quote.load[zone]) * 1000)));
    const ratio = free / total;
    for (const r of rows) {
      r.packs = Math.floor(r.want * ratio);
      free -= r.packs * r.ml;
    }
    rows.sort((a, b) => a.packs / a.want - b.packs / b.want);
    for (const r of rows) {
      const extra = Math.min(r.want - r.packs, Math.floor(free / r.ml));
      free -= extra * r.ml;
      if (r.packs + extra) qty[r.item] = (r.packs + extra) * quote.pack;
    }
  }
  return qty;
}
function opsRunAutoRestock(s, cap, nextStart = s.time) {
  const ops = s.ops;
  const cfg = ops?.autoRestock;
  if (!cfg?.enabled) return "";
  const qty = restockNeeds(s, cap, cfg);
  if (!G2(qty).length) {
    cfg.lastNote = "库存充足，无需补货";
    return cfg.lastNote;
  }
  const order = { source: cfg.source, grade: cfg.grade, credit: false, quantities: qty };
  let quote = R4(s, order, cap);
  if (quote.issue) {
    cfg.lastNote = "自动补货暂停：" + quote.issue;
    return cfg.lastNote;
  }
  // 短保料若下次开门前已达到报损线，避免刚买入就整批丢弃。
  const cutoff = nextStart + Math.max(0, s.provisions.discardHours || 0) * 60;
  const skipped = quote.rows.filter(row => quote.arrival + row.shelf * I4 <= cutoff);
  if (skipped.length) {
    for (const row of skipped) delete qty[row.name];
    if (!G2(qty).length) return cfg.lastNote = "开门前将报损，请开门时手动补货";
    quote = R4(s, order, cap);
  }
  const trimmed = quote.limits.length > 0;
  if (trimmed) {
    order.quantities = opsFitRestock(quote, cap);
    quote = R4(s, order, cap);
  }
  if (!quote.rows.length || quote.rows.some(r => quote.load[r.zone] > cap[r.zone])) {
    cfg.lastNote = "自动补货暂停：剩余仓位放不下整包，请换小包装或扩容";
    return cfg.lastNote;
  }
  if (quote.issue) {
    cfg.lastNote = "自动补货暂停：" + quote.issue;
    return cfg.lastNote;
  }
  if (s.cash < quote.total) {
    cfg.lastNote = "自动补货暂停：现金不足 " + K(quote.total);
    return cfg.lastNote;
  }
  const err = fe(s, order, cap, s.time);
  cfg.lastNote = err
    ? "自动补货失败：" + err
    : "已自动下单补货 " + K(quote.total) +
      (cfg.mode === "smart" ? "（按近日销量" : "（每款备 " + cfg.portions + " 份") +
      (trimmed ? "，仓库有限已少进）" : "）");
  if (!err && skipped.length) cfg.lastNote += "，跳过 " + skipped.length + " 种短保料";
  return cfg.lastNote;
}

function opsCloseDay(s, lot, live) {
  const ops = ensureOps(s, lot);
  if (ops.phase !== "open") return ops.days[0];
  const room = h3(s, lot);
  const layout = room.built || room.draft;
  const beforeSkip = ops.today.skipFrom ?? (ops.today.dineOrders + ops.today.takeoutOrders + ops.today.deliveryOrders - (ops.today.skippedOrders||0));
  if (s.time < ops.dayCloseAt) {
    const scene=live || new OpsLive({s,lot});
    advanceClosing(scene,Infinity);
  }
  const t = ops.today;
  // 自然打烊已由现场完成最后一轮服务，超时或无法送达的单子不扣料、不收款。
  if (t.pendingTickets?.length) {
    t.queueLost += t.pendingTickets.length;
    t.pendingTickets.length = 0;
  }
  const cap = ee(layout);
  const totalOrders = t.dineOrders + t.takeoutOrders + t.deliveryOrders;
  const grossRev = A3(t.dineRev + t.takeoutRev + t.deliveryGross);
  const netRev = A3(t.dineRev + t.takeoutRev + t.deliveryNet);

  // 1. Daily utilities (power + water + orders)
  const contract = s.contractRecord || {};
  // 旧存档根据签约时同一铺面的种子、编号、面积还原单价。
  const quote = contract.powerRate && contract.waterRate ? null : $1(s, contract.lot ?? lot.id, contract.rate ?? s.rent, lot.area, lot.shop.networkId);
  const powerRate = Number(contract.powerRate || quote.power);
  const waterRate = Number(contract.waterRate || quote.water);
  const utilities = Math.round(18 + (room.power || 12) * 0.9 * powerRate + totalOrders * (0.28 * powerRate + 0.06 * waterRate));

  const closeAt = s.time;
  const nextWin = opsWindow(s, lot);
  let nextStart = Math.floor(closeAt / 1440) * 1440 + nextWin.start * 60;
  if (nextStart < closeAt || (nextStart === closeAt && nextWin.spanHours < 24)) nextStart += 1440;
  const nextDayAfterClose = Math.floor(nextStart / 1440);

  // 打烊至下次开门没有销售，先剔除这期间会失效的库存，再计算托管缺口。
  const stock = v5(s);
  pantryWriteOff(s, Math.max(0, stock.discardHours ?? 0), nextStart);
  const spoilage = stock.pendingLoss || 0;
  stock.pendingLoss = 0;

  // 3. Living + debt interest + relief installment for crossing day (skip days already charged by y2)
  const prevLivingDay = ops.billing.lastLivingDay ?? Math.floor((ops.dayOpenAt || closeAt) / 1440);
  const livingDays = Math.max(0, nextDayAfterClose - prevLivingDay);
  ops.billing.lastLivingDay = Math.max(prevLivingDay, nextDayAfterClose);
  const livingCost = livingDays * (s.living || 0);
  const debtInterest = livingDays * Math.ceil((s.debt || 0) * 5e-4);
  let reliefPay = 0;
  if (s.relief) {
    const dueTotal = Math.round((s.relief.principal * Math.min(36, Math.floor((nextStart - s.relief.at) / 43200))) / 36);
    reliefPay = Math.max(0, dueTotal - s.relief.repaid);
    s.relief.repaid += reliefPay;
  }

  // 4. Daily cash operating settlement (reconcile rounding against per-order live cashSettled)
  const dailyCashIn = Math.round(netRev);
  const remainingCashIn = dailyCashIn - (t.cashSettled || 0);
  const dailyCashOut = Math.round(utilities + t.adSpend + t.kolCut + livingCost + debtInterest + reliefPay);
  let cashEvents = [];
  let cashDelta = dailyCashIn - dailyCashOut;
  s.cash = Math.round(s.cash + remainingCashIn - dailyCashOut);
  s.interest = (s.interest || 0) + debtInterest;

  // 5. Accrued payroll (30-day payday payout; continuous span avoids drift or double-count)
  const payrollStart = ops.billing.lastPayrollAt ?? (ops.dayOpenAt || closeAt - 720);
  const payrollEnd = Math.max(payrollStart, nextStart);
  const dayPayroll = D9(s, payrollStart, payrollEnd);
  ops.billing.lastPayrollAt = payrollEnd;
  ops.billing.accruedPayroll = A3(ops.billing.accruedPayroll + dayPayroll);
  let paydayPaid = 0;
  if (s.time >= ops.billing.nextPaydayAt) {
    paydayPaid = Math.round(ops.billing.accruedPayroll);
    if (paydayPaid > 0) {
      s.cash -= paydayPaid;
      s.payroll = (s.payroll || 0) + paydayPaid;
      cashDelta -= paydayPaid;
      cashEvents.push("月度发薪 -" + K(paydayPaid));
      q1(s, "工资/月结/" + ops.day, "月度员工发薪", "第 " + ops.day + " 天发薪", paydayPaid);
    }
    ops.billing.accruedPayroll = 0;
    ops.billing.nextPaydayAt += 30 * 1440;
  }

  // 6. Contract-cycle rent & property billing
  let rentPaid = 0;
  if (s.contractRecord && ops.billing.nextRentAt<leaseEnd(s) && s.time >= ops.billing.nextRentAt) {
    rentPaid = opsRentDueAmount(s);
    s.cash -= rentPaid;
    s.leaseExtras = (s.leaseExtras || 0) + rentPaid;
    cashDelta -= rentPaid;
    cashEvents.push("周期交租物业 -" + K(rentPaid));
    q1(s, "房租/周期/" + ops.day, "周期房租与物业费", "按合同扣 " + ops.billing.rentPeriodMonths + " 个月", rentPaid);
    ops.billing.nextRentAt += ops.billing.rentPeriodMonths * 30 * 1440;
  }

  // 7. Franchise monthly fee & royalty settlement
  let franchisePaid = 0,
    dailyFranchiseAccrued = 0;
  const act = s.venture?.active;
  if (act?.brand && k2(s, act)) {
    ops.billing.franchiseRevPool = A3(ops.billing.franchiseRevPool + grossRev);
    dailyFranchiseAccrued = Math.round((act.brand.monthly || 0) / 30 + grossRev * (act.brand.royalty || 0));
    if (s.time >= ops.billing.nextFranchiseAt) {
      const roy = Math.round(ops.billing.franchiseRevPool * (act.brand.royalty || 0));
      const mf = act.brand.monthly || 0;
      franchisePaid = roy + mf;
      if (franchisePaid > 0) {
        s.cash -= franchisePaid;
        cashDelta -= franchisePaid;
        cashEvents.push("加盟月费抽成 -" + K(franchisePaid));
        q1(s, "加盟/月结/" + ops.day, act.brand.name + " · 月度抽成管理费", "月费 " + K(mf) + " + 抽成 " + K(roy), franchisePaid);
      }
      const warning=franchiseMinimum(s,act,ops.billing.nextFranchiseAt);
      if(warning)cashEvents.push(warning);
      ops.billing.franchiseRevPool = 0;
      ops.billing.nextFranchiseAt += 30 * 1440;
    }
  }

  if(act) {
    const prior=act.penalty||0;
    const result=Kt(s);
    if(result) {
      dailyFranchiseAccrued+=(act.penalty||0)-prior;
      cashEvents.push(result);
      if (!s.venture.active) ops.autoRestock.source=0;
    }
  }
  // 8. Overdue supplier credit late fee (1%/day)
  let lateFee = 0;
  for (const ord of s.provisions?.orders || []) {
    const date = Math.floor(s.time / 1440);
    if (ord.due && ord.debt > 0 && s.time > ord.due && ord.lastLateFeeDay !== date) {
      const fee = Math.max(5, Math.round(ord.debt * 0.01));
      ord.lastLateFeeDay = date;
      lateFee += fee;
    }
  }
  if (lateFee > 0) {
    s.cash -= lateFee;
    cashDelta -= lateFee;
    ops.billing.lateFeePaid += lateFee;
    cashEvents.push("赊账逾期滞纳金 -" + K(lateFee));
  }

  // 9. Presale expiry refund after day 7
  if (s.team?.presale && !s.team.presale.cancelled && ops.day >= 7 && ops.presaleRemaining > 0) {
    const unitVal = Math.round((s.team.presale.income ?? U2(s)) / Math.max(1, s.team.presale.count || 1));
    const refundAmt = ops.presaleRemaining * unitVal;
    if (refundAmt > 0) {
      s.cash -= refundAmt;
      cashDelta -= refundAmt;
      cashEvents.push("未核销预售券退款 -" + K(refundAmt));
      q1(s, "预售/到期退款", "预售券到期退未核销本金", ops.presaleRemaining + " 张未核销", refundAmt);
    }
    ops.presaleRemaining = 0;
    s.team.presale.cancelled = true;
  }

  // 10. Accrued daily profit (for true operational P&L)
  const rentAmort = opsDailyRentAmort(s);
  const accruedProfit = Math.round(
    netRev - t.cogs - spoilage - utilities - t.adSpend - t.kolCut - dayPayroll - rentAmort - dailyFranchiseAccrued - livingCost - debtInterest - lateFee,
  );
  ops.cumAccruedProfit = Math.round(ops.cumAccruedProfit + accruedProfit);

  const record = {
    day: ops.day,
    at: s.time,
    date: y1(s.time),
    pass: t.pass,
    orders: totalOrders,
    skippedOrders: totalOrders - beforeSkip,
    dineOrders: t.dineOrders,
    takeoutOrders: t.takeoutOrders,
    deliveryOrders: t.deliveryOrders,
    dineDiners: t.dineDiners || 0,
    dishesServed: t.dishesServed || 0,
    qrOrders: t.qrOrders || 0,
    counterDineOrders: t.counterDineOrders || 0,
    addonRev: Math.round(t.addonRev || 0),
    avgDineMin: t.dineMinCount ? Math.round(t.dineMinSum / t.dineMinCount) : 0,
    dineRev: Math.round(t.dineRev),
    takeoutRev: Math.round(t.takeoutRev),
    deliveryGross: Math.round(t.deliveryGross),
    couponSub: Math.round(t.couponSub),
    platformFee: Math.round(t.platformFee),
    adSpend: Math.round(t.adSpend),
    deliveryNet: Math.round(t.deliveryNet),
    grossRev: Math.round(grossRev),
    netRev: Math.round(netRev),
    cogs: Math.round(t.cogs),
    spoilage: Math.round(spoilage),
    utilities, powerRate, waterRate, lateFee,
    kolCut: Math.round(t.kolCut),
    dayPayroll: Math.round(dayPayroll),
    rentAmort,
    franchiseCost:dailyFranchiseAccrued,
    livingInterest: livingCost + debtInterest,
    accruedProfit,
    cashDelta: Math.round(cashDelta),
    cashEnd: Math.round(s.cash),
    cashEvents,
    queueLost: t.queueLost,
    balkLost: t.balkLost || 0,
    abandonLost: t.abandonLost || 0,
    seatLost: t.seatLost,
    stockLost: t.stockLost,
    dishSold: { ...(t.dishSold || {}) },
    presaleRedeemed: t.presaleRedeemed,
    ratingEnd: ops.rating,
    regularsEnd: ops.regulars,
    autoRestockNote: "",
  };
  ops.days.unshift(record);
  if (ops.days.length > 90) ops.days.length = 90;

  // 11. Check milestones
  const unlock = (id) => {
    if (!ops.milestones.includes(id)) ops.milestones.push(id);
  };
  unlock("day1");
  if (accruedProfit > 0) unlock("profit1");
  if (ops.day >= 30 && ops.cumAccruedProfit > 0) unlock("month1");
  if (ops.initialInvest > 0 && ops.cumAccruedProfit >= ops.initialInvest) unlock("payback");
  const hasSenior = (s.team?.members || []).some((m) => !m.leaveAt && !m.part && m.at <= s.time - 14 * 1440);
  if (ops.day >= 15 && ops.cumAccruedProfit > 0 && s.cash >= 120000 && hasSenior) unlock("chain_ready");

  // 12. Run optional auto-restock at close time, then advance cleanly to next opening prep time
  ops.day++;
  clearRepairedFaults(ops);
  ops.phase = "prep";
  const beforeRestock = s.cash;
  record.autoRestockNote = nextStart>=leaseEnd(s) ? "租约到期，暂停补货" : opsRunAutoRestock(s, cap, nextStart);
  record.restockPaid = A3(beforeRestock - s.cash);
  record.cashEnd = Math.round(s.cash);
  ops.deficitDays=s.cash<0 ? (ops.deficitDays||0)+1 : 0;
  // 开门余额还涵盖日间手动采购、达人合作、赊账还款等操作。旧档没有该字段，沿用差额。
  record.cashDelta = t.openingCash == null
    ? Math.round(cashDelta - record.restockPaid)
    : record.cashEnd - Math.round(t.openingCash);
  ops.cumNetCash = Math.round(ops.cumNetCash + record.cashDelta);
  s.time = Math.max(s.time, nextStart);
  pantryWriteOff(s);
  opsFinishKolCheck(s);
  if (typeof tickTransferBuyers === "function") tickTransferBuyers(s, lot);
  ops.today = opsFreshToday(ops.day);
  return record;
}
