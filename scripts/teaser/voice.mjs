// Source dialogue only. Each row = clip number, source in/out, timeline start,
// caption end, transcript. Split at natural breaths to match the action.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
const [lang,work] = process.argv.slice(2);
const cues = lang === "ar" ? [
  [0,0,1.43,.09,1.5,"فتحت الموقع."],
  [0,1.93,3.72,1.53,3.54,"أين ستضغط أولًا؟"],
  [1,0,1.32,3.99,5.21,"أنا بيكسل!"],
  [1,1.64,5.12,5.02,8.3,"تعال نجرّب موقعين صمّمهما هشام عصام."],
  [2,0,1.33,8.54,9.89,"على موقع سات،"],
  [2,1.3,4.1,9.79,12.49,"يمكنك تغيير اللغة بنقرة واحدة."],
  [2,4.39,6.91,12.7,15.32,"والفريق ينشر أبحاثه بنفسه."],
  [3,0,1.97,15.9,18.01,"وعلى موقع المركز الطبي،"],
  [3,1.94,3.32,18.16,19.69,"تصفّح الخدمات،"],
  [3,3.24,5.15,20.02,22.43,"واطلب موعدًا من هاتفك."],
  [4,0,2.89,23.1,26.14,"هشام يبني الموقع الذي يراه عميلك،"],
  [4,2.78,5.72,26.32,29.48,"ولوحة التحكم التي يستخدمها فريقك."],
  [5,0,1.94,30.06,31.98,"عندك فكرة لموقع؟"],
  [5,2.32,4.67,31.85,34.16,"اكتبها لهشام في سطرين."],
  [5,4.99,6.55,34.19,35.93,"والشاي عليّ!"]
] : [
  [0,0,1.33,.26,1.52,"You open a website."],
  [0,1.26,2.67,1.55,3.36,"Where do you click first?"],
  [1,0,1.72,3.86,5.52,"I’m Pixel, your guide."],
  [1,1.68,4.58,5.49,8.31,"Let’s try two websites by Hesham Essam."],
  [2,0,3.49,8.64,12.11,"At SATT, readers switch languages in one click."],
  [2,3.39,6.55,12.14,15.37,"And the team can publish new research on their own."],
  [3,0,1.31,15.88,17.27,"At the cancer center,"],
  [3,1.23,4.97,17.24,20.91,"patients can explore services and start booking a visit,"],
  [3,4.98,6.55,20.91,22.55,"right from their phones."],
  [4,0,1.84,22.94,24.78,"Hesham builds both sides."],
  [4,1.83,3.96,24.74,26.87,"The pages your customers see,"],
  [4,3.96,6.86,26.84,29.78,"and the dashboard your team uses every day."],
  [5,0,1.37,30.19,31.84,"Got a website in mind?"],
  [5,1.36,3.49,31.91,34.06,"Send Hesham a couple of lines."],
  [5,3.5,4.72,34.14,35.92,"I’ll bring the tea!"]
];
const stamp = n => "00:00:" + n.toFixed(3).padStart(6,"0");
let vtt="WEBVTT\n\n";
const filters = [];
const inputs = [];
cues.forEach(([id,start,end,at,until,words],i)=>{
  const finish = Math.min(until, (cues[i+1]?.[3] ?? 36)-.01);
  vtt += stamp(at)+" --> "+stamp(finish)+"\n"+words+"\n\n";
  inputs.push("-i","scripts/teaser/assets/"+lang+id+".mp3");
  filters.push("["+i+":a]atrim=start="+start+":end="+end+
    ",asetpts=PTS-STARTPTS,aresample=48000,highpass=f=80,afade=t=in:d=0.008,afade=t=out:d=0.035:st="+(end-start-.047)+
    ",pan=stereo|c0=c0|c1=c0,adelay="+Math.round(at*1000)+":all=1[v"+i+"]");
});
writeFileSync("public/media/pixel-teaser-"+lang+".vtt",vtt.trimEnd()+"\n");
inputs.push("-i",join(work,"effects.wav"));
filters.push("["+cues.length+":a]volume=6dB[fx]");
filters.push(cues.map((_,i)=>"[v"+i+"]").join("")+"[fx]amix=inputs="+(1+cues.length)+
  ":normalize=0:duration=longest,loudnorm=I=-16:TP=-1.8:LRA=9,aresample=48000,atrim=end=36[mix]");
execFileSync("ffmpeg",["-loglevel","error","-y",...inputs,"-filter_complex",filters.join(";"),
  "-map","[mix]","-ar","48000","-ac","2",join(work,"mix.wav")]);
