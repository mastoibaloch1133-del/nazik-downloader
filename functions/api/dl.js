// GET /api/dl?url=<link>
// Our own download API. Tries several public routes per platform and
// always answers with JSON: {statusCode,title,thumbnail,duration,medias:[...]}
// or a clean JSON error. Never redirects, never returns HTML.
import { getSettings, json, bumpStats, fetchJson, fetchWithTimeout } from '../_shared.js';

const THIRD_PARTY = 'https://fak-media-downloaders.jokerkeep057.workers.dev/dl/?url=';
const PIPED = ['https://api.piped.private.coffee', 'https://pipedapi.ducks.party'];
const INVIDIOUS = 'https://yt.chocolatemoo53.com';
const UA = { 'user-agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36' };

export function detectPlatform(url){
  let host='';
  try{ host = new URL(url).hostname.toLowerCase().replace(/^www\./,''); }catch(e){ return 'other'; }
  if(host==='youtu.be' || host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) return 'youtube';
  if(host.endsWith('tiktok.com')) return 'tiktok';
  if(host.endsWith('instagram.com')) return 'instagram';
  if(host.endsWith('facebook.com') || host==='fb.watch' || host.endsWith('fb.com')) return 'facebook';
  if(host==='x.com' || host.endsWith('twitter.com')) return 'twitter';
  if(host.endsWith('pinterest.com') || host==='pin.it') return 'pinterest';
  if(host.endsWith('threads.net') || host.endsWith('threads.com')) return 'threads';
  if(host.endsWith('snapchat.com')) return 'snapchat';
  if(host.endsWith('reddit.com') || host==='redd.it') return 'reddit';
  if(host.endsWith('dailymotion.com') || host==='dai.ly') return 'dailymotion';
  if(host.endsWith('vimeo.com')) return 'vimeo';
  if(host.endsWith('spotify.com')) return 'spotify';
  if(host.endsWith('soundcloud.com')) return 'soundcloud';
  return 'other';
}

function cleanMedias(medias){
  const seen = new Set();
  const out = [];
  for(const m of medias||[]){
    if(!m || !m.url || !/^https?:\/\//i.test(m.url)) continue;
    if(seen.has(m.url)) continue;
    seen.add(m.url);
    let ext = String(m.ext || m.extension || '').toLowerCase().replace(/^\./,'');
    const isHls = ext==='m3u8' || /\.m3u8(\?|$)/i.test(m.url);
    if(!ext) ext = isHls ? 'm3u8' : (m.type==='audio' ? 'mp3' : 'mp4');
    let label = m.label || m.quality || 'Standard';
    if(isHls && !/hls/i.test(label)) label += ' (HLS stream, may not play as a file)';
    out.push({ type:m.type||'video', ext, label, url:m.url, data_size:m.data_size||m.size||0 });
  }
  // If real files exist, drop HLS playlists so users get a playable file.
  const files = out.filter(m=>m.ext!=='m3u8');
  return files.length ? files : out;
}

function result(title, thumbnail, duration, medias){
  const cleaned = cleanMedias(medias);
  if(!cleaned.length) throw new Error('No downloadable media found');
  return { statusCode:200, title:title||'Download', thumbnail:thumbnail||'', duration:duration||0, medias:cleaned };
}

// Generic parser for APIs that return our shape or a close variant.
function parseGeneric(data){
  if(!data || typeof data!=='object') throw new Error('Bad API response');
  const d = data.data && typeof data.data==='object' && !Array.isArray(data.data) ? data.data : data;
  let medias = d.medias || d.media || d.formats || d.downloads || d.links || [];
  if(!Array.isArray(medias)) medias = [];
  medias = medias.map(m=>({
    type: m.type || (String(m.ext||'').match(/mp3|m4a|ogg|wav/i) ? 'audio' : 'video'),
    ext: m.ext || m.extension || m.format,
    label: m.label || m.quality || m.resolution || 'Standard',
    url: m.url || m.download_url || m.link || m.href,
    data_size: m.data_size || m.size || m.filesize || 0
  }));
  if(!medias.length && (d.url || d.download_url)){
    medias = [{ type:'video', ext:d.ext||'mp4', label:d.quality||'Standard', url:d.url||d.download_url }];
  }
  return result(d.title || d.caption || 'Download', d.thumbnail || d.thumb || d.cover || d.image || '', d.duration || 0, medias);
}

async function viaThirdParty(url){
  const data = await fetchJson(THIRD_PARTY + encodeURIComponent(url), { headers:UA }, 12000);
  if(data.statusCode && data.statusCode!==200) throw new Error(data.message || 'Provider could not read this link');
  return parseGeneric(data);
}

async function viaCustom(api, url){
  const target = api.url.includes('{url}')
    ? api.url.replace('{url}', encodeURIComponent(url))
    : api.url + encodeURIComponent(url);
  const data = await fetchJson(target, { headers:UA }, 10000);
  return parseGeneric(data);
}

function youtubeId(url){
  try{
    const u = new URL(url);
    if(u.hostname.includes('youtu.be')) return u.pathname.slice(1).split('/')[0];
    if(u.searchParams.get('v')) return u.searchParams.get('v');
    const m = u.pathname.match(/\/(shorts|live|embed)\/([\w-]{6,})/);
    if(m) return m[2];
  }catch(e){}
  return '';
}

async function viaPiped(url){
  const id = youtubeId(url);
  if(!id) throw new Error('Could not read the YouTube video ID');
  let lastErr;
  for(const base of PIPED){
    try{
      const d = await fetchJson(base + '/streams/' + id, { headers:UA }, 9000);
      const medias = [];
      const videos = (d.videoStreams||[]).filter(s=>s.url);
      // Muxed (sound included) first, best quality first.
      videos.sort((a,b)=> (a.videoOnly===b.videoOnly ? (b.bitrate||0)-(a.bitrate||0) : a.videoOnly?1:-1));
      for(const s of videos){
        medias.push({
          type:'video',
          ext:(s.format||'MP4').toLowerCase().includes('webm') ? 'webm' : 'mp4',
          label:(s.quality||'Standard') + (s.videoOnly ? ' (video only, no sound)' : ' (with sound)'),
          url:s.url
        });
      }
      for(const s of (d.audioStreams||[]).filter(s=>s.url)){
        medias.push({ type:'audio', ext:'m4a', label:'Audio '+(s.quality||''), url:s.url });
      }
      return result(d.title, d.thumbnailUrl, d.duration, medias);
    }catch(e){ lastErr=e; }
  }
  throw lastErr || new Error('YouTube route failed');
}

async function viaInvidious(url){
  const id = youtubeId(url);
  if(!id) throw new Error('Could not read the YouTube video ID');
  const d = await fetchJson(INVIDIOUS + '/api/v1/videos/' + id, { headers:UA }, 9000);
  const medias = [];
  for(const s of (d.formatStreams||[])){
    medias.push({ type:'video', ext:'mp4', label:(s.qualityLabel||s.quality||'Standard')+' (with sound)', url:s.url });
  }
  for(const s of (d.adaptiveFormats||[])){
    const isAudio = String(s.type||'').startsWith('audio');
    medias.push({
      type:isAudio?'audio':'video',
      ext:isAudio?'m4a':'mp4',
      label:(s.qualityLabel||s.quality||'Standard') + (isAudio?'':' (video only, no sound)'),
      url:s.url
    });
  }
  const thumb = (d.videoThumbnails||[])[0];
  return result(d.title, thumb && thumb.url, d.lengthSeconds, medias);
}

async function viaYtDlApi(url){
  const data = await fetchJson('https://yt-dl-api.faizankhichi.me/api/download?url=' + encodeURIComponent(url), { headers:UA }, 10000);
  return parseGeneric(data);
}

async function viaTikwm(url){
  const data = await fetchJson('https://www.tikwm.com/api/?url=' + encodeURIComponent(url), { headers:UA }, 9000);
  const d = data && data.data;
  if(!d || (!d.play && !d.hdplay)) throw new Error('TikTok route could not read this link');
  const medias = [];
  if(d.hdplay) medias.push({ type:'video', ext:'mp4', label:'HD (no watermark)', url:d.hdplay, data_size:d.hd_size||0 });
  if(d.play) medias.push({ type:'video', ext:'mp4', label:'Standard (no watermark)', url:d.play, data_size:d.size||0 });
  if(d.wmplay) medias.push({ type:'video', ext:'mp4', label:'With watermark', url:d.wmplay, data_size:d.wm_size||0 });
  if(d.music) medias.push({ type:'audio', ext:'mp3', label:'Audio', url:d.music });
  return result(d.title, d.cover || d.origin_cover, d.duration, medias);
}

// Instagram public embed pages expose an og:video tag via mirror hosts.
async function viaInstagramEmbed(url){
  const u = new URL(url);
  const path = u.pathname;
  if(!/^\/(p|reel|reels|tv)\//.test(path)) throw new Error('Not an Instagram post or reel link');
  for(const host of ['www.vxinstagram.com','www.ddinstagram.com']){
    try{
      const res = await fetchWithTimeout('https://'+host+path, { headers:UA }, 8000);
      const html = await res.text();
      const m = html.match(/property="og:video"[^>]*content="([^"]+)"/i)
             || html.match(/name="twitter:player:stream"[^>]*content="([^"]+)"/i);
      if(m){
        const title = (html.match(/property="og:title"[^>]*content="([^"]*)"/i)||[])[1] || 'Instagram video';
        const thumb = (html.match(/property="og:image"[^>]*content="([^"]*)"/i)||[])[1] || '';
        return result(title.replace(/&amp;/g,'&'), thumb.replace(/&amp;/g,'&'), 0,
          [{ type:'video', ext:'mp4', label:'Standard', url:m[1].replace(/&amp;/g,'&') }]);
      }
    }catch(e){ /* try next mirror */ }
  }
  throw new Error('Instagram route could not read this link');
}

function routesFor(platform, url, settings){
  const routes = [];
  // Admin-added API routes first (matching platform or "all").
  for(const api of (settings.customApis||[])){
    if(api && api.enabled!==false && api.url && (!api.platform || api.platform==='all' || api.platform===platform)){
      routes.push(()=>viaCustom(api, url));
    }
  }
  if(platform==='youtube') routes.push(()=>viaPiped(url), ()=>viaInvidious(url), ()=>viaYtDlApi(url), ()=>viaThirdParty(url));
  else if(platform==='tiktok') routes.push(()=>viaTikwm(url), ()=>viaThirdParty(url));
  else if(platform==='instagram') routes.push(()=>viaInstagramEmbed(url), ()=>viaThirdParty(url));
  else routes.push(()=>viaThirdParty(url));
  return routes;
}

export async function onRequestGet(context){
  const { request, env } = context;
  const url = new URL(request.url).searchParams.get('url') || '';
  if(!url || !/^https?:\/\//i.test(url)){
    return json({ statusCode:400, message:'Please paste a valid video link.' }, 400);
  }
  let settings;
  try{ settings = await getSettings(env); }catch(e){ settings = null; }
  if(settings && settings.maintenance && settings.maintenance.on){
    return json({ statusCode:503, message: settings.maintenance.message || 'The site is under maintenance. Please come back soon.', maintenance:true }, 503);
  }
  const platform = detectPlatform(url);
  if(settings && settings.platforms && settings.platforms[platform]===false){
    return json({ statusCode:403, message:'Downloads from this platform are turned off right now. Please try another link.' }, 403);
  }
  const blocked = (settings && settings.blockedWords) || [];
  const lower = url.toLowerCase();
  for(const word of blocked){
    if(word && lower.includes(String(word).toLowerCase())){
      return json({ statusCode:403, message:'This link is not allowed on this site.' }, 403);
    }
  }

  let lastErr = null;
  for(const route of routesFor(platform, url, settings || {})){
    try{
      const data = await route();
      data.platform = platform;
      if(context.waitUntil) context.waitUntil(bumpStats(env, 'download', platform));
      else await bumpStats(env, 'download', platform);
      return json(data, 200);
    }catch(e){ lastErr = e; }
  }
  return json({
    statusCode:502,
    message:'We could not download from this link. The video may be private, deleted, or this platform is not working right now. Please check the link and try again.',
    platform
  }, 502);
}
