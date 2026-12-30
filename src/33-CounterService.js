// 吧台出品可以在同一个收银台交付。混合菜单保留热餐设施。
const drinkKinds = new Set([0, 3, 6, 9, 12, 18, 21, 24, 27, 30, 33, 36, 39, 42, 45]);
function isBarKind(k) {
  return drinkKinds.has(k);
}
function counterOnly(kinds) {
  return !!kinds.length && kinds.every(isBarKind);
}
function shopKinds(s) {
  return s.venture?.dishes?.length ? s.venture.dishes : [s.kind];
}
function makerName(k) {
  if (k === 3) return "咖啡师";
  if ([12, 18, 27, 36, 39].includes(k)) return "甜品师";
  if ([6, 21, 30, 42].includes(k)) return "饮品师";
  if (isBarKind(k)) return "茶饮师";
  return [13, 53].includes(k) ? "烘焙师" : "厨师";
}
function positionList(s, k = s.kind) {
  return counterOnly(shopKinds(s))
    ? [
        [0, makerName(k)],
        [2, "综合店员"],
      ]
    : [
        [0, makerName(k)],
        [1, "后厨"],
        [2, "收银"],
        [3, "服务员"],
      ];
}
function dutyName(s, w) {
  if (!w.id) return "店主";
  const bar = counterOnly(shopKinds(s));
  if (w.role === 0) return makerName(w.skills[0] ?? s.kind);
  if (bar) return "综合店员";
  return U3[w.role];
}
function frontDuties(s, w) {
  if (!w.id) return 3;
  if (w.frontDuties !== undefined) return w.frontDuties;
  if (counterOnly(shopKinds(s)) || w.role >= 2) return 3;
  return 0;
}
const frontLabels = ["只管制作", "兼收银", "兼服务", "收银＋服务"];
function dutyText(s, w) {
  const front = frontDuties(s, w);
  return (
    [w.skills.length ? D4(w.skills) : "", front ? frontLabels[front] : ""]
      .filter(Boolean)
      .join(" · ") || ve[w.role]
  );
}
function changeDuties(page, w) {
  const s = page.s,
    opts = [3, 1, 2, ...(w.skills.length || w.role < 2 ? [0] : [])];
  page.p.popup(
    "兼岗 · " + w.name,
    "主岗 " +
      dutyName(s, w) +
      "。在同一班次兼顾收款、接待与打包，只计一份工时和工资。制作仍需掌握对应手艺。",
    ...opts.map((mask) => [
      (mask === frontDuties(s, w) ? "✓ " : "") + frontLabels[mask],
      () => {
        w.frontDuties = mask;
        const replanned = typeof ensureAutoPlan === "function" && ensureAutoPlan(s);
        page.p.toast(w.name + " · " + frontLabels[mask] + (replanned ? "（已自动重排）" : ""), "ok");
      },
    ]),
  );
}
function staffedSkills(s, people) {
  const result = new Set(people.flatMap((w) => w.skills));
  if (people.some((w) => !w.id)) for (const k of s.venture?.dishes || []) result.add(k);
  return Array.from(result);
}
function worksPeriod(w, day, hours, period) {
  const mask = dailyHours(w, day, hours);
  for (let i = Math.floor(hours[period] / 60); i < hours[period + 1] / 60; i++)
    if (mask & (1 << i)) return true;
  return false;
}
function shopShiftAt(s, people, at) {
  const team = s2(s), ops = s.ops;
  const day = Math.floor(at / 1440) % 7, hour = Math.floor(at / 60) % 24;
  const today = ops?.active && (ops.phase === "open"
    ? at >= ops.dayOpenAt && at < ops.dayCloseAt
    : Math.floor(at / 1440) === Math.floor(s.time / 1440));
  const working = people.filter(w =>
    (dailyHours(w, day, team.hours) & (1 << hour)) &&
    (!w.id || (X5(w, at) && !(today && ops.market.tempLeave.some(x => x.day === ops.day && x.memberId === w.id)))));
  if (team.autoPlan && team.autoMode === "cover" && people.includes(team.owner) &&
      (team.owner.autoReserve || team.owner.rota.some(Boolean)) && !working.includes(team.owner) &&
      hourList(...shopWorkWindow(team)).includes(hour) && shopCoverage(s, working, shopKinds(s)) !== "齐")
    working.unshift(team.owner);
  return working;
}
function shopDayShifts(s, people, day, start, end) {
  const base = Math.floor(s.time / 1440);
  const date = base + (day - base % 7 + 7) % 7;
  return new Map(hourList(start, end).map(h => {
    const at = (date + (h < start ? 1 : 0)) * 1440 + h * 60;
    return [h, shopShiftAt(s, people, at <= s.time && s.time < at + 60 ? s.time : at)];
  }));
}
function serviceCoverage(s, people, day, period, kinds, hour) {
  const base = Math.floor(s.time / 1440);
  const working = hour === undefined
    ? people.filter(w => X5(w, s.time) && worksPeriod(w, day, s2(s).hours, period))
    : shopShiftAt(s, people, (base + (day - base % 7 + 7) % 7) * 1440 + hour * 60);
  return shopCoverage(s, working, kinds);
}
function shopCoverage(s, working, kinds) {
  if (!working.length) return "空班";
  const mask = working.reduce((m, w) => m | frontDuties(s, w), 0),
    skill = staffedSkills(s, working);
  if (!kinds.some((k) => skill.includes(k))) return "缺制作";
  if (kinds.length > 1 && !kinds.every((k) => skill.includes(k))) return "部分缺制作";
  return ["缺前台", "缺服务", "缺收银", "齐"][mask];
}
