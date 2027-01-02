var RoomView = class {
  constructor(n, e, o, i) {
    this.c = n;
    this.detail = o;
    ((this.t = xe(e)),
      (this.edge = Math.min(5.4, Math.max(2.35, 0.96 / i))),
      (this.fine = Math.min(2.7, Math.max(1.25, 0.59 / i))));
  }
  paint(n, e, o) {
    let i = this.c;
    (n && ((i.fillStyle = n), i.fill()),
      e && o && ((i.strokeStyle = e), (i.lineWidth = o), i.stroke()));
  }
  box(n, e, o, i, s, r = 0, l = "", a = this.fine) {
    let c = this.c;
    if (((r = Math.min(r, o / 2, i / 2)), !r && !l)) {
      ((c.fillStyle = s), c.fillRect(n, e, o, i));
      return;
    }
    (c.beginPath(),
      c.moveTo(n + r, e),
      c.lineTo(n + o - r, e),
      c.quadraticCurveTo(n + o, e, n + o, e + r),
      c.lineTo(n + o, e + i - r),
      c.quadraticCurveTo(n + o, e + i, n + o - r, e + i),
      c.lineTo(n + r, e + i),
      c.quadraticCurveTo(n, e + i, n, e + i - r),
      c.lineTo(n, e + r),
      c.quadraticCurveTo(n, e, n + r, e),
      c.closePath(),
      this.paint(s, l, a));
  }
  dot(n, e, o, i, s = "", r = this.fine) {
    (this.c.beginPath(), this.c.arc(n, e, o, 0, w5), this.paint(i, s, r));
  }
  stroke(n, e, ...o) {
    let i = this.c;
    (i.beginPath(), i.moveTo(o[0], o[1]));
    for (let s = 2; s < o.length; s += 2) i.lineTo(o[s], o[s + 1]);
    this.paint("", n, e);
  }
  poly(n, ...e) {
    let o = this.c;
    (o.beginPath(), o.moveTo(e[0], e[1]));
    for (let i = 2; i < e.length; i += 2) o.lineTo(e[i], e[i + 1]);
    (o.closePath(), this.paint(n, "", 0));
  }
  ring(n, e, o, i, s, r, l) {
    let a = this.c;
    (a.beginPath(), a.arc(n, e, o, i, s), this.paint("", r, l));
  }
  wood(n, e, o, i, s = 5) {
    let r = this.t;
    if (
      (this.box(n + 1, e + 4, o, i, d3, s),
      this.box(n, e, o, i, r.edge, s, p1, this.edge),
      this.box(n + 1.6, e + 1.4, o - 3.2, i - 7, r.wood, s - 1),
      this.stroke(r.shine, 2, n + s, e + 3, n + o - s, e + 3),
      this.detail)
    )
      for (let l = 1; l <= 3; l++) {
        let a = n + o * (l % 2 ? 0.11 : 0.46),
          c = e + ((i - 6) * l) / 4;
        this.stroke(r.grain, 1.15, a, c, a + o * 0.1, c - 1, a + o * 0.35, c);
      }
  }
  steel(n, e, o, i, s = z2) {
    (this.box(n + 1, e + 4, o, i, d3, 5),
      this.box(n, e, o, i, B2, 6, T1, this.edge),
      this.box(n + 2, e + 2, o - 4, i - 8, s, 4),
      this.stroke(f2, 2.1, n + 3, e + i - 10, n + 3, e + 4, n + o - 7, e + 4),
      this.detail &&
        (this.poly(
          "#ffffff42",
          n + o * 0.6,
          e + 5,
          n + o * 0.78,
          e + 5,
          n + o * 0.48,
          e + i - 8,
          n + o * 0.3,
          e + i - 8,
        ),
        this.stroke(T1, 1.5, n + 4, e + i - 6, n + o - 4, e + i - 6)));
  }
  cup(n, e, o, i = a0) {
    (this.dot(n + o * 0.88, e, o * 0.46, F1, p1, 1.2),
      this.dot(n + 1, e + 2, o + 1, d3),
      this.dot(n, e, o, F1, p1, 1.45),
      this.dot(n, e, o * 0.71, i),
      this.detail && this.ring(n, e, o * 0.47, 3.6, 5.3, "#fff3c6", 1.35));
  }
  plate(n, e, o, i, s = 0) {
    if (
      (this.dot(n + 1, e + 1.7, o + 1.3, d3),
      this.dot(n, e, o, F1, p1, 1.45),
      this.dot(n, e, o * 0.79, "#d9a86d"),
      this.dot(n, e, o * 0.69, i),
      s === 0)
    )
      (this.dot(n - o * 0.22, e + o * 0.1, o * 0.44, "#fffaec"),
        this.dot(n + o * 0.27, e - o * 0.17, o * 0.31, R2),
        this.dot(n + o * 0.35, e + o * 0.24, o * 0.21, M2),
        this.detail && this.dot(n - o * 0.25, e + o * 0.13, o * 0.22, E5));
    else if (s === 1)
      for (let r = 0; r < 5; r++)
        this.dot(
          n + Math.cos((r * w5) / 5) * o * 0.4,
          e + Math.sin((r * w5) / 5) * o * 0.4,
          o * 0.2,
          [M2, T2, R2, j2, M2][r],
        );
    else
      (this.dot(n, e, o * 0.39, "#fff1ca"),
        this.dot(n, e, o * 0.26, T2),
        this.ring(n, e, o * 0.56, 0, 4.3, "#fff4cf", 1.4));
  }
  herb(n, e, o) {
    let i = this.c;
    (this.dot(n + 1, e + 3, o * 0.78, d3),
      this.dot(n, e, o * 0.74, T2, p1, this.fine),
      this.dot(n, e, o * 0.58, O2));
    for (let s = 0; s < 7; s++)
      (i.save(),
        i.translate(n, e),
        i.rotate((s * w5) / 7 + 0.28),
        i.scale(o / 24, o / 24),
        i.beginPath(),
        i.moveTo(0, 3),
        i.quadraticCurveTo(-14, -7, -2, -24),
        i.quadraticCurveTo(10, -16, 0, 3),
        i.closePath(),
        this.paint(s % 2 ? "#89b357" : "#53995c", "#2c6751", 2),
        this.detail && this.stroke("#d1de86", 1.5, -1, -6, -2, -18),
        i.restore());
    (this.dot(n, e, o * 0.24, m3), this.dot(n - o * 0.09, e - o * 0.07, o * 0.16, "#c7d867"));
  }
  chair(n, e, o, i, s = 0, r = !1, l = !1) {
    let { t: a, c } = this;
    if (
      (c.save(),
      c.translate(n + o * 0.5, e + i * 0.5),
      c.rotate(s),
      c.translate(-o * 0.5, -i * 0.5),
      this.box(1, 3, o, i, d3, 7),
      this.box(0, 0, o, i, l ? a.seat : a.edge, 7, p1, this.edge),
      this.box(3, 4, o - 6, i - 9, a.pad, 6, p1, this.fine * 0.8),
      this.box(3, 2, o - 6, i * 0.22, l ? a.seat : a.wood, 4, p1, this.fine),
      this.stroke("#ffeabbad", 1.75, 7, i * 0.39, o - 7, i * 0.39),
      r)
    ) {
      for (let h = 1; h < 3; h++) {
        let f = (o * h) / 3;
        (this.stroke(l ? a.seat : a.edge, 1.7, f, i * 0.31, f, i - 7),
          this.stroke("#fff5d26b", 1.1, f + 2, i * 0.36, f + 2, i - 9));
      }
      if (l) for (let h = 0; h < 3; h++) this.dot(((h + 0.5) * o) / 3, i * 0.63, 2.4, a.seat);
    } else
      this.detail &&
        (this.dot(o * 0.5, i * 0.6, 1.7, a.seat),
        this.stroke("#ffeabb70", 1.4, o * 0.18, i * 0.62, o * 0.29, i * 0.71));
    c.restore();
  }
  table(n, e, o, i, s) {
    this.wood(n, e, o, i, 5);
    let { c: r, t: l } = this;
    (r.save(), r.translate(n + o / 2, e + i / 2), s && r.rotate(Math.PI * 0.5));
    let a = s ? i : o,
      c = (s ? o : i) - 2;
    if ((r.scale(a / 72, c / 64), r.translate(-36, -32), s)) {
      r.scale(1, 64 / c);
      let h = (f, d, u) => {
        (this.box(f - 14, d - 18, 28, 37, "#fff3d5b0", 2),
          this.plate(f, d - 4, 11, u ? E5 : M2, u),
          this.cup(f + 4, d + 12, 4.5),
          this.detail &&
            (this.stroke(p1, 1.7, f - 11, d + 9, f - 4, d + 9),
            this.stroke(p1, 1.7, f - 11, d + 12, f - 4, d + 12)));
      };
      (this.box(2, c / 2 - 12, 67, 24, l.seat, 1),
        this.box(2, c / 2 - 10, 67, 1, l.shine),
        this.box(2, c / 2 + 10, 67, 1, l.shine),
        this.herb(36, c / 2, 10),
        h(18, 26, 0),
        h(53, 26, 1),
        h(18, c - 32, 1),
        h(53, c - 32, 0),
        r.restore());
      return;
    }
    (this.box(24, 2, 22, 56, l.seat, 1),
      this.box(26, 2, 1, 56, l.shine),
      this.box(43, 2, 1, 56, l.shine),
      this.box(6, 11, 19, 32, "#fff5d396", 2),
      this.box(47, 19, 19, 32, "#fff5d396", 2),
      this.plate(16, 24, 11, j2),
      this.plate(56, 38, 11, M2, 1),
      this.cup(16, 43, 5),
      this.cup(54, 18, 5),
      this.herb(35, 27, 8),
      this.detail &&
        (this.stroke(p1, 1.5, 6, 13, 6, 35),
        this.stroke(p1, 1.5, 9, 13, 9, 35),
        this.stroke(p1, 1.5, 62, 24, 62, 44),
        this.stroke(p1, 1.5, 65, 24, 65, 44),
        this.box(31, 40, 9, 7, F1, 1, p1, 1),
        this.stroke(T2, 1.4, 33, 43, 38, 43)),
      r.restore());
  }
  banquet() {
    let { t: n, c: e } = this;
    (this.dot(52, 54, 47, d3),
      this.dot(50, 50, 47, n.edge, p1, this.edge),
      this.dot(50, 48, 45, n.wood, p1, this.fine),
      this.dot(50, 48, 41, n.shine),
      this.dot(50, 48, 39, n.wood),
      this.dot(50, 48, 22, n.seat, p1, this.fine),
      this.dot(50, 48, 19, n.pad),
      this.plate(50, 48, 16, a0, 1));
    for (let o = 0; o < 4; o++)
      (e.save(),
        e.translate(50, 48),
        e.rotate((w5 * o) / 4),
        this.plate(0, -31, 9, F1, o % 2 ? 0 : 2),
        this.cup(15, -27, 4.8),
        this.detail &&
          (this.stroke(p1, 1.6, -13, -38, -13, -22), this.stroke(p1, 1.6, -10, -38, -10, -22)),
        e.restore());
  }
};
function po(t, n) {
  let e = t.t;
  if (n === "counter") {
    (t.wood(3, 3, 132, 55, 7),
      t.herb(20, 22, 13),
      t.box(12, 38, 17, 11, F1, 1, p1),
      t.box(15, 41, 11, 3, e.seat),
      t.box(48, 15, 44, 34, T1, 5, h2, t.edge),
      t.box(51, 33, 29, 11, f2, 2, p1),
      t.box(54, 36, 23, 2, B2),
      t.box(54, 40, 23, 2, B2),
      t.box(84, 34, 4, 8, E5, 1),
      t.box(48, 9, 44, 22, T1, 3, h2, t.edge),
      t.box(52, 13, 36, 13, E3, 1),
      t.poly(f2, 55, 13, 65, 13, 56, 26, 52, 26, 52, 16),
      t.box(73, 16, 12, 3, h2),
      t.box(77, 21, 8, 2, h2),
      t.box(103, 14, 17, 22, e.seat, 3, p1),
      t.box(105, 16, 13, 14, F1, 1));
    for (let o = 0; o < 4; o++) t.box(107 + (o % 2) * 5, 18 + Math.floor(o / 2) * 5, 3, 3, p1);
    (t.box(106, 41, 20, 7, R2, 3, p1), t.dot(116, 43, 3, F1));
  } else if (isBareBar(n)) {
    const span = n === "barLong" ? 136 : 70;
    t.wood(1, 1, span, 62, 3);
    t.box(3, 3, span - 4, 54, "#ffe5bc", 2, e.shine);
    t.box(3, 57, span - 4, 5, e.seat, 1);
  } else if (n === "pass") {
    t.wood(3, 3, 132, 55, 7);
    for (let o = 0; o < 2; o++) {
      let i = 10 + o * 55;
      (t.box(i, 10, 51, 37, e.seat, 4, p1, t.edge),
        t.box(i + 3, 13, 45, 31, e.pad, 3),
        t.plate(i + 17, 27, 13, o ? E5 : a0, o),
        t.cup(i + 38, 23, 6.6, o ? M2 : a0),
        t.detail &&
          (t.stroke(p1, 1.5, i + 33, 34, i + 45, 34), t.stroke(p1, 1.5, i + 33, 37, i + 45, 37)));
    }
    (t.dot(126, 33, 6, E5, p1), t.dot(126, 33, 2, F1));
  } else if (n === "prep") {
    (t.steel(3, 3, 103, 57), t.box(13, 10, 55, 39, "#ebb066", 4, O2, t.edge), t.dot(19, 30, 2.5, O2));
    for (let o = 0; o < 3; o++)
      (t.dot(30 + o * 8, 21, 6, M2, m3), t.dot(31 + o * 8, 21, 2, "#d9e58e"));
    (t.dot(55, 22, 7, R2, p1),
      t.dot(53, 19, 2, U0),
      t.box(30, 34, 23, 9, f2, 1, T1, 1.2),
      t.box(51, 37, 18, 6, p1, 2),
      t.dot(64, 40, 1.3, z2),
      t.dot(86, 27, 14, F1, T1, t.edge),
      t.dot(86, 27, 11, B2));
    for (let o = 0; o < 5; o++)
      t.dot(86 + 6 * Math.sin(o * 2), 27 + 6 * Math.cos(o * 2), 4, [M2, T2, E5, M2, M2][o]);
  } else if (n === "sink") {
    t.steel(3, 3, 103, 57);
    for (let o of [10, 57])
      (t.box(o, 12, 42, 37, B2, 6, T1, t.edge),
        t.box(o + 3, 16, 36, 30, "#83b8bc", 5),
        t.box(o + 7, 21, 30, 24, "#a9dadd", 4),
        t.dot(o + 21, 32, 5, z2, T1),
        t.dot(o + 21, 32, 2, T1),
        t.stroke(f2, t.fine, o + 6, 19, o + 6, 39, o + 12, 41));
    (t.dot(55, 12, 5, f2, T1),
      t.stroke(T1, 7, 55, 12, 55, 26, 44, 26),
      t.stroke(f2, 3.8, 55, 12, 55, 25, 44, 25),
      t.dot(44, 9, 2.7, R2),
      t.dot(65, 9, 2.7, L3));
  } else if (n === "fridge") {
    t.steel(3, 3, 100, 61, "#d4e5dc");
    for (let o of [9, 55])
      (t.box(o, 10, 42, 42, z2, 4, T1, t.edge),
        t.box(o + 3, 13, 36, 34, f2, 3),
        t.poly("#c4d9d6", o + 4, 40, o + 31, 14, o + 38, 14, o + 38, 20, o + 12, 46, o + 4, 46),
        t.box(o + 8, 46, 26, 7, T1, 3),
        t.box(o + 10, 46, 22, 3, B2, 1.5));
    if (
      (t.box(14, 16, 19, 8, h2, 2),
      t.box(18, 19, 8, 2, "#87e4cb"),
      t.dot(30, 20, 1.6, R2),
      t.box(64, 19, 14, 17, j2, 1, O2),
      t.dot(70, 19, 2.5, R2),
      t.detail)
    )
      for (let o = 0; o < 3; o++) t.box(66, 24 + 4 * o, 9, 1, O2);
  } else if (n === "rack") {
    t.wood(3, 3, 126, 51);
    for (let o = 0; o < 3; o++) {
      let i = 10 + o * 39;
      (t.box(i, 8, 36, 35, O2, 3, p1), t.box(i + 2, 10, 32, 29, [R2, m3, "#c37d3c"][o]));
      for (let s = 0; s < 6; s++) {
        let r = i + 8 + (s % 3) * 10,
          l = 17 + Math.floor(s / 3) * 13;
        (t.dot(r, l, 6, [T2, M2, E5][o], p1, 1.1),
          t.detail && t.dot(r - 1, l - 2, 2.4, [U0, "#b9d587", F1][o]));
      }
      t.box(i + 10, 40, 16, 7, F1, 1, O2);
    }
  }
}
function bo(t, n) {
  let e = t.t;
  switch (n) {
    case "chair":
      t.chair(4, 4, 43, 41);
      break;
    case "bench":
    case "booth":
      t.chair(3, 3, 133, 47, 0, !0, n === "booth");
      break;
    case "stool":
      (t.dot(27, 29, 22, d3),
        t.dot(26, 25, 22, e.edge, p1, t.edge),
        t.dot(26, 23, 20, e.wood, p1, t.fine),
        t.dot(26, 23, 16, e.seat),
        t.dot(26, 22, 14, e.pad),
        t.ring(26, 22, 11, 3.3, 5.3, e.shine, 2.6),
        t.dot(26, 22, 2, e.seat));
      break;
    case "plant":
      t.herb(29, 29, 27);
      break;
    case "lamp":
      (t.dot(29, 31, 24, d3), t.dot(28, 28, 24, O2, p1, t.edge), t.dot(28, 26, 22, j2, p1));
      for (let o = 0; o < 12; o++)
        t.stroke(
          "#e09c4f",
          1.5,
          28,
          26,
          28 + 21 * Math.cos((w5 * o) / 12),
          26 + 21 * Math.sin((w5 * o) / 12),
        );
      (t.dot(28, 26, 13, F1, O2, t.fine), t.dot(28, 26, 8, "#fffef3"));
      break;
    case "mat":
      (t.box(3, 3, 102, 51, e.seat, 4, p1, t.edge), t.box(8, 8, 92, 41, e.pad, 2, e.shine, 2));
      for (let o = 0; o < 3; o++) {
        let i = 27 + o * 27;
        (t.poly(e.seat, i - 13, 29, i, 15, i + 13, 29, i, 43),
          t.poly(e.shine, i - 5, 29, i, 24, i + 5, 29, i, 34));
      }
      break;
    case "bin":
      (t.box(3, 4, 47, 46, T1, 9, p1, t.edge),
        t.box(6, 6, 41, 39, m3, 6, p1),
        t.box(8, 8, 37, 32, "#82b799", 6),
        t.box(15, 18, 23, 8, "#245651", 4),
        t.stroke("#bee6b3", 2, 12, 12, 40, 12),
        t.box(16, 43, 22, 6, z2, 3, T1));
      break;
    case "water":
      (t.box(3, 4, 50, 37, E3, 5, L3, t.edge),
        t.box(8, 11, 40, 12, f2, 4, L3, t.edge),
        t.box(20, 18, 12, 21, z2, 3, T1),
        t.dot(26, 18, 11, L3, T1, t.edge),
        t.dot(26, 18, 8, f2),
        t.stroke(L3, 3, 23, 22, 29, 14));
      break;
    case "power":
      (t.box(3, 3, 50, 39, z2, 5, T1, t.edge),
        t.box(7, 7, 42, 29, f2, 3, B2),
        t.poly(j2, 27, 7, 13, 32, 41, 32),
        t.poly(p1, 30, 11, 20, 23, 27, 23, 25, 30, 35, 18, 28, 19),
        t.dot(44, 12, 2, R2),
        t.dot(44, 20, 2, m3));
      break;
  }
}
function go(t, n, e, o) {
  let i = t.t,
    s = Math.min(1, e * 0.025, o * 0.09),
    r = Math.max(0.7, Math.min(1.8, o * 0.16));
  if (n === "door") {
    t.box(0, o * 0.22, e, o * 0.56, "#fdf5ca", 0, i.edge, r);
    for (let l of [0, e * 0.86]) t.box(l, 0, e * 0.14, o, i.edge, s, p1, r);
    t.stroke(i.wood, r, e * 0.22, o * 0.5, e * 0.78, o * 0.5);
    return;
  }
  if (n === "screen") {
    t.box(s, s, e - 2 * s, o - 2 * s, i.edge, s, p1, r);
    let l = Math.max(3, Math.round(e / o));
    for (let a = 0; a < l; a++)
      t.box(((a + 0.13) * e) / l, o * 0.23, (e / l) * 0.74, o * 0.54, i.shine, s);
  } else
    (t.box(0, o * 0.18, e, o, "#79503955", s),
      t.box(0, 0, e, o, i.edge, 0, p1, r),
      t.box(0, o * 0.12, e, o * 0.56, i.shine),
      t.box(0, o * 0.44, e, o * 0.18, i.wood));
}
function xo(t, n) {
  let e = /保温|醒发/.test(n),
    o = /烤箱|披萨|烤饼/.test(n),
    i = 50,
    s = 31;
  if (/冷冻柜|保鲜柜|冷藏柜|冷柜|冷藏台|制冰机/.test(n)) {
    let r = /冷冻|制冰/.test(n),
      l = /冷藏/.test(n),
      a = r ? "#8dbbd8" : l ? "#88c8be" : "#9ccfa0",
      c = n === "制冰机" ? 1 : n === "冷藏台" ? 3 : 2,
      h = 86 / c;
    for (let f = 0; f < c; f++) {
      let d = 7 + f * h;
      (t.box(d, 9, h - 2, 42, a, 4, T1, t.edge), t.box(d + 3, 13, h - 8, 32, "#e0f5ee", 2));
      for (let u = 0; u < 4; u++) {
        let p = d + 5 + (u % 2) * (h / 2 - 5),
          g = 15 + 15 * Math.floor(u / 2);
        (t.box(
          p,
          g,
          h * 0.5 - 7,
          12,
          r
            ? E3
            : l
              ? ["#77aa61", U0, "#c4d683", "#eaa578"][u]
              : ["#ffcb96", "#eaa279", M2, "#eabe93"][u],
          2,
        ),
          t.detail && t.stroke(f2, 1.7, p + 2, g + 2, p + h * 0.5 - 11, g + 2));
      }
      (t.poly("#ffffff80", d + 4, 33, d + h * 0.65, 11, d + h * 0.84, 11, d + 7, 45, d + 4, 45),
        t.box(d + h * 0.25, 46, h * 0.48, 5, T1, 2));
    }
    n === "冷柜" && t.box(60, 14, 20, 12, F1, 2, L3);
  } else if (/保温柜|蒸柜|蒸饭柜|肠粉机|醒发箱|烤箱|披萨炉|烤饼炉/.test(n)) {
    if ((t.box(10, 9, 80, 43, o ? a0 : e ? "#ab733a" : T1, 4, h2, t.edge), n === "披萨炉")) {
      (t.dot(50, 30, 18, j2, p1, t.edge), t.dot(50, 30, 14, "#ec9b4b"));
      for (let r = 0; r < 7; r++)
        t.dot(50 + 10 * Math.cos(r), 30 + 10 * Math.sin(r), 3.3, r % 3 ? R2 : m3);
    } else {
      let r = /蒸柜|肠粉|醒发/.test(n) ? 3 : 2;
      for (let l = 0; l < r; l++) {
        let a = 12 + l * (37 / r),
          c = 32 / r - 1;
        if ((t.box(15, a, 70, c, o ? T2 : e ? j2 : z2, 2, p1, 1.3), /保温柜|烤箱|蒸饭|醒发/.test(n)))
          for (let h = 0; h < 4; h++)
            t.box(18 + h * 17, a + 2, 13, c - 4, o ? j2 : e ? "#f3b360" : F1, 4);
        else
          n === "肠粉机"
            ? (t.box(18, a + 1, 48, c - 2, F1, 2, B2, 0.8),
              t.box(69, a + 1, 12, c - 2, T2, 1.5, p1, 1))
            : t.box(40, a + c * 0.3, 20, c * 0.4, h2, 1.8);
      }
    }
    t.stroke(z2, 4, 28, 50, 72, 50);
  } else if (/煮面炉|烫粉炉|煮粉炉|煮饺炉|煮烫炉|炸炉|低温机|保温台/.test(n)) {
    let r = /煮烫/.test(n) ? T2 : /煮饺/.test(n) ? F1 : /低温/.test(n) ? E3 : j2,
      l = /煮面炉|保温台|煮烫|煮粉/.test(n) ? 3 : 2,
      a = /炸炉|低温/.test(n) ? 1 : 2;
    t.box(9, 8, 82, 44, T1, 5, h2, t.edge);
    for (let c = 0; c < a; c++)
      for (let h = 0; h < l; h++) {
        let f = 12 + (76 / l) * h,
          d = 11 + (40 / a) * c,
          u = 76 / l - 2,
          p = 40 / a - 3,
          g = e ? [M2, j2, T2, T2, R2, M2][c * 3 + h] : r;
        if (/炸炉|低温|保温|饺/.test(n))
          if ((t.box(f, d, u, p, z2, 4, T1), t.box(f + 3, d + 3, u - 6, p - 6, g, 3), a === 1)) {
            for (let m = 0; m < 3; m++)
              t.stroke(f2, 2, f + 9 + m * 8, d + 6, f + 9 + m * 8, d + p - 6);
            t.box(f + u / 2 - 2, d + p - 5, 5, 12, n === "炸炉" ? R2 : m3, 2, p1);
          } else if (n === "煮饺炉")
            for (let m = 0; m < 3; m++) t.dot(f + 8 + m * 9, d + p * 0.5, 3.4, F1, O2, 0.9);
          else t.dot(f + u * 0.5, d + p * 0.55, 3, F1);
        else
          (t.dot(f + u / 2, d + 8, 9.2, z2, h2),
            t.dot(f + u / 2, d + 8, 6.4, g, O2, 1.1),
            t.stroke(
              n === "煮粉炉" ? m3 : n === "烫粉炉" ? T2 : T1,
              3,
              f + u / 2 + 4,
              d + 12,
              f + u / 2 + 10,
              d + 18,
            ),
            t.detail && t.ring(f + u / 2, d + 8, 4, 0.2, 4.5, F1, 1.4));
      }
  } else if (/双眼灶|电磁炉|桌面炉|排烟罩/.test(n)) {
    let r = n === "双眼灶" || n === "排烟罩" ? 2 : 1;
    n === "桌面炉" &&
      (t.box(14, 12, 72, 39, "#b4472f", 3, p1, t.edge),
      t.box(73, 18, 9, 25, R2, 3, p1, t.fine),
      t.dot(77, 22, 2.8, E5));
    for (let l = 0; l < r; l++) {
      let a = r === 1 ? 50 : 29 + l * 42;
      if ((t.dot(a, s, 20, T1, h2, t.edge), t.dot(a, s, 16, h2, B2), n === "排烟罩"))
        for (let c = 0; c < 6; c++) {
          let h = (c * w5) / 6;
          t.stroke(
            z2,
            5,
            a + 3 * Math.cos(h),
            s + 3 * Math.sin(h),
            a + 12 * Math.cos(h + 0.5),
            s + 12 * Math.sin(h + 0.5),
          );
        }
      else if ((t.dot(a, s, 11, "", n === "电磁炉" ? R2 : E3, 1.9), n !== "电磁炉"))
        for (let c = 0; c < 4; c++)
          t.stroke(
            T1,
            3,
            a + 7 * Math.cos((c * w5) / 4),
            s + 7 * Math.sin((c * w5) / 4),
            a + 18 * Math.cos((c * w5) / 4),
            s + 18 * Math.sin((c * w5) / 4),
          );
      t.dot(a, s, 5, n === "桌面炉" ? R2 : B2);
    }
  } else if (/扒炉|排烟烤炉|热压机/.test(n)) {
    t.box(10, 8, 80, 44, h2, 4, T1, t.edge);
    for (let r = 0; r < 9; r++) t.box(15 + 8 * r, 11, 3, 38, n === "排烟烤炉" ? "#c58466" : B2, 1);
    if (n === "热压机") (t.box(32, 11, 36, 36, j2, 4, O2, t.edge), t.stroke(O2, 2, 34, 13, 66, 45));
    else if (n === "扒炉")
      for (let r = 0; r < 2; r++)
        (t.dot(32 + r * 30, 25 + r * 7, 13, F1, p1), t.dot(33 + r * 30, 23 + r * 7, 6, E5));
    else
      for (let r = 0; r < 3; r++) {
        t.stroke(j2, 2.2, 23, 18 + r * 11, 81, 18 + r * 11);
        for (let l = 0; l < 4; l++)
          t.box(29 + l * 11, 14 + r * 11, 10, 8, (r + l) % 3 ? T2 : M2, 3, p1, 1);
      }
  } else {
    let r = /煎饼|生煎|电饼|炒灶/.test(n);
    (t.stroke(h2, 7, 20, s, 80, s), t.dot(i, s, 22, T1, h2, t.edge), t.dot(i, s, 19, r ? h2 : z2));
    let l = {
      汤锅: j2,
      汤炉: "#df964c",
      粥炉: F1,
      卤锅: "#9e4c30",
      炖锅灶: a0,
      电煮桶: "#9c4a40",
      电炖锅: "#e8b373",
      电饭锅: F1,
      煎饼炉: j2,
      电饼铛: "#ebb166",
      生煎炉: h2,
      炒灶: T1,
      保温桶: f2,
    };
    if ((t.dot(i, s, 16, l[n] ?? F1), /电炖锅|电饭锅|保温桶/.test(n)))
      (t.ring(i, s, 13, 2.8, 5.5, f2, 2), t.box(41, 27, 18, 8, n === "电饭锅" ? T2 : T1, 4, h2));
    else if (n === "生煎炉") {
      for (let a = 0; a < 7; a++) t.dot(50 + 11 * Math.cos(a), 31 + 11 * Math.sin(a), 4.5, F1, O2, 1);
      t.dot(i, s, 5, j2, F1);
    } else if (n === "煎饼炉")
      (t.dot(i, s, 11, F1),
        t.dot(i, s, 6, E5),
        t.stroke(O2, 3.2, 55, 25, 76, 13),
        t.stroke(p1, 3.3, 51, 19, 58, 31));
    else if (n === "电饼铛") for (let a = 0; a < 3; a++) t.ring(i, s, 5 + a * 4, 1.7, 6.6, O2, 1.6);
    else {
      n === "炒灶" && t.stroke(p1, 5, 64, 42, 82, 52);
      for (let a = 0; a < 6; a++)
        t.dot(
          50 + 10 * Math.cos(a * 2.3),
          31 + 9 * Math.sin(a * 2.3),
          3,
          [F1, M2, T2, M2, F1, j2][a],
        );
      t.ring(i, s, 14, 3.2, 4.5, "#fff5daae", 2);
    }
  }
}
function yo(t, n) {
  if (n === "封口机") {
    t.box(15, 14, 71, 34, "#f6d7a8", 5, p1, t.edge);
    for (let e of [0, 1]) {
      let o = 27 + e * 46;
      (t.dot(o, 22, 14, R2, p1, t.edge), t.dot(o, 22, 9, F1), t.dot(o, 22, 4, T1));
    }
    (t.box(40, 17, 20, 23, R2, 4, p1), t.dot(50, 40, 13, p1, T1), t.dot(50, 40, 10, j2, F1, 2.5));
  } else if (n === "咖啡机" || n === "萃茶机" || n === "冷饮机") {
    let e = n === "咖啡机",
      o = n === "萃茶机";
    (t.box(12, 10, 76, 42, T1, 5, h2, t.edge), t.box(16, 33, 68, 15, B2, 2));
    for (let i = 0; i < 9; i++) t.box(21 + i * 7, 35, 2, 12, z2);
    (t.box(10, 9, 80, 21, e ? "#ad5e46" : o ? m3 : E3, 4, p1, t.edge),
      t.stroke("#fffcdbce", 2, 15, 12, 82, 12));
    for (let i = 0; i < 2; i++) {
      let s = 30 + i * 38;
      (t.box(s - 8, 14, 16, 13, e ? h2 : o ? M2 : i ? T2 : "#b66380", 4, p1),
        t.dot(s, 27, 5, z2, T1),
        t.dot(s, 27, 2, h2),
        t.cup(s, 41, 9, e ? "#6e412b" : o ? "#c4933d" : i ? T2 : U0));
    }
    (t.dot(50, 19, 6, f2, p1), t.stroke(T1, 1.5, 50, 21, 53, 16));
  } else if (n === "净水器" || n === "冰淇淋机") {
    let e = n === "冰淇淋机";
    t.box(12, 10, 76, 42, T1, 4, h2, t.edge);
    for (let o = 0; o < 3; o++) {
      let i = 18 + o * 22;
      (t.box(i, 12, 18, 34, e ? [F1, U0, "#af8062"][o] : E3, 7, f2),
        t.box(i + 3, 16, 3, 17, "#ffffffbe", 1.2),
        t.box(i + 4, 35, 10, 15, e ? T2 : L3, 2, T1));
    }
  } else if (n === "拌面台") {
    t.box(12, 10, 42, 41, "#d69b58", 3, p1, t.edge);
    for (let e = 0; e < 5; e++) t.ring(34, 29, 6 + e * 2, -0.7 + e * 0.1, 4.9, F1, 1.5);
    for (let e = 0; e < 3; e++) t.dot(72, 16 + e * 15, 7.5, [a0, M2, R2][e], F1, 1.7);
  } else if (n === "电子秤") {
    (t.box(12, 9, 51, 42, f2, 5, B2, t.edge),
      t.box(66, 12, 22, 16, h2, 3, T1),
      t.box(70, 18, 13, 5, M2, 1));
    for (let e = 0; e < 2; e++) for (let o = 0; o < 3; o++) t.dot(70 + 7 * o, 35 + e * 8, 3, T1);
    (t.dot(37, 30, 16, z2, B2), t.dot(37, 30, 12, f2));
  } else {
    let e = {
      榨汁机: T2,
      搅拌机: "#e4928d",
      磨豆机: "#704124",
      磨浆机: F1,
      和面机: "#f8d698",
      打蛋机: j2,
      开椰器: M2,
    };
    if (
      (t.box(10, 11, 80, 39, T1, 6, h2, t.edge),
      t.dot(36, 30, 21, f2, T1, t.edge),
      t.dot(36, 30, 17, e[n] ?? f2, B2),
      n === "磨豆机")
    )
      for (let o = 0; o < 7; o++) t.dot(36 + 12 * Math.cos(o), 30 + 11 * Math.sin(o), 3.8, O2, p1, 1);
    else
      (t.ring(36, 30, 12, 0.1, 4.1, "#fff6d4", 2.2),
        t.dot(36, 30, 5.7, n === "开椰器" ? F1 : z2, T1, 1.2));
    (t.box(65, 13, 20, 34, n === "和面机" || n === "打蛋机" ? T2 : z2, 5, p1),
      t.dot(75, 22, 5, h2),
      t.dot(75, 22, 3, E5),
      /打蛋|和面|开椰/.test(n)
        ? (t.box(31, 27, 49, 11, n === "打蛋机" ? F1 : U0, 4, p1, t.edge), t.dot(36, 32, 3, T1))
        : t.box(69, 32, 12, 8, L3, 2.5, T1));
  }
}
function vo(t, n) {
  (t.steel(3, 3, 94, 61),
    /萃茶|咖啡|封口|净水|冰淇淋|电子秤|开椰|打蛋|搅拌|榨汁|磨豆|磨浆|和面|拌面台|冷饮/.test(n)
      ? yo(t, n)
      : xo(t, n),
    t.box(11, 55, 23, 4, T1, 1.8),
    t.box(14, 56, 9, 2, "#8ceeb0"),
    t.dot(83, 57, 3.1, R2, T1),
    t.dot(72, 57, 3.1, f2, T1));
}
var wo = {
  table: [80, 71],
  round: [100, 100],
  set2: [166, 80],
  set4: [155, 179],
  chair: [51, 52],
  bench: [139, 56],
  booth: [139, 56],
  stool: [52, 52],
  plant: [58, 58],
  lamp: [56, 56],
  mat: [108, 57],
  barShort: [72, 65],
  barLong: [138, 65],
  bin: [53, 53],
  water: [56, 45],
  power: [56, 45],
  counter: [138, 63],
  pass: [138, 63],
  rack: [132, 59],
  sink: [109, 65],
  fridge: [106, 69],
  prep: [109, 65],
};
function z4(t, n, e, o, i, s = !0) {
  if (!(e > 0 && o > 0)) return;
  if (
    (t.save(),
    (t.lineCap = "round"),
    (t.lineJoin = "round"),
    t.translate(-e / 2, -o / 2),
    n === "door" || n === "wall" || n === "screen")
  ) {
    (go(new RoomView(t, i, s, 1), n, e, o), t.restore());
    return;
  }
  if (extraTables[n] || extraDecor[n]) {
    collectionPlan(t, n, e, o, i);
    t.restore();
    return;
  }
  let [r, l] = wo[n] ?? [100, 68],
    a = Math.min(e / r, o / l);
  t.scale(e / r, o / l);
  let c = new RoomView(t, i, s && Math.min(e, o) >= 16, a);
  if (n === "table") c.table(4, 4, 72, 62, !1);
  else if (n === "round") c.banquet();
  else if (n === "set2")
    (c.chair(4, 19, 39, 40, -Math.PI / 2),
      c.chair(123, 19, 39, 40, Math.PI / 2),
      c.table(45, 5, 76, 66, !1));
  else if (n === "set4") {
    for (let h of [20, 91]) (c.chair(h, 3, 44, 43), c.chair(h, 130, 44, 43, Math.PI));
    c.table(8, 49, 139, 77, !0);
  } else
    isBareBar(n) || n === "counter" || n === "pass" || n === "rack" || n === "prep" || n === "sink" || n === "fridge"
      ? po(c, n)
      : n.startsWith("gear:")
        ? vo(c, n.slice(5))
        : bo(c, n);
  t.restore();
}
var Y0 = () => ({ zoom: 1, dx: 0, dy: 0 });
function Y8(t, n, e, o = 31) {
  let i = Math.min((n.width - o * 2) / t.w, (n.height - o * 2) / t.h) * e.zoom,
    s = n.left + (n.width - i * t.w) / 2 + e.dx,
    r = n.top + (n.height - i * t.h) / 2 + e.dy;
  return {
    m: i,
    x: s,
    y: r,
    world: (l, a) => [(l - s) / i+(t.left||0), (a - r) / i],
    pixel: ([l, a]) => [s + (l-(t.left||0)) * i, r + a * i],
  };
}
function L2(t, n, e, o, i = !1) {
  if (n.length) {
    (t.beginPath(), t.moveTo(...n[0]));
    for (let s = 1; s < n.length; s++) t.lineTo(...n[s]);
    (i && t.closePath(), (t.lineWidth = o), (t.strokeStyle = e), t.stroke());
  }
}
function L4(t, n, e, o, i, s = 12, r = "") {
  if (
    ((t.font = "bold " + s + 'px "Microsoft YaHei", sans-serif'),
    (t.textAlign = "center"),
    (t.textBaseline = "middle"),
    r)
  ) {
    let l = t.measureText(n).width + 12;
    ((t.fillStyle = r), t.fillRect(e - l / 2, o - s * 0.84, l, s * 1.68));
  }
  ((t.fillStyle = i), t.fillText(n, e, o + 0.5));
}
function p3(t, n, e, o, i) {
  (t.beginPath(), t.arc(n, e, o, 0, Math.PI * 2), (t.fillStyle = i), t.fill());
}
function ye(t, n) {
  (t.beginPath(), t.moveTo(...n[0]));
  for (let e = 1; e < n.length; e++) t.lineTo(...n[e]);
  t.closePath();
}
function ko(t, n, e, o, i, s, r) {
  for (let l = 0; l < n.w; l++)
    for (let a = 0; a < n.h; a++) {
      let c = o + s * l,
        h = i + s * a,
        left=l+(n.left||0), f = [Y5(e, left, a), Y5(e, left + 0.5, a), Y5(e, left, a + 0.5), Y5(e, left + 0.5, a + 0.5)];
      if (f.every((d) => d === f[0])) K0(t, c, h, s, e.style, f[0]);
      else
        for (let d = 0; d < 4; d++)
          K0(t, c + ((d % 2) * s) / 2, h + (Math.floor(d / 2) * s) / 2, s / 2, e.style, f[d]);
      if (r)
        for (let d = 0; d < 4; d++) {
          let u = c + ((d % 2) * s) / 2,
            p = h + (Math.floor(d / 2) * s) / 2;
          ((t.fillStyle = P8[f[d]] + "74"),
            t.fillRect(u, p, s / 2, s / 2),
            (t.strokeStyle = "#835e413b"),
            (t.lineWidth = 0.65),
            t.strokeRect(u, p, s / 2, s / 2));
        }
    }
}
function Mo(t, n, e, o, i, s) {
  (t.save(), t.translate(...e), t.rotate(o));
  let r = n * 1.66,
    l = Math.max(4, n * 0.19);
  ((t.fillStyle = "#79533e"),
    t.fillRect(-r * 0.55, -l * 0.82, r * 1.1, l * 1.84),
    (t.fillStyle = "#ffefca"),
    t.fillRect(-r / 2, -l * 0.9, r, 2 * l),
    (t.fillStyle = "#bb8760"),
    t.fillRect(-r / 2, l * 0.92, r, l * 0.4),
    (t.fillStyle = "#fff6d6"),
    t.fillRect(-r / 2, l * 1.14, r, l * 0.12));
  for (let a of [-1, 1])
    ((t.fillStyle = "#533d34"),
      t.fillRect((a * r) / 2 - l * 0.28, -l * 0.81, l * 0.56, l * 1.85),
      (t.fillStyle = "#efad64"),
      t.fillRect((a * r) / 2 - l * 0.21, -l * 0.58, l * 0.42, l * 1.18),
      t.save(),
      t.scale(a, 1),
      t.beginPath(),
      t.moveTo(r * 0.49, -l * 0.1),
      t.lineTo(r * 0.14, -r * 0.34),
      t.arc(r * 0.49, 0, r * 0.49, -Math.PI * 0.754, -Math.PI, !0),
      (t.fillStyle = "#fffdea45"),
      t.fill(),
      (t.strokeStyle = "#795d4670"),
      (t.lineWidth = 0.9),
      t.stroke(),
      L2(
        t,
        [
          [r * 0.49, -l * 0.08],
          [r * 0.14, -r * 0.34],
        ],
        "#604836",
        Math.max(2, l * 0.53),
      ),
      L2(
        t,
        [
          [r * 0.48, -l * 0.08],
          [r * 0.14, -r * 0.34],
        ],
        "#b9e4dd",
        Math.max(1, l * 0.27),
      ),
      p3(t, r * 0.2, -r * 0.29, l * 0.24, "#9d6133"),
      t.restore());
  (L2(
    t,
    [
      [-4, l * 1.99],
      [0, l * 1.5],
      [4, l * 1.99],
    ],
    "#8e4825",
    1.8,
  ),
    s && L4(t, i ? "侧门" : "正门", 0, l * 2.05 + 8, "#75452c", 11, "#fff5df"),
    t.restore());
}
function E4(t, n, e, o, i, s = {}) {
  let r = Y8(n, o, i, s.pad ?? (s.mini ? 17 : 34)),
    { x: l, y: a, m: c } = r,
    h = n.poly.map(r.pixel);
  (t.save(),
    t.beginPath(),
    t.rect(o.left, o.top, o.width, o.height),
    t.clip(),
    (t.lineCap = "round"),
    (t.lineJoin = "round"),
    (t.fillStyle = "#efe3c9"),
    t.fillRect(o.left, o.top, o.width, o.height));
  let f = Math.max(12, Math.min(32, c * 0.5));
  for (let m = o.left + (l % f); m < o.left + o.width; m += f)
    for (let b = o.top + (a % f); b < o.top + o.height; b += f)
      ((t.fillStyle = "#c1a57d8e"), t.fillRect(m, b, 1.35, 1.35));
  let d = Math.min(15, Math.max(4, c * 0.2));
  if (
    (t.save(),
    t.translate(2, d * 0.84),
    ye(t, h),
    (t.fillStyle = "#925e3c"),
    t.fill(),
    (t.lineWidth = d + 3),
    (t.strokeStyle = "#925e3c"),
    t.stroke(),
    t.restore(),
    t.save(),
    ye(t, h),
    t.clip(),
    (t.fillStyle = "#f7dbb0"),
    t.fill(),
    ko(t, n, e, l, a, c, !!s.zoning),
    s.flow && s.layer !== 2)
  ) {
    t.beginPath();
    let m = s.flow.walkable,
      b = f5 * c;
    for (let y = 0; y < m.length; ) {
      let [x, v] = r.pixel(m[y]),
        w = y + 1;
      for (; w < m.length && m[w][1] === m[y][1] && m[w][0] - m[w - 1][0] < f5 * 1.5; ) w++;
      (t.rect(x - b / 2, v - b / 2, (w - y) * b + 0.25, b + 0.25), (y = w));
    }
    ((t.fillStyle = "#25bca987"), t.fill());
  }
  if (
    (L2(t, h, "#74433623", d + Math.min(c * 0.44, 24), !0), L2(t, h, "#80563939", d + 4, !0), s.rect)
  ) {
    let [[m, b], [y, x]] = s.rect.map(r.pixel);
    ((t.fillStyle = P8[s.zone ?? 0] + "b0"),
      t.fillRect(m, b, y - m, x - b),
      (t.lineWidth = 2),
      (t.strokeStyle = "#316f64"),
      t.strokeRect(m, b, y - m, x - b));
  }
  if (s.zoning) {
    let m = [0, 0, 0, 0],
      b = [];
    for (let y = 0; y < n.h; y += 0.5) {
      let x = -1,
        v = 0;
      for (let w = n.left||0; w < (n.left||0)+n.w; w += 0.5) {
        const margin=Math.max(.25,13/c), mid=w+.25, row=y+.25;
        const free=z5(n.poly,mid,row-margin) && z5(n.poly,mid,row+margin)
          && !e.pieces.some(pc=>$6(pc,mid,row,margin));
        let k=free?Y5(e,w,y):-1;
        ((v = k === x ? v + 1 : 1),
          (x = k),
          k >= 0 && (v > m[k] || v===m[k]&&Math.abs(y-n.h/2)<.3) && ((m[k] = v), (b[k] = r.pixel([w + 0.5 - v * 0.25, y + 0.25]))));
      }
    }
    m.forEach((y, x) => {
      (y * c) / 2 >= 54 &&
        L4(t, s.bar && x === 1 ? "吧台" : Y6[x], ...b[x], "#fffbee", 12, "#463627ca");
    });
  }
  (t.restore(),
    L2(t, h, "#573928", d + 2.8, !0),
    L2(t, h, "#b27b52", d, !0),
    L2(t, h, "#ffdc9c", d * 0.55, !0));
  let u = n.doors[0] || [0,-1];
  for (let m = 0; m < h.length; m++) {
    let b = n.poly[m],
      y = n.poly[(m + 1) % h.length];
    if (!(Math.abs(b[1] - u[1]) > 0.03 || Math.abs(b[1] - y[1]) > 0.03))
      for (let [x, v] of [
        [Math.min(b[0], y[0]) + 0.24, u[0] - 1.08],
        [u[0] + 1.08, Math.max(b[0], y[0]) - 0.24],
      ]) {
        if (v - x < 0.5) continue;
        let w = [r.pixel([x, b[1]]), r.pixel([v, b[1]])];
        (L2(t, w, "#704e39", d * 0.87), L2(t, w, "#a4d1ca", d * 0.52));
        for (let k = x; k < v; k += 0.85) {
          let [M, P] = r.pixel([k, b[1]]);
          L2(
            t,
            [
              [M, P - d * 0.3],
              [M, P + d * 0.3],
            ],
            "#7b5c41",
            1.8,
          );
        }
      }
  }
  n.doors.forEach((m, b) =>
    Mo(t, c, r.pixel(m), b ? (m[0] < n.w / 2 ? Math.PI / 2 : -Math.PI / 2) : 0, !!b, !s.mini),
  );
  if(n.landing)drawFlight(t,r,n,true);
  let p = (m, b) => {
    if(b!==-1&&!onStorey(n,m.x))return;
    let [y, x] = r.pixel([m.x, m.y]),
      [v, w] = A2(m);
    if (
      (t.save(),
      t.translate(y, x),
      s.zoning && (t.globalAlpha = 0.57),
      b === s.selected && s.preview && (t.globalAlpha = 0.25),
      b === -1 && (t.globalAlpha = 0.86),
      t.save(),
      t.rotate((Math.PI * m.turn) / 2),
      z4(t, m.id, c * (m.turn % 2 ? w : v), c * (m.turn % 2 ? v : w), e.style, !s.mini || c >= 22),
      t.restore(),
      b === s.selected || b === -1)
    ) {
      let k = s.bad ? "#c84026" : "#127560";
      ((t.lineWidth = 2.3),
        (t.strokeStyle = k),
        t.strokeRect((-v * c) / 2 - 2, (-w * c) / 2 - 2, v * c + 4, w * c + 4),
        s.bad && ((t.fillStyle = "#ea55374d"), t.fillRect((-v * c) / 2, (-w * c) / 2, v * c, w * c)));
      for (let M of [-1, 1])
        for (let P of [-1, 1]) p3(t, M * ((v * c) / 2 + 2), P * ((w * c) / 2 + 2), 3.3, k);
    }
    t.restore();
  };
  if (
    (e.pieces.forEach((m, b) => {
      m.id === "mat" && p(m, b);
    }),
    e.pieces.forEach((m, b) => {
      m.id !== "mat" && p(m, b);
    }),
    !s.mini)
  ) {
    let m = l + (c * n.w) / 2;
    if (a > o.top + 16) {
      L2(
        t,
        [
          [l, a - 16],
          [l + c * n.w, a - 16],
        ],
        "#aa8257",
        1,
      );
      for (let b of [l, l + c * n.w])
        L2(
          t,
          [
            [b, a - 20],
            [b, a - 12],
          ],
          "#956a46",
          1,
        );
      L4(t, n.w.toFixed(2) + " m", m, a - 16, "#795638", 12, "#efe3c9");
    }
    l > o.left + 18 &&
      (t.save(),
      t.translate(
        n.level===2 || n.doors.some((b, y) => y && b[0] < n.w / 2) ? l + n.w * c + 17 : l - 17,
        a + (n.h * c) / 2,
      ),
      t.rotate(-Math.PI / 2),
      L4(t, n.h.toFixed(2) + " m", 0, 0, "#795638", 12, "#efe3c9"),
      t.restore());
  }
  if ((s.preview && p(s.preview, -1), s.flow)) {
    let m = (b, y, x) => {
      let [v, w] = r.pixel(b),
        k = Math.min(10, Math.max(5.5, c * 0.195));
      (p3(t, v, w, k + 1.4, "#fffbeb"),
        p3(t, v, w, k, y),
        x
          ? (p3(t, v, w - 0.28 * k, 0.26 * k, "white"),
            L2(
              t,
              [
                [v - k * 0.36, w + k * 0.41],
                [v - k * 0.26, w + k * 0.18],
                [v + k * 0.26, w + k * 0.18],
                [v + k * 0.36, w + k * 0.41],
              ],
              "white",
              k * 0.18,
            ))
          : L2(
              t,
              [
                [v - k * 0.43, w],
                [v - k * 0.12, w + 0.31 * k],
                [v + 0.45 * k, w - 0.33 * k],
              ],
              "white",
              k * 0.24,
            ));
    };
    for (let b of s.flow.stations) {
      if (b.reason || !onStorey(n,b.at[0])) continue;
      if (b.seat) {
        if (s.layer !== 2) {
          m(b.at, "#176451", !1);
          if (isDiningRoom(e.pieces[b.index].id) && b.stand) m(b.stand,"#197562",!0);
        }
        continue;
      }
      let y = (x, v) => {
        let [w, k] = r.pixel(x),
          [M, P] = r.pixel(b.at),
          T = Math.hypot(M - w, P - k) || 1,
          E = Math.min(1, 17 / T),
          O = [w + E * (M - w), k + E * (P - k)];
        (L2(t, [[w, k], O], "#fff9dd", 4), L2(t, [[w, k], O], v, 2.2), m(x, v, !0));
      };
      (b.stand && s.layer !== 1 && y(b.stand, "#3660ad"),
        b.customer && s.layer !== 2 && y(b.customer, "#197562"));
    }
    a7(s.flow.issues, s.layer ?? 0).filter(b=>onStorey(n,b.at[0])).forEach((b, y) => {
      let [x, v] = r.pixel(b.at);
      (p3(t, x, v, y === s.focus ? 14 : 10, "#fff6db"),
        p3(t, x, v, y === s.focus ? 12 : 8.6, "#bf3b21"),
        L4(t, "" + (y + 1), x, v, "#ffffff", 12));
    });
  }
  let g = s.preview ?? e.pieces[s.selected ?? -1];
  if (g?.id === "wall" && !s.flow)
    for (let m of [-1, 1]) {
      let [b, y] = r.pixel(c3(g, m));
      (p3(t, b, y, 8.3, "#fffdf4"),
        p3(t, b, y, 6.8, s.bad ? "#bc4026" : "#15705a"),
        g.turn % 2
          ? L2(
              t,
              [
                [b - 3, y],
                [b + 3, y],
              ],
              "white",
              2,
            )
          : L2(
              t,
              [
                [b, y - 3],
                [b, y + 3],
              ],
              "white",
              2,
            ));
    }
  t.restore();
}
