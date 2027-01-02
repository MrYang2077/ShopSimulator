var Walking = class {
  constructor(n) {
    this.p = n;
    this.active = !1;
    this.path = [];
    this.label = "";
  }
  get net() {
    return E2(i2[this.p.lot.city]);
  }
  doors(n, e) {
    return this.net.plan.net.shops[e.networkId].map((o) => this.net.points[o]);
  }
  start() {
    let n = this.p;
    ((this.active = !0), (this.back = void 0), this.reset(), n.close(), (n.card = !1), this.near());
  }
  marker(shop) {
    return shop.mall?mallWorldPoint(...mallPlanUnits(shop.floor)[shop.room-1].door):this.doors(null,shop)[0];
  }
  near() {
    let n = this.p;
    const [x,y]=n.lot.mall?this.marker(n.lot.shop):[n.lot.shop.x,n.lot.shop.y];
    ((n.z = 1.38),
      (n.dx = 216 - x * n.z),
      (n.dy = (n.H - 96) / 2 - y * n.z),
      n.pan(0, 0));
  }
  reset() {
    this.mallTarget=undefined;
    this.liftMetres=0;
    ((this.path = []), (this.end = void 0), (this.label = ""), (this.report = void 0), (this.previewMin = 0));
  }
  select(n, e, o = 4, target) {
    if ((this.reset(), (this.end = this.net.snap(n, o)), !this.end))
      this.p.toast("这里无法通行，请改选路边或出入口", "warn");
    else {
      this.label = e;
      if(target?.mall)this.mallTarget=target;
      let pr = this.route();
      this.previewMin = pr.length > 1 ? Math.max(1, Math.ceil((v3(pr)+this.liftMetres) / 75)) : 0;
      let i = this.p,
        pt = this.mallTarget?this.marker(this.mallTarget):this.end,
        s = pt[0] * i.z + i.dx,
        r = pt[1] * i.z + i.dy;
      (s < 25 || s > 408 || r < 85 || r > i.H - 172) &&
        ((i.dx = 216 - i.z * pt[0]), (i.dy = (i.H - 96) / 2 - i.z * pt[1]), i.pan(0, 0));
    }
  }
  tap(n, e) {
    let o = this.p,
      i = (n - o.dx) / o.z,
      s = (e - o.dy) / o.z;
    this.select([i, s], "地图选点（已标记终点）", 15);
  }
  gate(n, e) {
    let o = n.estate.gates[e];
    this.select(this.net.points[n.estate.nodes[e]], n.name + " \xB7 " + o[3], 0.1);
  }
  place(n) {
    let e = n.estate;
    if (!e?.gates.length) {
      let i = this.p.cityData.buildings.findIndex((s) => s.place === n);
      i >= 0 ? this.building(i) : this.select([n.x, n.y], n.name, 36);
      return;
    }
    let o = this.p.lot;
    this.gate(n, this.net.closestGate(this.doors(o, o.shop), e.nodes));
  }
  building(n) {
    let e = this.p.cityData.buildings[n],
      o = this.net.plan.net.doors[n];
    this.select(this.net.points[o], e.label + " \xB7 楼门", 0.1);
  }
  underpass(n, e) {
    let o = n === 230 ? "西桥路" : "东桥路",
      i = e < 490 ? "铁路" : "高速",
      s = o + " \xB7 " + i + "下穿通道";
    return this.passage(
      s,
      n,
      e,
      0,
      7.96,
      "行人沿桥下两侧的人行道通过。" + i + "沿线没有平交路口，去对面要绕到西桥路或东桥路。",
      "放大查看通道",
    );
  }
  cityGate(n, e, o) {
    let i = this.net.plan.cityGates?.find((s) => s[0] === n);
    if (i)
      return this.passage(
        n,
        e,
        o,
        i[3],
        8.96,
        "城内外步行要从四座城门进出。门边两条人行道通往不同街巷，隔街还需走斑马线。",
        "放大查看城门",
      );
  }
  passage(n, e, o, i, s, r, l) {
    let a = this.p,
      c = () => {
        this.active || this.start();
        let h = this.doors(a.lot, a.lot.shop),
          f = [-s, s]
            .map((d) => this.net.snap([e + d * Math.cos(i), o + d * Math.sin(i)], 0.25))
            .filter((d) => !!d)
            .map((d) => {
              let prev = this.end;
              this.end = d;
              let rt = this.route();
              this.end = prev;
              return { point: d, route: rt };
            })
            .filter((d) => d.route.length > 1)
            .sort((d, u) => v3(d.route) - v3(u.route));
        if (!f.length) return a.toast("找不到通道入口，请在路边选点", "warn");
        this.select(f[0].point, n, 0.2);
      };
    if (this.active) return c();
    a.popup(
      n,
      r +
        `
从 ` +
        a.lot.title +
        " 出发，确认测距后才计时。",
      ["从当前店铺测到这里", c],
      [l, () => a.locatePoint([e, o], 2.1)],
      ["回到地图", () => {}],
    );
  }
  metro(n, e) {
    let o = m5(i2[this.p.lot.city]).find((s) => s.id === n);
    if (!o) return;
    let i = o.entrances.find((s) => s.id === e) ?? o.entrances[0];
    this.select(this.net.points[i.node], o.name + " \xB7 " + i.label, 0.1);
  }
  shop(n, e) {
    if (e === this.p.lot.shop) {
      (this.reset(), this.p.toast("这里是起点，请再点一个目的地"));
      return;
    }
    this.select(
      this.doors(n, e)[
        this.net.closestGate(
          this.doors(this.p.lot, this.p.lot.shop),
          this.net.plan.net.shops[e.networkId],
        )
      ],
      e.vacant ? e.title : e.title + " \xB7 " + e.name,
      2, e,
    );
  }
  fit() {
    let n = this.p,
      e = this.path.map((i) => i[0]),
      o = this.path.map((i) => i[1]);
    ((n.z = Math.min(
      6,
      326 / (Math.max(...e) - Math.min(...e) + 1),
      (n.H - 292) / (Math.max(...o) - Math.min(...o) + 1),
    )),
      (n.dx = 195 - (n.z * (Math.max(...e) + Math.min(...e))) / 2),
      (n.dy = (n.H - 94) / 2 - (n.z * (Math.max(...o) + Math.min(...o))) / 2));
  }
  route() {
    let n = this.p,
      e = n.lot;
    const start=e.shop,target=this.mallTarget;
    this.liftMetres=0;
    if(start.mall&&target){
      this.liftMetres=32*Math.abs(start.floor-target.floor);
      return mallPassage(start,target).path;
    }
    const street=this.net.find(this.doors(e, e.shop), this.end, (o, i) => {
      let s = this.net.points[o],
        r = this.net.points[i];
      return m0(this.net.plan, n.s.seed, n.s.mapId ?? 0, n.s.time, s, r)
        ? 1 / 0
        : Y4(this.net.plan, n.s.seed, n.s.mapId ?? 0, n.s.time, s, r);
    });
    if(!street.length||!start.mall&&!target)return street;
    const shop=target||start,entry={gate:mallRoomGate(shop.floor,shop.room),floor:1};
    this.liftMetres=32*(shop.floor-1);
    return target?[...street,...mallPassage(entry,target).path]:[...mallPassage(start,entry).path,...street];
  }
  measure() {
    let n = this.p,
      e = n.lot,
      o = n.s.time,
      i = this.route();
    if (i.length < 2) {
      (this.reset(), n.toast("未找到可走的路线，请换个点", "warn"));
      return;
    }
    let s = v3(i)+this.liftMetres,
      r = Math.max(1, Math.ceil(s / 75));
    n.pay(r, 0) &&
      ((this.path = i),
      (n.s.walks[e.id] = s),
      n.has("路线") || n.s.seen.push("路线:" + e.id),
      (this.report = {
        label: this.label,
        topic: "步行路线",
        body:
          e.title +
          " \u2192 " +
          this.label +
          `
步行 ` +
          s +
          " 米 \xB7 " +
          r +
          " 分钟",
        key: "路线/" + e.id + "/" + this.end.join(",") + (this.mallTarget?"/"+this.mallTarget.networkId:""),
        origin: e.id,
        at: o,
        until: n.s.time,
        path: i,
        liftMetres:this.liftMetres,
        environment: {
          label: B3(n.s.seed, n.s.mapId ?? 0, o),
          weather: H2(n.s.seed, n.s.mapId ?? 0, o).kind,
          season: N3(u5(o)),
          daypart: g3(d5(o)),
        },
      }),
      n.field.commit(this.report),
      this.fit());
  }
  review(n, e) {
    if (n.oldRoute)
      return this.p.popup(
        "旧路网记录",
        `街道布局已更新，原路线仅供参考。
` + n.body,
        ["从当前铺面重新测距", () => this.start()],
        ["返回笔记", e],
      );
    (this.start(),
      (this.back = e),
      (this.report = n),
      (this.path = n.path),
      (this.end = this.path[this.path.length - 1]),
      (this.label = n.label),
      this.fit());
  }
  draw() {
    let n = this.p,
      e = n.ctx,
      o = n.H - 152,
      i = ([h, f]) => [h * n.z + n.dx, f * n.z + n.dy],
      s = this.back ? n.all[this.report.origin].title : n.lot.title;
    (this.back ? (n.hits = []) : n.hits.unshift([0, 55, 432, o - 55, () => this.tap(...n.lastTap)]),
      this.path.length &&
        (e.beginPath(),
        this.path.forEach((h, f) => {
          let [d, u] = i(h);
          f ? e.lineTo(d, u) : e.moveTo(d, u);
        }),
        (e.lineJoin = "round"),
        (e.lineCap = "round"),
        (e.lineWidth = 8),
        (e.strokeStyle = "white"),
        e.stroke(),
        (e.lineWidth = 4.5),
        (e.strokeStyle = D),
        e.stroke()));
    let r = (h, f, d) => {
      let [u, p] = i(h),
        g = p < 88 ? p + 15 : p - 15;
      (n.box(u - 14, g - 14, 28, 28, 14, d, "white"),
        n.text(f, u, g, 15, "white"),
        n.box(u - 3, p - 3, 6, 6, 3, d, "white"));
    };
    (r(this.path[0] ?? this.marker(n.lot.shop), "起", "#108362"),
      this.end && r(this.path[this.path.length-1]??(this.mallTarget?this.marker(this.mallTarget):this.end), "终", "#e66628"),
      n.box(10, 10, 412, 44, 18, "#fff9ee", "#744b38"),
      n.text("步行实测", 25, 33, 16, D, "left"),
      n.paper.text("从 " + s + " 出发", 112, 33, 15, X, "left", !0, 224));
    let l = () => {
      this.active = !1;
      let h = this.back;
      ((this.back = void 0), n.locate(n.lot), h?.());
    };
    (n.text(this.back ? "返回" : "退出", 383, 33, 15, D),
      n.hits.push([0, 0, 432, 58, () => {}], [347, 8, 76, 48, l]));
    let a = (h, f, d, u, p, g, m = !1) => {
      n.paper.button(h, f, d, u, p, g, m ? D : l1, m ? "white" : D);
    };
    (a(367, 73, 52, 40, "全区", n.overview),
      a(367, 118, 52, 40, this.path.length ? "全程" : "起点", () =>
        this.path.length ? this.fit() : this.near(),
      ),
      a(367, 163, 52, 40, "＋", () => n.zoom(n.z * 1.5)),
      a(367, 208, 52, 40, "\u2212", () => n.zoom(n.z / 1.5)),
      n.hits.push([0, o, 432, 152, () => {}]),
      n.box(0, o, 432, 177, 22, "#fff8e9", "#684832"));
    let c = this.report;
    if (c) {
      let h = this.path[0],
        f = this.path[this.path.length - 1],
        d = Math.round(Math.hypot(h[0] - f[0], h[1] - f[1])),
        { via: u, stripes: p } = this.net.details(this.path);
      n.paper.text(
        "直线 " + d + " 米   \xB7   过街 " + p + " 次" + (u ? "   \xB7   经" + u : ""),
        20,
        o + 75,
        13,
        q,
        "left",
        !1,
        392,
      );
    }
    if (
      (n.paper.text(
        this.label || "点地图选择目的地",
        20,
        o + (c ? 20 : 29),
        this.label.length > 18 ? 16 : 19,
        X,
        "left",
        !0,
        392,
      ),
      n.paper.text(
        c
          ? (v3(this.path)+(c.liftMetres??0)) + " 米    \xB7    步行 " + (c.until - c.at) + " 分钟"
          : this.end
            ? "可直接改点，按每分钟 75 米估算用时"
            : "点楼栋测到楼门（绿点），点院门只测到门口",
        20,
        o + (c ? 48 : 61),
        15,
        c ? D : q,
        "left",
        !!c,
        392,
      ),
      this.back)
    ) {
      a(16, o + 86, 400, 48, "返回笔记", l, !0);
      return;
    }
    if (
      (a(
        16,
        o + 86,
        144,
        48,
        c ? "再测一条" : "返回店铺",
        c
          ? () => {
              (this.reset(), this.near());
            }
          : l,
      ),
      c)
    )
      a(
        170,
        o + 86,
        246,
        48,
        "查看路线笔记",
        () => {
          (l(), n.book.open(n.lot.id, 3));
        },
        !0,
      );
    else if (this.end) {
      let f = this.previewMin || 0;
      a(
        170,
        o + 86,
        246,
        48,
        f ? "开始测距  \xB7  " + f + " 分钟" : "开始测距",
        () => this.measure(),
        !!f,
      );
    } else a(170, o + 86, 246, 48, "缩小看全区", n.overview, !0);
  }
};

