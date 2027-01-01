var F4 = (t) => JSON.parse(JSON.stringify(t)),
  FitEditor = class extends PrepPage {
    open(n, e) {
      let { p: o, s: i } = this,
        s = o.lot,
        building = T3(s),r=shopLevel(building,currentStorey(o,s)),
        l = h3(i, s),
        a = e.length ? P4(e) : ["counter", "sink", "fridge"],
        c = [],
        f = 0,
        d = 0,
        u = 0,
        p = -1,
        g = 1,
        m = 0,
        b = 0,
        y = !0,
        x = {...Y0(),spin:r.level?3:0},
        v = !1,
        bgCache = {},
        w,
        k,
        M = "",
        P, previewFlow, autoPlans = new WeakSet(), marks = true,
        T = () => l.draft,
        E = () => P ?? (P = l7(building, T(), e, true)),
        markData = () => {
          if (!w || M) return [T(), E(), p];
          if (previewFlow?.piece !== w || previewFlow?.base !== T()) {
            const temp = {...T(), pieces:T().pieces.slice()};
            const index = p < 0 ? temp.pieces.length : p;
            temp.pieces[index]=w;
            previewFlow={piece:w,base:T(),data:[temp,l7(building,temp,e,true),index]};
          }
          return previewFlow.data;
        },
        O = () => (h5(i) ? (o.toast("施工中，" + A1(l.until) + " 完工后可调整"), !0) : !1),
        z = () => {
          ((p = -1),
            (w = void 0),
            (k = void 0),
            (M = ""),
            (b = 0),
            (v = !1),
            (P = void 0),
            (o.dirty = !0));
        },
        Z = (L) => {
          O() || (c.push(T()), c.length > 40 && c.shift(), (l.draft = L), z());
        },
        furnish = (selected) => {
          if (O()) return;
          const next = selected ?? (autoPlans.has(T()) ? (T().style+1)%N0.length : T().style);
          o.withLoading("正在按门位和设备安排动线", () => {
            const plan = autoShopLayout(i,s,e,next);
            if (!plan) return o.toast("没有找到全套可用方案，请手动布置或减少品类", "warn");
            Z(plan);
            autoPlans.add(plan); f=0; d=0; u=0;
            const seats=diningSeats(i.venture?.service,plan,E()).length;
            o.toast(seats ? N0[next]+" · "+seats+" 座 · 可撤销，确认后结算"
              : "设备已配齐，暂时只能外带，可换款或减少品类",seats?"ok":"warn");
          });
        },
        layoutInfo = () => {
          const plan=T(), flow=E(), walks=fitWalks(building,plan,flow,i.venture?.service);
          if (!walks) return R();
          const seats=diningSeats(i.venture?.service,plan,flow).length;
          const pickup=plan.pieces.some(pc=>pc.id==="pass")?"出餐台":"收银台";
          const meters=n=>n.toFixed(1)+" 米";
          const note=[
            ...(i.venture?.service==="buffet" ? [buffetStations(plan,flow).length+" 个自取台 · 装修「后厨」可增设，按摆放顺序分区"] : []),
            seats ? "可用座位 "+seats+" 个" : "暂无堂食座位，建议外带",
            "入口到收银台 "+meters(walks.line),
            "员工从各工位到"+pickup+"平均 "+meters(walks.cook),
            ...(i.venture?.service==="buffet"?["收银到自取台 "+meters(walks.via)] : []),
            ...(seats? [(i.venture?.service==="buffet"?"自取台":pickup)+"到最远桌位 "+meters(walks.worst)] : []),
            "距离按可走路线估算。点换款可试其他摆法，确认施工才结算。",
          ];
          o.popup(N0[plan.style]+" · 布局与动线",note.join("\n"),
            ["查看动线与站位",R],["换一套摆法",()=>furnish()],["继续装修",()=>{}]);
        },
        undo = () => {
          if (O()) return;
          if (!c.length) return o.toast("没有更多记录");
          l.draft=c.pop();
          z();
        },
        clearDraft = () => {
          if(O())return;
          o.popup("确定清空整店草图？","所有楼层的家具、设备、房间和分区都会清空。可点撤销恢复，确认施工前不影响已完工布局。",
            ["取消",()=>{}],["确认清空",()=>Z(I8()),"#a64e33"]);
        },
        _ = (L, G = -1) => {
          if (O()) return;
          if (y && (isServiceTop(L.id)||isDiningRoom(L.id))) L = T8(r, T(), L, G, 0.13);
          let $ = (a1) => {
              ((w = L), (p = G), (M = a1), (o.dirty = !0));
            },
            Q = _6(T(), L, G);
          if (Q) {
            let a1 = L5(r, Q.rest, Q.door);
            if (a1) return $(a1);
            o.audio?.cue("place");
            (Q.rest.pieces.push(Q.door), Z(Q.rest), (p = Q.rest.pieces.length - 1));
            return;
          }
          let e1 = L5(r, T(), L, G);
          if (e1) return $(e1);
          o.audio?.cue(G >= 0 && T().pieces[G]?.turn !== L.turn ? "rotate" : "place");
          let o1 = F4(T());
          (G === -1 ? o1.pieces.push(L) : (o1.pieces[G] = L),
            Z(o1),
            (p = G < 0 ? o1.pieces.length - 1 : G));
        },
        previewPiece = (candidate, index = -1) => {
          if (O()) return;
          if (w && w.turn !== candidate.turn) o.audio?.cue("rotate");
          const raw = candidate;
          if (y && (isServiceTop(candidate.id)||isDiningRoom(candidate.id))) candidate = T8(r, T(), candidate, index, 0.13);
          v = candidate !== raw;
          const cut = _6(T(), candidate, index);
          w = cut?.door || candidate;
          p = index;
          M = cut ? L5(r, cut.rest, w) : L5(r, T(), w, p);
          o.dirty = true;
        },
        J = (L, G = 0) => {
          if (O()) return;
          let $ = R8(r, T(), L, G) ?? R8(r, T(), L, (G + 1) % 4);
          previewPiece($ || { id: L, x: i0((r.left||0)+r.w / 2), y: i0(r.h / 2), turn: G });
        },
        C = () => {
          if (O()) return;
          let L = [["清空草图", clearDraft, "#a64e33"]];
          if(i.venture?.service)L.push(["套用"+serviceName(i.venture.service)+"布局",()=>furnish(T().style)]);
          (l.original && L.push(["恢复接手时的装修", () => Z(F4(l.original))]),
            l.built && L.push(["恢复已施工布局", () => Z(F4(l.built))]),
            L.push(["继续装修", () => {}]),
            o.popup("重置布局", "草图可撤销。移位免费，确认施工时减少的自购物件按 45% 回收，重新购入按原价。", ...L));
        },
        S = () => a7(E().issues, m).filter(it=>onStorey(r,it.at[0])),
        R = () => {
          let L = E(),
            G = L.issues.map(
              (Q, e1) => e1 + 1 + " \xB7 " + l2(T().pieces[Q.index].id)[0] + " \xB7 " + Q.reason,
            ),
            $ = Array.from(new Set([checkDining(i,s,T(),L),...L.problems, ...G, ...L.warnings].filter(Boolean))).join(`
`);
          o.popup(
            "动线与站位",
            "可入座 " +
              (i.venture?.service?diningSeats(i.venture.service,T(),L).length:L.seats) +
              " / " +
              L.total +
              ` 人
` +
              ($ || "已摆放的设施均可使用"),
            [
              "在图上查看",
              () => {
                ((f = 3), (m = 0), z());
              },
            ],
          );
        },
        B = () => {
          if (h5(i)) return n();
          if (i.ops?.active && i.ops.phase === "open")
            return o.toast("营业中暂不能开工，请先打烊后再改造", "warn");
          if (!e.length)
            return o.popup(
              "先确定经营品类",
              "草图已保留。选品后才能核算设备、排烟和用电费用。",
              ["去选品", o.menu],
              ["继续布置", () => {}],
            );
          let L = Z6(i, s, T(), e),
            G = E();
          if (!T().pieces.length && !l.built) return o.toast("请先从下方选一件设备", "warn");
          let $ = G.problems.slice(0, 3),
            Q =
              L.detail +
              `
${L.total < 0 ? "净返还" : "合计"} ` +
              K(Math.abs(L.total)) +
              " \xB7 余 " +
              K(i.cash - L.total) +
              (L.hours ? "\n工期 " + L.hours + " 小时 · 预计 " + A1(i.time + L.hours * 60) + " 完工" : "\n确认后立即生效，不占工期") +
              ($.length
                ? `
尚未满足开业条件
` +
                  $.join(`
`)
                : L.hours ? "\n施工期间可继续招聘、配菜单和办证。" : "");
          o.popup(
            "确认装修清单",
            Q,
            [
              $.length ? "仍按此方案应用" : L.hours ? "确认施工" : "确认调整",
              () => {
                let e1 = oe(i, s, e);
                if (e1) return o.toast(e1, "warn");
                o.opsLive?.reset();
                n();
                o.toast(L.hours ? "已开工 · " + A1(l.until) + " 完工" : L.total < 0 ? "已调整 · 返还 " + K(-L.total) : "已免费调整布局", "ok");
              },
              N2,
            ],
            ["查看动线", R],
            ["返回修改", () => {}],
          );
        };
      const district = shopDistrict(o, s);
      const resume = () =>
        this.page(() => {
          let L = T(),
            G = o.ctx,
            $ = this.base - 177,
            Q = { left: 0, top: this.y + 146, width: 432, height: $ - 149 },
            spatial = f === 0 || f === 2,
            stage = { ...Q, top: Q.top + 33, height: Q.height - 49 },
            e1 = spatial ? storeyCamera(r, stage, x, 7) : Y8(r, Q, x, r.landing?65:34),
            o1 = w ?? L.pieces[p],
            a1 = Q.top + Q.height / 2,
            h1 = (j, N) => {
              const [W, H] = shopPanLimits(r, e1, Q.width, stage.height, spatial);
              ((x.dx = Math.max(-W, Math.min(W, j))),
                (x.dy = Math.max(-H, Math.min(H, N))),
                (o.dirty = !0));
            },
            m1 = (j, N = 216, W = a1) => {
              let H = x.zoom;
              x.zoom = Math.max(0.75, Math.min(4, H * j));
              let Y = x.zoom / H;
              h1((x.dx + 216 - N) * Y + N - 216, (x.dy + a1 - W) * Y + W - a1);
            };
          ((o.planZoom = m1),
            this.head(
              s.title + " · " + (r.level?"本层 ":"") + r.area + "㎡",
              h5(i)
                ? "施工中 \xB7 " + A1(l.until)
                : l.original && !l.built
                  ? "原店装修 · 可改造"
                  : "店内装修",
              n,
              102,
            ),
            this.tabs(15, 82, 402, 43, ["摆家具", "划区域", "换风格", "查动线"], f, (j) => {
              ((f = j), z());
            }),
            spatial
              ? renderShop(G, Object.assign(e1, { rect: Q }), r, L, {
                  cache: bgCache,
                  district,
                  s:i, edit: true,
                  grid: f === 0,
                  fitMarks: f===0 && marks ? markData() : null,
                  selected: p,
                  preview: w,
                  bad: !!M,
                })
              : E4(G, r, L, Q, x, {
                   pad:r.landing?65:34,
                  selected: p,
                  preview: w,
                  bad: !!M,
                  zoning: f === 1,
                  bar: counterOnly(e),
                  rect: k,
                  zone: g,
                  flow: f === 3 ? E() : void 0,
                  layer: m,
                  focus: b,
                }));
          let M1 = [],
            u1 = (j, N, W, H, Y, U, t1 = "white", n1 = X, i1 = 14) => {
              (this.button(j, N, W, H, Y, U, t1, n1, i1), M1.push([j, N + this.y, W, H, U]));
            };
          shopLevelButtons(u1,r,182,level=>{
            r=shopLevel(building,level);
            rememberStorey(o,s,level);
            x={...Y0(),spin:x.spin};
            z();
          });
          (u1(12, 139, 54, 32, "复位", () => {
            x = {...Y0(),spin:r.level?3:0};
          }),
            u1(300, 139, 55, 32, "撤销", undo, "white", c.length ? D : q),
            u1(363, 139, 56, 32, "重做", clearDraft, "white", r1),
            w ||
              (u1(74, 139, 42, 32, "\u2212", () => m1(1 / 1.35), "white", X, 20),
              u1(124, 139, 42, 32, "＋", () => m1(1.35), "white", X, 19)),
            f === 0 &&
              !w &&
              u1(
                176,
                139,
                111,
                32,
                y ? "自动对齐 · 开" : "自动对齐 · 关",
                () => {
                  y = !y;
                },
                y ? l1 : "white",
                y ? D : q,
                13,
              ));
          if (spatial) {
            u1(
              349,
              $ - 43,
              70,
              33,
              "转视角",
              () => {
                x = { ...Y0(), spin: ((x.spin || 0) + 1) % 4, zoom: x.zoom };
              },
              "#fff3d9",
              X,
              13,
            );
            if (f === 0) {
              const toggle=()=>{marks=!marks;};
              if (marks) {
                u1(12,$-43,106,33,"",toggle,"#fff6dd",X,12);
                this.text("员工",40,$-26,14,"#345eae","center");
                this.text("顾客",89,$-26,14,"#107357","center");
                this.box(64,$-36,1,19,0,"#d9be9e");
              } else u1(12,$-43,106,33,"显示站位",toggle,"#fff6dd",X,13);
              if (!w) u1(124,$-43,120,33,autoPlans.has(L)?"换一套 › "+N0[(L.style+1)%N0.length]:"自动装修",furnish,D,"white",13);
              if (w) this.text("每格 0.5 米",180,$-26,13,X,"center");
            }
          }
          if (f === 0 && w && !o.chartTouch) {
            const [cx, cy] = e1.pixel([w.x, w.y]);
            const spread = Math.min(
              91,
              Math.max(50, Math.min(1.4, (A2(w)[0] + A2(w)[1]) * 0.4) * e1.m + 24),
            );
            const row = t4(cy - this.y - 17, 180, $ - 85);
            const center = t4(cx, spread + 24, 408 - spread);
            u1(
              center - spread - 20,
              row,
              40,
              35,
              "↻",
              () => previewPiece({ ...w, turn: (w.turn + 1) % 4 }, p),
              "#fff4cb",
              r1,
              24,
            );
            u1(
              center + spread - 20,
              row,
              40,
              35,
              M ? "×" : "✓",
              () => (M ? z() : _(w, p)),
              M ? r1 : D,
              "white",
              22,
            );
          }
          if (!w)
            u1(
              250,
              $ - 43,
              90,
              33,
              "筹备总览",
              () => openShopTimeline(o.workshop, resume),
              "#fff3d9",
              X,
              14,
            );
          let F = e1.m > 160 ? 0.25 : e1.m > 80 ? 0.5 : e1.m >= 38 ? 1 : 2;
          (!spatial &&
            (this.box(12, $ - 34, F * e1.m + 16, 25, 6, "#fff8e6d9"),
            this.box(20, $ - 16, F * e1.m, 2, 1, U1),
            this.text(F + "m", 20 + (F * e1.m) / 2, $ - 23, 11, X, "center")),
            this.box(0, $, 432, this.base + 60 - $, 14, "#fff8e8", "#b98d60"));
          let I = [];
          if (f === 0) {
            let j = a.filter((t1) => !L.pieces.some((n1) => n1.id === t1)),
              N = [
                j.length ? j : a,
                [
                  "barShort",
                  "barLong",
                  "prep",
                  "sink",
                  "fridge",
                  "rack",
                  "bin",
                  ...(!e.length || i.venture?.service==="buffet" ? ["pass"] : []),
                  ...a.filter((id) => id.startsWith("gear:")),
                ],
                building.area>=largeMinArea ? [...specialTables, ...seatingCatalog] : seatingCatalog,
                roomCatalog,
                ["wall", "door", "water", "power"],
                decorCatalog,
              ];
            this.tabs(
              9,
              $ + 7,
              414,
              36,
              !e.length
                ? ["通用", "设备", "桌椅", "房间", "建材", "装饰"]
                : counterOnly(e)
                  ? ["必备", "吧台", "桌椅", "房间", "建材", "装饰"]
                  : Xt,
              d,
              (t1) => {
                ((d = t1), (u = 0), z());
              },
            );
            let W = N[d];
            u >= W.length && (u = 0);
            let H = W.slice(u, u + 5),
              Y = W.length > 5 ? 73 : 82;
            (H.forEach((t1, n1) => {
              let i1 = 10 + n1 * Y,
                s1 = $ + 49;
              this.box(i1, s1, Y - 4, 76, 10, o1?.id === t1 ? l1 : "white", o1?.id === t1 ? D : "");
              let [c1] = l2(t1);
              if (t1==="pass" && i.venture?.service==="buffet") c1="自助取餐台";
              (G.save(),
                G.translate(i1 + (Y - 4) / 2, this.y + s1 + 20),
                shopThumbnail(G, t1, L.style, Y - 8, 36),
                G.restore(),
                this.text(c1, i1 + (Y - 4) / 2, s1 + 46, 12, X, "center", !0, Y - 6),
                this.text(ne(i, L, t1), i1 + (Y - 4) / 2, s1 + 64, 11, D, "center", !0, Y - 7),
                I.push({ x: i1, y: s1 + this.y, w: Y - 4, h: 76, id: t1 }),
                this.hit(i1, s1, Y - 4, 76, () => J(t1)));
            }),
              W.length > 5 && (() => {
                const count = Math.ceil(W.length / 5), page = u / 5;
                u1(378, $ + 47, 44, 32, "上页", () => { u = ((page + count - 1) % count) * 5; }, "white", X, 12);
                u1(378, $ + 93, 44, 32, "下页", () => { u = ((page + 1) % count) * 5; }, l1, D, 12);
                this.text((page + 1) + "/" + count, 400, $ + 86, 11, q, "center");
              })());
            let U = $ + 132;
            if (o1) {
              let [t1, n1] = A2(o1);
              this.text(
                o1.id === "wall"
                  ? "拖端点 \xB7 " + (o1.length ?? 1).toFixed(2) + " 米"
                  : l2(o1.id)[0] + " \xB7 " + t1 + "\xD7" + n1 + "m",
                14,
                U + 17,
                13,
                X,
                "left",
                !0,
                o1.id === "wall" ? 124 : 152,
              );
              let i1 = (c1) => {
                  let x1 = o1.turn % 2 ? 1 : 0,
                    S1 = G6(o1, 1, c3(o1, 1)[x1] + c1),
                    b1 = G6(o1, -1, c3(o1, -1)[x1] - c1);
                  (w ? previewPiece : _)(L5(r, L, S1, p) && !L5(r, L, b1, p) ? b1 : S1, p);
                },
                s1 = o1.id === "wall";
              (s1
                ? (u1(w ? 142 : 148, U, w ? 46 : 48, 34, "\u221210cm", () => i1(-0.1), v1, r1, 11),
                  u1(w ? 191 : 200, U, w ? 46 : 48, 34, "+10cm", () => i1(0.1), v1, r1, 11))
                : w ||
                  u1(
                    165,
                    U,
                    74,
                    34,
                    "再摆一件",
                    () => {
                      if (w) return z();
                      let c1 = y ? te(r, L, o1) : void 0;
                      c1 ? previewPiece(c1) : J(o1.id, o1.turn);
                    },
                    v1,
                    r1,
                    12,
                  ),
                u1(
                  w ? 242 : 253,
                  U,
                  w ? 48 : 57,
                  34,
                  "旋转",
                  () => (w ? previewPiece : _)({ ...o1, turn: (o1.turn + 1) % 4 }, p),
                  l1,
                  D,
                ),
                u1(
                  w ? 294 : 315,
                  U,
                  w ? 48 : 55,
                  34,
                  w ? "取消" : "移除",
                  () => {
                    if (w) return z();
                    let c1 = F4(L);
                    let removed = c1.pieces.splice(p, 1)[0];
                    if (removed) o.audio?.cue("remove");
                    if (removed?.id === "door") {
                      let ax = removed.turn % 2 ? "y" : "x",
                        ot2 = ax === "x" ? "y" : "x",
                        dw = l2("door")[1] / 2,
                        adj = c1.pieces
                          .map((pc, idx) => ({ pc, idx }))
                          .filter(
                            ({ pc }) =>
                              pc.id === "wall" &&
                              pc.turn % 2 === removed.turn % 2 &&
                              Math.abs(pc[ot2] - removed[ot2]) < 0.08 &&
                              (Math.abs(pc[ax] + (pc.length ?? 1) / 2 - (removed[ax] - dw)) < 0.08 ||
                                Math.abs(pc[ax] - (pc.length ?? 1) / 2 - (removed[ax] + dw)) < 0.08),
                          );
                      if (adj.length === 2) {
                        let lo = Math.min(
                            adj[0].pc[ax] - (adj[0].pc.length ?? 1) / 2,
                            adj[1].pc[ax] - (adj[1].pc.length ?? 1) / 2,
                          ),
                          hi = Math.max(
                            adj[0].pc[ax] + (adj[0].pc.length ?? 1) / 2,
                            adj[1].pc[ax] + (adj[1].pc.length ?? 1) / 2,
                          );
                        let merged = {
                          ...adj[0].pc,
                          [ax]: (lo + hi) / 2,
                          length: Math.round((hi - lo) * 100) / 100,
                        };
                        c1.pieces = c1.pieces.filter((_, idx) => idx !== adj[0].idx && idx !== adj[1].idx);
                        c1.pieces.push(merged);
                      }
                    }
                    Z(c1);
                  },
                  v1,
                  r1,
                ),
                w
                  ? u1(
                      354,
                      U,
                      67,
                      34,
                      "放下",
                      () => _(w, p),
                      M ? "#e3d5bc" : D,
                      M ? q : "white",
                      13,
                    )
                  : u1(375, U, 45, 34, "完成", () => z(), "white", q, 12));
            } else if (autoPlans.has(L) && !d) {
              const count=diningSeats(i.venture?.service,L,E()).length;
              u1(12,U,288,35,N0[L.style]+" · "+count+" 座 · 查看动线 ›",layoutInfo,l1,D,14);
              u1(310,U,107,35,"重置布局",C,"white",r1,13);
            } else if (learningShop(o) && e.length && !d && !h5(i)) {
              const next = j[0];
              u1(12, U, 288, 35, next
                ? "还缺 " + j.length + " 件 · 试摆「" + l2(next)[0] + "」›"
                : "设备齐了 · 检查动线和站位 ›", next ? () => J(next) : R, l1, D, 14);
              u1(310, U, 107, 35, "重置布局", C, "white", r1, 13);
            } else
              (this.text(
                d === 3 ? "整间摆放 · 至少一扇门通向前厅" : d === 4
                  ? "拖两端改长度，拖内门到隔断上开门"
                  : !e.length
                    ? "先试摆，选品后再核对必备设备"
                    : j.length
                      ? counterOnly(e)
                        ? "收银台兼取餐 · 还缺 " + j.length + " 件"
                        : "点击或拖入 · 缺 " + j.length + " 件必备设施"
                      : counterOnly(e)
                        ? "吧台设备齐了，无需单独后厨"
                        : "设备齐了，可查看顾客动线与站位",
                15,
                U + 17,
                14,
                q,
              ),
                u1(310, U, 107, 35, "重置布局", C, "white", r1, 13));
          } else if (f === 1)
            (this.text("选择用途，按住拖出一块区域", 19, $ + 23, 16),
              (counterOnly(e) ? ["前厅", "吧台", "仓库"] : Y6).forEach((j, N) => {
                let W = 12 + N * 137,
                  H = $ + 43;
                (this.box(W, H, 132, 83, 12, g === N ? l1 : "white", g === N ? D : ""),
                  K0(G, W + 47, this.y + H + 5, 38, L.style, N));
                let Y = Object.entries(L.zones).filter(([key,U]) => onStorey(r,parseInt(key,10)/2+.25)&&(!N || U === N)).length * 0.25;
                (this.text(j, W + 66, H + 53, 14, g === N ? D : X, "center"),
                  this.text(
                    (N ? Y : Math.max(0, r.area - Y)).toFixed(1) + "㎡",
                    W + 66,
                    H + 71,
                    12,
                    q,
                    "center",
                  ),
                  this.hit(W, H, 132, 83, () => {
                    g = N;
                  }));
              }),
              this.text(
                "每格 0.5 米 \xB7 选前厅可擦除分区，隔断与内门在建材里",
                216,
                $ + 150,
                13,
                q,
                "center",
                !1,
                402,
              ));
          else if (f === 2)
            (this.text("选色后可保留摆法，也可按风格重排", 17, $ + 21, 16),
              N0.forEach((j, N) => {
                let W = 12 + N * 103,
                  H = $ + 40;
                (this.box(W, H, 96, 94, 12, L.style === N ? l1 : "white", L.style === N ? D : ""),
                  K0(G, W + 23, this.y + H + 5, 49, N, 0),
                  G.save(),
                  G.translate(W + 48, this.y + H + 28),
                  shopThumbnail(G, i.venture?.service==="buffet"?(buffetType(i)==="grill"?"setGrill":"set4"):i.venture?.service==="banquet"?"setHall":fitThemes[N].tables[0], N, 57, 40),
                  G.restore(),
                  this.text(j, W + 48, H + 65, 14, L.style === N ? D : X, "center"),
                  this.text(K(K6[N]) + "/㎡", W + 48, H + 82, 12, q, "center"),
                  this.hit(W, H, 96, 94, () => {
                    N !== L.style && Z({ ...L, style: N });
                  }));
              }),
              u1(13,$+138,406,34,"按「"+N0[L.style]+"」重排整店",
                ()=>furnish(L.style),D,"white",14));
          else {
            let j = E();
            this.tabs(12, $ + 9, 408, 38, ["全部标记", "顾客通行", "操作站位"], m, (H) => {
              ((m = H), (b = 0));
            });
            let N = S(),
              W = N[b];
            (this.text(
              m === 2
                ? "蓝点为员工操作位，短线指向对应设备"
                : m === 1
                  ? "浅绿为顾客可走区域，深绿为接待点和座位"
                  : "浅绿可通行 \xB7 绿勾可坐 \xB7 蓝色为员工站位",
              17,
              $ + 66,
              14,
              D,
              "left",
              !0,
              400,
            ),
              W
                ? (this.text(
                    b +
                      1 +
                      "/" +
                      N.length +
                      " " +
                      l2(L.pieces[W.index].id)[0] +
                      " \xB7 " +
                      W.reason,
                    16,
                    $ + 100,
                    13,
                    r1,
                    "left",
                    !0,
                    302,
                  ),
                  u1(
                    321,
                    $ + 82,
                    95,
                    35,
                    N.length > 1 ? "下一处" : "去调整",
                    () => {
                      if (N.length > 1) {
                        b = (b + 1) % N.length;
                        let [H, Y] = N[b].at;
                        x.zoom > 1 && h1(((r.left||0)+r.w / 2 - H) * e1.m, (r.h / 2 - Y) * e1.m);
                      } else ((f = 0), (p = W.index));
                    },
                    v1,
                    r1,
                    13,
                  ))
                : this.text(
                    j.problems[0] ??
                      (L.pieces.length
                        ? m === 2
                          ? "所有设备都有可达站位"
                          : m === 1
                            ? "顾客可到达所有接待点和座位"
                            : "已摆放的设施均可使用"
                        : "先在摆家具里布置店面"),
                    17,
                    $ + 100,
                    14,
                    j.problems.length ? r1 : X,
                    "left",
                    !0,
                    390,
                  ),
              this.text(
                j.seats +
                  " / " +
                  j.total +
                  " 座可用 \xB7 " +
                  (N.length ? "轻触红色编号调整" : "点设备可调整"),
                17,
                $ + 147,
                14,
                q,
              ),
              u1(311, $ + 128, 106, 36, "动线清单", R, l1, D, 14));
          }
          let A = Z6(i, s, L, e);
          if (
            (this.footer(
              "回到店内",
              n,
              h5(i)
                ? "施工进度"
                : !e.length
                  ? "选品后核价"
                  : !A.changed && !A.total && !A.hours
                    ? "检查动线与站位"
                    : A.total < 0 ? "确认调整 · 返 " + K(-A.total)
                    : !A.total && !A.hours ? "免费调整布局" : "确认施工 · " + K(A.total),
              w
                ? () => o.toast("请先放好当前家具或取消", "warn")
                : !h5(i) && !A.changed && !A.total && !A.hours
                  ? R
                  : B,
              N2,
            ),
            (o.onPress = (j, N) => {
              if (M1.some(([d1, z1, w1, N1]) => d1 <= j && j <= d1 + w1 && z1 <= N && N <= z1 + N1))
                return;
              let W = I.find(
                (d1) => j >= d1.x && j <= d1.x + d1.w && N >= d1.y && N <= d1.y + d1.h,
              );
              if (!W && (N < Q.top || N > Q.top + Q.height)) return;
              let H = e1.world(j, N),
                Y = w,
                U = o1?.id === "wall" && f === 0 && !W ? o1 : void 0,
                t1 = (d1) => {
                  let [z1, w1] = e1.pixel(d1);
                  return Math.hypot(z1 - j, w1 - N);
                },
                n1 = U
                  ? [-1, 1]
                      .sort((d1, z1) => t1(c3(U, d1)) - t1(c3(U, z1)))
                      .find((d1) => t1(c3(U, d1)) < Math.min(16, (U.length ?? 1) * e1.m * 0.4))
                  : void 0,
                i1 =
                  !W &&
                  o1 &&
                  f === 0 &&
                  (n1 ||
                    (e1.pick(j, N) === p && p >= 0) ||
                    $6(o1, ...H, 0.08) ||
                    (w &&
                      e1.pick(j, N) === -1 &&
                      e1.hits.some(([idx, pts]) => idx === -1 && z5(pts, j, N)))),
                s1 = i1
                  ? p
                  : !Y && (f === 0 || f === 3) && !W
                    ? spatial
                      ? e1.pick(j, N)
                      : L.pieces.reduce((d1, z1, w1) => (onStorey(r,z1.x)&&$6(z1, ...H, 0.06) ? w1 : d1), -1)
                    : -1,
                c1 = !1,
                x1 = x.dx,
                S1 = x.dy,
                b1 = f === 1 && z5(r.poly, ...H);
              return (
                (o.onRelease = () => {
                  if (f === 3) {
                    if (!c1) {
                      let z1 =
                        S()
                          .filter((w1) => t1(w1.at) < 16)
                          .sort((w1, N1) => t1(w1.at) - t1(N1.at))[0]?.index ?? s1;
                      z1 >= 0 && ((f = 0), (p = z1));
                    }
                    return;
                  }
                  if (W && !c1) J(W.id);
                  else if (k) {
                    let d1 = F4(L);
                    C8(r, d1, g, k[0], k[1]) && Z(d1);
                  } else if (c1 && w && (W || i1 || s1 >= 0)) (Y || W ? previewPiece : _)(w, s1);
                  else if (!c1 && f === 0 && !i1)
                    if (Y) {
                      let d1 = { ...Y, x: shopSnap(H[0], Y, y), y: shopSnap(H[1], Y, y) };
                      (previewPiece(y ? T8(r, L, d1, p, Math.min(0.16, 7 / e1.m)) : d1, p),
                        o.store());
                    } else (z(), (p = s1));
                  else if (!c1 && b1) {
                    let d1 = F4(L);
                    C8(r, d1, g, H, H) && Z(d1);
                  }
                  ((k = void 0), (W || b1 || s1 !== -1 || i1) && o.store());
                }),
                (d1, z1) => {
                  if (!c1 && Math.hypot(d1 - j, z1 - N) < 4) return;
                  if (((c1 = !0), b1)) {
                    k = [H, e1.world(d1, z1)];
                    return;
                  }
                  if (f === 3 || (!W && !i1 && s1 < 0)) {
                    h1(x1 + d1 - j, S1 + z1 - N);
                    return;
                  }
                  if (h5(i)) return;
                  let [w1, N1] = e1.world(d1, z1),
                    R1 = W ? { id: W.id, x: w1, y: N1, turn: 0 } : i1 && Y ? Y : L.pieces[s1];
                  if (U && n1) {
                    let C1 = U.turn % 2 ? 1 : 0,
                      P1 = C1 ? N1 : w1,
                      O1 = P1;
                    if (y) {
                      let Y1 = [
                        ...r.poly.map((B1) => B1[C1]),
                        ...L.pieces.flatMap((B1, g2) =>
                          g2 === p
                            ? []
                            : [
                                (C1 ? B1.y : B1.x) - A2(B1)[C1] / 2,
                                (C1 ? B1.y : B1.x) + A2(B1)[C1] / 2,
                              ],
                        ),
                      ]
                        .filter((B1) => Math.abs(B1 - P1) < Math.min(0.1, 4 / e1.m))
                        .sort((B1, g2) => Math.abs(B1 - P1) - Math.abs(g2 - P1));
                      Y1.length && (O1 = Y1[0]);
                    }
                    w = G6(U, n1, O1);
                  } else {
                    let C1 = R1.id === "wall" || R1.id === "door" ? 100 : y ? 4 : 20,
                      P1 = {
                        ...R1,
                        x: Math.round((w1 + (W ? 0 : R1.x - H[0])) * C1) / C1,
                        y: Math.round((N1 + (W ? 0 : R1.y - H[1])) * C1) / C1,
                      };
                    ((w = y ? T8(r, L, P1, s1, Math.min(0.16, 7 / e1.m)) : P1), (v = w !== P1));
                  }
                  p = s1;
                  let I1 = _6(L, w, s1);
                  (I1 && (w = I1.door), (M = I1 ? L5(r, I1.rest, I1.door) : L5(r, L, w, s1)));
                }
              );
            }),
            w || M)
          ) {
            let j =
              (M ? M + " \xB7 可旋转拖动" : "") ||
              (w?.id === "wall"
                ? "隔断 " + (w.length ?? 1).toFixed(2) + " 米"
                : _6(L, w, p)
                  ? "确认后在隔断上开门"
                  : l2(w.id)[0] + (v ? " · 已对齐" : " · 拖动调整"));
            (this.box(94, 140, 192, 32, 12, M ? r1 : D),
              this.text(j, 190, 156, 13, "white", "center", !0, 181));
          }
        });
      resume();
    }
  };
