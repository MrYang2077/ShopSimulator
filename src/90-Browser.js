var M5 = document.querySelector("canvas"),
  qo = M5.getContext("2d"),
  Ke,
  origTitle = document.title;
function Uo() {
  try {
    let t = Ke || (Ke = new AudioContext());
    if (t.state === "suspended") t.resume?.().catch?.(() => {});
    let n = t.createOscillator(),
      e = t.createGain();
    ((n.frequency.value = 560),
      (e.gain.value = 0.04),
      e.gain.exponentialRampToValueAtTime(1e-4, t.currentTime + 0.09),
      n.connect(e),
      e.connect(t.destination),
      n.start(),
      n.stop(t.currentTime + 0.1));
  } catch {}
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
  let t = new Play(qo, (a) => $e(0, a), "", Uo, !0);
  // DEMO_BOOT_START
  ((t.read = Ye), (t.write = $e), t.opening.home(Ye()));
  // DEMO_BOOT_END
  let n = new Map(),
    e = 0,
    i = 0;
  ((M5.onpointerdown = (a) => {
    typeof BGM !== "undefined" && BGM.unlock();
    if (t.busy || a.timeStamp < i) return;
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
    document.addEventListener("visibilitychange", () => {
      s();
      typeof BGM !== "undefined" && BGM.setHidden(document.hidden);
    }),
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
      typeof BGM !== "undefined" && BGM.unlock();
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

