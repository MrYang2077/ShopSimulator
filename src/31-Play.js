var H4 = "#e66415",
  j1 = (t) => (t < 0 ? "-" : "") + "\xA5" + Math.abs(t).toLocaleString("en-US"),
  t4 = (t, n, e) => Math.max(n, Math.min(t, e)),
  Wo = {
    云岚山景区:
      "游客早进晚出。4、5、7、8、10 月是旺季，12 月至次年 2 月是淡季。节假日山门和接驳站客流大增。",
    稻香早市:
      "每月 3、8、13、18、23、28 日赶集，05:00 开集、13:00 散集。平日以周边村民为主，过铁路和高速要走下穿通道。",
    滨江夜市: "傍晚看人从哪儿进夜市，晚间再看散场的人往哪儿走。",
    古城博物馆: "上午和午后都有参观客流，分两个时段看馆门前的人往哪儿走。",
    峡口机厂: "工人按班次进出。上班和下班时各看一次，留意哪边厂门更热闹。",
  },
  Play = class {
    constructor(n, e, o, i, s = !1) {
      this.ctx = n;
      this.save = e;
      this.sound = i;
      this.interactive = s;
      this.hits = [];
      this.z = 1;
      this.dx = 0;
      this.dy = 0;
      this.panel = null;
      this.paper = new Paper(this);
      this.due = new DueDiligence(this);
      this.drawer = new Drawer(this);
      this.guide = new Guide(this);
      this.field = new Fieldwork(this);
      this.book = new Notebook(this);
      this.inquiry = new Inquiry(this);
      this.calc = new Calculator(this);
      this.lease = new Lease(this);
      this.kitchen = new Kitchen(this);
      this.workshop = new Workshop(this);
      this.opening = new Opening(this);
      this.executing = !1;
      this.title = () => {
        (this.store(), this.opening.home(JSON.stringify(this.s)));
      };
      this.restart = () =>
        this.opening.setup(this.s.done ? () => this.finish(this.s.done) : this.wallet);
      this.close = () => {
        (this.pressEnd(),
          (this.planZoom = void 0),
          (this.onPress = void 0),
          this.drawer.clear(),
          (this.overlay = void 0),
          (this.scrollHook = void 0),
          (this.panel = null));
      };
      this.listOffset = 0;
      this.has = (n) => this.s.seen.includes(this.factKey(n));
      this.help = () =>
        this.show(
          "选址指南",
          `\u2460 先点地图或「找铺」挑铺：橙色为空铺招租，紫色为营业中转让。
\u2461 实地量房并查铺史隐患，在店前蹲点滑动查看两侧客流与去向。
\u2462 点周边建筑、学校和同行调查客源，所有结论都会汇总到「笔记」。
\u2463 向房东问齐 6 项条件后可拿证据谈价，在合同页试算周转金再签约。`,
          ...(this.pickedShop ? [["定位关注铺位", () => this.locate(this.lot)]] : []),
          ["去找铺", this.list],
          ["回到地图", this.close],
        );
      this.wallet = () => {
        let n = this.s;
        this.show(
          "创业账本",
          n.person +
            "   \xB7   第 " +
            (Math.floor(n.time / 1440) - Math.floor((n.startedAt ?? 570) / 1440) + 1) +
            " 天    /    " +
            L1(this.s.mapId ?? this.lot.mapId).title +
            `
起始 ` +
            j1(n.capital) +
            "      可用 " +
            j1(n.cash) +
            `
每日生活费 ` +
            j1(n.living) +
            "    借款 " +
            j1(n.debt) +
            `
每日利息 ` +
            j1(v2(n) - n.living) +
            "    累计 " +
            j1(n.interest) +
            (n.hold
              ? `
已留铺 ` +
                this.all[n.hold.id].title +
                " 至 " +
                y1(n.hold.until) +
                " " +
                f1(n.hold.until)
              : "") +
            (n.sign
              ? `
已签约，首期租金已付。`
              : ""),
          ["创业借款与还款", () => this.bank()],
          ["回本试算", () => this.drawer.worksheet()],
          ...(n.sign && !n.done ? [["退租结算", this.due.release]] : []),
          ["设置", this.settings],
          ["存档管理", () => this.slots()],
          ["重新开局", this.restart],
          ["回到主菜单", this.title],
          ["返回", this.close],
        );
      };
      this.settings = () => {
        const home=this.opening.active;
        const sound=["音乐与音效",()=>this.audio?.settings()];
        if(home) return this.popup("设置","音量偏好和手动存档保存在本机。",
          sound,["读取存档",()=>{this.opening.screen="saves";}]);
        this.popup("设置","每次操作后自动保存。另有三个手动存档位，可随时保存或读取。",
          sound,["存档与读档",()=>this.slots(this.settings)],
          ["回到主菜单",this.title],["返回游戏",()=>{}]);
      };
      this.slots = (back=this.wallet) => {
        const inGame=back===this.settings;
        const present=inGame ? this.popup.bind(this) : this.show.bind(this);
        present(
          "本机存档",
          "行动后自动保存。手动存档可保留三个进度。",
          ...[1, 2, 3].map((n) => {
            let e = this.read(n),
              o = p4(e),
              i = o
                ? y1(o.time) + " " + f1(o.time) + " \xB7 " + S2(o.seed, o.mapId).title
                : e
                  ? "无法读取"
                  : "空",
              s = () => {
                try {
                  (this.write(n, JSON.stringify(this.s)),
                    this.slots(back),
                    this.toast("已保存至存档 " + n, "ok"));
                } catch {
                  this.toast("保存失败，请检查本机存储空间", "warn");
                }
              };
            return [
              "存档 " + n + "    " + i,
              () =>
                this.popup(
                  "存档 " + n,
                  o
                    ? i +
                        `
` +
                        o.person +
                        " \xB7 " +
                        j1(o.cash) +
                        `
保存会替换本栏进度，读取会替换当前自动存档。`
                    : e
                      ? "旧数据无法读取，保存将覆盖该存档。"
                      : "将本局保存在这个空位。",
                  [e ? "覆盖此存档" : "保存当前进度", s],
                  ...(o
                    ? [["读取此进度", () => this.withLoading("正在读取存档", () => this.load(o))]]
                    : []),
                ),
            ];
          }),
          [inGame?"返回设置":"返回账本",back],
        );
      };
      this.read = (n) => "";
      this.write = (n, e) => {};
      this.time = () => {
        let n = this.s;
        this.show(
          "安排时间",
          B3(n.seed, n.mapId ?? 0, n.time) +
            "   " +
            f1(n.time) +
            `
` +
            N3(u5(n.time)) +
            " \xB7 " +
            g3(d5(n.time)) +
            "。看地图和翻笔记不消耗时间。" +
            this.dayHint(),
          ...this.localWait(),
          ...[450, 690, 1020, 1170].map((e) => {
            let o = n2(e - n.time, 1440) || 1440,
              span = o >= 60 ? (o % 60 ? Math.floor(o / 60) + " 小时 " + (o % 60) + " 分" : o / 60 + " 小时") : o + " 分钟";
            return [
              (o + (n.time % 1440) >= 1440 ? "明天 " : "今天 ") + f1(e) + "  等 " + span,
              () => {
                this.withLoading("正在更新街区动态", () => {
                  this.pay(o, 0) && this.close();
                });
              },
            ];
          }),
          ["查看市场变化", this.guide.news],
          ["天气、环境与近期日历", this.environmentPanel],
          ["本地消息与街区公告", this.localNews],
          ["返回", this.close],
        );
      };
      this.environmentPanel = () => {
        let n = this.s,
          e = H2(n.seed, n.mapId ?? 0, n.time),
          o = i2[this.lot.city],
          i = e4(o, n.seed, this.lot.shop.x, this.lot.shop.y),
          s = K4(o, n.seed, n.mapId ?? 0, n.time, this.lot.shop.x, this.lot.shop.y),
          r = c9(n.time, 7, n.seed, n.mapId ?? 0);
        this.show(
          "天气与环境",
          B3(n.seed, n.mapId ?? 0, n.time) +
            `
` +
            f1(n.time) +
            " \xB7 " +
            g3(d5(n.time)) +
            " \xB7 " +
            e.label +
            "（持续到 " +
            f1(e.until) +
            `）
日照 ` +
            f1(U4(n.time).sunrise) +
            "\u2013" +
            f1(U4(n.time).sunset) +
            "；当前" +
            N3(u5(n.time)) +
            `。
校历 \xB7 ` +
            W2(n.seed, n.mapId, n.time).label +
            `（清晨六点暴雨当天停课）
` +
            (n.leases[this.lot.id]?.checked ||
            n.folders
              .find((l) => l.lot === this.lot.id)
              ?.entries.some((l) => l.topic === "水电与设备" && l.rating !== "上次挂牌")
              ? "本铺雨天积水风险 " + Math.round(i * 100) + "%"
              : "积水风险待查铺核实") +
            " \xB7 当前积水 " +
            (s.blocked ? "严重，附近路段封闭" : s.wading ? "可通行但会绕行" : "无") +
            `
未来七日天气（按每日午间预报）
` +
            r.map(
              (l) =>
                l.date +
                " 周" +
                l.weekday +
                "  " +
                l.label +
                "  " +
                l.weather +
                "  " +
                V5(n.seed, n.mapId, l.at).replace("非赶集日", "").replace(" \xB7 假日高峰", ""),
            ).join(`
`),
          ["本地消息与街区公告", this.localNews],
          ["安排时间", this.time],
          ["返回", this.close],
        );
      };
      this.localNews = () => {
        let n = this.s,
          e = W3(n.seed, n.mapId ?? 0, n.time),
          o = e.filter((s) => s.verified),
          i = e.filter((s) => !s.verified);
        this.show(
          "本地消息",
          "已核实公告 " +
            o.length +
            " 条　\xB7　未核实传闻 " +
            i.length +
            ` 条
公告按生效时间影响街区，传闻真假难辨请自行核实。`,
          ...o.map((s) => [
            "公告 \xB7 " +
              s.title +
              " \xB7 " +
              ({ announced: "预告", active: "生效中", ended: "已结束" }[W5(s, n.time)] ?? ""),
            () => this.eventDetail(s),
          ]),
          ...i.map((s) => ["传闻 \xB7 " + s.title, () => this.eventDetail(s)]),
          ["回到地图", this.close],
        );
      };
      this.eventDetail = (n) => {
        let e = W5(n, this.s.time),
          o = {
            hidden: "尚未发布",
            rumour: "未核实传闻",
            announced: "已预告，尚未生效",
            active: "正在生效",
            ended: "已结束（历史记录保留）",
          }[e];
        this.popup(
          n.title,
          n.target +
            `
状态：` +
            o +
            `
来源：` +
            n.source +
            (n.verified
              ? `
发布时间 ` +
                y1(n.announceAt) +
                " " +
                f1(n.announceAt) +
                "，生效 " +
                y1(n.startAt) +
                " " +
                f1(n.startAt) +
                (n.kind === "metro-open"
                  ? " 起施工，" + y1(m5(i2[this.lot.city])[1].opensAt) + " 09:00 开通"
                  : "") +
                (n.kind === "policy" ? " 上学日 07:00\u201309:00、16:00\u201318:00 外卖限行" : "") +
                (n.endAt !== void 0 ? "，结束 " + y1(n.endAt) + " " + f1(n.endAt) : "") +
                (n.phases
                  ? `
阶段：` + n.phases.join(" \u2192 ")
                  : "") +
                `
公告已核实，后续蹲点与调查记录会同步标注生效时段。`
              : `
街头传闻未经核实，真假难辨，建议多日蹲点亲自验证。`),
          ["在地图上定位相关地点", () => this.locatePoint(S9(n, i2[this.lot.city]), 2.8)],
          ["返回本地消息", () => {}],
          ["回到地图", this.close],
        );
      };
      this.card = !0;
      this.pickedShop = !1;
      this.eventStamp = "";
      this.walk = new Walking(this);
      this.lastTap = [0, 0];
      this.dirty = !0;
      this.H = 768;
      this.reset = () => {
        var o, i, s, r, l;
        ((this.coach = 0),
          (this.walk.active = !1),
          this.opsLive?.reset(),
          (o = this.s).walks ?? (o.walks = {}),
          (i = this.s).archive ?? (i.archive = []),
          (s = this.s).leases ?? (s.leases = {}),
          (this.s.deadlines ??= {}),
          (this.s.fees ??= {}),
          (this.s.findings ??= {}));
        let n = this.s;
        if (n.mapId != null && !o5.some((a) => a.id === n.mapId)) {
          let a = n.mapId,
            c = S2(n.seed, a).id;
          if (
            (n.districts ?? (n.districts = {}),
            (n.districts[a] = JSON.stringify({ ...n, districts: {} })),
            [3, 5, 6, 7].includes(a))
          )
            for (let h of [...n.archive, ...(n.folders ?? []).flatMap((f) => f.entries)])
              h.path && (h.path = h.path.map(([f, d]) => [1e3 - f, d]));
          if (
            (n.districts[c] && ((n.districts[100 + a] = n.districts[c]), delete n.districts[c]),
            n.market)
          ) {
            let h = new Set(n.openings ?? []);
            n.originalListings = Object.keys(n.market.shops)
              .map(Number)
              .filter((f) => !h.has(f))
              .sort((f, d) => f - d);
          }
          ((n.mapId = c),
            n.notes.unshift(
              "原地图已下线，沿用" + L1(c).title + "的底图。镜像门牌可能变化，旧笔记保留原称呼。",
            ));
        }
        (n.mapId ?? (n.mapId = S2(n.seed).id),
          n.mapVariant ?? (n.mapVariant = S2(n.seed, n.mapId).variant),
          n.cityStart ?? (n.cityStart = n.time),
          n.board ?? (n.board = []),
          n.travel ?? (n.travel = 0),
          n.districts ?? (n.districts = {}),
          n.openings ?? (n.openings = []),
          n.startedAt ?? (n.startedAt = 570),
          n.worksheets ?? (n.worksheets = {}),
          n.brandSeed ?? (n.brandSeed = n.seed),
          n.leaseExtras ?? (n.leaseExtras = 0),
          n.payroll ?? (n.payroll = 0));
        let e = Z4(n.mapId);
        if ([8,9,12].includes(n.mapId) && (n.roadEdition ?? 1) < e) {
          if (n.market && !n.originalListings?.length) {
            let a = new Set(n.openings);
            n.originalListings = Object.keys(n.market.shops)
              .map(Number)
              .filter((c) => !a.has(c))
              .sort((c, h) => c - h);
          }
          // 新招租铺排在原挂牌和动态空铺之后，已保存的 lot.id 不能移动。
          if(n.mapId===12 && n.market){
            for(let id=mallExpansionStart;id<mallExpansionStart+64;id++){
              const {floor,room}=venueSpec(12,id);
              if(!mallVacant(n.seed,floor,room)||n.market.shops[id])continue;
              n.openings.push(id);
              n.market.shops[id]={phase:"empty",since:n.time,name:mallRestaurants[floor-1][room-1],history:[],next:0};
            }
          }
          for (let a of [
            ...n.archive,
            ...(n.folders ?? []).flatMap((c) => c.entries),
            ...Object.values(n.findings ?? {}),
          ])
            a.path && (a.oldRoute = !0);
          ((n.walks = {}),
            n.notes.unshift(
              n.mapId===12 ? "星港会展城已重建，保留原租约与商场房号，街铺地址有变化。旧路线可在笔记里查看并重新测距。" :
              "街道路网已更新，原有商铺和租约保留。门牌可能变化，旧路线请重新测距。",
            ));
        }
        ((n.roadEdition = e),
          (this.cityData = i4(
            n.seed,
            n.openings,
            n.market?.shops,
            n.mapId,
            n.time,
            n.originalListings,
            !!n.largeEdition,
          )),
          (this.eventStamp = I5(n.seed, n.mapId, n.time)),
          (r = this.s).deals ?? (r.deals = {}),
          (l = this.s).folders ?? (l.folders = []),
          (this.pickedShop = !!(
            n.sign ||
            n.hold ||
            Object.keys(n.leases || {}).length ||
            (n.folders || []).length ||
            Object.keys(n.walks || {}).length
          )),
          this.refresh(),
          this.locate(
            !n.sign && n.market?.shops[this.lot.shop.networkId]?.phase === "open"
              ? (this.rentals[0] ?? this.lot)
              : this.lot,
            !0,
          ),
          this.s.time === n.startedAt && !this.s.sign && this.overview());
      };
      this.overview = () => {
        (this.close(), (this.card = !1), (this.z = 0.422), this.pan(0, 0));
      };
      this.maps = () => {
        if(learningShop(this))return explainLesson(this,shopLesson(this));
        let n = this.s,
          e = n.mapId ?? this.lot.mapId,
          o = this.paper,
          i = n.sign || n.done || !!n.hold;
        o.page(() => {
          let s = Math.min(26, Math.max(0, (this.H - o.y - 700) / 7));
          (o.head("换地图   /   " + y1(n.time) + "  " + f1(n.time), "跨城考察", this.close, 139),
            o.box(15, 96, 402, 89 + s, 16, l1, "#91b798"),
            o.icon("pin", 44, 119 + s / 3, 24, D),
            o.text("当前 \xB7 " + L1(e).title, 66, 119 + s / 3, 18),
            o.text(j1(n.cash), 397, 119 + s / 3, 19, D, "right"),
            o.text(
              "跨城会花费时间和车费，借款随行，笔记按城保留。",
              32,
              147 + s / 2,
              14,
              q,
              "left",
              !1,
              370,
            ),
            o.text("离开期间，原街区的抢租期限照常倒计时。", 32, 168 + s / 2, 13, r1, "left", !1),
            playableMaps
              .filter((r) => r.id !== e)
              .forEach((r, l) => {
                let a = 195 + s + l * (67 + s),
                  c = Math.abs(r.plan - L1(e).plan),
                  h = 260 + 90 * c;
                (o.box(15, a, 402, 60 + s, 14),
                  o.icon("map", 40, a + 19 + s / 3, 20, D),
                  o.text(r.title, 57, a + 19 + s / 3, 16),
                  n.districts?.[r.id] && o.text("去过", 133, a + 19 + s / 3, 13, D),
                  o.text(4 + c + " 小时 \xB7 " + j1(h), 288, a + 19 + s / 3, 14, X, "right"),
                  o.text(r.trait, 31, a + 43 + s * 0.67, 14, q, "left", !1, 256),
                  o.box(298, a + 9 + s / 2, 106, 42, 12, i ? v1 : D),
                  o.text(
                    i ? "暂不可出发" : "查看行程  \u203A",
                    351,
                    a + 30 + s / 2,
                    15,
                    i ? r1 : "white",
                    "center",
                  ),
                  o.hit(15, a, 402, 60 + s, () => this.travelTo(r.id)));
              }),
            o.text(
              i ? "已留铺、已签约或复盘后不能跨城。" : "查看行程不扣钱，确认出发才会结算。",
              216,
              610 + 7 * s,
              14,
              i ? r1 : q,
              "center",
              !1,
            ),
            o.button(15, 633 + 7 * s, 402, 52, "回到地图", this.close, "white", D));
        });
      };
      this.browser = new ShopView(this);
      this.coach = 0;
      this.pageLots = (n = 0, e = this.rentals, o = !1, i = "") => {
        if (!o) return this.browser.open("map", this.close, e, i);
        let s = () => this.pageLots(0, e, !0);
        this.placeCard(
          "附近铺位",
          "共 " + e.length + " 间",
          ...e.map((r) => [
            r.title +
              "	" +
              (r.shop.vacant ? r.shop.kind : r.shop.name + " \xB7 营业中转让") +
              "    " +
              (this.s.leases[r.id]?.checked ? "实测 " + r.area : "约 " + p2(r).advert) +
              " ㎡",
            () => this.selectShop(r, "map", s),
          ]),
          ["查看全区铺位", this.list],
        );
      };
      this.vacancyList = () => this.browser.open("map", this.close, void 0, void 0, 0);
      this.list = () => this.browser.open("map", this.close);
      this.saleList = () => this.browser.open("map", this.close, void 0, void 0, 1);
      this.owner = (n, e = this.close) => {
        let o = this.s,
          i = this.cityData.strips.flatMap((u) => u.shops)[n],
          s = o.market?.shops[n],
          r = s?.sale,
          l = this.transfers.find((u) => u.shop.networkId === n);
        if (!l || !r || !s)
          return this.popup(
            "询问店主",
            i.title +
              " \xB7 " +
              i.name +
              `
店主说「现在没有转店打算。」`,
            ["返回", e],
          );
        ((r.asked = !0),
          this.field.commit({
            label: l.title,
            origin: l.id,
            topic: "店主转让",
            key: "交接/" + l.id,
            at: o.time,
            until: o.time,
            body: r.reason + "。转让费 " + j1(o.fees[l.id] ?? r.charge) + "，" + x6(r),
          }));
        let a = r.mode === 2 ? 0 : r.stock ? r.value : 0,
          c = o.fees[l.id] ?? r.charge,
          h = o.hold?.id === l.id || o.sign,
          f = () => {
            if ((r.rounds ?? 0) >= 3 || r.refused)
              return this.toast("店主已不愿再让价，当前转让费为 " + j1(c), "warn");
            w2("和原店主谈转让费", c, "只报转让费（最多谈 3 轮），存货按清单另计", 0, c, (u) => {
              if (this.pay(10, 0)) {
                if (
                  (this.refresh(),
                  !this.available.some((p) => p.id === l.id) || o.market?.shops[n]?.sale !== r)
                )
                  this.show("挂牌有变", "店主已撤下转让信息，请重新核对铺位。", [
                    "查看市场变化",
                    this.guide.news,
                  ]);
                else {
                  r.original ?? (r.original = r.charge);
                  r.rounds = (r.rounds ?? 0) + 1;
                  let p =
                    Math.round(
                      (r.original * (/急|回乡/.test(r.reason) ? 0.68 : 0.86)) / 100,
                    ) * 100;
                  let lowball = u < p * 0.7;
                  if (lowball && r.rounds >= 2) {
                    r.refused = !0;
                    r.reply = "报价太低了，没法谈，就按 " + j1(c) + "，不降了。";
                    this.owner(n, e);
                  } else {
                    let g = lowball
                      ? Math.min(c, Math.ceil((p + (c - p) * 0.72) / 100) * 100)
                      : Math.min(c, u >= p ? u : Math.ceil((p + (c - p) * 0.45) / 100) * 100);
                    r.charge = g;
                    r.negotiatedFee = g;
                    let m = o.leases[l.id];
                    (m &&
                      (m.agreed && (m.agreed.fee = g),
                      m.counter && (m.counter.fee = g),
                      (m.lastOffer = void 0),
                      (m.ownerAgreedFee = g),
                      m.asked.includes(5) && (o.fees[l.id] = g)),
                      (r.reply =
                        g === u
                          ? "就按你说的 " + j1(g) + " 交接。"
                          : r.rounds >= 3
                            ? "这是最后一口价了，" + j1(g) + "，不再谈了。"
                            : "再低就不转了，" + j1(g) + " 能接吗？"),
                      this.owner(n, e));
                  }
                }
                (this.store(), (this.dirty = !0), this.draw(0));
              }
            });
          },
          d = () => {
            ((r.stock = !r.stock), this.owner(n, e));
          };
        (this.placeCard(
          "营业中转让  /  " + i.title,
          "在营 \xB7 " +
            i.name +
            "    " +
            lt[r.mode] +
            `
店主「` +
            r.reason +
            "。」" +
            (r.reply
              ? `
店主「` +
                r.reply +
                "」"
              : "") +
            `
转让费 ` +
            (c ? j1(c) : "免收") +
            "    存货估价 " +
            j1(r.value) +
            `
` +
            x6(r) +
            `。
交接合计 ` +
            j1(c + a) +
            `，签约时付给原店主。
房租、押金另算。改做其他品类时，旧货可能用不上。
如未转出，预计 ` +
            y1(s.next) +
            " 撤店。",
          [
            r.mode === 2 ? "看店内 · 整店含货" : r.mode ? "看店内 · 带装修" : "看店内 · 空转",
            () => seeInside(this, l, () => this.owner(n, e)),
          ],
          ...(r.mode === 2 || h
            ? []
            : [[r.stock ? "不接存货，交铺时搬走" : "另购存货  +" + j1(r.value), d]]),
          ...(!h && c ? [["跟店主谈转让费  \xB7  10 分钟", f]] : []),
          ["定位这家店", () => this.locate(l), H4],
          ["调查在营生意", () => this.inquiry.rival(l, i)],
          [
            "联系房东核实租约",
            () => {
              (this.locate(l), this.landlord());
            },
          ],
          ...(o.sign ? [] : [["切换店铺", () => this.pickShop("lease", () => this.owner(n, e))]]),
          ["返回", e],
        ),
          (this.previewLot = l));
      };
      this.call = () => this.guide.live();
      this.watch = () => this.field.picker({ loc: 3, label: this.lot.title });
      this.landlord = () => {
        let n = this.s.market?.shops[this.lot.shop.networkId];
        if (!this.s.sign && n?.phase === "open") return this.competitor(this.lot, this.lot.shop);
        if (n?.sale && !n.sale.asked) return this.owner(this.lot.shop.networkId);
        this.lease.open();
      };
      this.contract = () => {
        let n = this.s,
          e = $1(n);
        if (this.lost()) return;
        if (
          n.market?.shops[this.lot.shop.networkId]?.sale &&
          !n.market.shops[this.lot.shop.networkId].sale.asked
        )
          return this.owner(this.lot.shop.networkId);
        if (!d2(n.leases[this.lot.id]) || n.sign) return this.landlord();
        let o = s5(n, 30).total,
          i = e2(n.seed, this.lot.shop.networkId, this.lot.area, n.mapId),
          s =
            "月租 " +
            j1(n.rent) +
            " \xB7 " +
            n.years +
            " 年，押" +
            e.deposit +
            (e.annual
              ? ` \xB7 年付
月租已含年付优惠，每次预付 12 个月。`
              : "付" + e.months) +
            `
押金 ` +
            j1(n.rent * e.deposit) +
            (e.annual ? "  首年租金 " : "  首期 ") +
            j1(n.rent * e.months) +
            `
转让费 ` +
            j1(e.fee) +
            "    定金抵扣 " +
            j1(e.held) +
            `
` +
            (n.years > 1 && e.rise
              ? "注意，第二年起租金每年递增 " + e.rise + "%。"
              : "合同期内租金不变。") +
            `
` +
            c4(i) +
            `
` +
            At +
            `
` +
            p2(this.lot).rule +
            `。
水 \xA5` +
            e.water +
            "/吨 \xB7 电 \xA5" +
            e.power +
            "/度" +
            (n.leases[this.lot.id].checked
              ? `
` + f6(i)
              : " \xB7 尚未实地量房") +
            (n.market?.shops[this.lot.shop.networkId]?.sale
              ? `
付原店主 \xB7 ` +
                x6(n.market.shops[this.lot.shop.networkId].sale) +
                (n.market.shops[this.lot.shop.networkId].sale.mode
                  ? "\n交接物件 · " +
                    furnitureList(
                      handoverPlan(this.lot, n.market.shops[this.lot.shop.networkId].sale),
                    )
                  : "")
              : "") +
            `
本次付款 ` +
            j1(e.total) +
            " \xB7 余 " +
            j1(n.cash - e.total - o) +
            (o
              ? `
跨日另扣生活费和利息 ` + j1(o)
              : "");
        this.drawer.checkout(
          "租赁合同  /  " + this.lot.title,
          s,
          () => {
            if (n.hold && n.hold.id !== this.lot.id)
              return this.toast("已为其他店留铺，定金到期后才能签这间", "warn");
            let r =
              n.hold?.until ||
              Math.min(
                n.deadlines[this.lot.id] || 1 / 0,
                n.leases[this.lot.id].offerUntil || 1 / 0,
              );
            if (r && r <= n.time + 30)
              return this.show(
                "剩余时间不够签约",
                "完成手续需要 30 分钟。报价过期后，在租的店铺可以重新询价。",
                ["重新问房东", this.landlord],
                ["安排时间", this.time],
              );
            if (n.cash < e.total + o)
              return this.popup(
                "签约资金不足",
                "还差 " + j1(e.total + o - n.cash) + "。本次未签约，也没有扣款。",
                ["打开账本", this.wallet],
                ["继续核对", () => {}],
              );
            st(n)
              ? (lockHandover(n, this.lot),
                this.audio?.cue("sign"),
                this.field.commit({
                  label: this.lot.title,
                  topic: "签约",
                  key: "签约/" + this.lot.id,
                  at: n.time - 30,
                  until: n.time,
                  body: s,
                }),
                this.workshop.open())
              : this.popup("未能签约", "请重新确认本铺的出租状态和报价有效期。本次没有扣款。", [
                  "联系房东",
                  this.landlord,
                ]);
          },
          !n.hold && (n.deadlines[this.lot.id] || (n.leases[this.lot.id]?.offerUntil ?? 0) > n.time)
            ? this.lease.reserve
            : void 0,
          () => this.confirmEnd("放弃"),
        );
      };
      this.menu = () => this.kitchen.open();
      ((this.s = K3()), s || ((this.s = p4(o) ?? this.s), migrateShopLayout(this.s), this.reset()));
    }
    attachAudio(player) {
      this.audio = new ShopAudio(this, player);
      return this.audio;
    }
    popup(n, e, ...o) {
      this.drawer.present(n, e, o);
    }
    placeCard(n, e, ...o) {
      (this.close(), (this.previewLot = void 0), this.drawer.present(n, e, o, !0));
    }
    pressStart(n, e) {
      if (
        (this.pressEnd(), this.busy || this.opening.active || this.drawer.active || this.calc.open)
      )
        return !1;
      let o = this.onPress?.(n, e);
      return o
        ? ((this.chartTouch = { x: n, y: e, horizontal: !!this.planZoom, move: o }),
          (this.dirty = !0),
          !0)
        : !1;
    }
    pressMove(n, e) {
      let o = this.chartTouch;
      if (!o) return !1;
      let i = Math.abs(n - o.x),
        s = Math.abs(e - o.y);
      return !o.horizontal && s > 9 && s > i * 1.15
        ? (this.pressEnd(), !1)
        : (i > 6 && i > s && (o.horizontal = !0), o.move(n, e), (this.dirty = !0), !0);
    }
    pressEnd() {
      if (!this.chartTouch) return !1;
      let n = this.onRelease;
      return ((this.chartTouch = void 0), (this.onRelease = void 0), n?.(), (this.dirty = !0), !0);
    }
    get busy() {
      return !!this.pending;
    }
    withLoading(n, e) {
      if (!this.interactive || this.executing) return e();
      this.queue(n, () => {
        (e(), this.store());
      });
    }
    queue(n, e) {
      this.pending ||
        ((this.message = void 0),
        (this.pending = { label: n, work: e, painted: !1 }),
        (this.dirty = !0));
    }
    toast(n, e = "info") {
      ((this.message = {
        text: n,
        tone: e,
        until: Date.now() + Math.min(3200, 1700 + n.length * 42),
      }),
        (this.dirty = !0));
    }
    banner() {
      let n = this.message;
      if (!n) return;
      let e = this.ctx;
      e.font = 'bold 15px "Microsoft YaHei",sans-serif';
      let o = [],
        i = "";
      for (let c of n.text)
        ((c ===
          `
` ||
          e.measureText(i + c).width > 319) &&
          (o.push(i), (i = "")),
          c !==
            `
` && (i += c));
      i && o.push(i);
      let s = Math.max(146, ...o.map((c) => e.measureText(c).width + 66)),
        r = (432 - s) / 2,
        l = 22 * o.length + 22,
        a = this.overlay?.shopScene || this.planZoom ? Math.max(180,(this.H-l)*.35) : this.lastTap[1] < 167 ? this.H - l - 104 : 86;
      (this.box(r, a + 3, s, l, 15, "#341d1950"),
        this.box(
          r,
          a,
          s,
          l,
          15,
          n.tone === "ok" ? D : n.tone === "warn" ? "#8b3e23" : "#4f352b",
          "#ffe3ad",
        ),
        this.text(
          n.tone === "ok" ? "\u2713" : n.tone === "warn" ? "!" : "i",
          r + 24,
          a + l / 2,
          20,
          "#ffdb88",
        ),
        o.forEach((c, h) => this.text(c, r + 43, a + 22 + 22 * h, 15, "white", "left")));
    }
    frame() {
      const now = Date.now();
      this.audio?.mix(now);
      if (
        this.overlay?.shopScene &&
        !this.opening.active &&
        !this.drawer.active &&
        !this.calc.open &&
        !this.pending
      ) {
        if (typeof isOperating === "function" && isOperating(this.s)) {
          if (!this.opsLive) this.opsLive = new OpsLive(this);
          if (now >= (this.shopTick || 0)) {
            this.shopTick = now + 48;
            if (this.opsLive.tick(now)) this.dirty = true;
          }
        } else if (now >= (this.shopTick || 0)) {
          this.shopTick = now + 145;
          this.dirty = true;
        }
      }
      this.message &&
        this.message.until <= Date.now() &&
        ((this.message = void 0), (this.dirty = !0));
      let n = this.pending;
      if (n) {
        if (!n.painted) return (this.draw(0), (n.painted = !0), !0);
        ((this.pending = void 0), (this.executing = !0));
        try {
          n.work();
        } finally {
          ((this.executing = !1), (this.dirty = !0));
        }
      }
      return this.dirty ? (this.draw(0), !0) : !1;
    }
    store() {
      if (!(this.opening.active || this.pending)) {
        if (!this.s.done) {
          let n = this.s.ops?.active ? "" : Kt(this.s);
          (n && this.toast(n, "warn"), this.s.sign || this.refresh());
        }
        registerFirstShop(this);
        try {
          this.save(JSON.stringify(this.s));
        } catch {
          this.toast("自动保存失败，请检查本机存储空间", "warn");
        }
      }
    }
    show(n, e, ...o) {
      (this.pressEnd(),
        (this.planZoom = void 0),
        (this.onPress = void 0),
        this.drawer.clear(),
        (this.listOffset = 0),
        (this.overlay = void 0),
        (this.scrollHook = void 0),
        (this.panel = { title: n, body: e, opts: o }));
    }
    factKey(n) {
      return n === "客源" && this.lot.type !== "street"
        ? "地点/" + this.lot.name
        : n === "住户" || n === "客源"
          ? n + "/门牌" + this.lot.id
          : n + ":" + this.lot.id;
    }
    pay(n, e) {
      if (y2(this.s, n, e)) return !0;
      let s = this.s;
      if (s.sign && !s.done && s.debt >= 6e4 && (s.relief || s.difficulty >= 2) && s5(s, Math.max(n, 1440)).total > s.cash) {
        this.popup(
          "资金已无法覆盖固定支出",
          "当前现金 " + j1(s.cash) + "，银行普通借款已达上限。你可以打开资金中心尝试变卖闲置设备、退租或结束本局。",
          ["打开资金中心", () => this.workshop.cash()],
          ["暂不处理", () => {}],
        );
      } else {
        this.toast("余额不足，请在账本或资金中心查看资金", "warn");
      }
      return !1;
    }
    bank() {
      let n = this.s,
        e = (o) => {
          if (!o || (o < 0 && !n.debt)) return this.toast("目前没有待还借款", "info");
          if (o>0 && n.debt + o > 6e4)
            return this.toast(
              n.debt >= 6e4 ? "已达到 6 万元借款上限" : "超出额度，还能借 " + j1(6e4 - n.debt),
              "warn",
            );
          if (n.debt + o < 0) return this.toast("还款多于欠款，还需归还 " + j1(n.debt), "warn");
          if (o<0 && n.cash + o < 0) return this.toast("余额不足，还差 " + j1(-o - n.cash), "warn");
          ((n.cash += o),
            (n.debt += o),
            D2(n, "借款", (o > 0 ? "借入" : "归还") + j1(Math.abs(o))),
            this.bank(),
            this.toast(
              (o > 0 ? "已借入 " : "已归还 ") + j1(Math.abs(o)) + (n.debt ? "" : "，借款已结清"),
              "ok",
            ));
        };
      this.show(
        "创业借款",
        `游戏内可借 6 万，日息万分之五，每过零点结算。
已借 ` +
          j1(n.debt) +
          " \xB7 余额 " +
          j1(n.cash) +
          `
每日利息 ` +
          j1(v2(n) - n.living),
        ["借入 1 万", () => e(1e4)],
        ["借入 3 万", () => e(3e4)],
        ["归还 1 万", () => e(-1e4)],
        ["全部还清", () => e(-n.debt)],
        ["返回账本", this.wallet],
      );
    }
    load(n) {
      this.audio?.stopEffects();
      migrateShopLayout(n);
      (this.opening.leave(),
        (this.s = n),
        this.reset(),
        this.close(),
        this.executing || this.store(),
        n.done ? this.finish(n.done) : n.sign && this.workshop.open());
    }
    localWait() {
      let n = this.s,
        e = n.mapId === 9;
      if (!e && n.mapId !== 8) return [];
      let o = Math.floor(n.time / 1440);
      for (let i = o; i <= o + 7; i++) {
        let s = i * 1440 + (e ? 360 : 480);
        if (s <= n.time || (e ? V5(n.seed, n.mapId, s) === "非赶集日" : x2(s).workday)) continue;
        let r = y1(s).split(" ")[0] + " " + f1(s);
        return [
          [
            (e ? "等到早集" : "等到休息日") + " \xB7 " + r,
            () => {
              let l = i - o;
              this.popup(
                "等到" + r + "？",
                "将扣除 " +
                  l +
                  " 天生活费和利息，共 " +
                  j1(v2(n) * l) +
                  "。等待期间铺面可能被租走，报价和定金也可能到期。",
                [
                  "确认等待",
                  () => {
                    this.withLoading("正在更新街区动态", () => {
                      this.pay(s - n.time, 0) && this.close();
                    });
                  },
                ],
                ["取消", () => {}],
              );
            },
          ],
        ];
      }
      return [];
    }
    dayHint() {
      let n = this.s,
        e = V5(n.seed, n.mapId, n.time);
      return e
        ? n.mapId === 8
          ? `
` +
            e +
            " \xB7 4、5、7、8、10 月旺季，12 月至次年 2 月淡季。节假日游客集中在山门和接驳站。"
          : `
` +
            e +
            (e === "非赶集日" ? "" : " \xB7 " + y3(n.time)) +
            "。每月逢三、八赶集，05:00\u201313:00，早市周边最热闹。"
        : "";
    }
    get all() {
      return this.cityData.lots;
    }
    get rentals() {
      return this.available.filter((n) => n.shop.vacant);
    }
    get transfers() {
      return this.available.filter((n) => !n.shop.vacant);
    }
    get available() {
      return this.all.filter(
        (n) =>
          this.s.leases[n.id]?.patience !== 0 &&
          !n.shop.preparing &&
          this.s.market?.shops[n.shop.networkId]?.phase !== "open" &&
          (!this.s.sign || n.id !== this.lot.id) &&
          (!this.s.deadlines[n.id] ||
            this.s.time < this.s.deadlines[n.id] ||
            this.s.hold?.id === n.id),
      );
    }
    get lot() {
      return this.all[this.s.local?.id ?? 0];
    }
    refresh() {
      let n = this.s;
      if (!(n.sign || n.done)) {
        (this.syncCityTime(), ct(this));
        for (let e of this.all) {
          let o = e.id,
            i = n.leases[o],
            s = n.hold?.id === o;
          if (
            i?.offerUntil &&
            i.offerUntil <= n.time &&
            !s &&
            (!n.deadlines[o] || n.deadlines[o] > n.time)
          ) {
            let r = i.initialRent;
            ((i.counter = i.agreed = i.lastOffer = void 0),
              (i.offerUntil = void 0),
              (i.cited = void 0),
              (i.initialRent = 0),
              (i.asked = i.asked.filter((a) => a !== 0 && a !== 5)),
              (i.renewed = r),
              i.history.unshift({
                at: n.time,
                ask: "",
                reply: "原来的报价过期了，月租和转让费需要重新确认。",
              }),
              delete n.fees[o],
              (n.deals[o] = [0, 3]),
              this.lot.id === o && ((n.rent = 0), (n.years = 3)));
            let l = n.folders.find((a) => a.lot === o)?.entries.find((a) => a.topic === "租赁沟通");
            l &&
              ((l.rating = "报价过期"),
              (l.body =
                `以下为历史报价，请重新询价。
` + l.body));
          }
        }
      }
    }
    syncCityTime() {
      let n = this.s,
        e = I5(n.seed, n.mapId, n.time);
      if (e === this.eventStamp) return;
      let o = n.local?.id ?? 0;
      ((this.cityData = i4(
        n.seed,
        n.openings,
        n.market?.shops,
        n.mapId,
        n.time,
        n.originalListings,
        !!n.largeEdition,
      )),
        (this.eventStamp = e));
      let i = this.cityData.lots[o] ?? this.cityData.lots[0];
      i && r5(n, i);
    }
    locate(n, silent = !1) {
      if (
        ((n = this.all[n.id] || n),
        !this.s.sign && this.s.market?.shops[n.shop.networkId]?.phase === "open")
      ) {
        this.competitor(n, n.shop);
        return;
      }
      if (
        !this.s.sign &&
        this.s.market?.shops[n.shop.networkId]?.sale &&
        !this.s.market.shops[n.shop.networkId].sale.asked
      )
        return ((this.pickedShop = !0), this.owner(n.shop.networkId));
      if (this.s.sign && n.id !== this.lot.id) {
        this.show("已有签约铺位", "本局只能签一间铺。", [
          "查看已租铺位",
          () => this.locate(this.lot),
        ]);
        return;
      }
      if (!silent) this.pickedShop = !0;
      (r5(this.s, n), this.close(), (this.card = !0), this.focusLot(n));
    }
    focusLot(n) {
      this.z = 4.6;
      let [e, o] = n.mapId===12 ? [n.shop.x,n.shop.y] : Z5(n, n.shop.u * 0.68, 1);
      ((this.dx = 210 - e * this.z), (this.dy = (this.H - 206) * 0.5 - o * this.z), this.pan(0, 0));
    }
    pan(n, e) {
      if (this.busy) return;
      if (this.calc.open) return this.calc.move(n, e);
      if (
        this.drawer.scroll(e) ||
        this.opening.active ||
        (this.scrollHook && this.scrollHook(n, e)) ||
        this.panel ||
        this.overlay
      )
        return;
      let o = 1e3 * this.z;
      if (this.walk.active) {
        let s = this.H - 210;
        ((this.dx = o < 360 ? (432 - o) / 2 : t4(this.dx + n, 364 - o, 68)),
          (this.dy = o < s - 78 ? 58 + (s - o) / 2 : t4(this.dy + e, this.H - 192 - o, 102)),
          (this.dirty = !0));
        return;
      }
      this.dx = o <= 432 ? (432 - o) / 2 : t4(this.dx + n, 432 - o, 0);
      let i = this.H - (this.card ? 248 : 54);
      ((this.dy = o < i ? (i - o) / 2 : t4(this.dy + e, i - 20 - o, 48)), (this.dirty = !0));
    }
    zoom(n, e = 216, o = (this.H - (this.card ? 206 : 50)) / 2) {
      if (this.planZoom && !this.busy && !this.drawer.active && !this.calc.open)
        return this.planZoom(n / this.z, e, o);
      if (
        this.busy ||
        this.opening.active ||
        this.drawer.active ||
        this.panel ||
        this.overlay ||
        this.calc.open
      )
        return;
      let i = this.z;
      ((this.z = t4(n, 0.422, 9)),
        this.z < 0.69 && (this.card = !1),
        this.pan((e - this.dx) * (1 - this.z / i), (o - this.dy) * (1 - this.z / i)));
    }
    travelTo(n) {
      if(learningShop(this))return this.toast("首店开门后即可在新局选择其他地图");
      let e = this.s,
        o = e.mapId ?? this.lot.mapId;
      if (n === o) return this.overview();
      if (e.sign || e.done || e.hold)
        return this.toast(e.hold ? "已付定金留铺，暂时不能跨城" : "签约或复盘后不能跨城", "warn");
      let i = Math.abs(L1(o).plan - L1(n).plan),
        s = 240 + 60 * i,
        r = 260 + 90 * i;
      this.popup(
        "前往" + L1(n).title,
        "耗时 " +
          s / 60 +
          " 小时 \xB7 车费和住宿 " +
          j1(r) +
          `
余额、借款、时间和连麦次数随你走。各城铺位与调查分开保留，抢租期限继续计时。`,
        [
          "确认出发",
          () =>
            this.withLoading("正在前往" + L1(n).title, () => {
              if (!this.pay(s, r)) return;
              let l = {
                  ...e.districts,
                  [o]: JSON.stringify({ ...e, venture: void 0, provisions: void 0, districts: {} }),
                },
                a;
              try {
                a = l[n] ? JSON.parse(l[n]) : null;
              } catch {
                a = null;
              }
              a = a || K3(Q4(n, 0, e.seed + e.time), n);
              ((a.mapId = n),
                l[n] || (a.cityStart = e.time),
                delete l[n],
                Object.assign(a, {
                  districts: l,
                  person: e.person,
                  brandSeed: e.brandSeed,
                  venture: e.venture,
                  payroll: e.payroll,
                  relief: e.relief,
                  provisions: e.provisions,
                  kind: e.kind,
                  brand: e.brand,
                  brandCost: e.brandCost,
                  royalty: e.royalty,
                  boost: e.boost,
                  startedAt: e.startedAt,
                  time: e.time,
                  cash: e.cash,
                  capital: e.capital,
                  living: e.living,
                  difficulty: e.difficulty,
                  debt: e.debt,
                  interest: e.interest,
                  calls: e.calls,
                  travel: e.travel + r,
                }),
                D2(a, "跨城", "前往" + L1(n).title + "，交通住宿 " + j1(r)),
                this.load(a),
                this.overview(),
                this.toast("已抵达" + L1(n).title + " \xB7 交通住宿 " + j1(r), "ok"));
            }),
        ],
        ["取消", () => {}],
      );
    }
    pickShop(n, e, o) {
      this.browser.open(
        n,
        e ||
          (n === "lease"
            ? this.landlord
            : n === "live"
              ? () => this.guide.live(this.coach)
              : n === "notes"
                ? () => this.notes(0)
                : this.close),
        void 0,
        void 0,
        void 0,
        o,
      );
    }
    selectShop(n, e, o) {
      if (e === "notes") return this.book.open(n.id, 0, 0, !1, "", o);
      if (this.s.sign && n.id !== this.lot.id) return this.locate(n);
      if (!this.available.some((i) => i.id === n.id)) return o();
      if (e === "map") return n.shop.vacant ? this.locate(n) : this.owner(n.shop.networkId, o);
      if ((r5(this.s, n), this.close(), this.card && this.focusLot(n), e === "live"))
        return this.guide.live(this.coach);
      if (
        this.s.market?.shops[n.shop.networkId]?.sale &&
        !this.s.market.shops[n.shop.networkId].sale.asked
      )
        return this.owner(n.shop.networkId, o);
      this.landlord();
    }
    report(n, e) {
      D2(this.s, this.factKey(n), this.lot.title + " \xB7 " + e);
    }
    building(n) {
      if (this.walk.active) return this.walk.building(n);
      let e = this.cityData.buildings[n],
        o = "楼栋/" + n,
        i = this.s.seen.includes(o),
        s = e.use === "home" ? (e.place?.estate ? "封闭小区" : "开放住宅") : E9[e.use],
        r =
          e.use === "home" || e.use === "village"
            ? "常住居民"
            : e.use === "retail" || e.use === "park" || e.use === "hospital"
              ? "日均到访"
              : e.use === "school"
                ? "在校师生"
                : "日常办公人员",
        l =
          s +
          "  \xB7  " +
          e.floors +
          ` 层
` +
          r +
          "约 " +
          Math.max(0, Math.round(e.pop * 0.8)) +
          "\u2013" +
          Math.ceil(e.pop * 1.2) +
          " 人（按本栋抽样推算）。" +
          (e.place
            ? "已计入" + e.group + "的客源。"
            : e.use === "home" || e.use === "village"
              ? "早晚通勤和日常采购会带动周边客流。"
              : e.use === "office" || e.use === "work"
                ? "工作日午休和下班时段人流集中。"
                : "早市和下午的到访量较高。");
      this.placeCard(
        e.label,
        i
          ? l
          : s +
              "  \xB7  " +
              e.floors +
              ` 层
可调查这栋楼，估算` +
              r +
              "人数。",
        i
          ? ["查看全区笔记", () => this.book.open(this.lot.id, 2, 0, !0)]
          : [
              "调查这栋楼  \xB7  10 分钟",
              () => {
                this.pay(10, 0) &&
                  (this.s.seen.push(o),
                  this.field.nearby(
                    {
                      key: o,
                      label: e.label,
                      topic: "楼栋调查",
                      body: l,
                      at: this.s.time - 10,
                      until: this.s.time,
                    },
                    { building: n },
                  ),
                  this.building(n));
              },
            ],
        [
          "从当前店铺测步行路线",
          () => {
            (this.walk.start(), this.walk.building(n));
          },
        ],
        ...(e.place
          ? [["查看" + e.group, () => this.source(e.place)]]
          : e.use === "home" || e.use === "village"
            ? [
                [
                  "附近调查 \xB7 " + e.group,
                  () => {
                    let a = this.cityData.buildings.filter((f) => f.group === e.group),
                      c = a.reduce((f, d) => f + d.pop, 0),
                      h = Math.max(
                        1,
                        Math.round(a.reduce((f, d) => f + d.pop / d.occupancy, 0) / 2.65),
                      );
                    this.inquiry.area({
                      name: e.group,
                      type: "home",
                      x: e.x,
                      y: e.y,
                      homes: h,
                      pop: c,
                      occupancy: Math.min(1, c / (h * 2.65)),
                      children: e.use === "village" ? 0.16 : 0.19,
                      senior: e.use === "village" ? 0.11 : 0.17,
                      open: !0,
                      day: 1,
                    });
                  },
                ],
              ]
            : []),
        ["回到地图", this.close],
      );
    }
    focus(n) {
      (this.close(), (this.card = !1));
      let e = n.estate.ring,
        o = e.map((c) => c[0]),
        i = e.map((c) => c[1]),
        s = Math.min(...o),
        r = Math.max(...o),
        l = Math.min(...i),
        a = Math.max(...i);
      ((this.z = Math.min(4, 354 / (r - s + 34), (this.H - 212) / (a - l + 50))),
        (this.dx = 205 - ((s + r) * this.z) / 2),
        (this.dy = (this.H - 20) / 2 - ((l + a) * this.z) / 2),
        this.pan(0, 0));
    }
    metro(n, e) {
      let o = m5(i2[this.lot.city]),
        i = o.find((f) => f.id === n);
      if (!i) return;
      if (this.walk.active && e) return (this.close(), this.walk.metro(i.id, e));
      let s = H3(i, this.s.time),
        r = {
          operating: i.entrances.some((f) => J5(i, f, this.s.time) === "open")
            ? "运营中"
            : "非服务时段",
          planned: "规划中",
          construction: "施工中",
          suspended: "临时停运",
        }[s],
        l = e ? i.entrances.find((f) => f.id === e) : void 0,
        a = l || i,
        c = l ? this.cityData.route.atNode(l.node) : void 0,
        h = [];
      (l && c
        ? h.push(
            [
              "在这里蹲点",
              () =>
                this.field.picker({
                  label: i.name + " \xB7 " + l.label,
                  loc: 6,
                  metro: { corridor: c, stationId: i.id, entranceId: l.id },
                }),
            ],
            [
              "从当前店铺测到这里",
              () => {
                (this.walk.start(), this.walk.metro(i.id, l.id));
              },
            ],
          )
        : i.entrances.forEach((f) => {
            let d = J5(i, f, this.s.time);
            h.push([
              f.label + "  \xB7  " + (d === "open" ? "可通行" : "关闭") + "  \u203A",
              () => this.metro(i.id, f.id),
            ]);
          }),
        this.placeCard(
          i.name + (l ? " \xB7 " + l.label : ""),
          i.line +
            "   \xB7   " +
            r +
            "   \xB7   " +
            String(Math.floor(i.service[0] / 60)).padStart(2, "0") +
            ":" +
            String(i.service[0] % 60).padStart(2, "0") +
            "\u2013" +
            String(Math.floor(i.service[1] / 60)).padStart(2, "0") +
            ":" +
            String(i.service[1] % 60).padStart(2, "0") +
            `
` +
            (l
              ? "站口位于" +
                i.road +
                `沿街人行道，可步行测距与分时段蹲点。
` +
                (J5(i, l, this.s.time) === "open"
                  ? "当前正常开放。"
                  : "当前封闭，乘客会分流至其他站口或周边公交。")
              : `此处汇总全站开放出入口；点具体站口可查看实时状态并蹲点调查。`) +
            (i.opensAt > 0
              ? `
预计开通 ` +
                y1(i.opensAt) +
                " " +
                f1(i.opensAt)
              : "") +
            i.entrances
              .flatMap((f) => f.closures)
              .filter((f) => f.until > this.s.time)
              .map(
                (f) =>
                  `
` +
                  y1(f.from) +
                  " " +
                  f1(f.from) +
                  "\u2013" +
                  f1(f.until) +
                  " " +
                  f.reason,
              )
              .join(""),
          ...h,
          ["定位站点", () => this.locatePoint([a.x, a.y], 3.2)],
          ["回到地图", this.close],
        ));
    }
    locatePoint(n, e = 3) {
      (this.close(),
        (this.card = !1),
        (this.z = e),
        (this.dx = 216 - n[0] * e),
        (this.dy = this.H * 0.45 - n[1] * e),
        this.pan(0, 0));
    }
    gate(n, e) {
      if (this.walk.active) return this.walk.gate(n, e);
      let o = n.estate.gates[e],
        i = n.name + " \xB7 " + o[3];
      this.placeCard(
        i,
        "通向" +
          o[4] +
          "。单独统计通过这个出入口的人次。" +
          (n.closed
            ? "该地点目前未启用。"
            : n.type === "school"
              ? "当前校历 \xB7 " + W2(this.s.seed, this.s.mapId, this.s.time).label
              : ""),
        ["在这里蹲点", () => this.field.picker({ label: i, loc: 5, place: n, gate: e })],
        [
          "从当前店铺测到这里",
          () => {
            (this.walk.start(), this.walk.gate(n, e));
          },
        ],
        ["查看全部出入口", () => this.source(n)],
        ["回到地图", this.close],
      );
    }
    source(n) {
      if (this.walk.active) return this.walk.place(n);
      let e = n.estate,
        o = [];
      (e &&
        (o.push(["放大查看范围", () => this.focus(n)]),
        e.gates.forEach((i, s) =>
          o.push([
            i[3] + "  \xB7  " + i[4] + "     蹲点",
            () => {
              (this.focus(n),
                this.field.picker({ label: n.name + " \xB7 " + i[3], loc: 5, place: n, gate: s }));
            },
          ]),
        ),
        e.retail.length && o.push(["查看小区底商", () => this.shopfronts(n)])),
        this.placeCard(
          n.name,
          (e
            ? "占地 " +
              (e.area / 1e4).toFixed(2) +
              " 公顷   \xB7   " +
              e.gates.length +
              ` 个出入口
`
            : "") + (Wo[n.name] ?? "分项调查，每条线索独立计时。口述可能有偏差。"),
          ["调查周边客源", () => this.inquiry.area(n)],
          ...o,
          ["回到地图", this.close],
        ));
    }
    shopfronts(n) {
      let e = this.cityData.strips.filter((s) => s.estate === n),
        o = this.available.filter((s) => s.estate === n),
        i = o.length ? [["挑选底商空铺", () => this.pageLots(0, o, !1, "小区底商")]] : [];
      this.placeCard(
        n.name + " \xB7 底商",
        e.reduce((s, r) => s + r.shops.length, 0) + " 间沿街门面，" + o.length + " 间招租。",
        ...i,
        ...e.map((s) => [
          "查看" + s.street + "一侧",
          () => {
            (this.close(), (this.card = !1), (this.z = Math.min(4.6, 316 / (-s.start * 2))));
            let [r, l] = Z5(s, 0, s.gap + 14);
            ((this.dx = 201 - r * this.z), (this.dy = this.H / 2 - l * this.z), this.pan(0, 0));
          },
        ]),
        ["返回小区", () => this.source(n)],
      );
    }
    competitor(n, e) {
      if (e.preparing)
        return this.placeCard(e.title, "已签约，筹备中，尚未营业。", ["回到地图", this.close]);
      let o = this.s.market?.shops[e.networkId]?.sale;
      this.placeCard(
        e.title + " \xB7 " + e.name,
        (o ? "营业中 \xB7 转让" : "营业中") +
          "    " +
          e.kind +
          `
蹲点记录门前经过人次，进店和消费情况可分项调查。`,
        ["竞品调查", () => this.inquiry.rival(n, e)],
        [
          "店前蹲点",
          () =>
            this.field.picker({ label: e.title + " \xB7 " + e.name, loc: 3, shop: e.networkId }),
        ],
        [
          o ? "向店主问转让" : "问能否接手",
          () => this.owner(e.networkId, () => this.competitor(n, e)),
        ],
        ["回到地图", this.close],
      );
    }
    notes(n) {
      this.book.overview();
    }
    lost() {
      let n = this.s,
        e = this.lot.id;
      return !n.deadlines[e] || n.time < n.deadlines[e] || n.hold?.id === e || n.sign
        ? !1
        : (this.show(
            "有其他租客接手了",
            this.lot.title + " 的议价期已过，房东已经将这间店留给别人。",
            ["看其他铺位", this.list],
            ["回到地图", this.close],
          ),
          !0);
    }
    confirmEnd(n) {
      this.popup(
        "结束本局并复盘？",
        "确认后将直接结束本局进入选址复盘，不签约当前铺位，已付定金和日常开销不退。",
        ["确认结束并复盘", () => this.finish(n), H4],
        ["再想想", () => {}],
      );
    }
    finish(n) {
      if (this.s.openingRecord) return this.workshop.open();
      if (this.s.done === "破产") return this.workshop.bankrupt();
      this.withLoading("正在测算经营结果", () => {
        ((this.s.done = n), this.interactive || this.store(), this.guide.review());
      });
    }
    tap(n, e) {
      if (!this.busy) {
        ((this.lastTap = [n, e]), (this.message = void 0));
        for (let o = this.hits.length - 1; o >= 0; o--) {
          let [i, s, r, l, a, c] = this.hits[o];
          if (n >= i && n <= i + r && e >= s && e <= s + l && (!c || c(n, e))) {
            let h = this.s.time;
            let settingsOnly = false;
            if (this.audio) settingsOnly = this.audio.tap(a);
            else { this.sound?.(); a(); }
            (!settingsOnly && !this.busy &&
                !this.opening.active &&
                (this.interactive &&
                !this.s.done &&
                !this.s.sign &&
                this.s.time !== h &&
                (Math.floor(h / 1440) !== Math.floor(this.s.time / 1440) ||
                  this.eventStamp !== I5(this.s.seed, this.s.mapId, this.s.time))
                  ? this.queue("正在更新街区动态", () => this.store())
                  : this.store()),
              (this.dirty = !0),
              this.interactive || this.draw(0));
            return;
          }
        }
      }
    }
    box(n, e, o, i, s, r, l = "") {
      let a = this.ctx;
      ((s = Math.max(0, Math.min(s, o / 2, i / 2))),
        a.beginPath(),
        a.moveTo(n + s, e),
        a.arcTo(n + o, e, n + o, e + i, s),
        a.arcTo(n + o, e + i, n, e + i, s),
        a.arcTo(n, e + i, n, e, s),
        a.arcTo(n, e, n + o, e, s),
        a.closePath(),
        (a.fillStyle = r),
        a.fill(),
        l && ((a.strokeStyle = l), (a.lineWidth = 1.5), a.stroke()));
    }
    text(n, e, o, i = 16, s = X, r = "center", l = !0) {
      let a = this.ctx;
      ((a.font = (l ? "bold " : "") + i + 'px "Microsoft YaHei", sans-serif'),
        (a.textAlign = r),
        (a.textBaseline = "middle"),
        (a.fillStyle = s),
        a.fillText(n, e, o));
    }
    sheet() {
      let n = this.panel;
      if (!n) return;
      let { title: e, body: o, opts: i } = n,
        s = this.paper,
        r = this.s;
      ((this.hits = []), (s.y = m4(this.H)), J3(this));
      let l = ["本地消息", "街区动态", "天气与环境", "选址指南"].indexOf(e),
        a = l < 0 ? 94 : 139,
        c = e === "创业账本",
        h =
          i.find(([E]) => /^(返回|取消|再考虑|暂不|结束连麦)/.test(E)) ||
          i.find(([E]) => E === "继续调查") ||
          i.find(([E]) => E === "回到地图");
      if (
        (s.head(
          y1(r.time) + " " + f1(r.time) + "   " + j1(r.cash),
          l >= 0 ? "街区情报" : e,
          h?.[1] || this.close,
          l < 0 ? 124 : 106,
        ),
        l >= 0 &&
          s.tabs(15, 80, 402, 45, ["公告", "市场变化", "天气日历", "选址指南"], l, (E) => {
            E !== l && [this.localNews, this.guide.news, this.environmentPanel, this.help][E]();
          }),
        l === 0 && i.length === 1)
      ) {
        let E = L1(r.mapId ?? this.lot.mapId).title;
        (s.box(15, 146, 402, 254),
          I0(this.ctx, 216, s.y + 248, 98),
          s.box(143, 252, 146, 6, 3, "#efbd7a"),
          s.text(E + "暂无街区公告", 216, 296, 19, X, "center"),
          s.text("施工、开业和校历变动发布后会显示在这里。", 216, 337, 14, q, "center", !1),
          s.text("想了解新挂牌和转让，可以查看市场变化。", 216, 366, 14, q, "center", !1),
          s.box(15, 418, 402, 96, 15, l1),
          s.text("正在招租", 35, 447, 14, D),
          s.text(
            this.rentals.length + " 间空铺   \xB7   " + this.transfers.length + " 间营业中转让",
            35,
            482,
            16,
            X,
          ),
          s.button(300, 442, 100, 46, "去找铺", this.list),
          s.button(15, 537, 402, 48, "回到地图", this.close, "white", D));
        return;
      }
      let f = [];
      this.ctx.font = '15px "Microsoft YaHei", sans-serif';
      for (let E of o.split(`
`)) {
        let O = "";
        for (let z of E)
          (this.ctx.measureText(O + z).width > 352 &&
            !/[，。！？、：）]/.test(z) &&
            (f.push(O), (O = "")),
            (O += z));
        O.trim() && f.push(O);
      }
      let d = c ? 68 : 0,
        u = Math.min(
          25,
          Math.floor((684 - a - 42 - d - Math.min(7, i.length) * 42) / Math.max(1, f.length)),
        ),
        p = Math.max(19, u),
        g = Math.max(60, 30 + f.length * p);
      (s.box(15, a, 402, g + d, 16),
        f.forEach((E, O) =>
          s.text(
            E,
            31,
            a + 15 + (O + 0.5) * p,
            Math.min(15, p - 3),
            O ? q : X,
            "left",
            O === 0,
            369,
          ),
        ));
      let m = a + g;
      if (c) {
        let E = [r.cash, r.debt, Math.max(0, r.capital + r.debt - r.cash)],
          O = ["剩余资金", "未还借款", "累计支出"];
        (s.stack(31, m, 369, 10, [r.cash, 0, E[2]], [D, "#5389ca", "#e8a342"]),
          E.forEach((z, Z) => {
            let V = 31 + Z * 126;
            (s.text(O[Z], V, m + 26, 12, [D, "#386ab1", "#a65f17"][Z]),
              s.text(j1(z), V, m + 46, 15, X));
          }),
          (m += d));
      }
      m += 14;
      let b = (E) =>
          E[0].length <= 10 &&
          E[2] !== H4 &&
          !/^(返回|取消|再考虑|暂不|回到地图|结束连麦)/.test(E[0]),
        y = [];
      for (let E = 0; E < i.length; E++)
        i.length >= 4 && b(i[E]) && i[E + 1] && b(i[E + 1])
          ? y.push([i[E], i[++E]])
          : y.push([i[E]]);
      let x = this.H - s.y - 16,
        v = 9,
        w = Math.min(64, Math.max(49, Math.floor((x - m) / Math.max(1, y.length)))),
        k = m,
        M = Math.max(0, k + y.length * w - x);
      ((this.scrollHook = void 0),
        M &&
          (this.scrollHook = (E, O) => (
            (this.listOffset = t4(this.listOffset - O, 0, M)),
            (this.dirty = !0),
            !0
          )));
      let P = (this.listOffset = Math.min(M, this.listOffset)),
        T = this.ctx;
      (T.save(),
        T.beginPath(),
        T.rect(0, s.y + k - 2, 432, x - k + 4),
        T.clip(),
        y.forEach((E, O) =>
          E.forEach(([z, Z, V], _) => {
            let J = E.length === 1 ? 402 : 196,
              C = 15 + _ * 206,
              S = k + O * w - P,
              R = w - v;
            if (S + R < k || S > x) return;
            let B = /^(返回|取消|回到地图|再考虑|暂不|结束连麦)/.test(z),
              L = V?.startsWith("#a"),
              G =
                !B &&
                !L &&
                (V === H4 || (!i.some((a1) => a1[2] === H4) && i.length <= 3 && O === 0)),
              $ = L ? r1 : G ? "white" : B ? q : X,
              Q = L ? "#ffe4db" : G ? D : B ? "#f1dfc4" : E.length > 1 ? l1 : "white";
            E.length > 1 || B || G
              ? (s.button(C, S, J, R, z, Z, Q, $, 15), this.hits.pop())
              : (s.box(C, S, J, R, 13, Q),
                e === "选择创业人物"
                  ? (K2(
                      this.ctx,
                      C + 31,
                      s.y + S + R / 2,
                      Math.min(R - 5, 43),
                      O === 0 || O === 3,
                      O === 1 || O === 3,
                    ),
                    s.text(z, C + 63, S + R / 2 + 1, 14, $, "left", !0, J - 100))
                  : s.text(z, C + 16, S + R / 2 + 1, 15, $, "left", !0, J - 54),
                s.icon("arrow", C + J - 24, S + R / 2, 17, D));
            let e1 = Math.max(k, S),
              o1 = Math.min(x, S + R);
            o1 > e1 && s.hit(C, e1, J, o1 - e1, Z);
          }),
        ),
        T.restore(),
        M > 0 && s.box(423, k + ((x - k - 40) * P) / M, 4, 40, 2, D));
    }
    draw(n) {
      let e = this.ctx,
        o = this.H;
      if (
        ((this.hits = []),
        (this.onPress = void 0),
        (this.dirty = !1),
        e.save(),
        e.scale(e.canvas.width / 432, e.canvas.height / o),
        this.pending)
      ) {
        let s = (o - 172) / 2;
        (this.box(0, 0, 432, o, 0, "#311e17a0"),
          this.box(60, s + 4, 312, 172, 21, "#56382e"),
          this.box(60, s, 312, 172, 21, "#fff7e4", "#683d26"),
          I0(e, 216, s + 49, 68),
          this.text(this.pending.label, 216, s + 107, 19, X),
          this.text("请稍候", 216, s + 140, 14, q, "center", !1),
          e.restore());
        return;
      }
      if (this.opening.active) {
        (this.opening.draw(), this.drawer.active && this.drawer.draw(), this.banner(), e.restore());
        return;
      }
      !this.overlay && !this.panel && !this.walk.active && this.syncCityTime();
      let i = this.lot;
      if (this.overlay) this.overlay();
      else if (this.panel) this.sheet();
      else {
        this.paper.y = 0;
        let s = this.drawer.onMap && this.previewLot;
        if (s) {
          let { dx: r, dy: l, z: a } = this,
            [c, h] = s.mapId===12 ? [s.shop.x,s.shop.y] : Z5(s, s.shop.u * 0.68, 1);
          ((this.z = 4.6),
            (this.dx = 216 - c * this.z),
            (this.dy = (o - Math.min(462, o * 0.61)) * 0.56 - h * this.z));
          try {
            (o9(this, this.all, s, !0), G8(this));
          } finally {
            Object.assign(this, { dx: r, dy: l, z: a });
          }
        } else o9(this, this.all, i, this.card);
        this.walk.active ? this.walk.draw() : s || G8(this);
      }
      (this.drawer.active && this.drawer.draw(),
        ((!this.drawer.active && !this.overlay?.shopScene) || this.calc.open) && this.calc.draw(),
        this.banner(),
        e.restore());
    }
  };
