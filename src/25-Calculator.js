var Calculator = class extends Paper {
  constructor() {
    super(...arguments);
    this.open = !1;
    this.x = 83;
    this.top = 200;
    this.drag = !1;
    this.values = [];
    this.ops = [];
    this.digit = "0";
    this.equation = "";
    this.next = !1;
  }
  chain() {
    return this.values.map((e, o) => e + " " + this.ops[o] + " ").join("");
  }
  clear() {
    ((this.values = []), (this.ops = []), (this.next = !1), (this.equation = ""), (this.digit = "0"));
  }
  move(e, o) {
    this.drag &&
      ((this.x = _8(this.x + e, 5, 159)),
      (this.top = _8(this.top + o, 5, this.p.H - 371)),
      (this.p.dirty = !0));
  }
  down(e, o) {
    this.drag = this.open && e >= this.x && e <= this.x + 202 && o >= this.top && o < this.top + 45;
  }
  key(e) {
    if (e === "收起") {
      this.open = !1;
      return;
    }
    if (e === "AC") return this.clear();
    let o = Number(this.digit);
    try {
      if (/^[0-9.]$/.test(e)) {
        if ((this.next && this.clear(), this.digit.length >= 13))
          return this.p.toast("已到 13 位输入上限", "warn");
        if (e === "." && this.digit.includes(".")) return this.p.toast("已有小数点", "warn");
        this.digit = this.digit === "0" && e !== "." ? e : (this.digit || (e === "." ? "0" : "")) + e;
      } else if (e === "\u232B")
        this.next
          ? this.clear()
          : this.digit
            ? (this.digit = this.digit.includes("e")
                ? "0"
                : this.digit.slice(0, -1).replace(/^-$|^$/, "0"))
            : (this.ops.pop(), (this.digit = String(this.values.pop() ?? 0)));
      else if (["+", "\u2212", "\xD7", "\xF7"].includes(e))
        (this.digit ? (this.values.push(o), this.ops.push(e)) : (this.ops[this.ops.length - 1] = e),
          (this.next = !1),
          (this.equation = ""),
          (this.digit = ""));
      else if (!this.digit && (e === "=" || e === "%")) this.p.toast("请先输入数字", "warn");
      else if (e === "=" && this.digit) {
        let i = Me([...this.values, o], this.ops);
        ((this.equation = this.chain() + this.digit + " ="),
          (this.digit = String(i)),
          (this.values = []),
          (this.ops = []),
          (this.next = !0));
      } else if (e === "%" && this.digit) {
        let i = this.ops[this.ops.length - 1],
          s = i === "+" || i === "\u2212" ? Me(this.values, this.ops.slice(0, -1)) : 1;
        ((this.digit = String(Se((o * s) / 100))), (this.equation = ""));
      }
    } catch (i) {
      this.p.toast(i.message, "warn");
    }
  }
  draw() {
    let e = this.p;
    if (((this.y = 0), !this.open)) {
      if(e.overlay?.mallMap){
        mallMapButton(e,346,19,68,41,"计算器",()=>{this.open=true;},"#e7f2ed","#187b6b",14);
        return;
      }
      let r = !!(e.overlay || e.panel),
        l = r ? 292 : 367,
        a = r ? e.paper.y + 19 : !e.card && !e.walk.active && e.z <= 0.43 ? e.dy + 160 : 266;
      this.button(
        l,
        a,
        53,
        40,
        "计算器",
        () => {
          this.open = !0;
        },
        r ? "#845840" : U1,
        "white",
        13,
      );
      return;
    }
    ((e.hits = []),
      this.hit(0, 0, 432, e.H, () => (this.open = !1)),
      (this.top = _8(this.top, 5, e.H - 371)));
    let o = this.x,
      i = this.top;
    (this.hit(o, i, 268, 366, () => {}),
      this.box(o - 3, i + 4, 274, 368, 21, "#0f23344a"),
      this.box(o, i, 268, 366, 18, U1),
      this.text("计算器", o + 15, i + 21, 15, "white"));
    for (let r = 0; r < 2; r++) this.box(o + 103, i + 16 + r * 6, 54, 2, 1, "#c29b7e");
    (this.button(o + 207, i + 6, 52, 30, "收起", () => (this.open = !1), "#845840", "white", 13),
      this.box(o + 10, i + 43, 248, 68, 10, "#fff1d8"),
      this.text(
        (this.equation || this.chain() || "拖动顶部可移动").slice(-26),
        o + 247,
        i + 60,
        13,
        q,
        "right",
        !1,
        229,
      ));
    let s = this.digit || String(this.values[this.values.length - 1] ?? 0);
    (this.text(s, o + 247, i + 88, s.length > 12 ? 18 : 25, X, "right", !0, 228),
      ["余额", "月租", "实测面积"].forEach((r, l) => {
        let a = [e.s.cash, e.s.rent || null, e.s.leases[e.lot.id]?.checked ? e.lot.area : null][l];
        this.button(
          o + 10 + l * 84,
          i + 118,
          80,
          28,
          r,
          () => {
            if (a === null)
              return e.toast(l === 1 ? "请先向房东询问月租" : "请先实地看铺，测量面积", "warn");
            ((this.digit = String(a)), (this.next = !1), (this.equation = ""));
          },
          a === null ? "#664338" : "#946447",
          a === null ? "#ddc8ac" : "white",
          12,
        );
      }),
      [
        "AC",
        "\u232B",
        "%",
        "\xF7",
        "7",
        "8",
        "9",
        "\xD7",
        "4",
        "5",
        "6",
        "\u2212",
        "1",
        "2",
        "3",
        "+",
        "0",
        ".",
        "=",
      ].forEach((r, l) => {
        let a = l % 4 === 3 || l < 3;
        this.button(
          o + 10 + (l % 4) * 63,
          i + 153 + Math.floor(l / 4) * 41,
          r === "=" ? 122 : 59,
          36,
          r,
          () => this.key(r),
          r === "=" ? D : a ? l1 : "white",
          r === "=" ? "white" : a ? D : X,
          17,
        );
      }));
  }
};
var J8 = (t) => f1(t.at) + "\u2013" + f1(t.until);
function N4(t) {
  let n = f0(t);
  if (!n || !n.from.some(Boolean)) return "";
  let e = (o) => {
    let i = Math.max(...o),
      s = J4.filter((r, l) => o[l] === i);
    return (
      (s.length === 1
        ? s[0] + " "
        : s.length === 2
          ? s.join("、") + "各 "
          : s.length + " 向并列各 ") + i
    );
  };
  return "来向最多 " + e(n.from) + " \xB7 去向最多 " + e(n.to) + " 人次";
}

