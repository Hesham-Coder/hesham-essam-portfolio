// All geometry is in a 1600 x 900 artboard. Sample a time in seconds for any frame.
// Keep accented copy, buttons and pointers clear of the caption area at the bottom.
export function installFilm({ lang, fonts, images, scale, email }) {
  const cv = document.createElement("canvas");
  cv.width = 1600 * scale;
  cv.height = 900 * scale;
  const c = cv.getContext("2d", { alpha: false, willReadFrequently: true });
  c.scale(scale, scale);
  c.lineCap = c.lineJoin = "round";
  c.imageSmoothingQuality = "high";
  const ar = lang === "ar";
  const tr = (a, b) => ar ? a : b;
  const ink = "#251c2c", paper = "#fff9ea", orange = "#ff733f", gold = "#ffcc58";
  const lilac = "#d8c8ff", violet = "#6541ae", teal = "#07594d", mint = "#bdecd8";
  const art = {};
  const twoPi = Math.PI * 2;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const progress = (t, start, d = .4) => clamp((t - start) / d);
  const ease = v => v * v * (3 - 2*v);
  const ramp = (t, start, d) => ease(progress(t, start, d));
  const pop = (t, start, d = .34) => {
    const u = progress(t, start, d) - 1;
    return 1 + u * u * (2.55 * u + 1.55);
  };
  const mix = (a, b, u) => a + (b - a) * u;
  function at(x, y, angle, size, paint) {
    if (size < .001) return;
    c.save(); c.translate(x, y); c.rotate(angle); c.scale(size, size);
    paint(); c.restore();
  }
  function fill(color, stroke, width = 4) {
    if (color) { c.fillStyle = color; c.fill(); }
    if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(); }
  }
  function box(x, y, w, h, radius, color, stroke, width, shadow = 0) {
    if (shadow) box(x + shadow * .64, y + shadow, w, h, radius, stroke || ink);
    c.beginPath(); c.roundRect(x, y, w, h, radius); fill(color, stroke, width);
  }
  function dot(x, y, radius, color, stroke, width) {
    c.beginPath(); c.arc(x, y, radius, 0, twoPi); fill(color, stroke, width);
  }
  function path(points, color, stroke = ink, width = 4) {
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    if (color) c.closePath();
    fill(color, stroke, width);
  }
  function label(str, x, y, size, color = ink, max = 1400, weight = 850, align = "center") {
    const arabic = /[\u0600-\u06ff]/.test(str);
    c.direction = arabic ? "rtl" : "ltr";
    c.textAlign = align;
    c.textBaseline = "alphabetic";
    const font = arabic ? "Alexandria, Archivo" : "Archivo, Alexandria";
    c.font = weight + " " + size + "px " + font;
    const run = c.measureText(str);
    if (run.width > max) c.font = weight + " " + (size * max/run.width) + "px " + font;
    const m = c.measureText(str);
    c.fillStyle = color;
    c.fillText(str, x, y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  }
  function title(text, x, y, size, w, color, t, delay) {
    const u = ramp(t, delay, .32);
    c.save(); c.globalAlpha *= u;
    label(text, x, y + 32 * (1 - u), size, color, w);
    c.restore();
  }
  function sparkle(x, y, radius, color, angle = 0, n = 4, line = ink) {
    const v = [];
    for (let i = 0; i < 2*n; i++) {
      const r = radius * (i % 2 ? (n === 4 ? .29 : .72) : 1);
      const a = angle + Math.PI * i/n;
      v.push(x + r * Math.cos(a), y + r * Math.sin(a));
    }
    path(v, color, line, Math.min(4, radius * .08));
  }
  function burst(x, y, u, r, color = gold) {
    if (u <= 0 || u >= 1) return;
    for (let i = 0; i < 10; ++i) {
      const a = i * twoPi/10;
      const d = r * (.4 + .6*u);
      const length = r * .32 * Math.sin(Math.PI*u);
      path([x + Math.cos(a)*d, y + Math.sin(a)*d, x + Math.cos(a)*(d+length), y + Math.sin(a)*(d+length)], null, color, 7*(1-u)+1);
    }
  }
  function pointer(x, y, s = 1, color = paper) {
    at(x,y,-.13,s,() => path([0,0, 61,48, 36,50, 48,80, 30,87, 18,55, 0,72],color,ink,5));
  }
  function cel(name, frame, x, y, size, flip = false) {
    const grid = ["club", "mischief", "motion"].includes(name) ? 4 : 3;
    const src = art[name], side = src.width / grid;
    c.save(); c.translate(x, y);
    if (flip) c.scale(-1, 1);
    c.drawImage(src, (frame % grid)*side, Math.floor(frame/grid)*side, side, side, -size/2, -size, size, size);
    c.restore();
  }
  function badge(x, y, w, str, color = gold, h = 62) {
    box(x-w/2,y-h/2,w,h,h/2,color,ink,3,5);
    label(str,x,y-1,h*.49,ink,w-38,750);
  }
  const grounds = new Map();
  function backdrop(color) {
    if (!grounds.has(color)) {
      const bg = document.createElement("canvas");
      bg.width = cv.width; bg.height = cv.height;
      const b = bg.getContext("2d");
      b.scale(scale,scale);
      b.fillStyle = color; b.fillRect(0,0,1600,900);
      b.fillStyle = color === ink ? "#ffffff22" : "#27163226";
      b.beginPath();
      for (let x=10;x<1600;x+=30) for (let y=15;y<900;y+=30) {
        b.moveTo(x+1.65,y); b.arc(x,y,1.65,0,twoPi);
      }
      b.fill();
      grounds.set(color,bg);
    }
    c.drawImage(grounds.get(color),0,0,1600,900);
  }
  function brand(dark = false) {
    const col = dark ? paper : ink;
    at(78,62,-.13,1,() => {
      for (let i=0;i<4;i++) box(i%2 * 22-20, Math.floor(i/2)*22-20,18,18,4,i===1?orange:col);
    });
    label("HESHAM ESSAM",118,63,25,col,300,850,"left");
    label("IDEA OS",1473,62,23,col,156,850);
    dot(1546,61,7,orange,col,2);
  }
  function screen(img,x,y,w,h,r=0) {
    c.save(); c.beginPath(); c.roundRect(x,y,w,h,r); c.clip();
    c.drawImage(art[img],x,y,w,h); c.restore();
  }
  function windowFrame(x,y,w,h,name,tint=paper) {
    box(x,y,w,h,24,paper,ink,5,13);
    box(x+2,y+2,w-4,51,[21,21,0,0],tint);
    [orange,gold,mint].forEach((a,i)=>dot(x+28+i*28,y+27,8,a,ink,2.5));
    label(name,x+w/2,y+27,22,ink,w-250,650);
    path([x+2,y+53,x+w-2,y+53],null,ink,3);
  }
  function intro(t) {
    backdrop(lilac); brand();
    const px = tr(422,1178), tx = tr(1070,530);
    const push = ramp(t,1.54,.08) - ramp(t,1.62,.14);
    at(800,443,0, .955+.045*pop(t,0),()=>{
      windowFrame(-682,-307,1364,614,"idea.os",paper);
      at(px-800,20,0,1,()=>{
        dot(0,0,222,gold,ink,5);
        for (let i=0;i<12;i++) {
          const a = i*twoPi/12 + .06*t;
          path([194*Math.cos(a),194*Math.sin(a),208*Math.cos(a),208*Math.sin(a)],null,ink,4);
        }
        const frame = t < 1.62 ? 4 : t < 1.88 ? 6 : 0;
        cel(frame === 6 ? "mischief" : "classic",frame,0,227 - 37*Math.sin(Math.PI*progress(t,1.55,.38)),470,!ar && frame !== 4);
        sparkle(-205,-155,50,orange,.35*t);
        sparkle(205,153,32,paper,-t*.34);
        at(205,-181,.18,pop(t,.24),()=>label(t<1.6 ? tr("؟","?") : "!",0,0,124,ink));
      });
      title(tr("فتحت الموقع.","You’re here."),tx-800,-101,85,690,ink,t,-.12);
      title(tr("هتدوس فين؟","What’s next?"),tx-800,30,104,710,"#bd3814",t,.42);
      at(tx-800,179+push*8,0,pop(t,.75),()=>{
        box(-162,-46,324,92,18,t>1.6?mint:orange,ink,4,10-push*8);
        label(t>1.6?tr("يلا نجرّب!","Let’s go!"):tr("ابدأ هنا","Start here"),0,-1,42,ink,275);
      });
    });
    const f = ramp(t,.65,.91);
    const x=mix(tr(1520,140),tx+116,f),y=mix(840,631,f);
    if (t>.65) pointer(x,y, pop(t,.65)*(.99-push*.14));
    burst(tx+116,631,progress(t,1.57,.38),95,"#7142c1");
  }
  function hello(t) {
    backdrop(gold); brand();
    const cx=tr(464,1136), tx=tr(1095,505);
    const settle = progress(t,.02,.46);
    const lift = 690*(1-settle*settle) + 62*Math.sin(Math.PI*progress(t,.48,.35));
    dot(cx,442,302,lilac,ink,5);
    const frame = Math.floor(progress(t,1.94,.8)*3);
    c.save();c.translate(cx,714);c.scale(1,.15);dot(0,0,157,ink);c.restore();
    if(t<.48)cel("motion",7,cx,706-lift,510,!ar);
    else if(t<.62)cel("step",7,cx,706,508,!ar);
    else if(t<1.94)cel("classic",0,cx,722-lift,522,!ar);
    else if(t<3.24)cel("club",4+frame,cx,722,522,!ar);
    else cel("play",6,cx,711,535,!ar);
    burst(cx,684,progress(t,.47,.5),147,paper);
    at(cx+(ar?-183:183),210,-.12,pop(t,.52),()=>badge(0,0,226,tr("أنا بيكسل!","I’m Pixel!"),paper,80));
    sparkle(cx+(ar?210:-210),258,36,paper,t*.47);
    sparkle(cx+(ar?-238:238),562,49,orange,-t*.26);
    at(tx,438,ar?-.04:.04,pop(t,.82,.5),()=>{
      box(-337,-218,674,436,26,paper,ink,5,13);
      label(tr("موقعين من شغل","TWO SITES BY"),0,-144,36,ink,550,650);
      label(tr("هشام عصام","Hesham Essam"),0,-26,84,ink,600);
      box(-258,49,516,6,3,ink);
      at(0,129,-.025,pop(t,2.47,.23),()=>badge(0,0,484,tr("مطوّر مواقع وتطبيقات","FULL-STACK DEVELOPER"),mint,79));
    });
    burst(tx,553,progress(t,2.5,.52),215,orange);
  }

  function foundation(t) {
    backdrop("#e7dfff"); brand();
    const browser = tr(566,1034), tx=tr(1323,277), more = t>=4.35;
    const shift = t>=2.36;
    const x = browser-497, y = 107 + 135 * (1-ramp(t,-.04,.48));
    const open = ramp(t,4.27,.38);
    windowFrame(x,y,994,672,more ? "satt-eg.org/ar/research" : "satt-eg.org/"+(shift?"en":"ar"));
    screen(shift?"english":"satt",x+3,y+55,988,614,[0,0,20,20]);
    if (open>0) {
      c.save(); c.beginPath(); c.roundRect(x+3,y+55,988,614,[0,0,20,20]); c.clip();
      screen("research",x+3,y+55+614*(1-open),988,614); c.restore();
    }
    if (t>1.02 && t<3.2) {
      const u=ramp(t,1.05,1.24), xx=x+53+(1-u)*495, yy=y+79+(1-u)*387;
      if (!shift) box(x+23,y+63,65,32,14,null,orange,4);
      pointer(xx,yy, .85 * pop(t,1.03) * (1-ramp(t,2.6,.37)),gold);
      burst(xx,yy,progress(t,2.36,.38),70,orange);
    }
    badge(tx,186,333,tr("٠١   /   مؤسسة سات","01   /   SATT"),gold,68);
    const d = t - (more ? 4.33 : 0);
    title(more?tr("الفريق ينشر","The team"):tr("لغتين","Two languages."),tx,321,61,413,ink,d,.15);
    title(more?tr("أبحاثه بنفسه.","can publish."):tr("بضغطة.","One click."),tx,414,74,420,violet,d,.36);
    if (t<1.82) cel("classic",5,tx,757,270,ar);
    else if (t<4.35) cel("play",6,tx,774,300,ar);
    else cel("club",14,tx,767-29*Math.sin(Math.PI*progress(t,4.39,.48)),279,ar);
    sparkle(tx-154,555,25,gold,t*.5);
    if (more) sparkle(tx+123,527,pop(t,4.8)*36,orange,-t*.41);
  }
  function medical(t) {
    backdrop(mint); brand();
    const bx=tr(557,1043), px=bx+(ar?246:-246), tx=tr(1282,318);
    const s = t<3.44?0:t<5.5?1:2;
    const xx=bx-464, yy=127;
    at(bx,486,ar?-.042:.042,.958+.027*ramp(t,.1,2.6),()=>{
      windowFrame(xx-bx,yy-486,928,629,"waleedarafat.org");
      screen("center",xx-bx+3,yy-431,922,571,[0,0,20,20]);
    });
    const y=87 - (1-pop(t,.21,.58))*860;
    const page = ["home","services","appointment"][s];
    at(px,y+341,0,.98,()=>{
      box(-169,-347,338,694,38,ink,ink,4,9);
      screen(page,-157,-334,314,668,26);
      if (s && t < (s===1?3.85:5.75)) {
        c.save();c.beginPath();c.roundRect(-157,-334,314,668,26);c.clip();
        screen(s===1?"home":"services",-157-314*ramp(t,s===1?3.44:5.5,.25),-334,314,668); c.restore();
      }
      if (t>2.6 && t<3.87) {
        pointer(62,183+55*(1-ramp(t,2.61,.76)),.81*pop(t,2.62)*(1-ramp(t,3.49,.25)),gold);
        burst(62,183,progress(t,3.43,.38),68,orange);
      }
      if(t>4.65 && t<5.95) {
        pointer(-57,-250+346*(1-ramp(t,4.67,.8)),.81*pop(t,4.66)*(1-ramp(t,5.55,.25)),gold);
        burst(-57,-250,progress(t,5.5,.35),68,orange);
      }
    });
    badge(tx,185,389,tr("٠٢   /   المركز الطبي","02   /   CANCER CENTER"),paper,67);
    title(tr("من موبايلك","On your phone"),tx,317,69,467,ink,t,.43);
    const words=[tr("ابدأ هنا.","Start here."),tr("شوف الخدمات.","Find a service."),tr("اطلب موعد.","Request a visit.")];
    title(words[s],tx,411,74,458,teal,t,[.78,3.35,5.39][s]);
    const u = progress(t,2.82,.62);
    if (t<2.82) cel("classic",1,tx,758,274,ar);
    else if (t<3.44) cel("motion",Math.floor(4*u),tx+(ar?-1:1)*u*80,758,264,ar);
    else if (t<5.5) cel("play",6,tx+(ar?-1:1)*80,758,284,ar);
    else cel("classic",6,tx,750 - 41*Math.sin(Math.PI*progress(t,5.5,.6)),276,ar);
    sparkle(tx+(ar?142:-142),554,29,gold,.3*t);
  }
  function studio(t) {
    backdrop(ink); brand(true);
    const web = tr(1132,468), panel = 1600-web;
    title(tr("وشّ الموقع وكواليسه","Behind every click"),800,166,84,1220,paper,t,.05);
    const a=progress(t,.95,.7);
    at(web,475,0,pop(t,.18,.51),()=>{
      windowFrame(-300,-205,600,412,tr("واجهة العميل","Customer website"),lilac);
      if(t<1.84) {
        box(-265,-122,530,145,14,mint);
        box(-265,52,245,23,8,ink);
        box(-265,100,478,13,5,lilac);
        box(-265,134,397,13,5,lilac);
        if(a>0) {
          c.save(); c.beginPath(); c.rect(-272,-131,547*a,155); c.clip();
          path([-239,6,-143,-81,-66,-23,17,-103,139,1],gold,ink,5);
          dot(188,-76,24,paper,ink,4);
          c.restore();
          pointer(-245+484*a,-47+49*Math.sin(a*6*Math.PI),.68,orange);
        }
      } else screen("center",-297,-150,594,354,[0,0,20,20]);
    });
    at(panel,475,0,pop(t,1.77,.54),()=>{
      windowFrame(-300,-205,600,412,tr("لوحة التحكم","Team dashboard"),mint);
      for(let j=0;j<3;j++) {
        const y=-89+j*92;
        box(-259,y-26,518,68,12,j===0?"#f0e8fc":"#efeae0");
        const txt=[tr("الخدمات","Services"),tr("الأطباء","Doctors"),tr("الأخبار","News")][j];
        const speed=progress(t,2.89+j*.17,.45);
        label(txt.slice(0,Math.ceil(txt.length*speed)),ar?213:-213,y+7,30,ink,285,720,ar?"right":"left");
        const u=pop(t,3.56+j*.16);
        at(ar?-190:190,y+7,0,u,()=>{
          dot(0,0,20,mint,ink,3);path([-10,0,-2,7,11,-8],null,ink,4);
        });
      }
      if(t>3.9 && t<5.5) {
        const u=ramp(t,4,1);
        pointer((ar?-1:1)*mix(41,190,u),mix(67,103,u),.84*(1-ramp(t,5.03,.41)),orange);
        burst(ar?-190:190,102,progress(t,5.03,.38),70,orange);
      }
    });
    if (t>2.1) {
      box(769,437,62,70,18,gold);
      path([782,472,818,472,807,461,818,472,807,483],null,ink,4);
    }
    sparkle(126,212,33,gold,t*.65,4,paper);
    sparkle(1466,719,39,orange,-t*.5,4,paper);
    if (t>5 && t<6.55) {
      const u=progress(t,5,1.51);
      const x=mix(-200,1870,u),y=861-440*u*u;
      for (let i=1;i<4;i++) path([x-165-85*i,y-160+i*24,x-143,y-168+i*24],null,i%2?orange:gold,6);
      cel("classic",3,x,y,344);
    }
  }
  function outro(t) {
    backdrop(lilac); brand();
    const px=tr(424,1176), tx=tr(1068,532);
    at(800,445,0,1,()=>{
      box(-683,-288,1366,576,37,paper,ink,5,15);
    });
    dot(px,451,226,gold,ink,5);
    const enter=progress(t,0,.56);
    const wink=t>4.85 && t<5.36;
    if(t<.54)cel("play",2,px,690-610*(1-enter),488,!ar);
    else if(t<.73)cel("step",7,px,688,465,!ar);
    else if (t<3.62)cel("play",5,px,692,503,!ar);
    else cel(wink?"classic":"antics",wink?2:3,px,694,480,!ar);
    burst(px,661,progress(t,.56,.41),132,orange);
    sparkle(px-193,304,47,orange,t*.47);
    sparkle(px+211,567,30,paper,-t*.53);
    burst(px+(ar?98:-98),320,progress(t,4.85,.53),77,violet);
    title(tr("عندك فكرة؟","Got an idea?"),tx,302,101,723,ink,t,.08);
    title(tr("احكيها لهشام في سطرين.","Send Hesham a couple of lines."),tx,437,47,728,violet,t,.84);
    at(tx,589,0,pop(t,2.48,.36),()=>{
      box(-349,-56,698,112,21,orange,ink,4,10);
      box(-310,-20,58,41,5,paper,ink,4);
      path([-309,-17,-281,3,-253,-17],null,ink,4);
      label(email,45,0,43,ink,560,770);
    });
  }
  const scenes=[[0,intro],[3.65,hello],[8.34,foundation],[15.48,medical],[22.65,studio],[29.9,outro]];
  window.frame = (t) => {
    const i = scenes.findLastIndex(([start])=>t>=start);
    const [start,draw] = scenes[i];
    draw(t-start);
    // A ruled paper edge wipes across the cut. No global flashes.
    const cut = scenes.slice(1).find(([s])=>Math.abs(t-s)<.26);
    if(cut) {
      const u = ramp(t,cut[0]-.26,.52);
      const x=-2150+5900*u;
      at(x,450,-.16,1,()=>{
        box(-1010,-900,2020,1800,0,orange,ink,7);
        box(-969,-900,1938,1800,0,gold,ink,6);
        sparkle(0,0,99,paper,t*4,9);
        sparkle(0,0,40,ink,.22);
      });
    }
    return cv.toDataURL("image/jpeg",.957).split(",")[1];
  };
  return Promise.all([...Object.entries(fonts).map(async ([name,url])=>{
    const face=await new FontFace(name,"url("+url+")",{weight:"100 900"}).load();
    document.fonts.add(face);
  }), ...Object.entries(images).map(async ([name,url])=>{
    const img=new Image();img.src=url;await img.decode();art[name]=img;
  })]).then(()=>true);
}
