// Old saves contain four service-period bits per day. Until edited keep those intact.
function dailyHours(w, day, hours) {
  const mask = w.rota[day] || 0;
  if (w.hourly) return mask;
  let result = 0;
  for (let i = 0; i < 4; i++)
    if (mask & (1 << i))
      for (let h = Math.max(0, Math.floor(hours[i] / 60)); h < Math.min(24, hours[i + 1] / 60); h++)
        result |= 1 << h;
  return result;
}
function setHours(w, week, team, s) {
  w.hourly = true;
  delete w.autoReserve;
  w.rota = week.slice();
  l4(w, team.hours, s.time);
  // 任何手动改动都转为手动排班；autoWeek 结束时会重新打开托管。
  team.autoPlan = false;
}
// 托管排班：营业时间、人员、岗位、技能或品类变化时自动重排全周。
function autoPlanKey(s) {
  const team = s2(s);
  return JSON.stringify([
    shopWorkWindow(team),
    team.members
      .filter((w) => !w.leaveAt || w.leaveAt > s.time)
      .map((w) => [w.id, w.role, w.part, w.skills, w.frontDuties, w.at, w.leaveAt, w.at <= s.time]),
    shopKinds(s),
    team.autoModeUser ? team.autoMode : "",
  ]);
}
function ensureAutoPlan(s) {
  const team = s?.team;
  if (!team || !s.sign || team.autoPlan === false) return false;
  const key = autoPlanKey(s);
  // 旧档沿用现有班表作为起点，之后有人员或营业时间变化再重排。
  if (team.autoPlan === undefined) {
    team.autoPlan = true;
    team.planKey = key;
    return false;
  }
  if (team.planKey === key) return false;
  const [start, end] = shopWorkWindow(team);
  if (start === end) {
    team.planKey = key;
    return false;
  }
  const staffed = team.members.some((w) => !w.leaveAt || w.leaveAt > s.time);
  const mode = team.autoModeUser ? team.autoMode || "cover" : staffed ? "cover" : "lead";
  if (mode === "cover") team.owner.autoReserve = true;
  autoWeek(s, start, end, mode);
  return true;
}
function shiftRanges(w, day, start, end, team, shifts) {
  const onDay = (h) => (day + (end < start && h < start ? 1 : 0)) % 7;
  const ranges = [];
  let from = null,
    last = null;
  for (const h of hourList(start, end)) {
    const on = shifts ? shifts.get(h).includes(w) : dailyHours(w, onDay(h), team.hours) & (1 << h);
    if (on && from === null) from = h;
    if (!on && from !== null) {
      ranges.push([from, h]);
      from = null;
    }
    last = h;
  }
  if (from !== null) ranges.push([from, (last + 1) % 24 || 24]);
  return ranges.map(([a, b]) => shiftClock(a) + "–" + shiftClock(b === 0 ? 24 : b)).join("、") || "休息";
}
function shiftClock(h) {
  return String(h).padStart(2, "0") + ":00";
}
function copyDayToWeek(w, day, start, end, team) {
  if (end < start) {
    const lateMask = (1 << end) - 1;
    const mainMask = ~lateMask & 0xffffff;
    const combined =
      (dailyHours(w, day, team.hours) & mainMask) |
      (dailyHours(w, (day + 1) % 7, team.hours) & lateMask);
    return Array(7).fill(combined);
  }
  return Array(7).fill(dailyHours(w, day, team.hours));
}
function shopWorkWindow(team) {
  return (
    team.window || [Math.floor(team.hours[0] / 60), Math.min(24, Math.ceil(team.hours[4] / 60))]
  );
}
function hourList(start, end) {
  const length = end > start ? end - start : 24 - start + end;
  return Array.from({ length }, (_, i) => (i + start) % 24);
}
function autoWeek(s, start, end, mode = "cover") {
  const team = s2(s),
    people = M3(s),
    hours = hourList(start, end);
  if (start === end || !hours.length) return;
  team.window = [start, end];
  team.autoMode = mode;
  const owner = people[0],
    lead = mode === "lead",
    enabled = lead || (mode !== "off" && (owner.rota.some(Boolean) || !!owner.autoReserve));
  const week = people.map(() => Array(7).fill(0));
  const base = Math.floor(s.time / 1440);
  for (let j = 0; j < 7; j++) {
    const day = (base + j) % 7;
    const scheduledDay = (h) => (day + (h < start ? 1 : 0)) % 7;
    // 固定班表不写入一次性的到岗延迟，实际覆盖由 shopShiftAt 计算。
    const active = people.slice(1).filter((w, i) => day !== (i * 3 + 6) % 7);
    for (let [i, w] of active.entries()) {
      const n = Math.min(w.part ? 4 : 8, hours.length),
        room = hours.length - n;
      const offset =
        active.length === 1 ? (day % 2 ? room : 0) : Math.round((room * i) / (active.length - 1));
      // 店长主力时，兼职优先覆盖午晚高峰，全职保留正常工时。
      let first = offset;
      if (lead) {
        let best = -Infinity;
        for (let at = 0; at <= room; at++) {
          const score = hours.slice(at, at + n).reduce((sum, h) => sum +
            ([11,12,13,17,18,19].includes(h) ? 3 : [7,8,14,15].includes(h) ? 1 : 0)
            - active.slice(0, i).filter((other) => week[people.indexOf(other)][scheduledDay(h)] & (1 << h)).length * 2, 0);
          if (score > best) { best = score; first = at; }
        }
      }
      for (let h of hours.slice(first, first + n))
        week[people.indexOf(w)][scheduledDay(h)] |= 1 << h;
    }
    if (enabled)
      for (let h of hours) {
        const on = active.filter(
          (w) => week[people.indexOf(w)][scheduledDay(h)] & (1 << h),
        );
        const skills = staffedSkills(s, on);
        if (
          lead || !on.length ||
          !shopKinds(s).every((k) => skills.includes(k)) ||
          on.reduce((m, w) => m | frontDuties(s, w), 0) !== 3
        )
          week[0][scheduledDay(h)] |= 1 << h;
      }
  }
  people.forEach((w, i) => setHours(w, week[i], team, s));
  owner.autoReserve = enabled && !owner.rota.some(Boolean);
  team.autoPlan = true;
  team.planKey = autoPlanKey(s);
}
function editWorkWindow(page) {
  const s = page.s,
    team = s2(s),
    p = page.p,
    ui = new PrepPage(p);
  const original = p.overlay,
    scroll = p.scrollHook;
  let [start, end] = shopWorkWindow(team),
    first = true,
    mode = !team.owner.rota.some(Boolean) && !team.owner.autoReserve ? "off" : team.autoMode === "lead" || !team.members.length ? "lead" : "cover";
  const back = () => {
    p.overlay = original;
    p.scrollHook = scroll;
    p.dirty = true;
  };
  ui.page(() => {
    ui.top("营业时间与托管排班", back);
    const span = start === end ? 0 : hourList(start, end).length;
    ui.box(15, 82, 402, 102, 15, U1);
    ui.text("每天营业时间", 30, 105, 16, "white");
    ui.text(
      span ? (end < start ? "跨夜 · " : "") + span + " 小时" : "请调整时间",
      400,
      105,
      14,
      "#ffe6ae",
      "right",
    );
    ui.button(
      28,
      126,
      177,
      44,
      "开始  " + shiftClock(start),
      () => {
        first = true;
      },
      first ? "#ffcf83" : "#fffae9",
      X,
    );
    ui.button(
      226,
      126,
      177,
      44,
      "结束  " + shiftClock(end),
      () => {
        first = false;
      },
      first ? "#fffae9" : "#ffcf83",
      X,
    );
    [
      ["早午 07–15", 7, 15],
      ["常规 09–21", 9, 21],
      ["午晚 10–22", 10, 22],
      ["夜宵 18–02", 18, 2],
    ].forEach(([label, a, b], idx) => {
      const sel = start === a && end === b;
      ui.button(
        15 + idx * 102,
        191,
        96,
        34,
        label,
        () => {
          start = a;
          end = b;
        },
        sel ? D : v1,
        sel ? "white" : X,
        12,
      );
    });
    ui.text(first ? "或点下方自选开始时间" : "或点下方自选结束时间（24:00 为午夜）", 19, 240, 13, q);
    for (let i = 0; i < 24; i++) {
      const h = first ? i : i + 1,
        sel = (first ? start : end) === h;
      ui.button(
        15 + (i % 6) * 68,
        255 + Math.floor(i / 6) * 48,
        62,
        42,
        shiftClock(h),
        () => {
          if (first) {
            start = h;
            first = false;
          } else end = h;
        },
        sel ? D : "white",
        sel ? "white" : X,
        14,
      );
    }
    ui.box(15, 456, 402, 145, 13, "#fae8c7");
    ["店长主力", "店长补缺", "店长休息"].forEach((label, i) => {
      const choice = ["lead", "cover", "off"][i];
      ui.button(15 + i * 136, 462, 130, 38, label, () => { mode = choice; }, mode === choice ? D : l1, mode === choice ? "white" : X, 14);
    });
    ui.paragraph(
      (mode === "lead" ? "店长全程制作、收银和送餐，小店一人也能开。员工优先帮忙高峰。"
        : mode === "cover" ? "员工按 8/4 小时自动轮班，店长只补缺人或缺技能时段。" : "店长不参与排班，全由在职员工轮值（需有制作手艺）。") +
      " 开启后招人、调岗或离职都会自动重排全周，平时无需手动调班。",
      22, 515, 384, 13, q,
    );
    ui.footer("取消", back, "确认托管排班", () => {
      if (!span) return p.toast("开始和结束时间不能相同", "warn");
      if (mode === "cover") team.owner.autoReserve = true;
      team.autoModeUser = true;
      autoWeek(s, start, end, mode);
      back();
      p.toast("已按 " + shiftClock(start) + " – " + shiftClock(end) + " 开启智能托管排班", "ok");
    });
  });
}
function drawHourly(page, site, scroll, tab, day, chooseDay) {
  const { s, p } = page,
    team = s2(s),
    people = M3(s),
    [start, end] = shopWorkWindow(team),
    window = hourList(start, end);
  const hourMask = window.reduce((mask, h) => mask | (1 << h), 0);
  const managed = team.autoPlan !== false;
  const activeMode = team.autoModeUser
    ? team.autoMode || "cover"
    : !team.owner.rota.some(Boolean) && !team.owner.autoReserve
      ? "off"
      : team.members.length
        ? "cover"
        : "lead";
  const modeTitle = { lead: "店长主力", cover: "店长补缺", off: "店长休息" }[activeMode] || "店长补缺";
  const restoreAuto = (mode = activeMode) => {
    if (mode === "cover") team.owner.autoReserve = true;
    autoWeek(s, start, end, mode);
    p.toast("已按当前人手恢复智能托管排班", "ok");
  };
  const shifts = shopDayShifts(s, people, day, start, end);
  const coverage = window.map(h => shopCoverage(s, shifts.get(h), page.kinds(site)));
  const missing = coverage.filter((c) => c === "空班").length,
    partial = coverage.filter((c) => c !== "空班" && c !== "齐").length;

  page.box(15, 134, 402, 78, 13, U1);
  page.text(managed ? "智能排班托管中" : "手动排班模式", 28, 154, 16, "white");
  page.button(
    268,
    141,
    136,
    32,
    managed ? "改营业时间" : "恢复智能托管",
    () => (managed ? editWorkWindow(page) : restoreAuto()),
    managed ? v1 : N2,
    managed ? X : "white",
    12,
  );
  page.text(
    shiftClock(start) + " – " + (end < start ? "次日 " : "") + shiftClock(end) + " · " + modeTitle,
    28,
    181,
    13,
    "#ffe3af",
    "left",
    true,
    376,
  );
  page.text(
    managed
      ? "班次含临时顶岗，周工时按固定班表统计"
      : "当前为手动微调状态；点右上角可随时一键恢复全自动排班",
    28,
    200,
    11,
    "#b9ecd7",
    "left",
    false,
    376,
  );

  page.box(15, 218, 402, 36, 10, "#f0e3c9");
  page.text(
    missing || partial
      ? "周" + we[day] + " 空班 " + missing + "h · 缺岗 " + partial + "h"
      : "周" + we[day] + " 全时段岗位齐全",
    26,
    236,
    13,
    missing || partial ? r1 : D,
    "left",
    true,
    188,
  );
  page.button(
    220,
    223,
    90,
    26,
    "店长模式 ▾",
    () =>
      p.popup(
        "选择店长排班模式",
        "切换后立刻自动重排全周，且持续托管。",
        [
          "店长主力（全程顶岗）",
          () => {
            team.autoModeUser = true;
            restoreAuto("lead");
          },
        ],
        [
          "店长补缺（缺人时顶上）",
          () => {
            team.autoModeUser = true;
            restoreAuto("cover");
          },
        ],
        [
          "店长休息（全交员工）",
          () => {
            team.autoModeUser = true;
            restoreAuto("off");
          },
        ],
      ),
    l1,
    D,
    12,
  );
  page.button(
    316,
    223,
    94,
    26,
    page.detailSchedule ? "收起小时格 ▴" : "手动微调 ▾",
    () => {
      page.detailSchedule = !page.detailSchedule;
      p.dirty = true;
    },
    page.detailSchedule ? D : "white",
    page.detailSchedule ? "white" : X,
    12,
  );

  page.text("周", 22, 276, 13, q);
  we.forEach((name, i) =>
    page.button(
      50 + 53 * i,
      260,
      47,
      32,
      name,
      () => chooseDay(i),
      i === day ? D : "white",
      i === day ? "white" : X,
      13,
    ),
  );

  const baseMonthly = people
    .filter((w) => w.id)
    .reduce((sum, w) => sum + (w.part ? Math.round((w.pay * t3(w, team.hours) * 30) / 7) : w.pay), 0);
  const totalMonthly = b0(s, site).monthly;
  const viewHeight = page.detailSchedule ? people.length * 179 + 180 : people.length * 70 + 135;

  page.viewport(298, page.base - 10, viewHeight, scroll, (y) => {
    if (!page.detailSchedule) {
      for (const w of people) {
        page.box(15, y + 1, 402, 62, 12, "white");
        page.text(w.name + " ›", 26, y + 21, 15, X, "left", true, 96);
        page.text(w.at > s.time ? "待到岗" : dutyName(s, w), 126, y + 21, 13, q, "left", false, 150);
        page.text("周 " + t3(w, team.hours) + " 小时", 403, y + 21, 13, w.leaveAt ? r1 : D, "right");
        page.text(
          "周" + we[day] + "班次：" + shiftRanges(w, day, start, end, team, shifts),
          26,
          y + 45,
          12,
          q,
          "left",
          false,
          310,
        );
        page.text("管理 ›", 403, y + 45, 12, D, "right");
        page.hit(15, y + 1, 402, 62, () => page.employee(w, site));
        y += 70;
      }
      page.text(
        "预计月薪 " + K(totalMonthly) + (totalMonthly > baseMonthly ? "（含加班）" : ""),
        22,
        y + 22,
        14,
        X,
        "left",
        true,
        245,
      );
      page.button(
        282,
        y + 4,
        128,
        34,
        "查看每小时分工",
        () =>
          p.popup(
            "周" + we[day] + " · 按小时查看",
            window
              .map(
                (h, i) =>
                  (end < start && h < start ? "次日 " : "") +
                  shiftClock(h) +
                  "　" +
                  coverage[i] +
                  "　" +
                  shifts.get(h)
                    .map((w) => w.name)
                    .join("、"),
              )
              .join("\n"),
          ),
        l1,
        D,
        12,
      );
      page.paragraph(
        "系统已自动控在合理工时内（全职≤48h/周、兼职≤24h/周），不会触发超工时离职。点任意人员可调岗或培训。",
        22,
        y + 52,
        386,
        12,
        q,
      );
      return;
    }

    for (const w of people) {
      page.box(15, y + 1, 402, 169, 13, "white");
      page.text(w.name + " ›", 26, y + 23, 16, X, "left", true, 96);
      page.text(w.at > s.time ? "待到岗" : dutyName(s, w), 128, y + 23, 13, q);
      page.text("周 " + t3(w, team.hours) + " 小时", 403, y + 23, 14, w.leaveAt ? r1 : D, "right");
      page.hit(16, y, 397, 42, () => page.employee(w, site));
      for (let h = 0; h < 24; h++) {
        const targetDay = end < start && h < end ? (day + 1) % 7 : day;
        const mask = dailyHours(w, targetDay, team.hours);
        let on = mask & (1 << h),
          valid = hourMask & (1 << h);
        page.button(
          23 + (h % 8) * 48,
          y + 43 + 40 * Math.floor(h / 8),
          44,
          36,
          String(h).padStart(2, "0"),
          () => {
            const week = w.rota.map((_, i) => dailyHours(w, i, team.hours));
            week[targetDay] ^= 1 << h;
            setHours(w, week, team, s);
            if (w.leaveAt) p.toast(w.name + " 工时过长，三天后将离职", "warn");
          },
          on ? (w.at > s.time ? q : D) : valid ? "#f4e3bf" : "#efece6",
          on ? "white" : valid ? X : q,
          14,
        );
      }
      y += 179;
    }
    page.text(
      "预计月薪 " + K(totalMonthly) + (totalMonthly > baseMonthly ? "（含加班）" : ""),
      22,
      y + 24,
      14,
      X,
      "left",
      true,
      235,
    );
    page.button(
      263,
      y + 4,
      147,
      39,
      "复制到全周",
      () =>
        p.popup("复制周" + we[day] + "的排班？", "覆盖其他六天，注意每周总工时。", [
          "确认复制",
          () => {
            for (const w of people) setHours(w, copyDayToWeek(w, day, start, end, team), team, s);
            p.toast("已复制到全周");
          },
        ]),
      l1,
      D,
      14,
    );
    page.paragraph(
      "每格代表从该整点开始的一小时。绿色为当班。全职每周超过 48 小时、兼职超过 24 小时计加班。超过 56 / 32 小时，员工三天后会离职。",
      22,
      y + 62,
      386,
      13,
      q,
    );
  });
  page.footer(
    "去招人",
    () => tab(0),
    managed ? "改营业时间与模式" : "一键恢复智能托管",
    () => (managed ? editWorkWindow(page) : restoreAuto()),
  );
}
