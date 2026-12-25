// Shared helpers for GNT Downloader Pages Functions.
export const PLATFORMS = ['youtube','tiktok','instagram','facebook','twitter','pinterest','threads','snapchat','reddit','dailymotion','vimeo','spotify','soundcloud','other'];

export function defaultSettings(){
  return {
    maintenance:{ on:false, message:'We are doing some work on the site. Please come back soon.', until:'', design:'classic', animation:'fade', template:'classic-center', scene:'gears', schedule:{ on:false, start:'', end:'' } },
    banner:{ on:false, text:'', link:'', design:'classic', animation:'slide-down', scene:'megaphone', schedule:{ on:false, start:'', end:'' } },
    popup:{ on:false, title:'', text:'', link:'', linkText:'Open', design:'classic', animation:'zoom', scene:'gift', schedule:{ on:false, start:'', end:'' } },
    posts:[],
    postDesign:'classic',
    postAnimation:'slide-up',
    postScene:'badge-star',
    site:{ name:'GNT Downloader', logo:'', design:'classic', animation:'fade', scene:'orbit' },
    social:{ whatsapp:'https://whatsapp.com/channel/0029VbDLdAz5K3zUnAgCuv2S', telegram:'', youtube:'', tiktok:'', instagram:'', design:'classic', animation:'slide-up', scene:'chat-bubbles' },
    theme:{ accent:'#10a37f' },
    ad:{ on:false, image:'', link:'', alt:'Advertisement', design:'classic', animation:'zoom', scene:'shine' },
    animations:{ on:true, speed:'normal' },
    experience:{ downloadScene:'gears', errorScene:'robot-sad' },
    platforms:Object.fromEntries(PLATFORMS.map(p=>[p,true])),
    blockedWords:[],
    customApis:[]
  };
}

function merge(base, over){
  if(!over || typeof over!=='object') return base;
  for(const k of Object.keys(base)){
    if(over[k]===undefined) continue;
    if(base[k] && typeof base[k]==='object' && !Array.isArray(base[k]) && over[k] && typeof over[k]==='object' && !Array.isArray(over[k])){
      merge(base[k], over[k]);
    } else {
      base[k]=over[k];
    }
  }
  return base;
}

export async function getSettings(env){
  const defaults = defaultSettings();
  if(!env || !env.SETTINGS) return defaults;
  try{
    const raw = await env.SETTINGS.get('settings', { cacheTtl:30 });
    if(!raw) return defaults;
    return merge(defaults, JSON.parse(raw));
  }catch(e){ return defaults; }
}

export async function saveSettings(env, settings){
  if(!env || !env.SETTINGS) return false;
  await env.SETTINGS.put('settings', JSON.stringify(settings));
  return true;
}

export function publicSettings(s){
  return {
    maintenance:s.maintenance, banner:s.banner, popup:s.popup,
    posts:(s.posts||[]).filter(p=>p && p.visible!==false), postDesign:s.postDesign||'classic', postAnimation:s.postAnimation||'slide-up', postScene:s.postScene||'badge-star',
    experience:s.experience||{ downloadScene:'gears', errorScene:'robot-sad' },
    animations:s.animations||{ on:true, speed:'normal' },
    site:s.site, social:s.social, theme:s.theme, ad:s.ad,
    platforms:s.platforms
  };
}

export function json(data, status=200){
  return new Response(JSON.stringify(data), {
    status,
    headers:{ 'content-type':'application/json; charset=utf-8', 'cache-control':'no-store' }
  });
}

export function todayKey(){
  return new Date().toISOString().slice(0,10);
}

// Is a feature (maintenance/banner/popup) active right now?
// Schedule ON = auto: active only between start and end (empty end = no end).
export function isActiveNow(item, now){
  if(!item) return false;
  const sch = item.schedule;
  if(sch && sch.on){
    const t = (now || new Date()).getTime();
    const start = sch.start ? new Date(sch.start).getTime() : 0;
    const end = sch.end ? new Date(sch.end).getTime() : Infinity;
    if(isNaN(start) || isNaN(end)) return !!item.on;
    return t >= start && t <= end;
  }
  return !!item.on;
}

export async function getStats(env){
  const empty = { visitors:{}, visitorsTotal:0, downloads:{}, downloadsTotal:0, platforms:{}, hours:{}, platformsDaily:{} };
  if(!env || !env.SETTINGS) return empty;
  try{
    const raw = await env.SETTINGS.get('stats', { cacheTtl:30 });
    if(!raw) return empty;
    return Object.assign(empty, JSON.parse(raw));
  }catch(e){ return empty; }
}

export async function bumpStats(env, kind, platform){
  if(!env || !env.SETTINGS) return;
  try{
    const stats = await getStats(env);
    const day = todayKey();
    stats.hours = stats.hours || {}; stats.platformsDaily = stats.platformsDaily || {};
    const hourKey = new Date().toISOString().slice(0,13); // YYYY-MM-DDTHH (UTC)
    if(kind==='visit'){ stats.visitors[day]=(stats.visitors[day]||0)+1; stats.visitorsTotal++; }
    if(kind==='download'){
      stats.downloads[day]=(stats.downloads[day]||0)+1; stats.downloadsTotal++;
      stats.hours[hourKey]=(stats.hours[hourKey]||0)+1;
      if(platform){
        stats.platforms[platform]=(stats.platforms[platform]||0)+1;
        stats.platformsDaily[day]=stats.platformsDaily[day]||{};
        stats.platformsDaily[day][platform]=(stats.platformsDaily[day][platform]||0)+1;
      }
    }
    // keep only last 60 days of daily counters, 14 days of hours
    for(const map of [stats.visitors, stats.downloads, stats.platformsDaily]){
      const keys = Object.keys(map).sort();
      while(keys.length>60) delete map[keys.shift()];
    }
    const hkeys = Object.keys(stats.hours).sort();
    while(hkeys.length>336) delete stats.hours[hkeys.shift()];
    await env.SETTINGS.put('stats', JSON.stringify(stats));
  }catch(e){ /* stats must never break the site */ }
}

// ---- activity log + API health history (KV, capped) ----
export async function getActivity(env){
  if(!env || !env.SETTINGS) return [];
  try{ const raw = await env.SETTINGS.get('activityLog', { cacheTtl:30 });
    const list = raw ? JSON.parse(raw) : []; return Array.isArray(list) ? list : [];
  }catch(e){ return []; }
}
export async function logActivity(env, text){
  if(!env || !env.SETTINGS || !text) return;
  try{
    const list = await getActivity(env);
    list.unshift({ at:new Date().toISOString(), text:String(text).slice(0,200) });
    await env.SETTINGS.put('activityLog', JSON.stringify(list.slice(0,50)));
  }catch(e){ /* never break admin actions */ }
}
export async function getHealthHistory(env){
  if(!env || !env.SETTINGS) return [];
  try{ const raw = await env.SETTINGS.get('healthHistory', { cacheTtl:30 });
    const list = raw ? JSON.parse(raw) : []; return Array.isArray(list) ? list : [];
  }catch(e){ return []; }
}
export async function saveHealthHistory(env, checks){
  if(!env || !env.SETTINGS) return;
  try{
    const list = await getHealthHistory(env);
    list.unshift({ at:new Date().toISOString(),
      checks:(checks||[]).map(c=>({ name:String(c.name||'').slice(0,80), ok:!!c.ok, ms:c.ms|0 })) });
    await env.SETTINGS.put('healthHistory', JSON.stringify(list.slice(0,20)));
  }catch(e){}
}

export async function sha256(text){
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
}

function safeEqual(a,b){
  a=String(a||''); b=String(b||'');
  if(a.length!==b.length || a.length===0) return false;
  let diff=0;
  for(let i=0;i<a.length;i++) diff |= a.charCodeAt(i)^b.charCodeAt(i);
  return diff===0;
}

// Returns true when the request carries the correct admin password.
// Password source: KV hash (after a panel password change) else ADMIN_PASSWORD env.
export async function checkAdmin(request, env, bodyPassword){
  const given = request.headers.get('x-admin-password')
    || (request.headers.get('authorization')||'').replace(/^Bearer\s+/i,'')
    || bodyPassword || '';
  if(!given) return false;
  if(env && env.SETTINGS){
    try{
      const hash = await env.SETTINGS.get('adminPasswordHash', { cacheTtl:30 });
      if(hash) return safeEqual(await sha256('gnt-admin:'+given), hash);
    }catch(e){}
  }
  if(env && env.ADMIN_PASSWORD) return safeEqual(given, env.ADMIN_PASSWORD);
  return false;
}

export function adminConfigured(env){
  return !!(env && (env.ADMIN_PASSWORD || env.SETTINGS));
}

export async function fetchWithTimeout(url, options={}, ms=8000){
  const ctrl = new AbortController();
  const timer = setTimeout(()=>ctrl.abort(), ms);
  try{
    return await fetch(url, Object.assign({ signal:ctrl.signal, redirect:'follow' }, options));
  } finally { clearTimeout(timer); }
}

export async function fetchJson(url, options={}, ms=8000){
  const res = await fetchWithTimeout(url, options, ms);
  const text = await res.text();
  let data = null;
  try{ data = JSON.parse(text); }catch(e){ throw new Error('Non-JSON response from '+new URL(url).hostname); }
  if(!res.ok) throw new Error('HTTP '+res.status+' from '+new URL(url).hostname);
  return data;
}


export const DESIGNS = ['classic','dark','gradient','minimal','card','neon'];
export const ANIMATIONS = ['none','fade','slide-up','slide-down','slide-left','slide-right','zoom','bounce','pulse','float','glow','shake','typewriter'];
export const ANIMATION_SPEEDS = ['slow','normal','fast'];
export const MAINTENANCE_TEMPLATES = ['classic-center','dark-night','gradient-sky','construction','minimal','neon-city','sunset','ocean'];
export const SCENES = {
  maintenance:['gears','worker','crane','rocket','moon','robot','hourglass','cone','wrench','laptop','none'],
  popup:['gift','bell','rocket','stars','party','heart','chat','none'],
  banner:['megaphone','lightning','fire','stars','rocket','heart','bell','none'],
  post:['badge-star','pin','rocket','heart','fire','check','chat','none'],
  ad:['shine','stars','spotlight','confetti','arrow','tag','none'],
  site:['orbit','gear','download','sparkle','pulse-rings','rocket','wave','none'],
  social:['chat-bubbles','hearts','stars','orbit','wave','bell','none'],
  download:['gears','progress','rocket','download','orbit','worker','wave','hourglass','none'],
  error:['robot-sad','cone','cloud-rain','magnifier','broken-link','sleeping','gear-stuck','none']
};
const str = (v, max=2000) => String(v==null?'':v).trim().slice(0,max);
const bool = v => v===true;
export function safeUrl(v){
  const u = str(v, 2000);
  if(!u) return '';
  return /^https?:\/\/[^\s]+$/i.test(u) ? u : '';
}
const design = v => DESIGNS.includes(v) ? v : 'classic';
const animation = (v, fallback) => ANIMATIONS.includes(v) ? v : fallback;
const scene = (feature, v, fallback) => SCENES[feature].includes(v) ? v : fallback;
const dateTime = v => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(str(v,30)) ? str(v,30) : '';
const schedule = v => {
  const s = (v && typeof v==='object' && !Array.isArray(v)) ? v : {};
  const start = dateTime(s.start), end = dateTime(s.end);
  return { on: s.on===true && !!(start || end), start, end };
};
const maintTemplate = (v, oldDesign) => MAINTENANCE_TEMPLATES.includes(v) ? v :
  ({classic:'classic-center',dark:'dark-night',gradient:'gradient-sky',minimal:'minimal',card:'classic-center',neon:'neon-city'}[oldDesign] || 'classic-center');

// Clean any settings object coming from the panel / a backup file.
// Bad types, javascript: links, empty site name etc. can never be saved.
export function sanitizeSettings(input){
  const d = defaultSettings();
  const s = (input && typeof input==='object') ? input : {};
  const o = (k)=> (s[k] && typeof s[k]==='object' && !Array.isArray(s[k])) ? s[k] : {};
  let m=o('maintenance'), b=o('banner'), pp=o('popup'), site=o('site'), soc=o('social'), th=o('theme'), ad=o('ad'), anim=o('animations'), exp=o('experience');
  d.maintenance={ on:bool(m.on), message:str(m.message,500)||d.maintenance.message,
    until:/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(str(m.until,30))?str(m.until,30):'', design:design(m.design), animation:animation(m.animation,'fade'),
    template:maintTemplate(m.template,m.design), scene:scene('maintenance',m.scene,'gears'), schedule:schedule(m.schedule) };
  d.banner={ on:bool(b.on), text:str(b.text,300), link:safeUrl(b.link), design:design(b.design), animation:animation(b.animation,'slide-down'), scene:scene('banner',b.scene,'megaphone'), schedule:schedule(b.schedule) };
  d.popup={ on:bool(pp.on), title:str(pp.title,200), text:str(pp.text,1000), link:safeUrl(pp.link),
    linkText:str(pp.linkText,60)||'Open', design:design(pp.design), animation:animation(pp.animation,'zoom'), scene:scene('popup',pp.scene,'gift'), schedule:schedule(pp.schedule) };
  d.posts=(Array.isArray(s.posts)?s.posts:[]).slice(0,100).map(p=>({
    id:str(p&&p.id,60)||('p'+Math.random().toString(36).slice(2,10)),
    title:str(p&&p.title,200), text:str(p&&p.text,2000), link:safeUrl(p&&p.link),
    visible:!(p&&p.visible===false), createdAt:str(p&&p.createdAt,40)
  })).filter(p=>p.title||p.text);
  d.postDesign=design(s.postDesign);
  d.postAnimation=animation(s.postAnimation,'slide-up');
  d.postScene=scene('post',s.postScene,'badge-star');
  d.site={ name:str(site.name,80)||'GNT Downloader', logo:safeUrl(site.logo), design:design(site.design), animation:animation(site.animation,'fade'), scene:scene('site',site.scene,'orbit') };
  d.social={ whatsapp:safeUrl(soc.whatsapp), telegram:safeUrl(soc.telegram), youtube:safeUrl(soc.youtube),
    tiktok:safeUrl(soc.tiktok), instagram:safeUrl(soc.instagram), design:design(soc.design), animation:animation(soc.animation,'slide-up'), scene:scene('social',soc.scene,'chat-bubbles') };
  d.theme={ accent:/^#[0-9a-fA-F]{6}$/.test(str(th.accent,10))?str(th.accent,10):'#10a37f' };
  d.ad={ on:bool(ad.on), image:safeUrl(ad.image), link:safeUrl(ad.link),
    alt:str(ad.alt,120)||'Advertisement', design:design(ad.design), animation:animation(ad.animation,'zoom'), scene:scene('ad',ad.scene,'shine') };
  d.animations={ on:anim.on!==false, speed:ANIMATION_SPEEDS.includes(anim.speed)?anim.speed:'normal' };
  d.experience={ downloadScene:scene('download',exp.downloadScene,'gears'), errorScene:scene('error',exp.errorScene,'robot-sad') };
  const plats=o('platforms');
  for(const p of PLATFORMS) d.platforms[p]=plats[p]!==false;
  d.blockedWords=(Array.isArray(s.blockedWords)?s.blockedWords:[]).map(w=>str(w,200)).filter(Boolean).slice(0,200);
  d.customApis=(Array.isArray(s.customApis)?s.customApis:[]).slice(0,30).map(a=>({
    id:str(a&&a.id,60)||('a'+Math.random().toString(36).slice(2,10)),
    name:str(a&&a.name,80)||'Custom API',
    platform:(a&&a.platform==='all')||PLATFORMS.includes(a&&a.platform)?a.platform:'all',
    url:safeUrl(a&&a.url), enabled:!(a&&a.enabled===false)
  })).filter(a=>a.url);
  return d;
}

// ---- reset design settings back to normal ----
// Design reset only touches look: design, animation, scene, template, color.
// Text/content, ON/OFF switches, schedules, posts, platforms, APIs and
// blocked words always stay. section=null resets every design section.
export const DESIGN_SECTIONS = ['maintenance','banner','popup','site','theme','social','ad','postDesign','animations','experience'];
export function applyDesignReset(input, section){
  const s = sanitizeSettings(input);
  const d = defaultSettings();
  const sections = section ? [section] : DESIGN_SECTIONS;
  for(const sec of sections){
    switch(sec){
      case 'maintenance':
        s.maintenance.design=d.maintenance.design;
        s.maintenance.animation=d.maintenance.animation;
        s.maintenance.template=d.maintenance.template;
        s.maintenance.scene=d.maintenance.scene;
        break;
      case 'banner': case 'popup': case 'site': case 'social': case 'ad':
        s[sec].design=d[sec].design;
        s[sec].animation=d[sec].animation;
        s[sec].scene=d[sec].scene;
        break;
      case 'theme':
        s.theme.accent=d.theme.accent;
        break;
      case 'animations':
        s.animations={ on:d.animations.on, speed:d.animations.speed };
        break;
      case 'postDesign':
        s.postDesign=d.postDesign;
        s.postAnimation=d.postAnimation;
        s.postScene=d.postScene;
        break;
      case 'experience':
        s.experience={ downloadScene:d.experience.downloadScene, errorScene:d.experience.errorScene };
        break;
      default:
        return null;
    }
  }
  return s;
}
