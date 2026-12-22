// Run from the project root after npm run build, using local Chrome + ffmpeg.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { chromium } from "playwright-core";
import { installFilm } from "./storyboard.mjs";

const dir = "scripts/teaser/", assets = dir+"assets/";
const lang = process.argv[2] ?? "ar";
if(!["ar","en"].includes(lang)) throw new Error("Choose ar or en");
const preview = process.argv[3];
const prefix = "public/media/pixel-teaser-" + lang;
const data = (mime, file) => "data:"+mime+";base64,"+readFileSync(file).toString("base64");
const dist = "out/_next/static/";
const chunks = readdirSync(dist+"chunks").filter(f=>f.endsWith(".css"));
const faces = chunks.flatMap(f=>readFileSync(dist+"chunks/"+f,"utf8").match(/@font-face\{[^}]+\}/g) || []);
function font(family, unicode) {
  const rule = faces.find(r=>r.includes("font-family:"+family+";") && r.includes("unicode-range:"+unicode));
  if(!rule) throw new Error("Missing built font "+family+". Run npm run build first.");
  return data("font/woff2",dist+"media/"+rule.match(/media\/([^)]+\.woff2)/)[1]);
}
const fonts = { Alexandria:font("Alexandria","U+6??"), Archivo:font("Archivo","U+??,") };
const email = readFileSync("src/lib/site.ts","utf8").match(/email: "([^"]+)"/)[1];
const images = { center:data("image/jpeg","public/images/projects/auto/cancer-center-desktop.jpg") };
for(const sheet of ["classic","motion","step","play","mischief","club","antics"]) {
  images[sheet] = data("image/webp","public/images/idea-os/pixel-"+sheet+".webp");
}
for(const [name,f] of Object.entries({satt:"satt-ar",english:"satt-en",research:"research",home:"center-home",services:"center-services",appointment:"center-appointment"})) {
  images[name]=data("image/jpeg",assets+f+".jpg");
}
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || "chrome"});
const work=mkdtempSync(join(tmpdir(),"pixel-film-"));
try {
  const page=await browser.newPage();
  await page.evaluate(installFilm,{lang,images,fonts,scale:preview ? .375 : 1.2,email});
  const frame = async t=> Buffer.from(await page.evaluate(t=>window.frame(t),t),"base64");
  if (preview) {
    mkdirSync(preview,{recursive:true});
    for(const t of [1.4,2.4,5.5,6.85,10.55,11.7,14,18,19.9,21.7,24.5,26.7,28.35,31.8,33.7,35.8]){
      writeFileSync(join(preview,lang+t+".jpg"),await frame(t));
    }
  } else {
    mkdirSync("public/media",{recursive:true});
    writeFileSync(prefix+".jpg",await frame(2.46));
    execFileSync(process.execPath,[dir+"foley.mjs",join(work,"effects.wav")]);
    execFileSync(process.execPath,[dir+"voice.mjs",lang,work],{stdio:"inherit"});
    const ff=spawn("ffmpeg",["-hide_banner","-loglevel","error","-y",
      "-f","image2pipe","-framerate","30","-vcodec","mjpeg","-i","pipe:0",
      "-i",join(work,"mix.wav"),"-map","0:v","-map","1:a","-c:v","libx264",
      "-preset","veryfast","-crf","17","-pix_fmt","yuv420p","-g","60",
      "-c:a","aac","-b:a","160k","-ar","48000","-movflags","+faststart",
      "-t","36",prefix+".mp4"],{stdio:["pipe","ignore","inherit"]});
    const closed=once(ff,"close");
    for(let n=0;n<1080;n++){
      if(!ff.stdin.write(await frame(n/30))) await once(ff.stdin,"drain");
      if(n%180===179)console.log(lang,(n+1)/30,"seconds rendered");
    }
    ff.stdin.end();
    if((await closed)[0]!==0)throw Error("ffmpeg encoding failed");
  }
} finally {
  await browser.close();
  rmSync(work,{recursive:true,force:true});
}
