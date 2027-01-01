var M5 = document.querySelector("canvas"),
  qo = M5.getContext("2d"),
  origTitle = document.title;

// 初次触摸才创建上下文和解码。只缓存最近用过的长音轨，避免切地图后常驻全部 PCM。
function browserPlayer() {
  const bank = /* SHOP_BANK */{};
  const cache = new Map(), failed = new Set();
  let ctx, master, musicBus;
  function setupBus() {
    if (master || !ctx) return;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 20;
    comp.ratio.value = 2.4;
    comp.attack.value = 0.015;
    comp.release.value = 0.22;
    comp.connect(ctx.destination);
    master = ctx.createGain();
    master.gain.value = 1;
    master.connect(comp);

    // 给单声道 BGM 补轻微立体声空间感（右声道 11ms 柔和微延迟 + 温暖低通）
    musicBus = ctx.createGain();
    const merger = ctx.createChannelMerger(2);
    const delayR = ctx.createDelay(0.05);
    delayR.delayTime.value = 0.011;
    const warmR = ctx.createBiquadFilter();
    warmR.type = "lowpass";
    warmR.frequency.value = 3400;
    const wetR = ctx.createGain();
    wetR.gain.value = 0.28;
    const dryR = ctx.createGain();
    dryR.gain.value = 0.88;
    musicBus.connect(merger, 0, 0);
    musicBus.connect(dryR);
    dryR.connect(merger, 0, 1);
    musicBus.connect(delayR);
    delayR.connect(warmR);
    warmR.connect(wetR);
    wetR.connect(merger, 0, 1);
    merger.connect(master);
  }
  function load(name, loop) {
    const key = bank[name];
    if (!cache.has(name)) {
      const bytes = Uint8Array.from(atob(key), c => c.charCodeAt(0));
      const audio = new Promise((resolve, reject) => ctx.decodeAudioData(bytes.buffer, resolve, reject));
      cache.set(name, { audio, loop });
    }
    const entry = cache.get(name);
    cache.delete(name);
    cache.set(name, entry);
    if (loop) {
      const tracks = [...cache].filter(([, v]) => v.loop);
      if (tracks.length > 5) cache.delete(tracks[0][0]);
    }
    return entry.audio;
  }
  return {
    unlock() {
      try {
        if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
        setupBus();
        if (ctx.state !== "running") ctx.resume().catch(() => {});
      } catch {}
    },
    start(name, loop, volume, ended) {
      if (!ctx || !bank[name] || failed.has(name)) return;
      setupBus();
      let source, gain, stopped = false;
      function cleanup() {
        if (!source) return;
        const s = source, g = gain;
        source = gain = null;
        s.onended = null;
        try { s.stop(); } catch {}
        try { s.disconnect(); g.disconnect(); } catch {}
      }
      function stop() {
        if (stopped) return;
        stopped = true;
        if (source && gain && ctx.state === "running") {
          const s = source, g = gain;
          source = gain = null;
          s.onended = null;
          const now = ctx.currentTime;
          try {
            g.gain.cancelScheduledValues(now);
            g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), now);
            g.gain.linearRampToValueAtTime(0, now + 0.045);
            s.stop(now + 0.055);
          } catch {
            try { s.stop(); } catch {}
          }
          setTimeout(() => { try { s.disconnect(); g.disconnect(); } catch {} }, 80);
        } else {
          cleanup();
        }
      }
      load(name, loop).then(buffer => {
        if (stopped) return;
        source = ctx.createBufferSource();
        gain = ctx.createGain();
        source.buffer = buffer;
        source.loop = loop;
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(loop ? 0.0001 : volume, now);
        if (loop && volume > 0) gain.gain.setTargetAtTime(volume, now, 0.04);
        source.connect(gain);
        gain.connect(loop && typeof shopTracks === "object" && shopTracks[name] && musicBus ? musicBus : master || ctx.destination);
        source.onended = () => { stopped = true; cleanup(); ended(); };
        source.start();
      }).catch(() => {
        failed.add(name);
        cleanup();
        stopped = true;
        ended();
      });
      return {
        gain(value) {
          volume = value;
          if (gain && !stopped) gain.gain.setTargetAtTime(value, ctx.currentTime, .04);
        },
        stop,
      };
    },
  };
}
// DEMO_STORAGE_START
function Ye(t = 0) {
  try {
    return localStorage.getItem("street-v10-" + t) || "";
  } catch {
    return "";
  }
}
function $e(t, n) {
  try {
    localStorage.setItem("street-v10-" + t, n);
    if (document.title.startsWith("存档不可用")) document.title = origTitle;
  } catch (e) {
    throw ((document.title = "存档不可用 \xB7 开店模拟器"), e);
  }
}
// DEMO_STORAGE_END
{
  let o = function (a) {
      let c = M5.getBoundingClientRect();
      return [((a.clientX - c.left) * 432) / Math.max(1, c.width), ((a.clientY - c.top) * t.H) / Math.max(1, c.height)];
    },
    r = function () {
      s();
      let a = M5.getBoundingClientRect();
      if (!a.width || !a.height) return;
      if (
        ((t.H = Math.max(700, Math.round((a.height * 432) / a.width))),
        (M5.height = t.H * 2),
        t.busy || t.opening.active || t.drawer.active || t.overlay || t.panel || t.walk.active)
      ) {
        t.draw(0);
        return;
      }
      if (t.card) t.locate(t.lot);
      else if (t.z > 0.43) t.pan(0, 0);
      else t.overview();
      t.draw(0);
    },
    l = function () {
      let a = t.busy;
      (t.frame(), a && !t.busy && (n.clear(), (i = performance.now())), requestAnimationFrame(l));
    };
  let t = new Play(qo, (a) => $e(0, a), "", undefined, !0);
  // DEMO_BOOT_START
  ((t.read = Ye), (t.write = $e), t.opening.home(Ye()));
  // DEMO_BOOT_END
  const audio = t.attachAudio(browserPlayer());
  audio.hide(document.hidden);
  document.addEventListener("visibilitychange", () => audio.hide(document.hidden));
  window.addEventListener("pagehide", () => audio.hide(true));
  window.addEventListener("pageshow", () => audio.hide(document.hidden));
  let n = new Map(),
    e = 0,
    i = 0;
  ((M5.onpointerdown = (a) => {
    if (t.busy || a.timeStamp < i) return;
    audio.unlock();
    M5.setPointerCapture(a.pointerId);
    let [c, h] = o(a);
    (n.size ? t.pressEnd() : t.pressStart(c, h) || t.calc.down(c, h),
      n.set(a.pointerId, [c, h]),
      (e = n.size > 1 ? 99 : 0));
  }),
    (M5.onpointermove = (a) => {
      let c = n.get(a.pointerId);
      if (!c || t.busy) return;
      let [h, f] = o(a),
        d = h - c[0],
        u = f - c[1];
      if (((e += Math.hypot(d, u)), n.size === 2)) {
        let [p, g] = [...n.values()].find((m) => m !== c);
        t.zoom(
          (t.z * Math.hypot(h - p, f - g)) / Math.max(1, Math.hypot(c[0] - p, c[1] - g)),
          (h + p) / 2,
          (f + g) / 2,
        );
      } else !t.pressMove(h, f) && e > 5 && t.pan(d, u);
      n.set(a.pointerId, [h, f]);
    }),
    (M5.onpointerup = (a) => {
      audio.unlock();
      t.calc.drag = !1;
      if (n.delete(a.pointerId) && !t.pressEnd() && e <= 5) {
        let [c, h] = o(a);
        t.tap(c, h);
      }
    }),
    (M5.onpointercancel = M5.onlostpointercapture =
      (a) => {
        t.calc.drag = !1;
        n.delete(a.pointerId) && t.pressEnd();
      }));
  let s = () => {
    ((t.calc.drag = !1), n.clear(), t.pressEnd());
  };
  (window.addEventListener("blur", s),
    document.addEventListener("visibilitychange", s),
    (M5.onwheel = (a) => {
      if ((a.preventDefault(), t.busy || t.opening.active)) return;
      let [c, h] = o(a);
      if ((t.pressEnd() && (e = 99), t.planZoom && !t.calc.open && !t.drawer.active))
        return t.planZoom(Math.exp(-0.0015 * a.deltaY), c, h);
      let f = (-a.deltaY * (a.deltaMode === 1 ? 16 : 1) * t.H) / Math.max(1, M5.getBoundingClientRect().height);
      t.calc.open ||
        t.drawer.scroll(f) ||
        t.scrollHook?.(0, f) ||
        t.panel ||
        t.overlay ||
        t.zoom(t.z * Math.exp(-0.0015 * a.deltaY), c, h);
    }),
    window.addEventListener("keydown", (a) => {
      audio.unlock();
      if (t.busy) return;
      if (a.key === "Escape" && t.drawer.active && !t.drawer.locked && !t.calc.open && a.target === document.body) {
        t.drawer.dismiss();
        return;
      }
      if (
        !t.calc.open ||
        a.ctrlKey ||
        a.altKey ||
        a.metaKey ||
        a.target instanceof HTMLTextAreaElement ||
        a.target instanceof HTMLInputElement
      )
        return;
      let c = {
          Enter: "=",
          Escape: "收起",
          Backspace: "\u232B",
          "*": "\xD7",
          "/": "\xF7",
          "-": "\u2212",
          Delete: "AC",
        },
        h = c[a.key] ?? a.key;
      (!c[a.key] && !/^[0-9.%+=]$/.test(h)) || (a.preventDefault(), t.calc.key(h), (t.dirty = !0));
    }),
    r(),
    window.addEventListener("resize", r),
    l());
}

