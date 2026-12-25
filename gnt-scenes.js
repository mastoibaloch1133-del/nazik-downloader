/* GNT Downloader animated scenes.
   Pure inline SVG + CSS: no images, no external requests.
   Used by both the public site and the admin live previews so they match. */
(function(global){
'use strict';

var TEMPLATES=[
  ['classic-center','Default Plain','○'],
  ['dark-night','Dark Night','🌙'],
  ['gradient-sky','Gradient Sky','🌈'],
  ['construction','Construction Zone','🚧'],
  ['minimal','Minimal Clean','🤍'],
  ['neon-city','Neon City','🌃'],
  ['sunset','Sunset','🌇'],
  ['ocean','Ocean Waves','🌊']
];

var SCENES={
  maintenance:[
    ['gears','⚙️','Rotating Gears'],['worker','👷','Worker Working'],['crane','🏗️','Crane Building'],
    ['rocket','🚀','Rocket Launch'],['moon','🌙','Sleeping Moon'],['robot','🤖','Robot Fixing'],
    ['hourglass','⏳','Hourglass'],['cone','🚧','Traffic Cone'],['wrench','🔧','Wrench & Bolts'],
    ['laptop','💻','Coding Laptop'],['none','🚫','No Scene']
  ],
  popup:[
    ['gift','🎁','Gift Opening'],['bell','🔔','Bell Ringing'],['rocket','🚀','Rocket'],
    ['stars','⭐','Star Burst'],['party','🎉','Party Confetti'],['heart','❤️','Beating Heart'],
    ['chat','💬','Chat Bubbles'],['none','🚫','No Scene']
  ],
  banner:[
    ['megaphone','📣','Megaphone'],['lightning','⚡','Lightning'],['fire','🔥','Fire'],
    ['stars','⭐','Stars'],['rocket','🚀','Rocket'],['heart','❤️','Heart'],
    ['bell','🔔','Bell'],['none','🚫','No Scene']
  ],
  post:[
    ['badge-star','🏅','Star Badge'],['pin','📌','Pinned'],['rocket','🚀','Rocket'],
    ['heart','❤️','Heart'],['fire','🔥','Fire'],['check','✅','Check Badge'],
    ['chat','💬','Chat'],['none','🚫','No Scene']
  ],
  ad:[
    ['shine','✨','Shine Sweep'],['stars','⭐','Stars'],['spotlight','🔦','Spotlight'],
    ['confetti','🎉','Confetti'],['arrow','👉','Tap Arrow'],['tag','🏷️','Offer Tag'],
    ['none','🚫','No Scene']
  ],
  site:[
    ['orbit','🪐','Orbit Ring'],['gear','⚙️','Spinning Gear'],['download','⬇️','Download Arrow'],
    ['sparkle','✨','Sparkles'],['pulse-rings','📡','Pulse Rings'],['rocket','🚀','Rocket'],
    ['wave','🌊','Wave Bars'],['none','🚫','No Scene']
  ],
  social:[
    ['chat-bubbles','💬','Chat Bubbles'],['hearts','❤️','Floating Hearts'],['stars','⭐','Stars'],
    ['orbit','🪐','Orbit'],['wave','🎵','Wave Bars'],['bell','🔔','Bell'],
    ['none','🚫','No Scene']
  ],
  download:[
    ['gears','⚙️','Rotating Gears'],['progress','⏳','Progress Ring'],['rocket','🚀','Rocket'],
    ['download','⬇️','Download Arrow'],['orbit','🪐','Orbit'],['worker','👷','Worker'],
    ['wave','🌊','Wave Bars'],['hourglass','⌛','Hourglass'],['none','🚫','Spinner Only']
  ],
  error:[
    ['robot-sad','🤖','Sad Robot'],['cone','🚧','Traffic Cone'],['cloud-rain','🌧️','Rain Cloud'],
    ['magnifier','🔍','Searching'],['broken-link','🔗','Broken Link'],['sleeping','🌙','Sleeping'],
    ['gear-stuck','⚙️','Stuck Gear'],['none','🚫','No Scene']
  ]
};

var CSS = `
.gnt-scene{display:inline-grid;place-items:center;line-height:0;max-width:100%;vertical-align:middle}
.gnt-scene svg{width:100%;height:auto;overflow:visible;display:block}
.gnt-scene.size-xl{width:min(330px,82vw)}
.gnt-scene.size-lg{width:min(250px,72vw)}
.gnt-scene.size-md{width:118px}
.gnt-scene.size-sm{width:58px}
.gnt-scene.size-xs{width:36px}
.gnt-scene.size-icon{width:28px;flex:0 0 auto}
.gnt-scene .spin,.gnt-scene .spin-rev,.gnt-scene .bob,.gnt-scene .hammer,.gnt-scene .swing,
.gnt-scene .floaty,.gnt-scene .twinkle,.gnt-scene .blink,.gnt-scene .flame,.gnt-scene .pop,
.gnt-scene .ringing,.gnt-scene .heartbeat,.gnt-scene .dot-bounce,.gnt-scene .sand-drop,
.gnt-scene .flip-hour,.gnt-scene .scan,.gnt-scene .shake-x,.gnt-scene .rain-drop,
.gnt-scene .confetti-fall,.gnt-scene .bar-wave,.gnt-scene .ring-expand,.gnt-scene .orbit-spin,
.gnt-scene .lid-pop,.gnt-scene .arrow-bounce,.gnt-scene .spark,.gnt-scene .zzz,
.gnt-scene .code-line,.gnt-scene .progress-arc,.gnt-scene .light-pulse{
  transform-box:fill-box;transform-origin:center}
.gnt-scene .spin{animation:gnt-scene-spin calc(5s*var(--gnt-scene-mult,1)) linear infinite}
.gnt-scene .spin-fast{animation:gnt-scene-spin calc(2.2s*var(--gnt-scene-mult,1)) linear infinite}
.gnt-scene .spin-rev{animation:gnt-scene-spin-rev calc(4s*var(--gnt-scene-mult,1)) linear infinite}
.gnt-scene .orbit-spin{animation:gnt-scene-spin calc(3.4s*var(--gnt-scene-mult,1)) linear infinite}
.gnt-scene .bob{animation:gnt-scene-bob calc(1.8s*var(--gnt-scene-mult,1)) ease-in-out infinite}
.gnt-scene .floaty{animation:gnt-scene-float calc(2.6s*var(--gnt-scene-mult,1)) ease-in-out infinite}
.gnt-scene .hammer{transform-origin:18% 82%;animation:gnt-scene-hammer calc(1.05s*var(--gnt-scene-mult,1)) ease-in-out infinite}
.gnt-scene .swing{transform-origin:50% 0%;animation:gnt-scene-swing calc(2.8s*var(--gnt-scene-mult,1)) ease-in-out infinite}
.gnt-scene .ringing{transform-origin:50% 8%;animation:gnt-scene-ring calc(1.5s*var(--gnt-scene-mult,1)) ease-in-out infinite}
.gnt-scene .twinkle{animation:gnt-scene-twinkle calc(1.7s*var(--gnt-scene-mult,1)) ease-in-out infinite}
.gnt-scene .blink{animation:gnt-scene-blink calc(1.15s*var(--gnt-scene-mult,1)) steps(1,end) infinite}
.gnt-scene .light-pulse{animation:gnt-scene-light calc(1.3s*var(--gnt-scene-mult,1)) ease-in-out infinite}
.gnt-scene .flame{transform-origin:50% 100%;animation:gnt-scene-flame calc(.75s*var(--gnt-scene-mult,1)) ease-in-out infinite alternate}
.gnt-scene .pop{animation:gnt-scene-pop calc(1.8s*var(--gnt-scene-mult,1)) ease-in-out infinite}
.gnt-scene .heartbeat{animation:gnt-scene-heart calc(1.25s*var(--gnt-scene-mult,1)) ease-in-out infinite}
.gnt-scene .dot-bounce{animation:gnt-scene-dot calc(1.15s*var(--gnt-scene-mult,1)) ease-in-out infinite}
.gnt-scene .sand-drop{animation:gnt-scene-sand calc(1.2s*var(--gnt-scene-mult,1)) linear infinite}
.gnt-scene .flip-hour{animation:gnt-scene-flip calc(5s*var(--gnt-scene-mult,1)) ease-in-out infinite}
.gnt-scene .scan{animation:gnt-scene-scan calc(2.2s*var(--gnt-scene-mult,1)) ease-in-out infinite}
.gnt-scene .shake-x{animation:gnt-scene-shake calc(.9s*var(--gnt-scene-mult,1)) ease-in-out infinite}
.gnt-scene .rain-drop{animation:gnt-scene-rain calc(1.1s*var(--gnt-scene-mult,1)) linear infinite}
.gnt-scene .confetti-fall{animation:gnt-scene-confetti calc(2s*var(--gnt-scene-mult,1)) ease-in infinite}
.gnt-scene .bar-wave{transform-origin:50% 100%;animation:gnt-scene-wave calc(1s*var(--gnt-scene-mult,1)) ease-in-out infinite}
.gnt-scene .ring-expand{animation:gnt-scene-ringexpand calc(2s*var(--gnt-scene-mult,1)) ease-out infinite}
.gnt-scene .lid-pop{animation:gnt-scene-lid calc(1.8s*var(--gnt-scene-mult,1)) ease-in-out infinite}
.gnt-scene .arrow-bounce{animation:gnt-scene-arrow calc(1.2s*var(--gnt-scene-mult,1)) ease-in-out infinite}
.gnt-scene .spark{animation:gnt-scene-spark calc(1s*var(--gnt-scene-mult,1)) ease-out infinite}
.gnt-scene .zzz{animation:gnt-scene-zzz calc(2.6s*var(--gnt-scene-mult,1)) ease-in-out infinite}
.gnt-scene .code-line{transform-origin:0% 50%;animation:gnt-scene-code calc(2.4s*var(--gnt-scene-mult,1)) ease-in-out infinite}
.gnt-scene .progress-arc{animation:gnt-scene-spin calc(1.5s*var(--gnt-scene-mult,1)) linear infinite}
.gnt-scene .delay-1{animation-delay:.18s}.gnt-scene .delay-2{animation-delay:.36s}
.gnt-scene .delay-3{animation-delay:.54s}.gnt-scene .delay-4{animation-delay:.72s}
@keyframes gnt-scene-spin{to{transform:rotate(360deg)}}
@keyframes gnt-scene-spin-rev{to{transform:rotate(-360deg)}}
@keyframes gnt-scene-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes gnt-scene-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes gnt-scene-hammer{0%,100%{transform:rotate(8deg)}45%{transform:rotate(-38deg)}62%{transform:rotate(14deg)}}
@keyframes gnt-scene-swing{0%,100%{transform:rotate(6deg)}50%{transform:rotate(-6deg)}}
@keyframes gnt-scene-ring{0%,100%{transform:rotate(0)}18%{transform:rotate(17deg)}38%{transform:rotate(-15deg)}58%{transform:rotate(10deg)}78%{transform:rotate(-7deg)}}
@keyframes gnt-scene-twinkle{0%,100%{opacity:.35;transform:scale(.75) rotate(0)}50%{opacity:1;transform:scale(1.18) rotate(18deg)}}
@keyframes gnt-scene-blink{0%,55%{opacity:1}56%,100%{opacity:.18}}
@keyframes gnt-scene-light{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes gnt-scene-flame{from{transform:scaleY(.86) skewX(-2deg)}to{transform:scaleY(1.14) skewX(3deg)}}
@keyframes gnt-scene-pop{0%,100%{transform:scale(1)}45%{transform:scale(1.14)}}
@keyframes gnt-scene-heart{0%,100%{transform:scale(1)}18%{transform:scale(1.16)}34%{transform:scale(.96)}50%{transform:scale(1.1)}}
@keyframes gnt-scene-dot{0%,100%{transform:translateY(0)}45%{transform:translateY(-7px)}}
@keyframes gnt-scene-sand{0%{transform:translateY(-8px);opacity:0}25%{opacity:1}100%{transform:translateY(20px);opacity:0}}
@keyframes gnt-scene-flip{0%,72%{transform:rotate(0)}88%,100%{transform:rotate(180deg)}}
@keyframes gnt-scene-scan{0%,100%{transform:translate(-7px,2px) rotate(-5deg)}50%{transform:translate(9px,-5px) rotate(6deg)}}
@keyframes gnt-scene-shake{0%,100%{transform:translateX(0) rotate(0)}25%{transform:translateX(-3px) rotate(-2deg)}75%{transform:translateX(3px) rotate(2deg)}}
@keyframes gnt-scene-rain{0%{transform:translateY(-4px);opacity:0}30%{opacity:1}100%{transform:translateY(15px);opacity:0}}
@keyframes gnt-scene-confetti{0%{transform:translateY(-12px) rotate(0);opacity:0}25%{opacity:1}100%{transform:translateY(28px) rotate(190deg);opacity:0}}
@keyframes gnt-scene-wave{0%,100%{transform:scaleY(.45)}50%{transform:scaleY(1)}}
@keyframes gnt-scene-ringexpand{0%{transform:scale(.35);opacity:.85}100%{transform:scale(1.25);opacity:0}}
@keyframes gnt-scene-lid{0%,100%{transform:translateY(0) rotate(0)}45%{transform:translateY(-11px) rotate(-7deg)}}
@keyframes gnt-scene-arrow{0%,100%{transform:translateY(-4px)}50%{transform:translateY(6px)}}
@keyframes gnt-scene-spark{0%{transform:scale(.4);opacity:0}35%{opacity:1}100%{transform:scale(1.25);opacity:0}}
@keyframes gnt-scene-zzz{0%{transform:translate(0,7px);opacity:0}35%{opacity:1}100%{transform:translate(10px,-14px);opacity:0}}
@keyframes gnt-scene-code{0%,100%{transform:scaleX(.35)}55%{transform:scaleX(1)}}
/* Animations OFF (explicit admin switch): scene decorations disappear
   entirely for a clean normal look — they do not just freeze.
   Scene choices stay saved; turning animations ON brings them back.
   Admin scene-picker thumbnails stay visible (static) so choices can
   still be seen and picked. prefers-reduced-motion only freezes. */
.gnt-scenes-off .gnt-scene{display:none!important}
.gnt-scenes-off .gnt-popup-scene,.gnt-scenes-off .gnt-post-scene,
.gnt-scenes-off .gnt-ad-scene,.gnt-scenes-off .gnt-logo-scene{display:none!important}
.gnt-scenes-off .scene-opt .gnt-scene{display:inline-grid!important}
.gnt-scenes-off .scene-opt .gnt-scene *{animation:none!important}
.scene-opt:not(.selected):not(:hover):not(:focus-visible) .gnt-scene *{animation-play-state:paused!important}
@media(prefers-reduced-motion:reduce){.gnt-scene *{animation:none!important}}

/* Full maintenance page templates (public page + admin preview) */
.gnt-maint-page{position:relative;isolation:isolate;overflow:hidden;text-align:center;
  background:var(--bg,#f7f7f5);color:var(--text,#111)}
.gnt-maint.gnt-maint-page{position:fixed;inset:0;z-index:9999;display:flex;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.gnt-maint-page .maint-inner{position:relative;z-index:2;max-width:620px;width:100%;margin:auto;padding:38px 26px}
.gnt-maint-page h1{font-size:clamp(30px,6vw,46px);line-height:1.08;margin:16px 0 12px;letter-spacing:-.03em}
.gnt-maint-page .msg{font-size:17px;line-height:1.65;opacity:.82;max-width:520px;margin:0 auto}
.gnt-maint-page .until{margin-top:16px;font-weight:700}
.gnt-maint-page .maint-brand{font-weight:800;letter-spacing:.12em;text-transform:uppercase;font-size:12px;opacity:.72}
.gnt-countdown{display:flex;gap:9px;justify-content:center;flex-wrap:wrap;margin-top:20px}
.gnt-countdown span{min-width:70px;padding:10px 8px;border-radius:12px;background:#fff;color:#10201a;
  border:1px solid rgba(15,40,30,.14);font-weight:800;font-size:20px;line-height:1.1}
.gnt-countdown small{display:block;font-size:10px;letter-spacing:.1em;text-transform:uppercase;opacity:.62;margin-top:3px}
/* DEFAULT maintenance look: plain original page — site name, message and
   timer only. No card, no glass, no gradient, no decoration, no animation. */
.gnt-maint-page.template-classic-center{background:var(--bg,#f7f7f5);color:var(--text,#111)}
.gnt-maint-page.template-classic-center .maint-inner{background:transparent;border:0;border-radius:0;box-shadow:none;backdrop-filter:none;padding:32px 22px}
.gnt-maint-page.template-dark-night{background:
  radial-gradient(circle at 82% 13%,rgba(255,244,190,.95) 0 34px,rgba(255,244,190,.22) 35px 72px,transparent 73px),
  radial-gradient(circle at 12% 20%,#fff 0 1.5px,transparent 2px),radial-gradient(circle at 28% 9%,#fff 0 1px,transparent 2px),
  radial-gradient(circle at 68% 28%,#fff 0 1.5px,transparent 2px),radial-gradient(circle at 90% 42%,#fff 0 1px,transparent 2px),
  linear-gradient(180deg,#050816,#101b3d 62%,#172554);color:#fff}
.gnt-maint-page.template-dark-night .maint-inner{background:rgba(7,12,32,.58);border:1px solid rgba(255,255,255,.16);border-radius:30px;backdrop-filter:blur(10px)}
.gnt-maint-page.template-gradient-sky{background:
  radial-gradient(ellipse at 15% 82%,rgba(255,255,255,.88) 0 90px,transparent 91px),
  radial-gradient(ellipse at 86% 76%,rgba(255,255,255,.72) 0 120px,transparent 121px),
  linear-gradient(155deg,#10a37f,#0ea5e9 58%,#6366f1);color:#fff}
.gnt-maint-page.template-gradient-sky .maint-inner{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.34);border-radius:32px;backdrop-filter:blur(12px)}
.gnt-maint-page.template-construction{background:linear-gradient(180deg,#fff7d6,#ffedb5);color:#2b2100}
.gnt-maint-page.template-construction:before,.gnt-maint-page.template-construction:after{content:'';position:absolute;left:0;right:0;height:34px;z-index:1;
  background:repeating-linear-gradient(45deg,#111 0 22px,#facc15 22px 44px)}
.gnt-maint-page.template-construction:before{top:0}.gnt-maint-page.template-construction:after{bottom:0}
.gnt-maint-page.template-construction .maint-inner{background:#fffdf4;border:3px solid #111;border-radius:26px;box-shadow:10px 10px 0 #111;margin-top:34px;margin-bottom:34px}
.gnt-maint-page.template-minimal{background:#fff;color:#111}
.gnt-maint-page.template-minimal .maint-inner{box-shadow:none;border:0;background:transparent}
.gnt-maint-page.template-neon-city{background:
  linear-gradient(rgba(34,255,154,.09) 1px,transparent 1px),linear-gradient(90deg,rgba(34,255,154,.09) 1px,transparent 1px),
  radial-gradient(circle at 50% 0%,rgba(34,255,154,.28),transparent 48%),linear-gradient(180deg,#020604,#07130d 65%,#03110a);
  background-size:42px 42px,42px 42px,auto,auto;color:#d9ffe9}
.gnt-maint-page.template-neon-city:after{content:'';position:absolute;left:0;right:0;bottom:0;height:92px;z-index:1;opacity:.9;
  background:linear-gradient(90deg,#03130b 0 8%,transparent 8% 11%,#052016 11% 20%,transparent 20% 24%,#03130b 24% 36%,transparent 36% 40%,#052016 40% 55%,transparent 55% 59%,#03130b 59% 73%,transparent 73% 77%,#052016 77% 90%,transparent 90%),
  repeating-linear-gradient(0deg,transparent 0 13px,rgba(34,255,154,.75) 13px 15px)}
.gnt-maint-page.template-neon-city .maint-inner{background:rgba(2,12,7,.72);border:1.5px solid #22ff9a;border-radius:28px;box-shadow:0 0 38px rgba(34,255,154,.32)}
.gnt-maint-page.template-neon-city h1{text-shadow:0 0 22px rgba(34,255,154,.75)}
.gnt-maint-page.template-sunset{background:
  radial-gradient(circle at 50% 78%,#fff3b0 0 58px,#ffb703 59px 96px,transparent 97px),
  linear-gradient(180deg,#312e81 0%,#9d174d 45%,#f97316 78%,#fbbf24);color:#fff}
.gnt-maint-page.template-sunset .maint-inner{background:rgba(49,20,55,.38);border:1px solid rgba(255,255,255,.28);border-radius:32px;backdrop-filter:blur(10px)}
.gnt-maint-page.template-ocean{background:
  radial-gradient(ellipse at 12% 104%,rgba(255,255,255,.72) 0 130px,transparent 131px),
  radial-gradient(ellipse at 55% 112%,rgba(186,230,253,.82) 0 160px,transparent 161px),
  radial-gradient(ellipse at 92% 104%,rgba(255,255,255,.62) 0 125px,transparent 126px),
  linear-gradient(180deg,#075985,#0284c7 48%,#06b6d4);color:#fff}
.gnt-maint-page.template-ocean .maint-inner{background:rgba(3,47,73,.42);border:1px solid rgba(255,255,255,.3);border-radius:32px;backdrop-filter:blur(10px)}
`;

function injectCss(){
  if(typeof document==='undefined' || document.getElementById('gnt-scenes-css')) return;
  var style=document.createElement('style');
  style.id='gnt-scenes-css';
  style.textContent=CSS;
  document.head.appendChild(style);
}
injectCss();

var A='var(--accent,#10a37f)', B='#0ea5e9', Y='#f59e0b', O='#f97316', R='#ef4444', P='#ec4899', V='#8b5cf6', D='#17352b', W='#ffffff';

function gear(cx,cy,r,color,cls){
  var teeth='';
  for(var i=0;i<8;i++){
    teeth+='<rect x="'+(cx-r*.16)+'" y="'+(cy-r*1.16)+'" width="'+(r*.32)+'" height="'+(r*.42)+'" rx="'+(r*.08)+'" fill="'+color+'" transform="rotate('+(i*45)+' '+cx+' '+cy+')"/>';
  }
  return '<g class="'+cls+'">'+teeth+'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+color+'"/>'+
    '<circle cx="'+cx+'" cy="'+cy+'" r="'+(r*.48)+'" fill="rgba(255,255,255,.88)"/>'+
    '<circle cx="'+cx+'" cy="'+cy+'" r="'+(r*.2)+'" fill="'+D+'"/></g>';
}
function star(cx,cy,r,color,cls){
  var pts=[];
  for(var i=0;i<10;i++){
    var ang=-Math.PI/2+i*Math.PI/5, rad=i%2?r*.45:r;
    pts.push((cx+Math.cos(ang)*rad).toFixed(1)+','+(cy+Math.sin(ang)*rad).toFixed(1));
  }
  return '<polygon class="'+(cls||'')+'" points="'+pts.join(' ')+'" fill="'+color+'"/>';
}
function heart(cx,cy,s,color,cls){
  return '<path class="'+(cls||'')+'" transform="translate('+cx+' '+cy+') scale('+s+')" fill="'+color+'" d="M0 24 C-34 -4 -24 -34 -7 -34 C-1 -34 3 -29 0 -22 C-3 -29 1 -34 7 -34 C24 -34 34 -4 0 24Z"/>';
}
function sparkles(color){
  return star(18,24,8,color,'twinkle')+star(84,20,6,Y,'twinkle delay-1')+star(88,78,7,B,'twinkle delay-2')+star(14,80,5,P,'twinkle delay-3');
}
function rocket(x,y,s,cls){
  return '<g class="'+(cls||'bob')+'" transform="translate('+x+' '+y+') scale('+s+')">'+
    '<path class="flame" d="M0 48 C-13 66 -7 82 0 96 C8 82 14 66 0 48Z" fill="'+O+'"/>'+
    '<path class="flame delay-1" d="M0 54 C-7 66 -4 76 0 84 C5 76 8 66 0 54Z" fill="#fde68a"/>'+
    '<path d="M0-58 C25-34 31 4 24 42 L-24 42 C-31 4 -25-34 0-58Z" fill="'+W+'" stroke="#cbd5e1" stroke-width="3"/>'+
    '<path d="M-23 22 C-44 36 -47 58 -42 66 L-21 48Z" fill="'+R+'"/><path d="M23 22 C44 36 47 58 42 66 L21 48Z" fill="'+R+'"/>'+
    '<circle cx="0" cy="-12" r="15" fill="'+B+'" stroke="'+A+'" stroke-width="5"/><circle cx="-5" cy="-17" r="4" fill="#e0f2fe"/>'+
    '<rect x="-24" y="34" width="48" height="10" rx="5" fill="'+A+'"/></g>';
}
function robot(x,y,s,mood){
  var eyes=mood==='sad'
    ? '<path d="M-25-22 l14 14 M-11-22 l-14 14 M11-22 l14 14 M25-22 l-14 14" stroke="'+D+'" stroke-width="5" stroke-linecap="round"/>'
    : '<circle cx="-18" cy="-16" r="6" fill="'+D+'"/><circle cx="18" cy="-16" r="6" fill="'+D+'"/><circle cx="-20" cy="-18" r="2" fill="#fff"/><circle cx="16" cy="-18" r="2" fill="#fff"/>';
  var mouth=mood==='sad'
    ? '<path d="M-16 18 Q0 6 16 18" fill="none" stroke="'+D+'" stroke-width="5" stroke-linecap="round"/>'
    : '<path d="M-17 7 Q0 22 17 7" fill="none" stroke="'+D+'" stroke-width="5" stroke-linecap="round"/>';
  return '<g transform="translate('+x+' '+y+') scale('+s+')">'+
    '<line x1="0" y1="-58" x2="0" y2="-42" stroke="'+D+'" stroke-width="6" stroke-linecap="round"/>'+
    '<circle class="blink" cx="0" cy="-64" r="9" fill="'+R+'"/>'+
    '<rect x="-48" y="-42" width="96" height="78" rx="24" fill="#e2e8f0" stroke="#94a3b8" stroke-width="4"/>'+
    '<rect x="-62" y="-18" width="14" height="34" rx="7" fill="'+B+'"/><rect x="48" y="-18" width="14" height="34" rx="7" fill="'+B+'"/>'+
    eyes+mouth+
    '<rect x="-34" y="42" width="68" height="48" rx="17" fill="'+A+'"/>'+
    '<circle class="light-pulse" cx="-16" cy="62" r="7" fill="#fef08a"/><circle class="light-pulse delay-2" cx="16" cy="62" r="7" fill="#bae6fd"/>'+
    '<rect x="-24" y="78" width="48" height="7" rx="3.5" fill="rgba(255,255,255,.75)"/></g>';
}
function cone(x,y,s,cls){
  return '<g class="'+(cls||'')+'" transform="translate('+x+' '+y+') scale('+s+')">'+
    '<ellipse cx="0" cy="58" rx="42" ry="8" fill="rgba(0,0,0,.16)"/>'+
    '<path d="M0-62 L34 48 L-34 48Z" fill="'+O+'"/><path d="M-19-8 L19-8 L27 20 L-27 20Z" fill="'+W+'"/>'+
    '<path d="M-10-38 L10-38 L15-20 L-15-20Z" fill="'+W+'" opacity=".92"/>'+
    '<rect x="-48" y="46" width="96" height="14" rx="6" fill="#c2410c"/>'+
    '<circle class="blink" cx="-40" cy="-50" r="8" fill="#fde047"/><circle class="blink delay-2" cx="40" cy="-50" r="8" fill="#fde047"/></g>';
}
function workerScene(){
  return '<ellipse cx="120" cy="143" rx="92" ry="10" fill="rgba(0,0,0,.14)"/>'+
  '<rect x="28" y="132" width="184" height="9" rx="4" fill="#94a3b8"/>'+
  '<g class="bob"><circle cx="96" cy="48" r="21" fill="#f2c29b"/>'+
  '<path d="M72 45 a24 20 0 0 1 48 0Z" fill="'+Y+'"/><rect x="66" y="43" width="62" height="9" rx="4" fill="#d97706"/>'+
  '<circle cx="89" cy="50" r="2.6" fill="'+D+'"/><circle cx="104" cy="50" r="2.6" fill="'+D+'"/><path d="M89 60 Q97 66 105 60" stroke="'+D+'" stroke-width="3" fill="none" stroke-linecap="round"/>'+
  '<path d="M76 72 Q96 62 117 72 L124 112 L70 112Z" fill="'+O+'"/><path d="M88 69 L96 112 M106 69 L101 112" stroke="#fde68a" stroke-width="7"/>'+
  '<path d="M78 112 L72 140 M114 112 L122 140" stroke="#1e3a5f" stroke-width="15" stroke-linecap="round"/>'+
  '<path d="M76 80 L48 103" stroke="#f2c29b" stroke-width="13" stroke-linecap="round"/>'+
  '<g class="hammer"><path d="M116 80 L150 58" stroke="#f2c29b" stroke-width="13" stroke-linecap="round"/>'+
  '<path d="M148 60 L176 34" stroke="#92400e" stroke-width="9" stroke-linecap="round"/>'+
  '<rect x="162" y="18" width="38" height="20" rx="5" fill="#64748b" transform="rotate(-38 181 28)"/></g></g>'+
  '<rect x="158" y="104" width="54" height="34" rx="6" fill="#b45309"/><rect x="158" y="116" width="54" height="7" fill="#92400e"/>'+
  '<path d="M174 104 a11 10 0 0 1 22 0" fill="none" stroke="#92400e" stroke-width="6"/>'+
  star(190,72,9,Y,'spark')+star(207,92,6,O,'spark delay-2')+gear(42,104,20,B,'spin-rev');
}
function maintenanceSvg(id){
  switch(id){
    case 'gears': return gear(82,82,48,A,'spin')+gear(158,62,34,B,'spin-rev')+gear(166,116,27,Y,'spin')+star(36,34,8,Y,'twinkle')+star(211,28,7,P,'twinkle delay-2');
    case 'worker': return workerScene();
    case 'crane': return '<path d="M52 142 V28 M82 142 V28 M52 52 L82 76 M82 52 L52 76 M52 92 L82 116 M82 92 L52 116" stroke="'+Y+'" stroke-width="8" stroke-linecap="round"/>'+
      '<path d="M28 30 H214 M67 12 L214 30 M67 12 L38 30" stroke="'+O+'" stroke-width="8" stroke-linecap="round"/>'+
      '<g class="swing"><line x1="176" y1="30" x2="176" y2="78" stroke="'+D+'" stroke-width="4"/><path d="M176 78 q-13 10 0 20 q13-8 5-18" fill="none" stroke="'+D+'" stroke-width="6" stroke-linecap="round"/>'+
      '<rect x="146" y="102" width="62" height="38" rx="5" fill="'+B+'"/><path d="M146 114 H208 M162 102 V140 M192 102 V140" stroke="rgba(255,255,255,.65)" stroke-width="4"/></g>'+
      '<rect x="24" y="132" width="196" height="10" rx="5" fill="#94a3b8"/>'+cone(116,116,.42,'bob');
    case 'rocket': return star(35,35,8,Y,'twinkle')+star(205,42,7,B,'twinkle delay-1')+star(190,112,6,P,'twinkle delay-2')+
      rocket(120,70,.78,'floaty')+'<ellipse class="pop" cx="88" cy="145" rx="34" ry="11" fill="#e2e8f0"/><ellipse class="pop delay-2" cx="132" cy="148" rx="42" ry="12" fill="#cbd5e1"/><ellipse class="pop delay-1" cx="170" cy="144" rx="28" ry="9" fill="#e2e8f0"/>';
    case 'moon': return star(42,38,8,Y,'twinkle')+star(196,34,7,B,'twinkle delay-1')+star(214,96,6,P,'twinkle delay-2')+
      '<path class="floaty" d="M158 24 a58 58 0 1 0 34 94 a46 46 0 1 1-34-94Z" fill="#fde68a"/>'+
      '<path d="M92 76 q8 7 16 0" stroke="'+D+'" stroke-width="4" fill="none" stroke-linecap="round"/>'+
      '<text class="zzz" x="166" y="62" font-size="28" font-weight="800" fill="'+B+'">Z</text>'+
      '<text class="zzz delay-2" x="188" y="42" font-size="20" font-weight="800" fill="'+V+'">z</text>'+
      '<ellipse cx="96" cy="132" rx="58" ry="17" fill="#e0f2fe"/><ellipse cx="140" cy="126" rx="48" ry="15" fill="#bae6fd"/>';
    case 'robot': return robot(104,78,.82,'happy')+
      '<g class="hammer"><path d="M150 104 L188 76" stroke="#94a3b8" stroke-width="13" stroke-linecap="round"/>'+
      '<path d="M184 78 a20 20 0 1 1 24-24 l-13 13 8 12-19-1Z" fill="#64748b"/></g>'+gear(196,122,20,Y,'spin')+star(38,42,8,Y,'spark');
    case 'hourglass': return '<g class="flip-hour"><rect x="72" y="16" width="96" height="13" rx="6" fill="#92400e"/><rect x="72" y="132" width="96" height="13" rx="6" fill="#92400e"/>'+
      '<path d="M84 29 C84 62 108 68 120 80 C132 68 156 62 156 29Z" fill="#bae6fd" opacity=".72"/>'+
      '<path d="M84 132 C84 99 108 93 120 80 C132 93 156 99 156 132Z" fill="#bae6fd" opacity=".72"/>'+
      '<path d="M94 38 C100 58 112 66 120 73 C128 66 140 58 146 38Z" fill="'+Y+'"/>'+
      '<path d="M94 124 C104 108 112 102 120 96 C128 102 136 108 146 124Z" fill="'+Y+'"/>'+
      '<circle class="sand-drop" cx="120" cy="82" r="4" fill="'+O+'"/><circle class="sand-drop delay-2" cx="120" cy="82" r="3" fill="'+Y+'"/></g>';
    case 'cone': return '<rect x="20" y="126" width="200" height="22" rx="6" fill="#111"/><path d="M28 148 L58 126 M68 148 L98 126 M108 148 L138 126 M148 148 L178 126 M188 148 L218 126" stroke="#facc15" stroke-width="13"/>'+
      cone(120,76,.92,'bob')+star(42,48,8,Y,'twinkle')+star(202,48,8,Y,'twinkle delay-2');
    case 'wrench': return gear(76,96,38,B,'spin-rev')+
      '<g class="swing"><path d="M176 22 a34 34 0 1 0 28 48 L142 132 a17 17 0 0 1-24-24 L180 46 a34 34 0 0 0-4-24Z" fill="#64748b"/>'+
      '<circle cx="132" cy="118" r="7" fill="#e2e8f0"/></g>'+star(196,116,9,Y,'spark')+star(38,38,7,P,'twinkle');
    case 'laptop': return '<rect x="48" y="28" width="144" height="96" rx="13" fill="#111827"/><rect x="59" y="39" width="122" height="74" rx="8" fill="#0f2f28"/>'+
      '<rect class="code-line" x="72" y="52" width="72" height="8" rx="4" fill="#4ade80"/>'+
      '<rect class="code-line delay-1" x="84" y="68" width="62" height="8" rx="4" fill="#38bdf8"/>'+
      '<rect class="code-line delay-2" x="72" y="84" width="82" height="8" rx="4" fill="#facc15"/>'+
      '<rect class="blink" x="72" y="99" width="18" height="7" rx="3" fill="#fff"/>'+
      '<path d="M34 126 H206 L218 146 H22Z" fill="#64748b"/>'+gear(196,48,22,Y,'spin');
    default: return '';
  }
}

function iconSvg(id){
  switch(id){
    case 'gift': return sparkles(Y)+'<g class="lid-pop"><rect x="20" y="34" width="60" height="17" rx="6" fill="'+P+'"/><rect x="45" y="34" width="10" height="17" fill="#fde68a"/></g>'+
      '<rect x="26" y="51" width="48" height="38" rx="6" fill="'+R+'"/><rect x="45" y="51" width="10" height="38" fill="#fde68a"/>'+
      '<path d="M50 34 C34 12 18 28 34 35 C43 38 50 34 50 34 C50 34 57 38 66 35 C82 28 66 12 50 34Z" fill="'+Y+'"/>';
    case 'bell': return '<path class="light-pulse" d="M18 34 a38 38 0 0 1 0 34 M82 34 a38 38 0 0 0 0 34" fill="none" stroke="'+B+'" stroke-width="6" stroke-linecap="round"/>'+
      '<g class="ringing"><path d="M50 16 a28 28 0 0 1 28 28 c0 18 7 24 12 30 H10 c5-6 12-12 12-30 a28 28 0 0 1 28-28Z" fill="'+Y+'"/><circle cx="50" cy="84" r="9" fill="'+O+'"/></g>';
    case 'rocket': return sparkles(B)+rocket(50,48,.48,'floaty');
    case 'stars': case 'badge-star': return star(50,50,30,Y,'pop')+star(18,24,10,B,'twinkle')+star(84,22,8,P,'twinkle delay-1')+star(86,80,9,A,'twinkle delay-2')+star(15,82,7,O,'twinkle delay-3');
    case 'party': case 'confetti': return '<path d="M28 88 L62 34 L78 50 L44 94Z" fill="'+V+'"/><path d="M62 34 L78 50 L88 34 L72 20Z" fill="'+Y+'"/>'+
      '<rect class="confetti-fall" x="24" y="16" width="9" height="14" rx="2" fill="'+R+'"/><rect class="confetti-fall delay-1" x="48" y="8" width="8" height="13" rx="2" fill="'+B+'"/>'+
      '<circle class="confetti-fall delay-2" cx="76" cy="14" r="6" fill="'+A+'"/><rect class="confetti-fall delay-3" x="88" y="30" width="8" height="12" rx="2" fill="'+P+'"/>';
    case 'heart': case 'hearts': return heart(50,52,1.05,R,'heartbeat')+heart(20,28,.42,P,'floaty')+heart(82,26,.36,O,'floaty delay-2')+heart(84,78,.3,P,'floaty delay-1');
    case 'chat': case 'chat-bubbles': return '<path class="bob" d="M18 22 h58 a10 10 0 0 1 10 10 v28 a10 10 0 0 1-10 10 H42 L24 86 V70 h-6 a10 10 0 0 1-10-10 V32 a10 10 0 0 1 10-10Z" fill="'+A+'" transform="translate(2 0)"/>'+
      '<circle class="dot-bounce" cx="34" cy="46" r="6" fill="#fff"/><circle class="dot-bounce delay-1" cx="52" cy="46" r="6" fill="#fff"/><circle class="dot-bounce delay-2" cx="70" cy="46" r="6" fill="#fff"/>';
    case 'megaphone': return '<path class="light-pulse" d="M76 30 a28 28 0 0 1 0 40 M86 22 a40 40 0 0 1 0 56" fill="none" stroke="'+B+'" stroke-width="6" stroke-linecap="round"/>'+
      '<g class="shake-x"><path d="M18 42 L70 20 V80 L18 58Z" fill="'+O+'"/><rect x="10" y="40" width="16" height="22" rx="5" fill="'+D+'"/><path d="M30 58 L38 84 h14 L42 62Z" fill="'+Y+'"/></g>';
    case 'lightning': return '<path class="pop" d="M56 4 L22 56 H45 L36 96 L80 38 H55Z" fill="#facc15" stroke="'+O+'" stroke-width="4" stroke-linejoin="round"/>'+star(18,22,7,B,'twinkle')+star(86,78,7,P,'twinkle delay-2');
    case 'fire': return '<path class="flame" d="M50 6 C62 28 82 38 82 63 a32 32 0 1 1-64 0 C18 42 34 34 40 18 C44 30 50 34 55 36 C50 25 48 15 50 6Z" fill="'+O+'"/>'+
      '<path class="flame delay-1" d="M50 42 C60 54 68 60 68 72 a18 18 0 1 1-36 0 C32 59 43 52 50 42Z" fill="#fde68a"/>';
    case 'pin': return '<ellipse cx="50" cy="90" rx="24" ry="6" fill="rgba(0,0,0,.16)"/><g class="bob"><circle cx="50" cy="36" r="25" fill="'+R+'"/><path d="M34 52 L50 88 L66 52Z" fill="'+R+'"/><circle cx="50" cy="36" r="11" fill="#fff"/></g>';
    case 'check': return '<circle class="spin" cx="50" cy="50" r="38" fill="none" stroke="'+A+'" stroke-width="7" stroke-dasharray="10 8" stroke-linecap="round"/>'+
      '<circle cx="50" cy="50" r="29" fill="'+A+'"/><path class="pop" d="M35 51 l10 10 21-23" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>';
    case 'shine': case 'sparkle': return star(50,50,27,Y,'pop')+star(18,24,11,B,'twinkle')+star(84,28,9,P,'twinkle delay-1')+star(82,80,11,A,'twinkle delay-2')+star(17,82,8,O,'twinkle delay-3');
    case 'spotlight': return '<g class="swing"><path d="M50 12 L88 92 H12Z" fill="rgba(250,204,21,.42)"/><rect x="36" y="4" width="28" height="18" rx="7" fill="'+D+'"/><circle class="light-pulse" cx="50" cy="22" r="9" fill="#fde047"/></g>'+star(50,82,13,Y,'pop');
    case 'arrow': return '<g class="arrow-bounce"><path d="M18 42 H58 V26 L88 50 L58 74 V58 H18Z" fill="'+A+'"/></g>'+star(20,18,7,Y,'twinkle')+star(84,84,7,B,'twinkle delay-2');
    case 'tag': return '<g class="swing"><path d="M24 18 h42 l22 22-42 42-22-22Z" fill="'+P+'"/><circle cx="38" cy="32" r="7" fill="#fff"/><text x="39" y="68" font-size="25" font-weight="900" fill="#fff">%</text></g>';
    case 'orbit': return '<circle cx="50" cy="50" r="17" fill="'+A+'"/><circle cx="44" cy="44" r="5" fill="rgba(255,255,255,.75)"/>'+
      '<g class="orbit-spin"><ellipse cx="50" cy="50" rx="42" ry="17" fill="none" stroke="'+B+'" stroke-width="4" transform="rotate(-18 50 50)"/><circle cx="90" cy="37" r="8" fill="'+Y+'"/></g>';
    case 'gear': return gear(50,50,34,A,'spin');
    case 'gears': return gear(39,55,27,A,'spin')+gear(68,36,19,B,'spin-rev')+gear(72,70,15,Y,'spin');
    case 'download': return '<g class="arrow-bounce"><path d="M42 12 h16 v34 h15 L50 72 27 46 h15Z" fill="'+A+'"/></g><path d="M18 78 h64 v12 H18Z" fill="'+D+'"/><rect x="18" y="78" width="64" height="6" rx="3" fill="'+B+'"/>';
    case 'pulse-rings': return '<circle class="ring-expand" cx="50" cy="50" r="34" fill="none" stroke="'+A+'" stroke-width="6"/>'+
      '<circle class="ring-expand delay-2" cx="50" cy="50" r="34" fill="none" stroke="'+B+'" stroke-width="5"/><circle cx="50" cy="50" r="15" fill="'+A+'"/>';
    case 'wave': return [18,34,50,66,82].map(function(x,i){
        return '<rect class="bar-wave delay-'+(i%4)+'" x="'+(x-6)+'" y="'+(28+((i*13)%24))+'" width="12" height="'+(52-((i*13)%24))+'" rx="6" fill="'+[A,B,V,P,O][i]+'"/>';
      }).join('');
    case 'progress': return '<circle cx="50" cy="50" r="36" fill="none" stroke="#e2e8f0" stroke-width="11"/>'+
      '<circle class="progress-arc" cx="50" cy="50" r="36" fill="none" stroke="'+A+'" stroke-width="11" stroke-linecap="round" stroke-dasharray="72 154"/>'+
      '<circle class="dot-bounce" cx="38" cy="50" r="5" fill="'+D+'"/><circle class="dot-bounce delay-1" cx="50" cy="50" r="5" fill="'+D+'"/><circle class="dot-bounce delay-2" cx="62" cy="50" r="5" fill="'+D+'"/>';
    case 'worker': return '<g transform="translate(-20 -28) scale(.58)">'+workerScene()+'</g>';
    case 'hourglass': return '<g transform="translate(-20 -28) scale(.58)">'+maintenanceSvg('hourglass')+'</g>';
    case 'cone': return cone(50,50,.72,'bob');
    case 'robot-sad': return robot(50,48,.62,'sad');
    case 'cloud-rain': return '<ellipse class="bob" cx="42" cy="42" rx="30" ry="22" fill="#94a3b8"/><ellipse class="bob" cx="64" cy="38" rx="27" ry="25" fill="#cbd5e1"/>'+
      [28,46,64,80].map(function(x,i){return '<path class="rain-drop delay-'+i+'" d="M'+x+' 68 l-6 14" stroke="'+B+'" stroke-width="6" stroke-linecap="round"/>'}).join('');
    case 'magnifier': return '<circle cx="42" cy="42" r="27" fill="rgba(186,230,253,.55)" stroke="'+D+'" stroke-width="8"/>'+
      '<path d="M62 62 L88 88" stroke="'+O+'" stroke-width="13" stroke-linecap="round"/>'+star(42,42,13,Y,'twinkle');
    case 'broken-link': return '<g class="shake-x"><path d="M18 62 a18 18 0 0 1 0-25 l14-14 a18 18 0 0 1 25 25 l-7 7" fill="none" stroke="'+B+'" stroke-width="11" stroke-linecap="round"/>'+
      '<path d="M82 38 a18 18 0 0 1 0 25 L68 77 a18 18 0 0 1-25-25 l7-7" fill="none" stroke="'+R+'" stroke-width="11" stroke-linecap="round"/>'+
      '<path d="M50 28 l-6 14 12 5-8 15" fill="none" stroke="'+Y+'" stroke-width="6" stroke-linejoin="round"/></g>';
    case 'sleeping': return '<path class="floaty" d="M68 12 a40 40 0 1 0 22 64 a31 31 0 1 1-22-64Z" fill="#fde68a"/>'+
      '<text class="zzz" x="70" y="42" font-size="24" font-weight="800" fill="'+B+'">Z</text>'+star(20,24,7,Y,'twinkle');
    case 'gear-stuck': return gear(46,54,31,'#64748b','shake-x')+'<path d="M72 24 a17 17 0 1 0 14 24 L58 76 a9 9 0 0 1-13-13 L73 35 a17 17 0 0 0-1-11Z" fill="'+O+'"/>'+star(84,76,8,Y,'spark');
    default: return '';
  }
}

function valid(feature,id){
  var list=SCENES[feature]||[];
  for(var i=0;i<list.length;i++) if(list[i][0]===id) return id;
  return list.length?list[0][0]:'none';
}
function html(feature,id,size){
  id=valid(feature,id);
  if(id==='none') return '';
  var body = feature==='maintenance' ? maintenanceSvg(id) : iconSvg(id);
  if(!body) return '';
  var viewBox = feature==='maintenance' ? '0 0 240 160' : '0 0 100 100';
  return '<span class="gnt-scene scene-'+feature+'-'+id+' '+(size||'size-md')+'" aria-hidden="true">'+
    '<svg viewBox="'+viewBox+'" role="img" focusable="false">'+body+'</svg></span>';
}
function templateValid(id){
  for(var i=0;i<TEMPLATES.length;i++) if(TEMPLATES[i][0]===id) return id;
  return 'classic-center';
}

global.GNTScenes={
  templates:TEMPLATES,
  scenes:SCENES,
  html:html,
  valid:valid,
  templateValid:templateValid
};
})(typeof window!=='undefined'?window:globalThis);
