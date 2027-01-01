// 用法见项目根目录 AGENTS.md。只处理本工程，路径相对当前脚本解析。
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { execFileSync } = require("node:child_process");
const root = path.resolve(__dirname, "..");

const log = path.join(root, "AGENTS.md");
const state = path.join(__dirname, "manifest.json");
const [action = "check", summary = "", notes = ""] = process.argv.slice(2);
const mode=({check:"检查",record:"记录",release:"发布"})[action]||action;
const outputs = ["index","demo","room","service","shop"];
function digest(file) {
  const data = fs.readFileSync(file);
  const content = /\.(?:png|xlsx|mp3|ogg|wav)$/i.test(file) ? data : data.toString("utf8").replace(/\r\n/g,"\n");
  return createHash("sha256").update(content).digest("hex");
}
function snapshot() {
  const hashes = {};
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, {withFileTypes:true})) {
      const name = entry.name;
      const file = path.join(dir, name);
      if (file === path.join(root,"cocos/assets/scripts/Play.ts") || name.endsWith(".log") || name.startsWith(".env") || [".DS_Store","Thumbs.db"].includes(name)) continue;
      if (entry.isSymbolicLink() || file === state || file === log || name.startsWith("~$")) continue;
      if (entry.isDirectory()) {
        if (["dist","artifacts",".vscode",".idea",".creator","native","node_modules","library","temp","build","local","profiles",".git"].includes(name)) continue;
        walk(file);
      } else if (entry.isFile()) hashes[path.relative(root,file).split(path.sep).join("/")] = digest(file);
    }
  }
  walk(root);
  return hashes;
}
function changes(previous, current) {
  const result = [];
  for (const key of [...new Set([...Object.keys(previous), ...Object.keys(current)])].sort()) {
    if(previous[key] !== current[key])
      result.push((!previous[key] ? "新增 " : !current[key] ? "删除 " : "更新 ") + key);
  }
  return result;
}
function release() {
  for (const script of ["scripts/build.cjs","scripts/demos.cjs","tests/shop-scene.cjs","tests/shop-update.cjs","tests/shop-catalog.cjs","tests/shop-fixes.cjs","tests/shop-ops.cjs"])
    execFileSync(process.execPath, [script], {cwd:root, stdio:"inherit"});
  for (const key of outputs) {
    const page=path.join(root,"dist",key+".html");
    if (!fs.statSync(page).size) throw Error("缺少试玩文件 "+key);
  }
}
function main() {
  if(mode==='test')return release();
  const old = fs.existsSync(state) ? JSON.parse(fs.readFileSync(state,"utf8")) : null;
  if (mode === "检查") {
    if (!old) throw Error("缺少历史基线，请先核对交接记录。");
    const list = changes(old, snapshot());
    console.log(list.length ? list.join("\n") : "已纳入检查的文件均与上次记录一致。");
    if (list.length) process.exitCode = 1;
    return;
  }
  if (!["发布","记录"].includes(mode) || !summary.trim() || !notes.trim())
    throw Error('用法：node scripts/project.cjs release 或 record "改了什么及原因" "影响范围、实测结果、遗留事项"');
  const doc = fs.readFileSync(log, "utf8");
  if (!doc.includes("## 变更记录")) throw Error("请核对 AGENTS.md 的记录区。");
  if (mode === "发布") release();
  const current = snapshot();
  const list = old ? changes(old,current) : [];
  const stamp = new Date().toLocaleString("sv-SE",{timeZone:"Asia/Shanghai"});
  const oneLine = s => s.trim().replace(/[\r\n]+/g, " ");
  const entry = ["", "### "+stamp+"（北京时间） · "+oneLine(summary), "",
    "- "+oneLine(notes),
    "- "+(mode === "发布" ? "已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。" : "仅写入记录，本次命令未自动构建或测试。"),
    "- "+(!old ? "建立迁入基线，共 "+Object.keys(current).length+" 个文件。基线见 scripts/manifest.json。" : list.length ? "与上次记录相比有 "+list.length+" 个文件变化，详见下方。" : "受检查的文件内容没有变化。"),
    ...list.map(x=>"  - "+x), ""].join("\n");
  fs.appendFileSync(log, entry,"utf8");
  fs.writeFileSync(state,JSON.stringify(current,null,2)+"\n","utf8");
  console.log("已追加至 "+log);
}
main();
