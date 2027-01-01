// 播放状态只跟随当前 Play，不进入经营存档或模拟随机序列。
const shopTracks = {
  title: "开店模拟器 · 晨光", walk: "街角漫步", hill: "云岚山 · 雾起",
  farm: "稻香镇 · 田埂", town: "宁安古城 · 水巷", metro: "星港会展城 · 霓虹",
  prep: "开张前的小事", open: "街坊小店", rush: "忙碌的饭点", night: "打烊以后",
};
const shopLevels = { music: 75, ambience: 25, effects: 50 };
class ShopAudio {
  constructor(p, player) {
    this.p = p;
    this.player = player;
    this.levels = { ...shopLevels };
    this.loops = new Map();
    this.effects = new Set();
    this.last = new Map();
    this.ready = false;
    this.hidden = false;
    this.nextMix = 0;
    this.nextStreet = 0;
    try {
      const prefs = JSON.parse(p.read("audio-v1"));
      for (const k of Object.keys(shopLevels))
        if ([0, 25, 50, 75, 100].includes(prefs?.[k])) this.levels[k] = prefs[k];
    } catch {}
  }
  unlock() {
    if (this.hidden) return;
    this.player.unlock?.();
    this.ready = true;
  }
  stopEffects(channel) {
    for (const v of this.effects) {
      if (channel && v.channel !== channel) continue;
      v.handle.stop();
      this.effects.delete(v);
    }
  }
  hide(hidden) {
    this.hidden = hidden;
    this.nextMix = 0;
    if (!hidden) return;
    for (const v of this.loops.values()) v.handle.stop();
    this.stopEffects();
    this.loops.clear();
    this.last.clear();
    this.previous = null;
  }
  track() {
    const { opening, s, overlay } = this.p;
    if (opening.active) return "title";
    if (!s.sign || !overlay)
      return ({ 8: "hill", 9: "farm", 11: "town", 12: "metro" })[s.mapId] || "walk";
    const hour = s.time % 1440 / 60;
    if (overlay.daySummary || (isOperating(s) && (hour >= 21 || hour < 6))) return "night";
    if (!isOperating(s) || s.ops.phase !== "open") return "prep";
    return (hour >= 11 && hour < 14) || (hour >= 17 && hour < 20) ? "rush" : "open";
  }
  // 同类事件共享现实时间冷却，三倍速和拼单也只播一次。
  cue(name, volume = .30, delay = 550, channel = "effects", group = name) {
    if (!this.ready || this.hidden || !this.levels[channel]) return;
    const now = Date.now();
    if (now < (this.last.get(group) || 0) || this.effects.size >= 4) return;
    this.last.set(group, now + delay);
    const v = { channel, volume };
    this.effects.add(v);
    v.handle = this.player.start(name, false, volume * this.levels[channel] / 100, () => this.effects.delete(v));
    if (!v.handle) this.effects.delete(v);
  }
  kitchen(kind) {
    const dish = D1[kind]?.[0] || "";
    const name = /咖啡/.test(dish) ? "coffee" : /茶|果汁|饮|冰淇淋/.test(dish) ? "seal"
      : /炸|油条/.test(dish) ? "fry" : /烤|煎/.test(dish) ? "grill"
      : /锅|汤|炖|面|烫|馄饨|粉|粥/.test(dish) ? "boil" : "wok";
    this.cue(name, .20, 9500, "ambience", "kitchen");
  }
  tap(action) {
    const p = this.p, screen = p.opening.screen, overlay = p.overlay, panel = p.panel;
    const s = p.s, cash = s.cash, signed = s.sign, depth = p.drawer.layers.length;
    const settings = p.drawer.layers[depth - 1]?.audio;
    const count = this.effects.size;
    action();
    if (this.effects.size > count) return false; // 签约、放下家具等已带独立反馈。
    if (p.s === s && s.cash < cash && s.sign === signed) this.cue("pay", .30);
    else if (p.drawer.layers.length > depth) this.cue("popup", .22, 150);
    else if (screen !== p.opening.screen || overlay !== p.overlay || panel !== p.panel) this.cue("page", .20, 180);
    else this.cue("click", .22, 75);
    return !!(settings || p.drawer.layers[p.drawer.layers.length - 1]?.audio);
  }
  observe() {
    const { s, opening } = this.p, ops = s.ops;
    const current = { s, time: s.time, reviews: ops?.reviewSeq || 0, awards: ops?.milestones?.length || 0 };
    const prev = this.previous;
    this.previous = opening.active ? null : current;
    if (!this.previous || prev?.s !== s) return;
    if (s.team?.members?.some(w => w.at > prev.time && w.at <= s.time && !w.leaveAt))
      this.cue("arrive", .30);
    if (current.awards > prev.awards) this.cue("prize", .36);
    if (current.reviews > prev.reviews && ops.phase === "open" && ops.reviews?.length)
      this.cue(ops.reviews[0].stars >= 3.6 ? "good" : "bad", .26, 6500, "effects", "review");
  }
  mix(now) {
    if (!this.ready || this.hidden || now < this.nextMix) return;
    this.nextMix = now + 50;
    this.observe();
    const p = this.p, s = p.s, track = this.track();
    const targets = new Map(), hour = s.time % 1440 / 60;
    const street = !p.opening.active && (!s.sign || !p.overlay);
    const paused = s.ops?.phase === "open" && !s.ops.speed;
    const quiet = paused || p.drawer.active || p.calc.open;
    const area = p.opening.active ? "title" : street ? "street" : p.overlay?.shopScene ? "shop" : "menu";
    if (this.area !== area || paused) this.stopEffects("ambience");
    this.area = area;
    const bed = this.levels.ambience / 100 * (quiet ? .30 : .65);
    targets.set(track, this.levels.music / 100 * (paused ? .30 : .58));
    if (!p.opening.active && bed) {
      const weather = H2(s.seed, s.mapId ?? 0, s.time);
      if (weather.intensity) targets.set("rain", bed * (street ? .26 : .12) * (.45 + weather.intensity * .55));
      if (street) {
        const rural = track === "farm" || track === "hill";
        if (!rural) targets.set("street", bed * (hour >= 6 && hour < 22 ? .16 : .05));
        if (!weather.intensity && hour >= 5 && hour < (rural ? 18 : 10)) targets.set("birds", bed * .18);
        if (!weather.intensity && weather.season === "summer" && hour >= 10 && hour < 20)
          targets.set("summer", bed * .11);
        if (!rural && !quiet && hour >= 6 && hour < 22 && now >= this.nextStreet) {
          if (this.nextStreet) this.cue(this.bike || track === "town" ? "bike" : "car", .14, 14000, "ambience");
          this.bike = !this.bike;
          this.nextStreet = now + (this.bike ? 24000 : 34000);
        }
      } else if (p.overlay?.shopScene && s.ops?.phase === "open" && !paused) {
        let guests = 0;
        for (const a of p.opsLive?.actors || [])
          if (a.kind === "customer" && !a.exiting && a.seg >= a.insideStart) guests += 1 + (a.party?.length || 0);
        if (guests) targets.set("crowd", bed * Math.min(.30, .06 + guests * .026));
      }
    }
    if (!street) this.nextStreet = 0;
    for (const [name, target] of targets) {
      if (!target || this.loops.has(name)) continue;
      const handle = this.player.start(name, true, 0, () => {
        if (this.loops.get(name)?.handle === handle) this.loops.delete(name);
      });
      if (handle) this.loops.set(name, { handle, value: 0 });
    }
    for (const [name, v] of this.loops) {
      const target = targets.get(name) || 0;
      if (target === v.value) continue;
      v.value += Math.max(-.024, Math.min(.024, target - v.value));
      if (v.value < .0001 && !target) {
        v.handle.stop();
        this.loops.delete(name);
      } else v.handle.gain(v.value);
    }
  }
  change(levels) {
    Object.assign(this.levels, levels);
    for (const [name, v] of this.loops) {
      if (this.levels[shopTracks[name] ? "music" : "ambience"]) continue;
      v.handle.stop();
      this.loops.delete(name);
    }
    for (const channel of ["effects", "ambience"])
      if (!this.levels[channel]) this.stopEffects(channel);
    for (const v of this.effects) v.handle.gain(this.levels[v.channel] * v.volume / 100);
    this.nextMix = 0;
    this.p.dirty = true;
    try { this.p.write("audio-v1", JSON.stringify(this.levels)); }
    catch { this.p.toast("音量仅在本次游戏生效", "warn"); }
  }
  settings() {
    const drawer = this.p.drawer;
    drawer.present("声音设置", "", []);
    drawer.layers[drawer.layers.length - 1].audio = this;
  }
  draw(ui) {
    const y = Math.round((this.p.H - 430) / 2);
    ui.hit(15, y, 402, 430, () => {});
    ui.box(15, y, 402, 430, 20, gt, "#623d2b");
    ui.icon("book", 43, y + 32, 23, D);
    ui.text("声音设置", 65, y + 32, 20);
    ui.button(337, y + 15, 62, 34, "关闭", ui.dismiss, "white", q, 14);
    ui.box(31, y + 65, 370, 44, 12, U1);
    ui.text(this.levels.music ? "正在播放" : "音乐已关", 46, y + 87, 14, "#ffdfa1");
    ui.text(shopTracks[this.track()], 386, y + 87, 16, "white", "right");
    [["music","背景音乐"], ["ambience","环境音"], ["effects","操作与提示音"]].forEach(([key,label], i) => {
      const top = y + 132 + 83 * i;
      ui.text(label, 35, top, 16);
      const level = this.levels[key];
      ui.text(level ? level + "%" : "已关闭", 395, top, 14, level ? D : q, "right");
      [0,25,50,75,100].forEach((value, k) => {
        const on = value === level;
        ui.button(31 + 75*k, top + 16, 69, 37, value ? value + "%" : "关闭",
          () => this.change({ [key]: value }), on ? D : "white", on ? "white" : X, 14);
      });
    });
    ui.button(31, y + 371, 176, 40, "全部静音", () => this.change({music:0, ambience:0, effects:0}), "white", X);
    ui.button(217, y + 371, 184, 40, "恢复默认音量", () => this.change(shopLevels), l1, D);
  }
}
