// 开业时按已上架的品类结算。旧档的外聘预约金仍归招聘模块。
function ownerRank(s, k) {
  const a = s.venture?.skills[k];
  return a?.via === "聘请厨师" && a.retainer ? 0 : a?.rank || 0;
}
function openingTechFee(s, k) {
  if (F0(s, k)) return 0;
  const old = s.venture?.skills[k];
  return Math.ceil(420 * c2(k).level * (old?.recipe ? 0.85 : 1));
}
function techLabel(s, k) {
  const fee = openingTechFee(s, k);
  return fee ? "技术费 " + K(fee) : ownerRank(s, k) ? "已有技术 · 免收" : "加盟已含";
}
function techQuote(s, kinds) {
  const items = Array.from(new Set(kinds)).map(k => ({ k, fee: openingTechFee(s, k) }));
  return { items, total: items.reduce((sum, item) => sum + item.fee, 0) };
}
function settleOpeningTech(s, quote) {
  if (!s.sign || s.done || s.openingRecord || s.cash < quote.total) return false;
  if (!quote.total) return true;
  const current = techQuote(s, quote.items.map(item => item.k));
  if (current.total !== quote.total) return false;
  const venture = _1(s);
  const lines = [];
  for (const { k, fee } of current.items) {
    if (!fee || F0(s, k)) continue;
    venture.skills[k] = { ...venture.skills[k], rank: c2(k).level, xp: 0, via: "开业技术费" };
    s.cash -= fee;
    lines.push(g1[k] + " " + K(fee));
  }
  if (lines.length) q1(s, "技术费/开业", "开业技术费", lines.join("、"), quote.total);
  return true;
}
