var FlowChart = class {
  constructor(n) {
    this.ui = n;
    this.bin = -1;
    this.top = 0;
    this.bottom = 0;
  }
  viewport(n, e) {
    ((this.top = n), (this.bottom = e));
  }
  bars(n, e, o = !1) {
    let i = this.ui,
      s = i.p,
      r = Math.max(...n.map((x) => x.total)),
      l = Math.pow(10, Math.max(0, Math.floor(Math.log10(r / 2 || 1)))),
      a = Math.ceil(r / 2 / l) * l,
      c = r <= 1 ? 1 : a * 2,
      h = o ? 42 : 64,
      f = o ? 72 : 65,
      d = o ? 390 : 399,
      u = (d - f) / n.length,
      p = o ? Q1 : D,
      g = this.focus?.rows === n ? this.focus.i : -1;
    for (let x of c === 1 ? [0, 1] : [0, a, c]) {
      let v = e - (x * h) / c;
      (i.text(String(x), f - 6, v, 11, q, "right", !1),
        i.box(f, v, d - f, 1, 0, o ? "#b8d5d2" : "#e8d8bf"));
    }
    n.forEach((x, v) => {
      let w = f + u * (v + 0.5),
        k = Math.min(40, u * 0.68),
        M = x.total ? Math.max(1, (h * x.total) / c) : 0,
        P = v === g,
        T = (g < 0 ? r && r === x.total : P) ? r1 : p;
      (P && i.box(w - u / 2, e - h - 6, u, h + 8, 3, "#f5ba5655"),
        M && i.box(w - k / 2, e - M, k, M, Math.min(M / 2, k / 2, 4), T),
        u >= 36 && i.text(String(x.total), w, e - M - 10, 12, T, "center"),
        v % Math.ceil(n.length / 6) ||
          i.text(f1(x.at), Math.min(w, d - 10), e + 14, 11, q, "center", !1));
    });
    let m = i.y + e - h - 16,
      b = i.y + e + 22,
      y = s.onPress;
    s.onPress = (x, v) => {
      let tr = this.focus && this.tipRect;
      if (tr && x >= tr[0] && x <= tr[0] + tr[2] && v >= tr[1] && v <= tr[1] + tr[3]) {
        this.focus = void 0;
        this.tipRect = void 0;
        s.dirty = !0;
        return () => {};
      }
      if (x < f || x > d || v < Math.max(m, this.top) || v > Math.min(b, this.bottom)) {
        if (this.focus) {
          this.focus = void 0;
          this.tipRect = void 0;
          s.dirty = !0;
        }
        return y?.(x, v);
      }
      let moved = !1,
        startX = x,
        prevI = this.focus?.rows === n ? this.focus.i : -1,
        curI = -1,
        w = (k) => {
          if (Math.abs(k - startX) > 4) moved = !0;
          curI = Math.max(0, Math.min(n.length - 1, Math.floor((k - f) / u)));
          this.focus = { rows: n, i: curI, y: m };
        };
      return (
        w(x),
        (s.onRelease = () => {
          if (moved || curI === prevI) {
            this.focus = void 0;
            this.tipRect = void 0;
            s.dirty = !0;
          }
        }),
        w
      );
    };
  }
  peek() {
    if (!this.focus) {
      this.tipRect = void 0;
      return;
    }
    let { rows: n, i: e, y: o } = this.focus,
      i = n[e],
      s = this.ui,
      r = [
        "男 " +
          i.male +
          "  女 " +
          i.female +
          "   \xB7   未成年 " +
          i.child +
          "  成年 " +
          i.adult +
          "  长者 " +
          i.senior,
        i.enter != null ? "进站 " + i.enter + " \xB7 出站 " + i.exit + " \xB7 路过 " + i.pass : "",
        i.activity ? "活动客 " + i.activity + " \xB7 常态客 " + (i.total - i.activity) : "",
        N4([i]),
      ].filter(Boolean),
      l = 47 + r.length * 22,
      a = (o >= l + 12 ? o - l - 7 : Math.min(this.bottom - l - 5, o + 113)) - s.y;
    this.tipRect = [29, a + s.y, 374, l];
    (s.box(29, a + 3, 374, l, 14, "#462f2950"),
      s.box(29, a, 374, l, 14, U1, "#ffd896"),
      s.text(J8(i), 45, a + 22, 16, "white"),
      s.text("经过 " + i.total + " 人次", 365, a + 22, 15, "#ffdd94", "right"),
      s.text("\xD7", 387, a + 22, 18, "#ffd896", "center"),
      r.forEach((c, h) => s.text(c, 45, a + 47 + h * 22, 13, "#fff5de", "left", !1, 345)));
  }
  directionCard(n, e, o) {
    let i = this.ui,
      s = i.p,
      r = this.focus?.rows === n ? this.focus.i : this.bin,
      l = n[r],
      a = l ? f0([l]) : e,
      c = (d) => {
        ((this.bin = d), (s.dirty = !0));
      },
      h = () =>
        s.popup(
          "选择方向时段",
          "同一人次分别计入来向和去向。",
          ["全部时段", () => c(-1)],
          ...n.map((d, u) => [J8(d) + " \xB7 " + d.total + " 人次", () => c(u)]),
        );
    (i.box(15, o, 402, 282, 16),
      i.text("客流方向", 30, o + 29, 16),
      i.button(106, o + 11, 60, 35, "汇总", () => c(-1), l ? l1 : D, l ? D : "white", 14),
      i.button(175, o + 11, 39, 35, "\u2039", () => c(r <= 0 ? n.length - 1 : r - 1), a5, Q1, 21),
      i.button(219, o + 11, 138, 35, l ? J8(l) + " \u25BE" : "选择时段 \u25BE", h, a5, Q1, 14),
      i.button(362, o + 11, 39, 35, "\u203A", () => c((r + 1) % n.length), a5, Q1, 21),
      i.text("从哪来", 30, o + 68, 14, D),
      i.text("人次", 216, o + 68, 12, q, "center", !1),
      i.text("往哪去", 402, o + 68, 14, Q1, "right"));
    let f = Math.max(...a.from, ...a.to, 1);
    (J4.forEach((d, u) => {
      let p = o + 92 + u * 21;
      (i.text(d, 216, p, 13, X, "center"),
        [a.from, a.to].forEach((g, m) => {
          let b = g[u],
            y = m ? Q1 : D,
            x = b ? Math.max(1, (110 * b) / f) : 0,
            v = b > 0 && b === Math.max(...g);
          (i.box(m ? 240 : 82, p - 4, 110, 8, 4, "#eee7d9"),
            x && i.box(m ? 240 : 192 - x, p - 4, x, 8, Math.min(4, x / 2), y),
            v && i.box(m ? 354 : 30, p - 9, 48, 18, 7, m ? a5 : l1),
            i.text(String(b), m ? 378 : 54, p, 13, b ? y : q, "center", v));
        }));
    }),
      i.text(
        "按前后约 35 米的步行路线判断，端点按出入口朝向估算。",
        216,
        o + 262,
        12,
        q,
        "center",
        !1,
      ));
  }
};

