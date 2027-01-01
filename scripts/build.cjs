// 用 Node.js 20 直接运行，无需下载依赖。
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root=path.resolve(__dirname,'..');
fs.mkdirSync(path.join(root,'dist'),{recursive:true});
const read = f => fs.readFileSync(path.join(root, f), "utf8");
const save = (f, data) => fs.writeFileSync(path.join(root, f), data, "utf8");
const files = fs.readdirSync(path.join(root, "src")).filter(f=>/^\d\d-.*\.js$/.test(f)).sort();
const entry = "90-Browser.js";
if (!files.includes(entry) || files.length < 32) throw Error("缺少源文件");
const section = f => "// " + f + "\n" + read("src/" + f) + "\n";
function buildVersionTag(date = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Shanghai",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map(p => [p.type, p.value]),
  );
  return `v0.16-${parts.month}-${parts.day}-${Number(parts.hour)}.${String(parts.minute).padStart(2, "0")}`;
}
const versionTag = buildVersionTag();
const core = files
  .filter(f => f !== entry)
  .map(section)
  .join("\n")
  .replace(/\/\* APP_VERSION \*\/[\s\S]*?\/\* APP_VERSION_END \*\//g, () => JSON.stringify(versionTag));
// 同一套录音供 Creator 按需加载，网页则内嵌到单文件中。
const audioDir = path.join(root, "cocos/assets/resources/audio");
const bank = {};
for (const name of fs.readdirSync(audioDir).filter(name => name.endsWith(".mp3")).sort()) {
  bank[path.basename(name, ".mp3")] = fs.readFileSync(path.join(audioDir, name)).toString("base64");
}
const browser = section(entry).replace("/* SHOP_BANK */{}", () => JSON.stringify(bank));
const bundle = '"use strict";\n(()=>{\n' + core + browser + '})();';
new vm.Script(bundle);
if (/<\/script/i.test(bundle)) throw Error("脚本中含 HTML 结束标签");
const page = read("web/template.html").replace("<!-- GAME -->", () => "<script>" + bundle + "</script>");
if (!page.includes(bundle)) throw Error("缺少 HTML 占位符");
save("dist/index.html", page);
save("cocos/assets/scripts/Play.ts","// @ts-nocheck\n// 由 build.cjs 生成。请编辑 src 下的文件。\n" + core + "\nexport { Play };\n");
console.log("Generated dist/index.html and cocos/assets/scripts/Play.ts (" + versionTag + ")");
