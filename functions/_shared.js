// Shared helpers for GNT Downloader Pages Functions.
export const PLATFORMS = ['youtube','tiktok','instagram','facebook','twitter','pinterest','threads','snapchat','reddit','dailymotion','vimeo','spotify','soundcloud','other'];

export function defaultSettings(){
  return {
    maintenance:{ on:false, message:'We are doing some work on the site. Please come back soon.', until:'' },
    banner:{ on:false, text:'', link:'' },
    popup:{ on:false, title:'', text:'', link:'', linkText:'Open' },
    posts:[],
    site:{ name:'GNT Downloader', logo:'' },
    social:{ whatsapp:'https://whatsapp.com/channel/0029VbDLdAz5K3zUnAgCuv2S', telegram:'', youtube:'', tiktok:'', instagram:'' },
    theme:{ accent:'#10a37f' },
    ad:{ on:false, image:'', link:'', alt:'Advertisement' },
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
    const raw = await env.SETTINGS.get('settings');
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
    posts:(s.posts||[]).filter(p=>p && p.visible!==false),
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
    const raw = await env.SETTINGS.get('stats');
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
      const hash = await env.SETTINGS.get('adminPasswordHash');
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
