// Shared helpers for GNT Downloader Pages Functions.
export const PLATFORMS = ['youtube','tiktok','instagram','facebook','twitter','pinterest','threads','snapchat','reddit','dailymotion','vimeo','spotify','soundcloud','other'];

export function defaultSettings(){
  return {
    maintenance:{ on:false, message:'We are doing some work on the site. Please come back soon.', until:'', design:'classic', animation:'fade' },
    banner:{ on:false, text:'', link:'', design:'classic', animation:'slide-down' },
    popup:{ on:false, title:'', text:'', link:'', linkText:'Open', design:'classic', animation:'zoom' },
    posts:[],
    postDesign:'classic',
    postAnimation:'slide-up',
    site:{ name:'GNT Downloader', logo:'', design:'classic', animation:'fade' },
    social:{ whatsapp:'https://whatsapp.com/channel/0029VbDLdAz5K3zUnAgCuv2S', telegram:'', youtube:'', tiktok:'', instagram:'', design:'classic', animation:'slide-up' },
    theme:{ accent:'#10a37f' },
    ad:{ on:false, image:'', link:'', alt:'Advertisement', design:'classic', animation:'zoom' },
    animations:{ on:true, speed:'normal' },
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
    posts:(s.posts||[]).filter(p=>p && p.visible!==false), postDesign:s.postDesign||'classic', postAnimation:s.postAnimation||'slide-up',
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

export async function getStats(env){
  const empty = { visitors:{}, visitorsTotal:0, downloads:{}, downloadsTotal:0, platforms:{} };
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
    if(kind==='visit'){ stats.visitors[day]=(stats.visitors[day]||0)+1; stats.visitorsTotal++; }
    if(kind==='download'){
      stats.downloads[day]=(stats.downloads[day]||0)+1; stats.downloadsTotal++;
      if(platform) stats.platforms[platform]=(stats.platforms[platform]||0)+1;
    }
    // keep only last 60 days of daily counters
    for(const map of [stats.visitors, stats.downloads]){
      const keys = Object.keys(map).sort();
      while(keys.length>60) delete map[keys.shift()];
    }
    await env.SETTINGS.put('stats', JSON.stringify(stats));
  }catch(e){ /* stats must never break the site */ }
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
const str = (v, max=2000) => String(v==null?'':v).trim().slice(0,max);
const bool = v => v===true;
export function safeUrl(v){
  const u = str(v, 2000);
  if(!u) return '';
  return /^https?:\/\/[^\s]+$/i.test(u) ? u : '';
}
const design = v => DESIGNS.includes(v) ? v : 'classic';
const animation = (v, fallback) => ANIMATIONS.includes(v) ? v : fallback;

// Clean any settings object coming from the panel / a backup file.
// Bad types, javascript: links, empty site name etc. can never be saved.
export function sanitizeSettings(input){
  const d = defaultSettings();
  const s = (input && typeof input==='object') ? input : {};
  const o = (k)=> (s[k] && typeof s[k]==='object' && !Array.isArray(s[k])) ? s[k] : {};
  let m=o('maintenance'), b=o('banner'), pp=o('popup'), site=o('site'), soc=o('social'), th=o('theme'), ad=o('ad'), anim=o('animations');
  d.maintenance={ on:bool(m.on), message:str(m.message,500)||d.maintenance.message,
    until:/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(str(m.until,30))?str(m.until,30):'', design:design(m.design), animation:animation(m.animation,'fade') };
  d.banner={ on:bool(b.on), text:str(b.text,300), link:safeUrl(b.link), design:design(b.design), animation:animation(b.animation,'slide-down') };
  d.popup={ on:bool(pp.on), title:str(pp.title,200), text:str(pp.text,1000), link:safeUrl(pp.link),
    linkText:str(pp.linkText,60)||'Open', design:design(pp.design), animation:animation(pp.animation,'zoom') };
  d.posts=(Array.isArray(s.posts)?s.posts:[]).slice(0,100).map(p=>({
    id:str(p&&p.id,60)||('p'+Math.random().toString(36).slice(2,10)),
    title:str(p&&p.title,200), text:str(p&&p.text,2000), link:safeUrl(p&&p.link),
    visible:!(p&&p.visible===false), createdAt:str(p&&p.createdAt,40)
  })).filter(p=>p.title||p.text);
  d.postDesign=design(s.postDesign);
  d.postAnimation=animation(s.postAnimation,'slide-up');
  d.site={ name:str(site.name,80)||'GNT Downloader', logo:safeUrl(site.logo), design:design(site.design), animation:animation(site.animation,'fade') };
  d.social={ whatsapp:safeUrl(soc.whatsapp), telegram:safeUrl(soc.telegram), youtube:safeUrl(soc.youtube),
    tiktok:safeUrl(soc.tiktok), instagram:safeUrl(soc.instagram), design:design(soc.design), animation:animation(soc.animation,'slide-up') };
  d.theme={ accent:/^#[0-9a-fA-F]{6}$/.test(str(th.accent,10))?str(th.accent,10):'#10a37f' };
  d.ad={ on:bool(ad.on), image:safeUrl(ad.image), link:safeUrl(ad.link),
    alt:str(ad.alt,120)||'Advertisement', design:design(ad.design), animation:animation(ad.animation,'zoom') };
  d.animations={ on:anim.on!==false, speed:ANIMATION_SPEEDS.includes(anim.speed)?anim.speed:'normal' };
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
