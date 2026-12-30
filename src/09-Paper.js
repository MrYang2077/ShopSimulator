var Paper = class {
  constructor(n) {
    this.p = n;
    this.y = 0;
  }
  page(n, e) {
    let o = this.p;
    (o.show("", ""),
      (o.scrollHook = e),
      (o.overlay = () => {
        ((o.hits = []), (this.y = o.paper.y = m4(o.H)), J3(o), n());
      }),
      (o.dirty = !0));
  }
  box(n, e, o, i, s = 14, r = "white", l = "") {
    let a = (r === "white" || r === "#fff") && i >= 28 && s >= 6;
    (a && this.p.box(n, e + this.y + 2, o, i, s, "#d6ad793e"),
      this.p.box(n, e + this.y, o, i, s, a ? dt : r, l || (a ? "#cca67e" : "")));
  }
  hit(n, e, o, i, s) {
    this.p.hits.push([n, this.y + e, o, i, s]);
  }
  text(n, e, o, i = 15, s = X, r = "left", l = !0, a = 410) {
    let c = this.p,
      h = c.ctx;
    if (
      ((h.font = (l ? "bold " : "") + i + 'px "Microsoft YaHei",sans-serif'),
      h.measureText(n).width > a)
    ) {
      for (; n.length && h.measureText(n + "\u2026").width > a; ) n = n.slice(0, -1);
      n += "\u2026";
    }
    c.text(n, e, o + this.y, i, s, r, l);
  }
  stack(n, e, o, i, s, r) {
    let l = s.reduce((a, c) => a + c, 0);
    (this.box(n, e, o, i, Math.min(4, i / 2), "#e6eeef"),
      l &&
        s.forEach((a, c) => {
          let h = (o * a) / l;
          (h > 0 && this.box(n, e, h, i, Math.min(3, h / 2, i / 2), r[c]), (n += h));
        }));
  }
  button(n, e, o, i, s, r, l = D, a = "white", c = 15) {
    let h = Math.min(12, i * 0.31),
      f = a === "white" || a === "#fff",
      d = l === "white" || l === "#fff" ? dt : l,
      u = f ? "#412920" : l === l1 ? "#6d9980" : "#bb916f";
    (this.p.box(n, this.y + e + 2, o, i, h, f ? "#442719" : "#d4aa7e"),
      this.p.box(n, this.y + e, o, i, h, d, u),
      i >= 32 &&
        this.p.box(n + h, this.y + e + 2, o - h * 2, 1.5, 0.7, f ? "#ffffff32" : "#ffffff88"),
      this.text(s, n + o / 2, e + i / 2 + 1, c, a, "center", !0, o - 8),
      this.hit(n, e, o, i, r));
  }
  icon(n, e, o, i, s = X) {
    ft(this.p.ctx, n, e, o + this.y, i, s);
  }
  tabs(n, e, o, i, s, r, l) {
    this.box(n, e, o, i, 13, "#f3dfc4", "#a6785d");
    let a = s.map((f) => Math.max(4, f.replace(/[\d ]+/g, "0").length)),
      c = a.reduce((f, d) => f + d, 0),
      h = n;
    s.forEach((f, d) => {
      let u = (o * a[d]) / c,
        p = d === r;
      (p && this.box(h + 3, e + 3, u - 6, i - 6, 10, D, "#174c3e"),
        this.text(
          f,
          h + u / 2,
          e + i / 2 + 1,
          s.length >= 4 ? 13 : 14,
          p ? "white" : X,
          "center",
          !0,
          u - 10,
        ),
        this.hit(h, e, u, i, () => l(d)),
        (h += u));
    });
  }
  head(n, e, o, i = 151) {
    this.p.box(0, 0, 432, this.y + i, 0, U1);
    let s = this.p.ctx;
    (s.save(),
      (s.lineJoin = "round"),
      _3(s, 432, Math.min(20, 8 + this.y * 0.55), 24, "#ee8157", "#ffe8b6"),
      s.restore(),
      this.box(21, 17, 4, 14, 2, "#f6bb6b"),
      this.text(n, 32, 25, 13, "#ffe1b3", "left", !0, 252),
      this.text(e, 20, 58, e.length > 12 ? 18 : 23, "white", "left", !0, 268),
      this.button(351, 20, 63, 39, "返回", o, "#845840", "white", 14));
  }
  pager(n, e, o, i = 585) {
    e < 2 ||
      (this.button(17, i, 105, 36, "上一页", () => o((n + e - 1) % e), "white", q, 14),
      this.text(n + 1 + " / " + e, 216, i + 19, 14, q, "center"),
      this.button(310, i, 105, 36, "下一页", () => o((n + 1) % e), "white", q, 14));
  }
};
function V3(t, n, e, o = !1) {
  let i = globalThis.tt;
  if (i?.showKeyboard) {
    let c = () => {
        (i.offKeyboardConfirm(h), i.offKeyboardComplete?.(c));
      },
      h = (f) => {
        (c(), i.hideKeyboard?.({}));
        let val = String(f?.value ?? "");
        if (o === "name" && !val.trim()) {
          i.showToast?.({ title: "请输入店名", icon: "none" });
          return;
        }
        e(val);
      };
    (i.onKeyboardConfirm(h),
      i.onKeyboardComplete?.(c),
      i.showKeyboard({
        defaultValue: n,
        maxLength: o === "name" ? 12 : 100,
        multiple: !1,
        confirmType: "done",
        success: () => {},
        fail: c,
      }));
    return;
  }
  if (typeof document > "u" || !document.body) return;
  document.getElementById("shop-sim-text-modal")?.remove();
  let s = document.createElement("div");
  s.id = "shop-sim-text-modal";
  ((s.style.cssText =
    "position:fixed;inset:0;background:#44261ec4;display:grid;place-items:center;z-index:100000"),
    (s.innerHTML =
      '<div style="width:min(82vw,360px);background:#fff6e5;border:2px solid #684633;border-radius:20px;padding:22px;color:#50352c;font:600 18px Microsoft YaHei,sans-serif"><div></div><textarea maxlength="100" placeholder="记下顾虑、优势，或下次要问的事\u2026" style="font:16px/1.6 Microsoft YaHei,sans-serif;width:100%;height:140px;resize:none;border-radius:12px;border:1px solid #bd956e;box-sizing:border-box;padding:12px;margin:16px 0;outline-color:#216d5d"></textarea><footer style="display:flex;gap:12px"><button>取消</button><button>保存想法</button></footer></div>'),
    (s.firstElementChild.firstElementChild.textContent = t));
  let r = s.querySelector("textarea"),
    l = o === "name" ? document.createElement("input") : r,
    a = s.querySelectorAll("button");
  let close = (ok) => {
    window.removeEventListener("keydown", onEsc, !0);
    s.remove();
    ok && e(l.value);
  };
  let onEsc = (c) => {
    if (c.key === "Escape") {
      c.preventDefault();
      c.stopImmediatePropagation();
      close(!1);
    }
  };
  if (((l.value = n), o === "name"))
    ((l.maxLength = 12),
      (l.placeholder = "请输入店名，最多 12 个字"),
      l.setAttribute("aria-label", "店名"),
      (l.style.cssText = r.style.cssText),
      (l.style.height = "52px"),
      r.replaceWith(l),
      (a[1].textContent = "保存店名"),
      (l.oninput = () => {
        ((a[1].disabled = !l.value.trim()), (a[1].style.opacity = a[1].disabled ? ".45" : "1"));
      }));
  else if (o)
    ((l.placeholder = t.startsWith("搜索街道") ? "输入街道、门牌或店名" : "门牌、地点、想法或日期"),
      (l.style.height = "64px"),
      (a[1].textContent = "查找"));
  else {
    let c = document.createElement("div");
    c.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;margin-top:14px";
    for (let h of ["门头醒目", "过街不便", "租金偏高", "午市再看", "附近有同行"]) {
      let f = document.createElement("button");
      ((f.textContent = h),
        (f.style.cssText =
          "border:0;border-radius:8px;padding:7px;background:#dcf1df;color:#216d5d;font:14px Microsoft YaHei,sans-serif;cursor:pointer"),
        (f.onclick = () => {
          (l.value.includes(h) || (l.value = (l.value + (l.value ? "，" : "") + h).slice(0, 100)),
            l.focus());
        }),
        c.appendChild(f));
    }
    l.before(c);
  }
  (a.forEach((c, h) => {
    ((c.style.cssText =
      "border:0;border-radius:10px;font-size:16px;padding:12px;flex:1;cursor:pointer;" +
      (h ? "color:white;background:#216d5d" : "color:#654234;background:#f7e5ca")),
      (c.onclick = () => close(!!h)));
  }),
    (l.onkeydown = (c) => {
      c.key === "Enter" && !c.isComposing && (o || c.ctrlKey) && a[1].click();
    }),
    window.addEventListener("keydown", onEsc, !0),
    document.body.appendChild(s),
    l.focus(),
    o === "name" && l.select());
}
function jn(t, n, e) {
  let o = t
    .trim()
    .replace(/[0-9,，\s¥￥]/g, (s) =>
      s === "," || s === "，" || s === "\xA5" || s === "\uFFE5" || /\s/.test(s) ? "" : s,
    );
  if (!/^\d+$/.test(o)) return { error: "请输入整数金额，例如 6000" };
  let i = Number(o);
  return !Number.isSafeInteger(i) || i < n || i > e
    ? { error: n + " 至 " + e + " 元之间，请核对后再填" }
    : { n: i };
}
function w2(t, n, e, o, i, s, r = "quote") {
  let l = (y) => {
      if (r === "quote") return jn(y, o, i);
      let x = y.trim().replace(/[,，¥￥ ]/g, ""),
        v = Number(x);
      return !(r === "price" ? /^\d+(?:\.\d{1,2})?$/ : /^\d+$/).test(x) ||
        !Number.isFinite(v) ||
        v < o ||
        v > i
        ? { error: `请输入 ${o} 至 ${i} 之间的${r === "price" ? "金额，最多两位小数" : "整数"}` }
        : { n: v };
    },
    a = globalThis.tt;
  if (a?.showKeyboard) {
    let y = () => {
        (a.offKeyboardConfirm(x), a.offKeyboardComplete?.(y));
      },
      x = (v) => {
        (y(), a.hideKeyboard?.({}));
        let w = l(v.value ?? "");
        w.n !== void 0
          ? s(w.n)
          : (a.showToast?.({ title: t + "：" + w.error, icon: "none" }),
            setTimeout(() => w2(t, n, e, o, i, s, r), 120));
      };
    (a.onKeyboardConfirm(x),
      a.onKeyboardComplete?.(y),
      a.showKeyboard({
        defaultValue: String(n),
        maxLength: 14,
        multiple: !1,
        confirmType: "done",
        success: () => {},
        fail: y,
      }));
    return;
  }
  if (typeof document > "u" || !document.body) return;
  document.getElementById("shop-sim-num-modal")?.remove();
  let c = document.createElement("div");
  c.id = "shop-sim-num-modal";
  ((c.style.cssText =
    "position:fixed;inset:0;background:#44261ec4;display:grid;place-items:center;z-index:100010;padding:20px;box-sizing:border-box"),
    (c.innerHTML =
      '<div role="dialog" aria-modal="true" style="width:min(100%,350px);background:#fff6e5;border:2px solid #684633;border-radius:20px;padding:22px;color:#482f27;font:16px/1.5 Microsoft YaHei,sans-serif;box-sizing:border-box;box-shadow:0 18px 50px #071b334d"><div style="font-size:20px;font-weight:700"></div><div class="hint" style="margin-top:6px;color:#795c4c;font-size:13px"></div><div style="position:relative;margin:18px 0 6px"><span style="position:absolute;left:14px;top:14px;color:#795c4c;font-weight:700">\xA5</span><input inputmode="numeric" autocomplete="off" maxlength="14" style="box-sizing:border-box;width:100%;height:54px;border-radius:13px;border:2px solid #d3a87f;background:#fffef8;padding:0 14px 0 34px;font:700 25px/1.2 Microsoft YaHei,sans-serif;color:#482f27;outline:none"></div><div class="error" role="alert" style="min-height:20px;color:#b34e36;font-size:13px"></div><div style="display:flex;gap:10px;margin-top:10px"><button type="button" class="cancel" style="flex:1;height:48px;border-radius:12px;border:0;background:#f4dbb8;color:#654234;font:600 16px Microsoft YaHei,sans-serif;cursor:pointer">取消</button><button type="button" class="ok" style="flex:1.35;height:48px;border-radius:12px;border:0;background:#216d5d;color:#fff;font:700 16px Microsoft YaHei,sans-serif;cursor:pointer">确认报价</button></div></div>'));
  let h = c.firstElementChild,
    f = h.querySelector("input"),
    d = h.querySelector(".error"),
    u = h.querySelector(".cancel"),
    p = h.querySelector(".ok");
  ((h.firstElementChild.textContent = t),
    (h.querySelector(".hint").textContent = e),
    r !== "quote" && (p.textContent = "确认试算"),
    r === "orders" && (f.previousElementSibling.textContent = "单"),
    r === "price" && (f.inputMode = "decimal"),
    f.setAttribute("aria-label", t),
    (f.value = String(n)));
  let g = () => {
      (window.removeEventListener("keydown", b), c.remove());
    },
    m = () => {
      let y = l(f.value);
      if (y.n === void 0) {
        ((d.textContent = y.error), f.focus());
        return;
      }
      (g(), s(y.n));
    },
    b = (y) => {
      (y.key === "Escape" && g(), y.key === "Enter" && !y.isComposing && m());
    };
  ((u.onclick = g),
    (p.onclick = m),
    (f.onfocus = () => f.select()),
    (f.oninput = () => (d.textContent = "")),
    window.addEventListener("keydown", b),
    document.body.appendChild(c),
    f.focus(),
    f.select());
}
function mt(t, n, e, o, i) {
  if (!(o > 0 && i > 0)) return;
  let s = "#583328",
    r = "#855039",
    l = "#bc7642",
    a = "#ffe8ab",
    c = "#fff9dc",
    h = "#ed6341",
    f = "#ad4132",
    d = "#378171",
    u = "#255b50";
  (t.save(),
    t.translate(n, e),
    t.scale(o / 432, i / 250),
    t.beginPath(),
    t.rect(0, 0, 432, 250),
    t.clip(),
    (t.lineCap = t.lineJoin = "round"));
  let p = (C, S = 1, R = s) => {
      (C && (t.closePath(), (t.fillStyle = C), t.fill()),
        S && ((t.lineWidth = S), (t.strokeStyle = R), t.stroke()));
    },
    g = (C, S, R = 1, B = s) => {
      (t.beginPath(), t.moveTo(C[0], C[1]));
      for (let L = 2; L < C.length; L += 2) t.lineTo(C[L], C[L + 1]);
      p(S, R, B);
    },
    m = (C, S = 1, R = s) => g(C, "", S, R),
    b = (C, S = 1, R = s) => {
      (t.beginPath(),
        t.moveTo(C[0], C[1]),
        C.length === 6
          ? t.quadraticCurveTo(C[2], C[3], C[4], C[5])
          : t.bezierCurveTo(C[2], C[3], C[4], C[5], C[6], C[7]),
        p("", S, R));
    },
    y = (C, S, R, B, L, G = 0, $ = s) => {
      (t.save(),
        t.translate(C, S),
        t.scale(R, B),
        t.beginPath(),
        t.arc(0, 0, 1, 0, Math.PI * 2),
        t.restore(),
        p(L, G, $));
    },
    x = (C, S, R, B, L, G = 0, $ = 0, Q = s) => {
      if (!G && !$) {
        ((t.fillStyle = L), t.fillRect(C, S, R, B));
        return;
      }
      let e1 = C + R,
        o1 = S + B;
      (t.beginPath(),
        t.moveTo(C + G, S),
        t.arcTo(e1, S, e1, o1, G),
        t.arcTo(e1, o1, C, o1, G),
        t.arcTo(C, o1, C, S, G),
        t.arcTo(C, S, e1, S, G),
        p(L, $, Q));
    },
    v = (C, S, R, B, L = 0) => {
      (t.save(), t.translate(C, S), t.rotate(L), t.scale(R, R), B(), t.restore());
    },
    w = (C, S, R) =>
      v(C, S, 1, () => {
        g(
          [0, -R, 2, -2, R * 0.8, 0, 2, 2, 0, R, -2, 2, -R * 0.8, 0, -2, -2],
          "#ffdf64",
          1.2,
          "#ac5928",
        );
      }),
    k = (C, S, R) =>
      v(C, S, R, () => {
        (t.beginPath(),
          t.moveTo(0, 1),
          t.bezierCurveTo(6, -11, -11, -16, 4, -28),
          t.bezierCurveTo(-4, -17, 13, -11, 0, 1),
          p("#fffceaca", 0));
      }),
    M = (C, S, R) =>
      v(C, S, R, () => {
        (t.beginPath(),
          t.moveTo(-8, 0),
          t.quadraticCurveTo(-10, -6, -2, -9),
          t.lineTo(1, -11),
          t.lineTo(3, -9),
          t.bezierCurveTo(21, 1, 0, 6, -8, 0),
          p(c, 1.2),
          m([-4, -5, -2, -8, 0, -5, 2, -8, 4, -5], 1, "#d69758"));
      }),
    P = (C, S, R) =>
      v(C, S, R, () => {
        (m([0, 4, 1, 80], 7, "#9d6747"), m([-13, 20, 0, 45, 13, 13], 4, "#9d6747"));
        let B = [
          [-19, 4, 17],
          [-8, -14, 17],
          [11, -9, 16],
          [20, 6, 14],
          [3, 11, 22],
        ];
        for (let [L, G, $] of B) y(L, G, $, $, "#438675", 1, "#486e4b");
        for (let [L, G, $] of B)
          (y(L - 2, G - 4, $ * 0.96, $ * 0.83, "#80b875"),
            y(L - 6, G - 8, $ * 0.72, $ * 0.55, "#bdce6b"));
        for (let L = 0; L < 25; L++)
          y(((L * 17) % 55) - 28, ((L * 11) % 37) - 19, 2.4, 1.4, L % 3 ? "#d5e38c" : "#61a76a");
      }),
    T = (C, S, R, B = !1) =>
      v(C, S, R, () => {
        for (let L = -3; L <= 3; L++)
          v(
            0,
            -15,
            1,
            () => {
              let G = L % 2 ? 24 : 30;
              if (
                (t.beginPath(),
                t.moveTo(0, 1),
                t.quadraticCurveTo(-10, -19, 1, -G),
                t.quadraticCurveTo(10, -18, 0, 1),
                p(L % 2 ? "#77ad61" : "#9fc959", 1.1, "#326750"),
                m([0, 0, 0, 6 - G], 0.9, "#437954"),
                B && !(L % 2))
              ) {
                for (let $ = 0; $ < 5; $++)
                  y(
                    4 * Math.sin($ * 1.26),
                    -G + 4 * Math.cos($ * 1.26),
                    3.2,
                    3.2,
                    L ? "#ffcb49" : "#f98050",
                    0.4,
                    r,
                  );
                y(0, -G, 2.6, 2.5, r);
              }
            },
            L * 0.4,
          );
        (g([-13, -17, 13, -17, 10, 0, -10, 0], "#d97849", 1.4),
          x(-14, -20, 28, 6, "#ffb15e", 2, 1.3),
          m([-8, -11, -7, -5], 3, "#ffa769"),
          x(5, -13, 3, 11, "#ae5136"));
      });
  function E() {
    let C = t.createLinearGradient(0, 0, 0, 110);
    (C.addColorStop(0, "#87d5e0"),
      C.addColorStop(0.62, "#ffefbd"),
      C.addColorStop(1, "#ffd38d"),
      (t.fillStyle = C),
      t.fillRect(0, 0, 432, 250),
      y(70, 32, 35, 35, "#fffccc64"),
      y(70, 32, 21, 21, "#ffdf70", 3, "#fffada"));
    for (let [S, R, B] of [
      [11, 34, 1],
      [118, 35, 0.55],
      [370, 35, 0.94],
      [311, 26, 0.44],
    ])
      v(S, R, B, () => {
        for (let [L, G, $] of [
          [-24, 0, 8],
          [-11, -7, 13],
          [6, -9, 15],
          [20, 0, 8],
        ])
          y(L, G, $, $, "#fffee7");
        x(-41, 2, 76, 6, "#fffee7", 3);
      });
    for (let S = 0; S < 17; S++) {
      let R = S * 27 - 8,
        B = 56 + ((S * 21) % 34);
      x(R, B, 24, 88, S % 2 ? "#ead3a8" : "#d6cdaf");
      for (let L = 0; L < 3; L++) x(R + 3 + L * 7, B + 5, 4, 6, "#fff1c2");
    }
    for (let [S, R] of [
      [166, 16],
      [154, 23],
      [331, 13],
    ])
      (b([S - 5, R - 2, S - 1, R - 2, S, R + 1], 1.2, r),
        b([S, R + 1, S + 1, R - 3, S + 5, R - 3], 1.2, r));
    (m([383, 38, 383, 125], 4, "#b9815b"), m([367, 44, 398, 44], 3, r));
    for (let S of [372, 395]) m([S, 39, S, 45], 3, r);
    (b([270, 41, 326, 56, 373, 40], 1, "#936346"),
      b([395, 40, 417, 36, 444, 20], 1, "#936346"),
      b([284, 29, 364, 67, 444, 28], 0.8, "#936346"),
      b([-16, 1, 66, 72, 173, 51], 1, "#896549"));
    for (let S = 0; S < 6; S++) {
      let R = 305 + S * 22,
        B = (R - 284) / 160,
        L = 29 + 76 * B - 77 * B * B,
        G = ((76 - 154 * B) * 6) / 160;
      g([R - 6, L - G, R + 6, L + G, R, L + 12], [h, c, "#48978a", "#ffbc4f"][S % 4], 0.8, r);
    }
    (P(324, 86, 1.15),
      P(98, 102, 1.55),
      x(0, 179, 432, 72, "#f7d393"),
      g([0, 205, 175, 181, 432, 193, 432, 212, 199, 213, 0, 234], "#ffe7ae", 0));
    for (let S = 0; S < 3; S++) {
      let R = 208 + S * 19;
      m([0, R + 3, 432, R - 1], 1.2, "#d7a575");
      for (let B = -1; B < 9; B++) {
        let L = (B + (S % 2) * 0.5) * 62;
        m([L, R, L + (L - 216) * 0.06, R + 19], 0.8, "#d7a575");
      }
    }
    for (let S = 0; S < 66; S++) {
      let R = (S * 127) % 432,
        B = 194 + ((S * 41) % 55);
      m([R, B, R + (S % 5) + 2, B], 1.4, S % 4 ? "#edba7c" : "#fff4cf");
    }
  }
  function O(C, S, R, B, L, G, $) {
    let Q = R / B;
    for (let e1 = 0; e1 < B; e1++) {
      let o1 = C + e1 * Q,
        a1 = o1 + Q,
        h1 = 8 - (16 * e1) / B;
      (t.beginPath(),
        t.moveTo(o1 + h1, S),
        t.lineTo(a1 + h1 - 16 / B, S),
        t.lineTo(a1, S + L),
        t.quadraticCurveTo((o1 + a1) / 2, S + L + Q * 0.77, o1, S + L),
        t.lineTo(o1 + h1, S),
        p(e1 % 2 ? c : G, 1.3, $),
        m([o1 + h1 + 1, S + 2, a1 + h1 - 16 / B - 1, S + 2], 1.5, "#fff3bc99"),
        m([o1 + 0.5, S + L - 3, a1 - 0.5, S + L - 3], 2.4, e1 % 2 ? "#efce9c" : "#71221433"));
    }
  }
  function z(C, S, R, B) {
    v(C, S, 1, () => {
      (x(-2, 0, 108, 114, B, 3, 1.3, r), x(-6, -5, 116, 9, R, 2, 1.3, r));
      for (let L = 0; L < 3; L++) {
        let G = 6 + L * 33;
        (x(G, 10, 23, 31, "#fff0be", 2, 1, r),
          x(G + 3, 13, 17, 26, "#7aa294"),
          g([G + 3, 18, G + 15, 13, G + 20, 13, G + 3, 32], "#b4d3ba", 0),
          m([G + 11, 13, G + 11, 39], 2, "#fce4bb"),
          x(G - 1, 38, 25, 3, R, 1, 0.8, r),
          x(G, 62, 30, 51, "#598c83", 2, 1, r),
          x(G + 3, 65, 24, 31, "#a4c0a1"),
          g([G + 3, 90, G + 24, 65, G + 27, 65, G + 27, 72, G + 7, 96, G + 3, 96], "#d6e3bf", 0));
      }
      (O(-9, 46, 126, 11, 18, R, r), x(-5, 112, 114, 5, "#d18d57", 1, 1, r));
    });
  }
  function Z() {
    (x(135, 39, 145, 49, "#8c4831", 7, 2),
      x(136, 35, 143, 48, "#e9a343", 7, 2),
      x(140, 39, 135, 39, c, 5, 1.5, r),
      v(181, 45, 1, () => {
        let C = (S, R = 2.9) => m(S, R, "#743623");
        (b([10, 2, 10, 7, 11, 28, 7, 25], 3.5, "#743623"),
          C([3, 11, -2, 18], 3.6),
          C([17, 10, 22, 17], 3.4),
          v(32, 0, 1, () => {
            (C([-2, 9, 11, 0, 23, 8]),
              C([10, 5, 11, 7], 2.2),
              C([4, 10, 17, 9, 17, 16, 4, 17, 4, 26, 10, 24]),
              C([4, 10, 4, 18]),
              C([5, 13, 16, 12.5], 1.6),
              C([11, 18, 21, 25]),
              C([21, 17, 17, 20], 2));
          }),
          v(63, 0, 1, () => {
            (C([1, 1, -2, 8]),
              C([1, 5, 7, 5]),
              C([0, 10, 6, 10]),
              C([-1, 15, 7, 15]),
              C([3, 10, 3, 24, 7, 21]),
              C([10, 5, 24, 4]),
              C([21, 0, 22, 1], 2.4),
              C([10, 25, 10, 10, 23, 9, 23, 25, 21, 24], 2.6),
              C([16, 1, 16, 25], 2.6),
              C([11, 14, 22, 14], 2),
              C([11, 19, 22, 19], 2));
          }));
      }),
      M(158, 63, 1.25),
      m([149, 70, 168, 70], 2, h));
    for (let C of [154, 161]) b([C, 48, C + 3, 45, C, 43], 1.3, l);
    for (let C of [44, 72]) for (let S of [145, 270]) y(S, C, 1.3, 1.3, r);
  }
  function V() {
    (y(222, 202, 172, 9, "#af69464d"),
      g([102, 74, 312, 74, 310, 197, 103, 199], "#ffda85", 2),
      x(108, 83, 199, 41, "#d49158"),
      x(116, 106, 120, 62, "#713e30", 1, 2),
      x(122, 112, 108, 51, "#ce8050"));
    for (let C = 0; C < 4; C++) x(119, 117 + C * 10, 111, 9, C % 2 ? "#ae5836" : "#c37144");
    x(119, 132, 110, 4, "#733927", 1, 1);
    for (let C = 0; C < 4; C++)
      (x(127 + C * 8, 122 + (C % 2) * 3, 6, 10, C % 2 ? h : a, 1, 1),
        x(128 + C * 8, 120 + (C % 2) * 3, 4, 3, s, 1));
    for (let C = 0; C < 4; C++) {
      let S = 180 + C * 12;
      x(S, 110, 9, 18, c, 1, 0.7, r);
      for (let R = 0; R < 3; R++) x(S + 2, 114 + R * 4, 5, 1.6, C === 0 ? h : r);
    }
    x(119, 143, 110, 22, "#784d39");
    for (let [C, S, R] of [
      [145, 155, 2],
      [182, 155, 1],
    ]) {
      for (let B = 0; B < R; B++) {
        let L = S - B * 8;
        (x(C - 17, L - 5, 34, 9, "#ec9f48", 2, 1.1),
          m([C - 10, L - 2, C + 9, L - 2], 1, "#ffcf78"),
          m([C - 13, L, C - 11, L], 1.5, r),
          y(C, L - 5, 17, 3.3, "#ffd278", 1.1));
      }
      (M(C, S - 8 * R - 2, 0.92), M(C - 8, S - 8 * R + 2, 0.78), M(C + 8, S - 8 * R + 2, 0.78));
    }
    (k(139, 131, 0.58), k(150, 130, 0.85), k(183, 139, 0.87));
    for (let C = 0; C < 5; C++) m([211, 153, 204 + C * 4, 137 + (C % 2) * 4], 1.8, s);
    (g([203, 145, 219, 145, 217, 159, 206, 159], "#92caa3", 1.3),
      x(113, 161, 126, 38, "#c97843", 1, 1.6));
    for (let C = 0; C < 10; C++) {
      let S = 114 + C * 12.5;
      (x(S, 168, 11.6, 29, C % 3 ? "#da884a" : "#ef9f56"),
        m([S, 168, S, 196], 1.1, r),
        y(S + 5, 194, 1, 1, r));
    }
    (x(109, 160, 131, 8, "#ffe3a8", 2, 1.7),
      x(110, 165, 129, 2, "#df985c"),
      x(242, 105, 56, 96, r, 2, 2),
      x(247, 111, 45, 85, u, 1, 1.7),
      x(251, 114, 37, 62, "#77aaa1", 1, 1.1),
      g([251, 153, 280, 114, 288, 114, 288, 122, 251, 170], "#bee2c7", 0),
      m([251, 139, 288, 139], 3, u),
      m([269, 113, 269, 166], 3, u),
      x(249, 148, 5, 12, "#f5bf58", 2, 1),
      x(99, 197, 212, 6, "#e6a457", 1, 1.5));
    for (let C = 0; C < 4; C++) x(101 + C * 52, 198, 49, 2, c);
    (x(104, 75, 208, 10, r, 2, 1),
      x(277, 29, 16, 21, "#c77543", 1, 1.4),
      x(274, 26, 22, 6, a, 2, 1.4),
      k(281, 24, 1.4),
      k(288, 24, 0.88),
      g([108, 42, 303, 42, 329, 80, 84, 80], "#438a79", 2.2));
    for (let C = 0; C < 4; C++) {
      let S = 44 + C * 9;
      for (let R = 0; R < 16; R++) {
        let B = (196 + C * 11) / 16,
          L = 108 - C * 5.5 + R * B,
          G = L + (R - 8) * 0.65;
        (t.beginPath(),
          t.moveTo(L, S),
          t.lineTo(L + B, S),
          t.lineTo(G + B + 0.7, S + 7),
          t.quadraticCurveTo(G + B / 2, S + 12, G, S + 7),
          p((R + C) % 3 ? "#5b9f84" : "#78b597", 1, "#345e54"),
          m([L + 3, S + 1, G + 3, S + 5], 1.5, "#b9d99e"));
      }
    }
    (x(102, 39, 209, 6, "#30635a", 2, 1.8),
      m([105, 40.5, 305, 40.5], 1, "#d3db90"),
      x(83, 79, 248, 6, r, 2, 1.7),
      O(98, 85, 219, 13, 23, h, s),
      Z());
    for (let C of [98, 317]) {
      m([C, 82, C, 143], 1.6, s);
      for (let S = -2; S <= 2; S++) m([C + S, 139, C + S * 1.5, 146], 0.95, f);
      y(C, 112, 12.5, 20, h, 1.6);
      for (let S of [-7, 0, 7]) b([C + S, 96, C + S * 1.6, 112, C + S, 129], 1, "#bc4227");
      (x(C - 7, 91, 14, 5, s, 1),
        x(C - 7, 129, 14, 5, s, 1),
        y(C - 5, 104, 2, 5, "#ffba72"),
        m([C - 5, 126, C + 5, 126], 1.1, "#ffb955"));
    }
  }
  function _() {
    v(55, 196, 0.92, () => {
      y(0, 20, 55, 4, "#98634453");
      for (let C of [-26, 26]) {
        (y(C, 0, 19, 19, "", 3.1, "#604234"), y(C, 0, 16, 16, "", 1.2, c));
        for (let S = 0; S < 12; S++) {
          let R = (S * Math.PI) / 6;
          m([C, 0, C + 16 * Math.cos(R), 16 * Math.sin(R)], 0.65, "#a38872");
        }
      }
      for (let [C, S] of [
        [4, s],
        [2.3, "#f38a4a"],
      ])
        (m([-27, 0, -11, -20, 1, 4, -26, 0], C, S),
          b([-10, -13, 12, 9, 18, -20], C, S),
          m([26, 0, 17, -29, 19, -35], C, S));
      (m([-10, -18, -15, -27], 3, s),
        y(-15, -26, 9, 3, s, 1),
        y(0, 3, 5, 5, a, 1.7),
        m([0, 3, 6, 10, 11, 10], 2, s),
        m([15, -34, 25, -34], 3, s),
        T(33, -17, 0.49, !0),
        g([20, -30, 46, -30, 41, -16, 24, -16], "#e6a556", 1.4));
      for (let C = 0; C < 4; C++) m([24 + C * 6, -28, 26 + C * 4, -18], 1, r);
      m([23, -24, 42, -24], 1, r);
    });
  }
  function J() {
    let C = "#ffae40",
      S = "#de6728",
      R = "#ff9989";
    (v(300, 168, 1, () => {
      y(5, 62, 62, 8, "#9959355e");
      for (let [B, L] of [
        [18, s],
        [14, C],
      ])
        b([22, 50, 65, 59, 54, 6, 70, 22], B, L);
      (m([45, 31, 55, 36], 4, S), m([51, 21, 61, 25], 4, S), y(1, 35, 30, 27, c, 2.2));
      for (let B of [-1, 1])
        (y(14 * B, 59, 11, 6, c, 2),
          m([15 * B, 61, 15 * B, 64], 1.3, r),
          m([19 * B, 61, 19 * B, 64], 1.3, r));
      (g([-18, 20, 19, 20, 29, 51, 16, 57, -9, 57, -25, 53], d, 2),
        m([-23, 49, -8, 53, 13, 53, 27, 48], 1.5, "#80c7a0"),
        x(-8, 37, 20, 11, "#6db295", 4, 1.3, u),
        y(2, 44, 3, 1.8, c));
      for (let B = -1; B <= 1; B++) y(2 + B * 3, 40 + Math.abs(B), 1, 1.2, c);
      (y(-29, 34, 10, 14, C, 2),
        y(-31, 41, 9, 8, c, 1.8),
        v(
          38,
          21,
          0.95,
          () => {
            (y(1, 5, 13, 18, C, 2), y(0, -4, 14, 13, c, 1.8));
            for (let B = -1; B <= 1; B++) y(B * 6, -10 + Math.abs(B) * 3, 2.3, 2.9, R);
            y(0, 0, 5.5, 4.5, R);
          },
          0.45,
        ),
        g([-1, 28, -29, 16, -33, 5, 22, 9, 27, 18], h, 1.8),
        g([-19, 22, -27, 36, -33, 25, -25, 18], f, 1.6),
        v(
          -2,
          1,
          1,
          () => {
            (t.beginPath(),
              t.moveTo(-34, -19),
              t.bezierCurveTo(-34, -57, -31, -58, -11, -36),
              t.quadraticCurveTo(-1, -39, 10, -36),
              t.bezierCurveTo(32, -56, 35, -54, 34, -17),
              t.bezierCurveTo(54, 29, 13, 28, -3, 28),
              t.bezierCurveTo(-44, 28, -48, 6, -34, -19),
              p(C, 2.5),
              t.save(),
              t.clip());
            for (let B of [-1, 1])
              (g([B * 30, -25, B * 28, -42, B * 17, -32], R, 1.5),
                g([B * 43, -13, B * 29, -8, B * 40, -5], S, 0),
                g([B * 43, -4, B * 33, 0, B * 44, 5], S, 0),
                y(B * 18, 20, 24, 16, c));
            y(0, 15, 20, 16, c);
            for (let B = -1; B <= 1; B++)
              b([B * 10, -39, B * 10, -31, B * 8, -26 - Math.abs(B) * 3], 5, S);
            (t.restore(),
              b([-31, -22, -32, -53, -24, -47, -16, -39], 2.2, "#ffe177"),
              b([-34, -15, -37, -8, -37, -3], 2.2, "#ffdf74"));
            for (let B of [-1, 1])
              (b([B * 11, -17, B * 14, -20, B * 17, -17], 1.9, s),
                y(14 * B, -6, 4, 5.5, s),
                y(14 * B - 1, -8, 1.5, 1.7, "white"),
                y(24 * B, 4, 6.5, 3.5, R),
                m([32 * B, 4, 46 * B, 1], 1.6, s),
                m([32 * B, 8, 44 * B, 12], 1.5, s));
            (t.beginPath(),
              t.moveTo(-8, 8),
              t.bezierCurveTo(-6, 23, 6, 23, 8, 8),
              p(f, 1.7),
              b([-4, 15, 0, 13, 4, 15], 3, R));
            for (let B of [-1, 1]) b([0, 3, B * 5, 14, B * 11, 5], 1.8, s);
            y(0, 2, 2.8, 1.9, s);
          },
          -0.1,
        ),
        y(1, 31, 6, 6, "#ffce4c", 1.5),
        m([-3, 30, 5, 30], 1.2, r),
        y(2, 34, 1.4, 1.4, s));
    }),
      w(356, 133, 8),
      w(368, 149, 5),
      w(238, 137, 6));
  }
  (E(),
    z(-17, 77, "#609e8c", "#f6c68e"),
    z(339, 82, "#ce7660", "#ffe0a0"),
    P(-14, 61, 1.34),
    P(437, 86, 1.6),
    V(),
    _(),
    T(112, 216, 1.06, !0),
    T(140, 210, 0.59),
    T(406, 222, 1.16, !0),
    T(378, 210, 0.74),
    v(
      195,
      193,
      1,
      () => {
        (y(3, 29, 33, 5, "#95583144"),
          g([-14, -23, 16, -23, 32, 26, 23, 27], l, 1.5),
          g([-23, -20, 20, -20, 24, 30, 18, 30, 17, 22, -18, 22, -18, 30, -24, 30], "#de9149", 1.7),
          x(-20, -17, 37, 36, u, 2, 1.3),
          x(-13, -23, 23, 6, a, 2, 1.3),
          M(0, 4, 1.1));
        for (let C of [-12, -3, 6]) m([C, 11, C + 5, 11], 2, "#ffde8e");
        w(-13, -8, 3.2);
      },
      0.07,
    ),
    J());
  for (let [C, S, R] of [
    [94, 237, 0.3],
    [159, 216, -0.43],
    [400, 237, -0.4],
    [218, 231, 0.25],
    [40, 226, -0.4],
  ])
    v(
      C,
      S,
      1,
      () => {
        (y(0, 0, 5, 2, "#8fa34e", 0.8, "#6d883c"), m([-5, 0, 5, 0], 0.65, u));
      },
      R,
    );
  t.restore();
}
var C0 = [
    [
      "返乡青年",
      8e4,
      60,
      "在外地做了几年店务，攒下第一笔本钱，也见过熟客店慢慢冷清。回到家乡从头找铺，每一笔投入都得自己扛。",
    ],
    [
      "裸辞打工人",
      15e4,
      100,
      "受够了挤地铁和看排期，辞职后想让一门小生意接住生活。积蓄不算厚，房租、人工和自己的饭钱都得算仔细。",
    ],
    [
      "二次创业者",
      26e4,
      185,
      "上一段创业让你学会了看账和止损，也留下了不甘心。如今本钱多了一些，仍要先验证位置，再决定押进去多少。",
    ],
    [
      "应届毕业生",
      5e4,
      60,
      "刚从学校出来，手里有家里的支持，也有想把小店做成的冲劲。经验还浅，先跑地图问明白，再让本钱替判断兜底。",
    ],
    [
      "家境优渥的创业青年",
      8e5,
      267,
      "成长环境让你不用为下一顿饭发愁，也更想证明自己能把店做成。可现金流不认家底，位置、口味和每笔开支仍要核实。",
    ],
  ],
  Dn = ["返乡青年", "打工人", "再创业", "毕业生", "家境优渥"],
  e8 = ["轻松", "标准", "困难", "极限"],
  pt = [0.6, 1, 1.5, 2],
  y6 = (t) => "\xA5" + t.toLocaleString("en-US");
function p4(t) {
  if (t)
    try {
      let n = JSON.parse(t);
      if (
        n &&
        Array.isArray(n.notes) &&
        Array.isArray(n.seen) &&
        Number.isInteger(n.seed) &&
        Number.isFinite(n.cash) &&
        Number.isFinite(n.time) &&
        n.time >= 0
      )
        return n;
    } catch {}
}

