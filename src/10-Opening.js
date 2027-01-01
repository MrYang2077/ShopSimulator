var v6 = (t) => S2(t.seed, t.mapId),
  t8 = (t) => v6(t).title + "  \xB7  " + (t.person ?? C0[1][0]) + "  \xB7  " + e8[t.difficulty ?? 1],
  Opening = class extends Paper {
    constructor() {
      super(...arguments);
      this.person = 1;
      this.rank = 1;
      this.map = 0;
      this.startAt = 570;
      this.pickDate = () => {
        let e = o5[this.map].id === 8,
          o = e
            ? [
                [570, "平季"],
                [31 * 1440 + 570, "旺季"],
                [61 * 1440 + 570, "劳动节高峰"],
                [275 * 1440 + 570, "淡季"],
              ]
            : [
                [570, "平日"],
                [1800, "平日清晨"],
                [2 * 1440 + 360, "开局赶早集"],
                [7 * 1440 + 360, "下个早集"],
              ];
        this.p.popup(
          "选择开局日期",
          e
            ? "4、5、7、8、10 月是旺季，12 月到次年 2 月是淡季。节假日山门客流大增。"
            : "每月逢三、八赶集，05:00 开集，13:00 散集。早上六点开局正好赶上集市高峰。",
          ...o.map(([i, s]) => [
            y1(i).split(" ")[0] + " " + f1(i) + " \xB7 " + s,
            () => {
              this.startAt = i;
            },
          ]),
        );
      };
      this.unlocked = false;
      this.occupied = !1;
      this.saves = [];
      this.back = () => {};
      this.fromGame = !1;
      this.newRun = () => {
        if(!this.unlocked){this.map=0;this.startAt=570;}
        let e = this.p,
          [o, i, s] = C0[this.person],
          r = () =>
            e.withLoading("正在走入" + o5[this.map].title, () => {
              let l = this.fromGame ? e.s : this.auto,
                a = l && v6(l).id === o5[this.map].id ? v6(l).variant + 1 : 0,
                c = o5[this.map].id,
                h = K3(Q4(c, a), c);
              if(!this.unlocked)h.firstShop="learning";
              ((h.time = h.cityStart = h.startedAt = this.startAt),
                (h.capital = h.cash = i),
                (h.person = o),
                (h.difficulty = this.rank),
                (h.living = Math.round(s * pt[this.rank])),
                e.load(h));
            });
        this.fromGame || this.occupied
          ? e.popup(
              "开始新的一局？",
              o +
                " \xB7 " +
                e8[this.rank] +
                " \xB7 " +
                o5[this.map].title +
                (this.startAt === 570 ? "" : " \xB7 " + y1(this.startAt)) +
                `
新开一局会覆盖当前自动存档，三个手动存档会保留。`,
              ["确认开局", r],
              ["再考虑一下", () => {}],
            )
          : r();
      };
    }
    get active() {
      return !!this.screen;
    }
    home(e) {
      (this.p.close(),
        (this.p.calc.open = !1),
        (this.auto = p4(e)),
        (this.occupied = !!e),
        (this.saves = [1, 2, 3].map((o) => p4(this.p.read(o)))),
        (this.unlocked = this.unlocked || firstShopUnlocked(this.p,[this.auto,...this.saves])),
        (this.screen = "home"),
        (this.p.dirty = !0),
        e && !this.auto && this.p.toast("自动存档无法读取，请检查手动存档", "warn"));
    }
    leave() {
      ((this.screen = void 0), (this.auto = void 0), (this.saves = []));
    }
    setup(e) {
      let o = this.p;
      this.fromGame = !!e;
      let i = e ? o.s : this.auto;
      if(e&&i?.firstShop!=="learning")this.unlocked=true;
      ((this.person = Math.max(
        0,
        C0.findIndex((s) => s[0] === (i?.person ?? C0[1][0])),
      )),
        (this.rank = i?.difficulty ?? 1),
        (this.map = this.unlocked && i && playableMaps.some(m => m.id === v6(i).id) ? v6(i).plan : 0),
        (this.startAt = 570),
        (this.back = e
          ? () => {
              (this.leave(), e());
            }
          : () => {
              this.screen = "home";
            }),
        (this.screen = "setup"),
        o.close(),
        (o.calc.open = !1));
    }
    resume(e) {
      this.p.withLoading(e.done ? "正在整理经营复盘" : "正在回到街区", () => this.p.load(e));
    }
    draw() {
      let e = this.p;
      ((this.y = 0),
        J3(e),
        this.screen === "home"
          ? this.title()
          : this.screen === "setup"
            ? this.create()
            : this.manual());
    }
    title() {
      let e = this.p,
        o = e.ctx,
        i = e.H,
        s = Math.min(110, Math.max(0, (i - 700) / 2));
      this.y = Math.max(0, (i - 700 - 2 * s) / 2);
      let r = this.auto,
        l = this.saves.some(Boolean);
      _3(o, 432, 19, 24, "#ec8051", "#ffe3a0");
      let a = 78 + s * 0.48;
      (o.save(),
        o.translate(216, this.y + a),
        (o.font = '900 47px "Microsoft YaHei",sans-serif'),
        (o.textAlign = "center"),
        (o.textBaseline = "middle"),
        (o.lineJoin = "round"),
        Array.from("开店模拟器").forEach((p, g) => {
          (o.save(),
            o.translate((g - 2) * 55, [2, -3, 1, -2, 2][g]),
            o.rotate([-0.09, 0.04, -0.04, 0.065, -0.04][g]),
            (o.lineWidth = 8),
            (o.strokeStyle = "#643823"),
            o.strokeText(p, 0, 4),
            (o.lineWidth = 7),
            o.strokeText(p, 0, 0),
            (o.fillStyle = g < 2 ? "#ffbf59" : "#fff6d2"),
            o.fillText(p, 0, 0),
            o.restore());
        }),
        o.restore(),
        this.icon("star", 49, a + 3, 19, r1),
        this.icon("star", 383, a + 3, 19, r1),
        typeof openBgmMenu === "function" &&
          this.button(
            350,
            24,
            70,
            30,
            BGM.enabled ? "♪ 音乐" : "♪ 静音",
            () => openBgmMenu(e),
            BGM.enabled ? "#fff7e0" : "#e9d7bd",
            BGM.enabled ? D : q,
            13,
          ),
        this.box(141, a + 39, 150, 31, 15, D),
        this.text("街 坊 手 账", 216, a + 55, 16, "white", "center"));
      let c = a + 84 + s * 0.18,
        h = 240 + s * 0.36;
      (this.box(12, c + 3, 408, h, 23, "#a97147"),
        this.box(12, c, 408, h, 23, "#fff5d6", U1),
        o.save(),
        this.box(16, c + 4, 400, h - 8, 19, "#ffe7b7"),
        o.clip(),
        mt(o, 16, c + this.y + 4, 400, h - 8),
        o.restore());
      let f = c + h + 22 + s * 0.26,
        d = (p, g) => this.button(30, f + 85, 372, 59, p, g, D, "white", 21);
      r
        ? (this.box(30, f - 5, 372, 76, 15),
          this.icon("book", 57, f + 32, 25, D),
          this.text(t8(r), 82, f + 18, 15, X, "left", !0, 305),
          this.text(
            y1(r.time) +
              "  " +
              f1(r.time) +
              "   \xB7   " +
              y6(r.cash) +
              (r.done ? "  \xB7 已复盘" : ""),
            82,
            f + 46,
            14,
            q,
            "left",
            !1,
            304,
          ),
          d("继续游戏", () => this.resume(r)))
        : (this.text("第一家店，开在哪儿？", 216, f + 14, 21, X, "center"),
          this.text("走街找铺、蹲点看客流，盘下属于你的小店。", 216, f + 48, 15, q, "center", !1),
          d("新游戏", () => this.setup()));
      let u = () => {
        if (!l) return e.toast("还没有手动存档，进游戏点左上角余额打开账本可保存");
        this.screen = "saves";
      };
      (r
        ? (this.button(30, f + 158, 180, 48, "新游戏", () => this.setup(), v1, X, 16),
          this.button(222, f + 158, 180, 48, "读取存档", u, "white", X, 16))
        : this.button(30, f + 158, 372, 48, "读取存档", u, "white", X, 16),
        this.text("V0.16    \xB7    存档保存在当前浏览器", 216, f + 239 + s * 0.32, 13, q, "center", !1));
    }
    manual() {
      let e = this.p;
      ((this.y = Math.min(68, (e.H - 700) * 0.35)),
        this.head("街坊手账   /   本机存档", "读取存档", () => (this.screen = "home"), 130),
        this.saves.forEach((o, i) => {
          let s = 105 + i * 148;
          if (
            (this.box(17, s, 398, 133, 17),
            this.icon("book", 47, s + 30, 23, o ? D : q),
            this.text("存档 " + (i + 1), 69, s + 30, 17),
            !o)
          ) {
            this.text("空存档", 216, s + 79, 16, q, "center", !1);
            return;
          }
          (this.text(t8(o), 35, s + 66, 16),
            this.text(
              y1(o.time) + "  " + f1(o.time) + "  \xB7  " + y6(o.cash),
              35,
              s + 101,
              15,
              q,
              "left",
              !1,
            ),
            this.text("读取 \u203A", 392, s + 30, 15, D, "right"),
            this.hit(17, s, 398, 133, () =>
              e.popup(
                "读取存档 " + (i + 1) + "？",
                t8(o) +
                  `
读取后会替换当前自动存档，三个手动存档不受影响。`,
                ["确认读取", () => this.resume(o)],
                ["取消", () => {}],
              ),
            ));
        }),
        this.text("在游戏内点左上角余额打开账本，即可手动保存。", 216, 585, 15, q, "center", !1),
        this.button(17, 618, 398, 51, "回到主菜单", () => (this.screen = "home"), "white", D));
    }
    create() {
      let e = this.p,
        o = e.ctx,
        i = Math.min(34, Math.floor((e.H - 700) / 7));
      ((this.y = Math.max(0, (e.H - 700 - 5 * i) / 2)),
        this.head("新游戏   /   你的第一家店", "选择人物", this.back, 120));
      let [s, r, l, a] = C0[this.person],
        c = Math.round(l * pt[this.rank]),
        h = 92 + i * 0.35;
      C0.forEach((m, b) => {
        let y = 14 + b * 82,
          x = b === this.person;
        (this.box(y, h + (x ? 0 : 4), 76, 98, 15, x ? l1 : "white", x ? D : "#be976f"),
          K2(o, y + 38, this.y + h + 36 + (x ? 0 : 4), 54, b === 0 || b === 3, b === 1 || b === 3),
          b === 4 && this.icon("star", y + 56, h + 23, 19, r1),
          this.text(Dn[b], y + 38, h + 80 + (x ? 0 : 4), 14, x ? D : X, "center"),
          this.hit(y, h, 76, 103, () => (this.person = b)));
      });
      let f = h + 114 + i * 0.5;
      (this.box(14, f, 404, 149 + i, 15),
        this.text(s, 30, f + 25, 17),
        this.text("本金 " + y6(r), 400, f + 25, 16, D, "right"),
        (o.font = '16px "Microsoft YaHei",sans-serif'));
      let d = "",
        u = 0;
      for (let m of a)
        (o.measureText(d + m).width > 350 &&
          !/[。，]/.test(m) &&
          (this.text(d, 30, f + 59 + u++ * (24 + i * 0.25), 16, q, "left", !1), (d = "")),
          (d += m));
      this.text(d, 30, f + 59 + u * (24 + i * 0.25), 16, q, "left", !1);
      let p = f + 168 + 2 * i;
      (this.text("选择难度", 19, p, 17),
        this.text("每日生活费 " + y6(c), 408, p, 15, D, "right"),
        this.tabs(14, p + 17, 404, 43, e8, this.rank, (m) => (this.rank = m)),
        this.text(
          [
            "房源竞争较少，有更多时间慢慢调查。",
            "正常生活开销，热门铺面会有其他租客竞争。",
            "好铺抢手，调查时留意房东的出租期限。",
            "生活开销翻倍，热门铺面随时可能被抢走。",
          ][this.rank],
          20,
          p + 77,
          14,
          q,
          "left",
          !1,
        ));
      let g = p + 110 + i;
      (this.text("起步街区", 19, g, 17),
        this.text(this.unlocked?"开局后可跨城考察":"首店开门后解锁其他街区", 409, g, 13, q, "right", !1),
        playableMaps.forEach(({ title: m, plan }, b) => {
          const locked=!this.unlocked&&plan!==0;
          let y = b < 3,
            x = 3,
            v = (404 - (x - 1) * 6) / x;
          this.button(
            14 + (y ? b : b - 3) * (v + 6),
            g + (y ? 18 : 65),
            v,
            41,
            locked?m+"（未解锁）":m,
            () => {
              if(locked)return this.p.toast("先在津口老街开门营业，再解锁其他街区");
              (this.map !== plan && (this.startAt = 570), (this.map = plan));
            },
            locked?"#e6dfd1":this.map === plan ? D : "white",
            locked?"#786f63":this.map === plan ? "white" : X,
            locked?11.5:15,
          );
        }),
        [8, 9].includes(o5[this.map].id) &&
          this.button(
            273,
            g + 111,
            143,
            35,
            "开局日 " + y1(this.startAt).split(" ")[0] + " \u203A",
            this.pickDate,
            l1,
            X,
            14,
          ),
        this.text(this.unlocked?o5[this.map].trait:"首店课堂 · 从找铺到开业，12 步带你开第一家店", 20, g + 128, 14, q, "left", !1, this.unlocked?248:390),
        this.button(14, g + 153 + i, 404, 50, this.unlocked?"出发开店":"去津口老街开第一家店", this.newRun, D, "white", 19));
    }
  };

