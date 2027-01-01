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
const audioSrcDir = path.join(root, "web", "audio");
const audioDistDir = path.join(root, "dist", "audio");
const audioMap = {};
if (fs.existsSync(audioSrcDir)) {
  const audioFiles = fs.readdirSync(audioSrcDir).filter(f => /\.(?:mp3|ogg)$/i.test(f)).sort();
  if (audioFiles.length) fs.mkdirSync(audioDistDir, { recursive: true });
  for (const f of audioFiles) {
    const id = f.replace(/\.(?:mp3|ogg)$/i, "");
    fs.copyFileSync(path.join(audioSrcDir, f), path.join(audioDistDir, f));
    // 优先使用 mp3（全平台含 Safari/iOS 兼容），若无 mp3 则用 ogg
    if (!audioMap[id] || /\.mp3$/i.test(f)) audioMap[id] = "audio/" + f;
  }
}
const section = f => "// " + f + "\n" + read("src/" + f) + "\n";
let core = files.filter(f=>f!==entry).map(section).join("\n");
core = core.replace(/\/\*BGM_AUDIO_FILES\*\/[\s\S]*?\/\*BGM_AUDIO_FILES_END\*\//, JSON.stringify(audioMap));
const bundle = '"use strict";\n(()=>{\n' + core + section(entry) + '})();';
new vm.Script(bundle);
if (/<\/script/i.test(bundle)) throw Error("脚本中含 HTML 结束标签");
const page = read("web/template.html").replace("<!-- GAME -->", () => "<script>" + bundle + "</script>");
if (!page.includes(bundle)) throw Error("缺少 HTML 占位符");
save("dist/index.html", page);
save("cocos/assets/scripts/Play.ts","// @ts-nocheck\n// 由 build.cjs 生成。请编辑 src 下的文件。\n" + core + "\nexport { Play };\n");
console.log("Generated dist/index.html and cocos/assets/scripts/Play.ts" + (Object.keys(audioMap).length ? ` (${Object.keys(audioMap).length} studio BGM tracks)` : ""));
