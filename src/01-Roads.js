var D3 = (t, n) => Math.hypot(t[0] - n[0], t[1] - n[1]),
  i9 = new WeakMap();
function E2(t) {
  let n = i9.get(t);
  return (n || ((n = new Footways(t)), i9.set(t, n)), n);
}
var Footways = class {
  constructor(n) {
    this.plan = n;
    this.gates = new Map();
    this.at = new Map();
    this.nodesByPosition = new Map();
    this.tables = new Map();
    this.gateDistances = new Map();
    this.byEntrance = new Set();
    let { points: e, edges: o } = n.net;
    ((this.points = e),
      (this.links = e.map((i, s) => {
        this.at.set(i.join(","), s);
        let r = i[0].toFixed(2) + "," + i[1].toFixed(2),
          l = this.nodesByPosition.get(r);
        return (l ? l.push(s) : this.nodesByPosition.set(r, [s]), []);
      })),
      (this.publicNodes = new Uint8Array(e.length)));
    for (let [i, s, r] of o) {
      let l = D3(e[i], e[s]);
      (this.links[i].push({ to: s, meters: l, owner: r }),
        this.links[s].push({ to: i, meters: l, owner: r }),
        r <= 0 && (this.publicNodes[i] = this.publicNodes[s] = 1));
    }
    for (let [i, s] of Object.entries(n.estates))
      s.nodes.forEach((r, l) => this.gates.set(r, i + " \xB7 " + s.gates[l][3]));
  }
  solve(n, e, o, i = 0, s) {
    let r = new Float64Array(this.points.length).fill(1 / 0),
      l = [],
      a = [];
    function c(h, f) {
      let d = l.length;
      for (; d > 0; ) {
        let u = (d - 1) >> 1;
        if (a[u] <= f) break;
        ((l[d] = l[u]), (a[d] = a[u]), (d = u));
      }
      ((l[d] = h), (a[d] = f));
    }
    for (let h of n) ((r[h] = 0), c(h, 0));
    for (let h of [!1, !0]) {
      if (h) for (let f of this.gates.keys()) r[f] < e && c(f, r[f]);
      for (; l.length; ) {
        let f = l[0],
          d = a[0],
          u = l.pop(),
          p = a.pop();
        if (l.length) {
          let g = 0;
          for (
            let m = 1;
            m < l.length && (m + 1 < l.length && a[m + 1] < a[m] && m++, !(a[m] >= p));
            m = 2 * g + 1
          )
            ((l[g] = l[m]), (a[g] = a[m]), (g = m));
          ((l[g] = u), (a[g] = p));
        }
        if (d === r[f])
          for (let { to: g, owner: m, meters: b } of this.links[f]) {
            if (h ? m <= 0 || this.publicNodes[g] : m > 0) continue;
            let y = s ? s(f, g, m) : 0;
            if (!isFinite(y)) continue;
            let x = d + b + (m === -2 ? i : 0) + y;
            x >= r[g] || x > e || ((r[g] = x), o && (o[g] = f), c(g, x));
          }
      }
    }
    return r;
  }
  distanceToGate(n, e) {
    return (this.distances(n), this.gateDistances.get(n)?.get(e) ?? 1 / 0);
  }
  nearGate(n) {
    return (this.distances(n), this.byEntrance.has(n));
  }
  distances(n) {
    let e = this.tables.get(n);
    if (!e) {
      let { doors: o, shops: i } = this.plan.net,
        s = this.solve(i[n], 400);
      e = new Float32Array(o.length + i.length);
      for (let l = 0; l < o.length; l++) e[l] = s[o[l]];
      for (let l = 0; l < i.length; l++) e[o.length + l] = Math.min(...i[l].map((a) => s[a]));
      let r = new Map();
      for (let l of this.gates.keys())
        (s[l] <= 60 && this.byEntrance.add(n), s[l] <= 400 && r.set(l, s[l]));
      (this.gateDistances.set(n, r), this.tables.set(n, e));
    }
    return e;
  }
  nearest(n, e) {
    let o =
      this.at.get(n.join(",")) ??
      this.nodesByPosition.get(n[0].toFixed(2) + "," + n[1].toFixed(2))?.[0];
    if (o !== void 0) return { p: this.points[o], a: o, b: o };
    let i;
    for (let [s, r] of this.plan.net.edges) {
      let [l, a] = this.points[s],
        [c, h] = this.points[r];
      if (
        n[0] < Math.min(l, c) - e ||
        n[0] > Math.max(l, c) + e ||
        n[1] < Math.min(a, h) - e ||
        n[1] > Math.max(a, h) + e
      )
        continue;
      let f = c - l,
        d = h - a,
        u = Math.max(0, Math.min(1, ((n[0] - l) * f + (n[1] - a) * d) / (f * f + d * d))),
        p = [l + u * f, a + u * d],
        g = D3(p, n);
      g <= e && ((e = g), (i = { p, a: s, b: r }));
    }
    if (i) {
      for (let s of [i.a, i.b])
        if (D3(n, this.points[s]) < 0.012) return { p: this.points[s], a: s, b: s };
    }
    return i;
  }
  snap(n, e = 4) {
    return this.nearest(n, e)?.p;
  }
  open(n) {
    return !!this.nearest(n, 0.002);
  }
  startNodes(n) {
    let e = [];
    for (let o of n) {
      let i = this.nearest(o, 0.08);
      i && e.push(D3(o, this.points[i.a]) <= D3(o, this.points[i.b]) ? i.a : i.b);
    }
    return e;
  }
  closestGate(n, e) {
    let o = this.solve(this.startNodes(n), 1 / 0);
    return e.reduce((i, s, r) => (o[s] < o[e[i]] ? r : i), 0);
  }
  find(n, e, o) {
    let i = this.nearest(e, 0.02),
      s =
        i &&
        (Math.hypot(e[0] - this.points[i.a][0], e[1] - this.points[i.a][1]) < 0.012
          ? { ...i, p: this.points[i.a], a: i.a, b: i.a }
          : Math.hypot(e[0] - this.points[i.b][0], e[1] - this.points[i.b][1]) < 0.012
            ? { ...i, p: this.points[i.b], a: i.b, b: i.b }
            : i),
      r = s
        ? {
            p: e,
            a: s.a,
            b: s.b,
            exact:
              e[0] === this.points[s.a][0] && e[1] === this.points[s.a][1]
                ? s.a
                : e[0] === this.points[s.b][0] && e[1] === this.points[s.b][1]
                  ? s.b
                  : void 0,
          }
        : void 0;
    if (!r) return [];
    if (r.exact === void 0 && o) {
      let d = this.links[r.a].find((u) => u.to === r.b);
      if (d && !Number.isFinite(o(r.a, r.b, d.owner))) return [];
    }
    let l = new Int32Array(this.points.length).fill(-1),
      a = this.solve(this.startNodes(n), 1 / 0, l, 0, o),
      c = (d) => a[d] + D3(this.points[d], e),
      h = r.exact !== void 0 ? r.exact : c(r.a) < c(r.b) ? r.a : r.b;
    if (!isFinite(a[h])) return [];
    let f = [];
    for (r.exact === void 0 && D3(this.points[h], e) > 1e-4 && f.push(e); h >= 0; h = l[h])
      f.push(this.points[h]);
    return (f.length || f.push(e), f.reverse());
  }
  details(n) {
    let e = 0,
      o = "";
    for (let i = 1; i < n.length; i++) {
      let s = this.at.get(n[i - 1].join(",")),
        r = this.at.get(n[i].join(","));
      s === void 0 ||
        r === void 0 ||
        (this.links[s].some((l) => l.to === r && l.owner === -2) && e++,
        this.gates.has(r) && (o = this.gates.get(r)));
    }
    return { stripes: e, via: o };
  }
};
var q4 = (t, n) => ((t % n) + n) % n,
  l9 = (t, n = 0, e = 0) => {
    let o = (2166136261 ^ Math.imul(t | 0, 374761393)) >>> 0;
    return (
      (o = Math.imul(o ^ (n | 0), 668265263)),
      (o = Math.imul(o ^ (e | 0), 2246822519)),
      (o ^= o >>> 13),
      (o >>> 0) / 4294967295
    );
  },
  Ge = Date.UTC(2027, 2, 1);
function n5(t) {
  let n = new Date(Ge + Math.floor(t / 1440) * 864e5);
  return {
    year: n.getUTCFullYear(),
    month: n.getUTCMonth() + 1,
    day: n.getUTCDate(),
    weekday: n.getUTCDay(),
    dayOfYear: Math.floor(
      (Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()) -
        Date.UTC(n.getUTCFullYear(), 0, 1)) /
        864e5,
    ),
  };
}
function u5(t) {
  let n = n5(t).month;
  return n >= 3 && n <= 5
    ? "spring"
    : n >= 6 && n <= 8
      ? "summer"
      : n >= 9 && n <= 11
        ? "autumn"
        : "winter";
}
function N3(t) {
  return { spring: "春季", summer: "夏季", autumn: "秋季", winter: "冬季" }[t];
}
function H2(t, n, e) {
  let o = Math.floor(e / 360),
    i = o * 360,
    s = i + 360,
    r = u5(i),
    l = l9(t, n + 11, o + 9001),
    a = { spring: 0.26, summer: 0.38, autumn: 0.19, winter: 0.1 }[r],
    c = "clear";
  return (
    l > 1 - a * 0.27 ? (c = "heavy") : l > 1 - a ? (c = "light") : l > 1 - a - 0.29 && (c = "cloudy"),
    {
      kind: c,
      label: { clear: "晴", cloudy: "阴", light: "小雨", heavy: "暴雨" }[c],
      intensity: { clear: 0, cloudy: 0, light: 0.42, heavy: 1 }[c],
      since: i,
      until: s,
      season: r,
    }
  );
}
function U4(t) {
  let n = n5(t),
    e = Math.cos(((n.dayOfYear - 172) / 365.25) * Math.PI * 2),
    o = 385 - e * 58,
    i = 1100 + e * 72,
    s = q4(t, 1440);
  return { sunrise: o, sunset: i, length: i - o };
}
function d5(t) {
  let n = U4(t),
    e = q4(t, 1440);
  return e < n.sunrise - 60 || e >= n.sunset + 80
    ? "night"
    : e < n.sunrise + 80
      ? "dawn"
      : e >= n.sunset - 70
        ? "dusk"
        : "day";
}
function g3(t) {
  return { dawn: "清晨", day: "白天", dusk: "黄昏", night: "夜间" }[t];
}
var _e = {
  "01-01": { holiday: "元旦" },
  "02-06": { holiday: "春节假期（模拟）", simulated: !0 },
  "02-07": { holiday: "春节假期（模拟）", simulated: !0 },
  "02-08": { holiday: "春节假期（模拟）", simulated: !0 },
  "02-13": { work: "春节调休（模拟）", simulated: !0 },
  "04-05": { holiday: "清明（模拟）", simulated: !0 },
  "05-01": { holiday: "劳动节（模拟）", simulated: !0 },
  "05-02": { holiday: "劳动节（模拟）", simulated: !0 },
  "05-03": { holiday: "劳动节（模拟）", simulated: !0 },
  "05-08": { work: "劳动节调休（模拟）", simulated: !0 },
  "06-09": { holiday: "端午（模拟）", simulated: !0 },
  "09-15": { holiday: "中秋（模拟）", simulated: !0 },
  "10-01": { holiday: "国庆假期（模拟）", simulated: !0 },
  "10-02": { holiday: "国庆假期（模拟）", simulated: !0 },
  "10-03": { holiday: "国庆假期（模拟）", simulated: !0 },
  "10-09": { work: "国庆调休（模拟）", simulated: !0 },
};
function x2(t) {
  let n = n5(t),
    md = String(n.month).padStart(2, "0") + "-" + String(n.day).padStart(2, "0"),
    e = n.year + "-" + md,
    o = _e[e] ?? _e[md] ?? {},
    i = n.weekday === 0 || n.weekday === 6;
  return {
    holiday: o.holiday,
    adjustedWorkday: o.work,
    weekend: i,
    workday: !!o.work || (!i && !o.holiday),
    simulated: !!o.simulated,
  };
}
function O3(t) {
  let { month: n } = n5(t);
  return n === 12 || n <= 2 ? "淡季" : [4, 5, 7, 8, 10].includes(n) ? "旺季" : "平季";
}
function x3(t) {
  let n = n5(t).day % 10;
  return n === 3 || n === 8;
}
function y3(t) {
  let n = q4(t, 1440);
  return n < 300 ? "开集前" : n < 780 ? "开集" : "已散集";
}
function c9(t, n = 10, e = 1, o = 0) {
  let i = Math.floor(t / 1440);
  return Array.from({ length: n }, (s, r) => {
    let l = (i + r) * 1440,
      a = n5(l),
      c = x2(l),
      h = H2(e, o, l + 720);
    return {
      at: l,
      date: a.month + "月" + a.day + "日",
      weekday: "日一二三四五六"[a.weekday],
      label: c.holiday ?? c.adjustedWorkday ?? (c.weekend ? "周末" : "工作日"),
      weather: h.label,
      simulated: c.simulated,
    };
  });
}
function B3(t, n, e) {
  let o = n5(e),
    i = x2(e),
    s = H2(t, n, e),
    r = i.holiday ?? i.adjustedWorkday ?? (i.weekend ? "周末" : "工作日");
  return (
    o.month + "月" + o.day + "日 周" + "日一二三四五六"[o.weekday] + " \xB7 " + r + " \xB7 " + s.label
  );
}
function s9(t, n = []) {
  let e = n5(t),
    o = x2(t),
    i = q4(t, 1440);
  return n.some((s) => t >= s.from && t < s.until)
    ? { code: "suspended", label: "临时停课", active: !1 }
    : (e.month === 7 && e.day >= 15) || e.month === 8
      ? { code: "summer", label: "暑假", active: !1 }
      : e.month === 1 && e.day >= 20
        ? { code: "winter", label: "寒假", active: !1 }
        : e.month === 2 && e.day <= 15
          ? { code: "winter", label: "寒假", active: !1 }
          : o.holiday
            ? { code: "holiday", label: "法定假期", active: !1 }
            : o.workday
              ? (e.month === 2 && e.day === 22) || (e.month === 9 && e.day === 1)
                ? { code: "opening", label: "开学日", active: !0 }
                : i < 480
                  ? { code: "before", label: "上学前", active: !0 }
                  : i >= 720 && i < 810
                    ? { code: "lunch", label: "午休", active: !0 }
                    : i < 1010
                      ? { code: "class", label: "正常上课", active: !0 }
                      : { code: "after", label: "放学后", active: !0 }
              : { code: "weekend", label: "周末", active: !1 };
}
function W2(t, n, e) {
  let o = Math.floor(e / 1440) * 1440,
    i = s9(e);
  return i.active && H2(t, n, o + 360).kind === "heavy" ? s9(e, [{ from: o, until: o + 1440 }]) : i;
}
function Je(t, n) {
  let e = 1 / 0;
  for (let o = 0, i = n.length - 1; o < n.length; i = o++) {
    let s = n[i],
      r = n[o],
      l = r[0] - s[0],
      a = r[1] - s[1],
      c = l * l + a * a,
      h = Math.max(0, Math.min(1, ((t[0] - s[0]) * l + (t[1] - s[1]) * a) / c));
    e = Math.min(e, Math.hypot(t[0] - s[0] - h * l, t[1] - s[1] - h * a));
  }
  return e;
}
var r9 = new WeakMap(),
  a9 = new WeakMap();
function e4(t, n, e, o) {
  let i = r9.get(t);
  i || r9.set(t, (i = new Map()));
  let s = n + ":" + e + ":" + o,
    r = i.get(s);
  if (r !== void 0) return r;
  let l = 1 / 0;
  for (let f of t.water) l = Math.min(l, Je([e, o], f));
  let a = Math.exp(-l / 85),
    c = 0.25 + 0.75 * l9(n, Math.floor(e / 55), Math.floor(o / 55) + 77),
    h = Math.max(0, Math.min(1, a * 0.86 + c * 0.2 - 0.12));
  return (i.size > 65e3 && i.clear(), i.set(s, h), h);
}
var W4 = new Map();
function h0(t, n, e) {
  let o = t + ":" + n + ":" + Math.floor(e / 60),
    i = W4.get(o);
  if (i !== void 0) return i;
  let s = 0,
    r = !1;
  for (let l = 0; l < 480; l += 60) {
    let a = H2(t, n, e - l).intensity;
    (r || (r = a === 1), (s += a * Math.exp(-l / 186) * 0.25));
  }
  return (r || (s *= 0.5), W4.size > 1024 && W4.clear(), W4.set(o, s), s);
}
function h9(t, n, e, o, i, s) {
  let r = e4(t, n, i, s),
    l = Math.min(1, h0(n, e, o) * r);
  return { depth: l, blocked: l >= 0.68, wading: l >= 0.2 && l < 0.68, risk: r };
}
function K4(t, n, e, o, i, s) {
  let r = a9.get(t);
  r || a9.set(t, (r = new Map()));
  let l = n + ":" + e + ":" + Math.floor(o / 60) + ":" + i + ":" + s,
    a = r.get(l);
  return (a || ((a = h9(t, n, e, o, i, s)), r.size > 4e4 && r.clear(), r.set(l, a)), a);
}
function Y4(t, n, e, o, i, s) {
  if (h0(n, e, o) < 0.2) return 0;
  let l = h9(t, n, e, o, (i[0] + s[0]) / 2, (i[1] + s[1]) / 2);
  return l.blocked ? 1 / 0 : l.wading ? 28 + l.depth * 60 : 0;
}
function $4(t, n, e) {
  return (t * 439 + n * 71 + e * 17) % 4 !== 0;
}
function G4(t, n, e, o = !1) {
  let i = H2(t, n, e),
    s = i.kind === "heavy" ? 1 : i.kind === "light" ? 0.42 : 0;
  return {
    weather: i,
    commute: 1 - s * 0.17,
    school: 1 - s * 0.2,
    leisure: 1 - s * (0.45 - 0.2 * Number(o)),
    local: 1 - s * (0.29 - 0.16 * Number(o)),
    delivery: 1 + s * 0.16,
    deliverySpeed: 1 - s * 0.31,
    shelter: o,
  };
}
var J4 = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"],
  E7 = () => Array(8).fill(0),
  V4 = () => ({ from: E7(), to: E7() });
function f0(t) {
  if (!t.length) return;
  let n = V4();
  for (let e of t) {
    if (e.fromDirs?.length !== 8 || e.toDirs?.length !== 8) return;
    for (let o = 0; o < 8; o++) ((n.from[o] += e.fromDirs[o]), (n.to[o] += e.toDirs[o]));
  }
  return n;
}
function _4(t, n) {
  return Math.round((Math.atan2(t, -n) * 4) / Math.PI) & 7;
}
var Ve = 35;
function f9(t, n, e, o) {
  let i = t.points[n[e]],
    s = Ve,
    r = i;
  for (let l = e + o; l >= 0 && l < n.length; l += o) {
    let a = t.points[n[l]],
      c = a[0] - r[0],
      h = a[1] - r[1],
      f = Math.sqrt(c * c + h * h);
    if (f >= s) {
      let d = s / f;
      return _4(r[0] + d * c - i[0], r[1] + d * h - i[1]);
    }
    ((r = a), (s -= f));
  }
  return r !== i ? _4(r[0] - i[0], r[1] - i[1]) : -1;
}
function u9(t, n, e) {
  let [o, i] = t.points[n],
    s = t.points[e];
  if (t.gates.has(n)) {
    let r = t.links[n],
      l = r.find((h) => h.to === e),
      a = -1 / 0,
      c = -1;
    for (let h of r) {
      if (h.owner > 0 == (l?.owner ?? 0) > 0 || !h.meters) continue;
      let [f, d] = t.points[h.to],
        u = ((f - o) * (o - s[0]) + (d - i) * (i - s[1])) / h.meters;
      u > a && ((a = u), (c = _4(f - o, d - i)));
    }
    if (c >= 0) return c;
  }
  return _4(o - s[0], i - s[1]);
}
function j7(t, n, e) {
  if (n.length < 2) return -1;
  let o = e ? f9(t, n, e, -1) : u9(t, n[e], n[1]),
    i = e + 1 < n.length ? f9(t, n, e, 1) : u9(t, n[e], n[e - 1]);
  return (o << 3) | i;
}
var F7 = new WeakMap();
function n4(t, n, e, o, i = !1) {
  if (o < 0 || !e) return;
  let s = F7.get(t);
  s || F7.set(t, (s = new Float32Array(240)));
  let r = n * 16,
    l = o >> 3,
    a = o & 7;
  ((s[r + (i ? a : l)] += e), (s[r + 8 + (i ? l : a)] += e));
}
function D7(t, n, e, o, i, s) {
  if (!s || n[o] < 0) return;
  let r = [o];
  for (; n[o] >= 0; ) r.push((o = n[o]));
  n4(e, i, s, j7(t, r, r.length - 1));
}
function _5(t, n, e, o, i) {
  if (!n || !(o || i)) return;
  let s = F7.get(n);
  if (!s) return;
  let r = e * 16;
  for (let l = 0; l < 8; l++) {
    let a = s[r + l],
      c = s[r + 8 + l];
    ((t.from[l] += a * o + c * i), (t.to[l] += c * o + a * i));
  }
}
function d9(t, n, e) {
  let o = t.reduce((r, l) => r + l, 0);
  if (!o) return n ? void 0 : E7();
  let i = t.map((r, l) => {
      let a = (r * n) / o,
        c = Math.floor(a);
      return ((e[l] += a - c), c);
    }),
    s = n - i.reduce((r, l) => r + l, 0);
  for (; s-- > 0; ) {
    let r = -1;
    for (let l = 0; l < 8; l++) t[l] > 0 && (r < 0 || e[l] > e[r]) && (r = l);
    (i[r]++, e[r]--);
  }
  return i;
}
function m9(t, n, e) {
  let o = d9(t.from, n, e.from),
    i = d9(t.to, n, e.to);
  return o && i ? { fromDirs: o, toDirs: i } : {};
}
var p9 = new WeakMap(),
  N7 = 72;
function Ze(t, n, e) {
  let { prev: o, cost: i } = n,
    s = new Map();
  if (!i) return s;
  let r = i;
  function l(a, c, h) {
    if (h > N7) return;
    let f = a,
      d = c;
    for (; f !== d && f >= 0 && d >= 0; ) r[f] >= r[d] ? (f = o[f]) : (d = o[d]);
    if (f < 0 || f !== d || a === f) return;
    let u = f,
      p = [c];
    for (let g = a; g !== u; g = o[g]) {
      let m = r[g] - r[u],
        b = h + 2 * (r[a] - r[g]);
      if (m < 8 || b > Math.min(N7, m * 0.42)) break;
      let y = s.get(g);
      (y || s.set(g, (y = [])),
        y.push({ via: p.slice(), extra: Math.max(0, b), span: m }),
        p.unshift(g));
    }
  }
  for (let [a, c, h] of t.plan.net.edges) {
    if (h > 0 || o[a] === c || o[c] === a || !isFinite(r[a]) || !isFinite(r[c])) continue;
    let f = t.points[a],
      d = t.points[c],
      u = Math.hypot(f[0] - d[0], f[1] - d[1]) + (h === -2 ? 18 : 0) + e(a, c);
    isFinite(u) && (l(a, c, u + r[c] - r[a]), l(c, a, u + r[a] - r[c]));
  }
  return s;
}
function Qe(t, n, e, o, i, s) {
  let { prev: r, cost: l } = n;
  if (l && !isFinite(l[e])) return;
  let a = [],
    c = -1,
    h = 0,
    f,
    d = l ? Math.min(N7, l[e] * 0.22) : 0,
    u = p9.get(r);
  !u && d > 0 && ((u = Ze(t, n, i)), p9.set(r, u));
  for (let m = e; m >= 0; m = r[m]) {
    let b = u?.get(m);
    if (b && d > 0)
      for (let y of b) {
        if (y.via[0] === a[a.length - 1] || y.extra >= d) continue;
        let x = (1 - y.extra / d) * (1 - y.extra / (y.span * 0.5)) * Math.min(1, y.span / 45);
        x > h && ((h = x), (f = y), (c = a.length));
      }
    a.push(m);
  }
  if (!f) return s(a, 1);
  let p = h * ([2, 3, 8].includes(o) ? 0.36 : o === 0 ? 0.22 : 0.18);
  s(a, 1 - p);
  let g = a.slice(0, c + 1).concat(f.via);
  for (let m = r[g[g.length - 1]]; m >= 0; m = r[m]) g.push(m);
  s(g, p);
}
function b9(t, n, e) {
  let { links: o, points: i } = t,
    s = 14,
    r = new Map([[n, 1]]),
    l = o[n].filter((a) => a.owner === -1 && a.meters > 0.1);
  if (l.length !== 2 || t.gates.has(n) || o[n].some((a) => a.owner === -2)) return r;
  r.set(n, 0);
  for (let a of l) {
    let c = i[n],
      h = i[a.to],
      f = (h[0] - c[0]) / a.meters,
      d = (h[1] - c[1]) / a.meters,
      u = n,
      p = a.to,
      g = a.meters,
      m = 0,
      b = n,
      y = 0;
    for (; g <= s && !(!isFinite(e(u, p)) || t.gates.has(p) || o[p].some((v) => v.owner === -2)); ) {
      if (g - y >= 3) {
        let v = (g + y) / 2;
        (r.set(b, (r.get(b) ?? 0) + (v - m) / (2 * s)), (b = p), (y = g), (m = v));
      }
      let x = o[p].filter(
        (v) =>
          v.owner === -1 &&
          v.to !== u &&
          v.meters > 0.01 &&
          (i[v.to][0] - i[p][0]) * f + (i[v.to][1] - i[p][1]) * d > 0.9 * v.meters,
      );
      if (x.length !== 1) break;
      ((u = p), (p = x[0].to), (g += x[0].meters));
    }
    r.set(b, (r.get(b) ?? 0) + (s - m) / (2 * s));
  }
  return r;
}
var TrafficTrace = class {
  constructor(n, e, o) {
    this.net = n;
    this.nodes = e;
    this.penalty = o;
    this.contacts = new Map();
    this.serial = 0;
    ((this.seen = new Int32Array(n.points.length)),
      (this.axis = new Int8Array(n.points.length).fill(-1)));
  }
  watch(n) {
    let { links: e, points: o } = this.net,
      i = o[n],
      s = e[n].find((l) => l.owner === -1);
    if (!s) return;
    let r = o[s.to];
    this.axis[n] = Math.abs(r[0] - i[0]) > Math.abs(r[1] - i[1]) ? 0 : 1;
    for (let l of e[n]) {
      if (
        l.meters > (l.owner === -1 ? 0.12 : 1.2) ||
        e[l.to].some((c) => c.owner === -2) ||
        e[n].some((c) => c.owner === -2) ||
        (l.owner !== -1 && l.owner !== 0) ||
        this.net.gates.has(l.to) ||
        !isFinite(this.penalty(n, l.to))
      )
        continue;
      let a = this.contacts.get(l.to) ?? [];
      (a.includes(n) || a.push(n), this.contacts.set(l.to, a));
    }
  }
  trace(n, e, o, i, s) {
    if (!o || !this.nodes.size) return;
    let { points: r } = this.net;
    Qe(this.net, n, e, i, this.penalty, (l, a) => {
      let c = ++this.serial,
        h = (f, d) => {
          if (this.seen[f] === c) return;
          this.seen[f] = c;
          let u = r[l[d]],
            p = r[l[d + 1]] ?? u,
            g = r[l[d - 1]] ?? u,
            m = p[0] - u[0],
            b = p[1] - u[1],
            y = this.axis[f];
          (Math.hypot(m, b) < 1.2 ||
            (y >= 0 && (y === 0 ? Math.abs(m) < Math.abs(b) : Math.abs(b) < Math.abs(m)))) &&
            g !== u &&
            ((m = u[0] - g[0]), (b = u[1] - g[1]));
          let x = y < 0 ? Math.abs(m) > Math.abs(b) : y === 0,
            v = y >= 0 && (d === 0 || d === l.length - 1);
          s(
            f,
            o * a * (v ? 0.5 : 1),
            (x ? m : b) > 0,
            d === l.length - 1 && l[d] === f,
            j7(this.net, l, d),
          );
        };
      for (let f = 0; f < l.length; f++) {
        let d = l[f];
        this.nodes.has(d) && h(d, f);
        let u = this.contacts.get(d);
        if (u) for (let p of u) h(p, f);
      }
    });
  }
};
function o4(t) {
  return { planningAt: 2040, constructionAt: 3 * 1440, opensAt: 5 * 1440 + 540 };
}
var g9 = new WeakMap(),
  Xe = (t) => {
    let n = 2166136261;
    for (let e = 0; e < t.length; e++) ((n ^= t.charCodeAt(e)), (n = Math.imul(n, 16777619)));
    return n >>> 0;
  },
  tn = (t, n) => ((t % n) + n) % n,
  en = (t, n) => {
    let e = [0];
    for (let c = 1; c < t.length; c++)
      e.push(e[c - 1] + Math.hypot(t[c][0] - t[c - 1][0], t[c][1] - t[c - 1][1]));
    let o = e[e.length - 1] * n,
      i = 1;
    for (; i < e.length - 1 && e[i] < o; ) i++;
    let s = t[i - 1],
      r = t[i],
      l = Math.max(1e-9, e[i] - e[i - 1]),
      a = Math.max(0, Math.min(1, (o - e[i - 1]) / l));
    return {
      point: [s[0] + (r[0] - s[0]) * a, s[1] + (r[1] - s[1]) * a],
      dx: (r[0] - s[0]) / l,
      dy: (r[1] - s[1]) / l,
    };
  },
  nn = (t) => (t === "津口老街" ? "school" : t === "桥西水巷" ? "village" : "new"),
  on = {
    school: ["青禾路站", "书院街站"],
    village: ["石桥站", "北栅路站"],
    new: ["镜湖新城站", "翠微路站"],
  };
function m5(t) {
  if (t.noMetro) return [];
  let n = g9.get(t);
  if (n) return n;
  let e = E2(t),
    { points: o, links: i } = e,
    s = o.map((h, f) => f).filter((h) => i[h].some((f) => f.owner === -1)),
    r = t.avenues
      .map(([h, f, d], u) => ({ name: h, width: f, path: d, index: u }))
      .filter((h) => h.name && h.width >= 11 && h.path.length > 1)
      .sort((h, f) => f.width - h.width || h.index - f.index),
    l = Xe(t.title),
    a = nn(t.title),
    c = [];
  for (let h = 0; h < 2; h++) {
    let f = r[(l + h * 2) % r.length],
      d = [0.34, 0.69, 0.49, 0.27, 0.76][(l + h * 3) % 5],
      u = en(f.path, d),
      p = -u.dy,
      g = u.dx,
      m = f.width / 2 + 1.8,
      b = [u.point[0] + p * m, u.point[1] + g * m],
      y = [u.point[0] - p * m, u.point[1] - g * m],
      x = (z, Z) => {
        let V = s[0],
          _ = 1 / 0;
        for (let J of s) {
          let C = o[J],
            S = C[0] - u.point[0],
            R = C[1] - u.point[1],
            B = S * p + R * g;
          if (B * Z <= 0) continue;
          let L = Math.hypot(C[0] - z[0], C[1] - z[1]) + Math.abs(Math.abs(B) - m) * 0.35;
          L < _ && ((_ = L), (V = J));
        }
        return V;
      },
      v = x(b, 1),
      w = x(y, -1);
    v === w && (w = s.find((z) => z !== v) ?? w);
    let k = "m" + (l % 1e3).toString(36) + "-" + (h + 1),
      M = on[a][h],
      P = o4(a === "school" ? 0 : a === "village" ? 1 : 2),
      T = h === 0 ? -1e5 : P.constructionAt,
      E = h === 0 ? -1e5 : P.opensAt,
      O =
        h === 0
          ? [
              {
                from: 6 * 1440 + 450,
                until: 6 * 1440 + 570,
                status: "closed",
                reason: "B 口临时围挡检修",
              },
              {
                from: 9 * 1440 + 480,
                until: 9 * 1440 + 540,
                status: "suspended",
                reason: "线路信号测试，临时停运",
              },
            ]
          : [];
    c.push({
      id: k,
      name: M,
      line: ["禾风线", "桥影线", "星港线"][(l + h) % 3],
      kind: a,
      x: u.point[0],
      y: u.point[1],
      road: f.name,
      service: [360, 1380],
      planningAt: h === 0 ? -1e5 : P.planningAt,
      constructionAt: T,
      opensAt: E,
      entrances: [
        { id: k + "-A", label: "A 口", node: v, x: o[v][0], y: o[v][1], closures: [] },
        { id: k + "-B", label: "B 口", node: w, x: o[w][0], y: o[w][1], closures: O },
      ],
    });
  }
  return ((n = c), g9.set(t, n), n);
}
function H3(t, n) {
  return n < t.constructionAt
    ? "planned"
    : n < t.opensAt
      ? "construction"
      : t.entrances.some((e) =>
            e.closures.some((o) => o.status === "suspended" && n >= o.from && n < o.until),
          )
        ? "suspended"
        : "operating";
}
function J5(t, n, e) {
  return H3(t, e) !== "operating" ||
    !sn(t, e) ||
    n.closures.some((o) => o.status === "closed" && e >= o.from && e < o.until)
    ? "closed"
    : "open";
}
function sn(t, n) {
  let e = tn(n, 1440);
  return e >= t.service[0] && e < t.service[1];
}
function rn(t) {
  return !Number.isFinite(t) || t < 0 || t >= 1400
    ? 0
    : Math.min(0.74, 0.74 * Math.exp(-Math.max(0, t - 90) / 480)) *
        Math.min(1, Math.max(0, (1400 - t) / 180));
}
var d0 = () => Array(18).fill(0);
function an() {
  return { delta: d0(), rail: d0(), entrance: d0(), mall: d0(), mallRail: d0(), mallEntrance: d0() };
}
function x9(t, n, e, o = new TrafficTrace(E2(t), n, e)) {
  let i = m5(t),
    s = E2(t),
    r = [],
    l = i.flatMap((u) =>
      u.entrances.map((p) => {
        let g = new Int32Array(s.points.length).fill(-1);
        return { station: u, entrance: p, prev: g, cost: s.solve([p.node], 1400, g, 18, e) };
      }),
    );
  function a(u, p) {
    let g = new Map(),
      m = [];
    for (let y of r) {
      let P = function (O, z, Z, V) {
        o.trace(O, z, Z, y.kind, (_, J, C, S, R) => {
          let B = g.get(_);
          B || g.set(_, (B = an()));
          let L = V && y.kind !== 6;
          (L && (C = !C), n4(B.delta, y.mall ? 9 : y.kind, J, R, L));
          let G = y.kind * 2 + (C ? 0 : 1);
          ((B.delta[G] += J),
            y.mall && (B.mall[G] += J),
            V &&
              ((B.rail[G] += J),
              y.mall && (B.mallRail[G] += J),
              S && ((B.entrance[G] += J), y.mall && (B.mallEntrance[G] += J))));
        });
      };
      var b = P;
      let x = u.filter((O) => O.cost[y.node] < 1400),
        v = Math.min(...x.map((O) => O.cost[y.node])),
        w = rn(v + 75 * (1 + p)),
        k = y.alternatives.reduce((O, z) => O + z.amount, 0),
        M = {
          id: y.id,
          node: y.node,
          available: k + y.local,
          local: y.local,
          bus: 0,
          boundary: 0,
          rail: 0,
          cost: v,
          entries: {},
        };
      m.push(M);
      for (let O of y.alternatives) {
        let z = O.amount * (1 - w);
        (O.bus ? (M.bus += z) : (M.boundary += z), P(O, O.node, z, !1));
      }
      if (!w) continue;
      let T = i.map((O) => {
          let z = x.filter((V) => V.station === O),
            Z = Math.min(...z.map((V) => V.cost[y.node]));
          return { group: z, d: Z, weight: Math.exp(-(Z - v) / 230) };
        }),
        E = T.reduce((O, z) => O + z.weight, 0);
      for (let O of T) {
        let z = O.group.map((V) => Math.exp(-(V.cost[y.node] - O.d) / 115)),
          Z = z.reduce((V, _) => V + _, 0);
        O.group.forEach((V, _) => {
          let J = (((k * w * O.weight) / E) * z[_]) / Z;
          ((M.entries[V.entrance.id] = J), (M.rail += J), P(V, y.node, J, !0));
        });
      }
    }
    return { byNode: g, ledger: m };
  }
  let c = new Map(),
    h = -1,
    f;
  function d(u) {
    let p = ((u % 1440) + 1440) % 1440,
      g = (p >= 420 && p < 570) || (p >= 1020 && p < 1170) ? 1.5 : 3.5,
      m = 0;
    for (let x = 0; x < l.length; x++) {
      let v = l[x];
      J5(v.station, v.entrance, u) === "open" && (m |= 1 << x);
    }
    let b = m === 0 ? 0 : m * 10 + g;
    if (b === h) return f;
    let y = c.get(b);
    return (
      y ||
        ((y = a(
          l.filter((x, v) => m & (1 << v)),
          g,
        )),
        c.set(b, y)),
      (h = b),
      (f = y)
    );
  }
  return { stations: i, sources: r, at: d };
}
var o5 = [
    {
      id: 0,
      plan: 0,
      title: "津口老街",
      kind: "school",
      tag: "江堤、老里弄与斜穿城区的商业大道",
      trait: "学区 \xB7 青禾中学固定教学图",
    },
    {
      id: 1,
      plan: 1,
      title: "桥西水巷",
      kind: "village",
      tag: "河街相邻，支巷通到桥头和码头",
      trait: "城中村 \xB7 小巷、宿舍与厂门",
    },
    {
      id: 2,
      plan: 2,
      title: "镜湖新区",
      kind: "new",
      tag: "湖湾绿道、放射干道和大型商务园区",
      trait: "新开发区 \xB7 低入住与待交付地块",
    },
    {
      id: 8,
      plan: 3,
      title: "云岚山",
      kind: "scenic",
      tag: "山门旁的古街、索道与民宿",
      trait: "三处山门 \xB7 旺季和假日游客多",
    },
    {
      id: 9,
      plan: 4,
      title: "稻香镇",
      kind: "rural",
      tag: "农田、村落、铁路与高速公路",
      trait: "村镇低租金 \xB7 每月逢三、八赶集",
    },
    {
      id: 10,
      plan: 5,
      title: "峡川市",
      kind: "valley",
      tag: "溪谷两岸的车站、医院与工厂聚落",
      trait: "沿溪谷选址 \xB7 看客运站和厂区通勤",
    },
    {
      id: 11,
      plan: 6,
      title: "宁安古城",
      kind: "ancient",
      tag: "四门古城、鼓楼市集与城外新区",
      trait: "城墙隔街 \xB7 留意四座城门的绕行",
    },
    { id:12, plan:7, title:"星港会展城", kind:"mall", tag:"湖畔商圈与四层星港汇", trait:"星港汇商场 · 四层 128 铺" },
  ],
  playableMaps = o5.filter(m => m.id !== 1 && m.id !== 2),
  L1 = (t) => o5.find((n) => n.id === t) ?? o5[0],
  Z4 = (t) => (t === 9 ? 3 : 2),
  y9 = (t) => ({ 8: 3e4, 9: 30001, 10: 30002, 11: 30005, 12: 30004 })[t] ?? t,
  v9 = (t) => (t >= 10 ? 6 : 3);
function S2(t, n) {
  let e = n === void 0 ? ((t % 3) + 3) % 3 : ([0, 1, 2, 0, 2, 1, 2, 2][n] ?? n),
    o = L1(e),
    i = Math.max(0, Math.floor((t - (o.id >= 8 ? y9(o.id) : 0)) / v9(o.id)));
  return { ...o, variant: i };
}
function Q4(t, n = 0, e = 0) {
  let { id: o } = S2(0, t),
    v = n ? Math.max(0, Math.floor(n)) : e ? Math.abs(Math.floor(e)) % 12 : 0;
  return y9(o) + v9(o) * v;
}

