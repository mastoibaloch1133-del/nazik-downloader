// POST /api/admin  {action, ...}  with header  x-admin-password: <password>
// Every action needs the correct admin password. Unauthenticated -> 401 JSON.
import {
  getSettings, saveSettings, getStats, json, checkAdmin, adminConfigured,
  sha256, fetchJson, todayKey, defaultSettings, sanitizeSettings, safeUrl,
  applyDesignReset, DESIGN_SECTIONS,
  logActivity, getActivity, getHealthHistory, saveHealthHistory
} from '../_shared.js';

const SAMPLES = {
  youtube:'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  tiktok:'https://www.tiktok.com/@tiktok/video/7106594312292453675'
};

async function testApiUrl(apiUrl, sampleUrl){
  const target = apiUrl.includes('{url}')
    ? apiUrl.replace('{url}', encodeURIComponent(sampleUrl))
    : apiUrl + encodeURIComponent(sampleUrl);
  const started = Date.now();
  try{
    const data = await fetchJson(target, {}, 10000);
    const medias = data && (data.medias || (data.data && data.data.medias));
    const streams = data && ((data.videoStreams||[]).length + (data.audioStreams||[]).length);
    const count = Array.isArray(medias) ? medias.length : (streams||0);
    return {
      ok: count>0 || !!(data && data.url),
      ms: Date.now()-started,
      message: count>0 ? ('Working. Found '+count+' format(s).')
        : (data && data.title ? 'Answered, but no download formats were found.' : 'Answered, but no download formats were found.')
    };
  }catch(e){
    return { ok:false, ms:Date.now()-started, message:'Not working: '+(e.message||'no answer') };
  }
}

export async function onRequestPost(context){
  const { request, env } = context;
  let body = {};
  try{ body = await request.json(); }catch(e){}
  const action = body.action || '';

  if(!adminConfigured(env)){
    return json({ ok:false, message:'Admin is not set up yet. Set the ADMIN_PASSWORD environment variable and bind a KV namespace named SETTINGS in Cloudflare Pages.' }, 503);
  }
  const authed = await checkAdmin(request, env, body.password);
  if(!authed) return json({ ok:false, message:'Wrong password.' }, 401);

  const settings = await getSettings(env);
  const kvReady = !!(env && env.SETTINGS);

  switch(action){
    case 'login':
      return json({ ok:true, kvReady, settings });

    case 'getSettings':
      return json({ ok:true, kvReady, settings });

    case 'saveSettings': {
      if(!body.settings || typeof body.settings!=='object'){
        return json({ ok:false, message:'No settings were sent.' }, 400);
      }
      const clean = sanitizeSettings(body.settings);
      const saved = await saveSettings(env, clean);
      if(saved){
        const changed = Object.keys(clean).filter(k=>JSON.stringify(clean[k])!==JSON.stringify(settings[k]));
        await logActivity(env, String(body.note||'').slice(0,120) ||
          ('Settings saved' + (changed.length ? ': ' + changed.join(', ') : '')));
      }
      return json({ ok:true, saved, kvReady, settings:clean,
        message: saved ? 'Saved \u2713 It can take up to 1 minute to show on the website.' : 'Could not save: the settings database is not connected yet.' });
    }

    case 'savePost': {
      const rawPost = body.post || {};
      const post = { id:String(rawPost.id||'').slice(0,60), title:String(rawPost.title||'').trim().slice(0,200), text:String(rawPost.text||'').trim().slice(0,2000), link:safeUrl(rawPost.link), visible:rawPost.visible!==false };
      if(!post.title && !post.text) return json({ ok:false, message:'Write a title or some text first.' }, 400);
      settings.posts = settings.posts || [];
      if(post.id){
        const i = settings.posts.findIndex(p=>p.id===post.id);
        if(i>=0) settings.posts[i] = Object.assign({}, settings.posts[i], post);
        else settings.posts.unshift(Object.assign({ createdAt:new Date().toISOString() }, post));
      } else {
        post.id = 'p' + Date.now().toString(36);
        post.createdAt = new Date().toISOString();
        settings.posts.unshift(post);
      }
      const saved = await saveSettings(env, settings);
      if(saved) await logActivity(env, 'Post saved: ' + (post.title || post.text.slice(0,60)));
      return json({ ok:true, saved, posts:settings.posts, message:'Post saved \u2713 It can take up to 1 minute to show on the website.' });
    }

    case 'deletePost': {
      settings.posts = (settings.posts||[]).filter(p=>p.id!==body.id);
      const saved = await saveSettings(env, settings);
      if(saved) await logActivity(env, 'Post deleted');
      return json({ ok:true, saved, posts:settings.posts, message:'Post deleted.' });
    }

    case 'stats': {
      const stats = await getStats(env);
      const day = todayKey();
      const top = Object.entries(stats.platforms||{})
        .sort((a,b)=>b[1]-a[1])
        .map(([platform,count])=>({ platform, count }));
      const dayKey = (offset)=>{ const d=new Date(); d.setUTCDate(d.getUTCDate()-offset); return d.toISOString().slice(0,10); };
      const last7 = [];
      for(let i=6;i>=0;i--){ const k=dayKey(i);
        last7.push({ day:k, visitors:stats.visitors[k]||0, downloads:stats.downloads[k]||0 }); }
      const hourTotals = {};
      for(const [k,v] of Object.entries(stats.hours||{})){
        const h = k.slice(11,13); hourTotals[h]=(hourTotals[h]||0)+v;
      }
      let peakHour = null;
      for(const [h,v] of Object.entries(hourTotals)) if(!peakHour || v>peakHour.count) peakHour={ hour:+h, count:v };
      const todayPlats = Object.entries((stats.platformsDaily||{})[day]||{})
        .sort((a,b)=>b[1]-a[1]).map(([platform,count])=>({ platform, count }));
      return json({ ok:true, kvReady, stats:{
        visitorsToday: stats.visitors[day]||0, visitorsTotal: stats.visitorsTotal||0,
        downloadsToday: stats.downloads[day]||0, downloadsTotal: stats.downloadsTotal||0,
        visitorsYesterday: stats.visitors[dayKey(1)]||0,
        downloadsYesterday: stats.downloads[dayKey(1)]||0,
        last7, peakHour, todayPlatforms: todayPlats,
        topPlatforms: top, dailyVisitors: stats.visitors, dailyDownloads: stats.downloads
      }, activity: await getActivity(env), healthHistory: await getHealthHistory(env) });
    }

    case 'testApi': {
      const apiUrl = String(body.url||'').trim();
      if(!/^https?:\/\//i.test(apiUrl)) return json({ ok:false, message:'Paste a full API link starting with https://' }, 400);
      const sample = body.sampleUrl || SAMPLES[body.platform] || SAMPLES.youtube;
      const result = await testApiUrl(apiUrl, sample);
      return json({ ok:true, working:result.ok, ms:result.ms, message:result.message });
    }

    case 'health': {
      const jobs = [
        { name:'Built-in download API', url:'https://fak-media-downloaders.jokerkeep057.workers.dev/dl/?url=', sample:SAMPLES.tiktok },
        { name:'YouTube route', url:'https://api.piped.private.coffee/streams/dQw4w9WgXcQ?x=', sample:'' }
      ];
      for(const api of (settings.customApis||[])){
        if(api && api.url) jobs.push({ name: api.name || 'My added API', url:api.url, sample:SAMPLES[api.platform] || SAMPLES.youtube });
      }
      const checks = await Promise.all(jobs.map(async j =>
        Object.assign({ name:j.name }, await testApiUrl(j.url, j.sample))));
      await saveHealthHistory(env, checks);
      return json({ ok:true, checks, healthHistory: await getHealthHistory(env) });
    }

    case 'resetSettings': {
      // mode: 'section' (one card's design), 'design' (all design settings),
      // 'all' (factory reset). Password + stats live in separate KV keys,
      // so they always stay. Client may send current settings so unsaved
      // text/content is kept; design values are reset server-side.
      const mode = body.mode || 'design';
      if(!['section','design','all'].includes(mode)){
        return json({ ok:false, message:'Unknown reset type.' }, 400);
      }
      if(mode==='section' && !DESIGN_SECTIONS.includes(body.section)){
        return json({ ok:false, message:'Unknown section.' }, 400);
      }
      const base = (body.settings && typeof body.settings==='object') ? body.settings : settings;
      let clean, label, done;
      if(mode==='all'){
        clean = defaultSettings();
        label = 'Factory reset: all settings back to normal';
        done = 'Factory reset done \u2713 Everything is back to normal. Your password and stats stayed.';
      } else if(mode==='section'){
        clean = applyDesignReset(base, body.section);
        label = 'Design reset: ' + body.section;
        done = 'Design reset to normal \u2713 Your text and content stayed.';
      } else {
        clean = applyDesignReset(base, null);
        label = 'All design settings reset to normal';
        done = 'All design settings are back to normal \u2713 Posts, text, links, platforms and APIs stayed.';
      }
      const saved = await saveSettings(env, clean);
      if(saved) await logActivity(env, label);
      return json({ ok:true, saved, kvReady, settings:clean,
        message: saved ? done + ' It can take up to 1 minute to show on the website.'
                       : 'Could not save: the settings database is not connected yet.' });
    }

    case 'backup':
      return json({ ok:true, backup:{ exportedAt:new Date().toISOString(), settings } });

    case 'restore': {
      const incoming = body.backup && body.backup.settings ? body.backup.settings : body.settings;
      if(!incoming || typeof incoming!=='object' || !incoming.maintenance){
        return json({ ok:false, message:'That backup file does not look correct.' }, 400);
      }
      const clean = sanitizeSettings(incoming);
      const saved = await saveSettings(env, clean);
      if(saved) await logActivity(env, 'Backup restored');
      return json({ ok:true, saved, settings:clean, message:'Backup restored \u2713 It can take up to 1 minute to show on the website.' });
    }

    case 'changePassword': {
      if(!kvReady) return json({ ok:false, message:'Password change needs the KV database (SETTINGS) connected first.' }, 503);
      const next = String(body.newPassword||'');
      if(next.length < 6) return json({ ok:false, message:'New password must be at least 6 characters.' }, 400);
      await env.SETTINGS.put('adminPasswordHash', await sha256('gnt-admin:'+next));
      await logActivity(env, 'Admin password changed');
      return json({ ok:true, message:'Password changed. Use the new password next time you log in.' });
    }

    default:
      return json({ ok:false, message:'Unknown action.' }, 400);
  }
}

export async function onRequestGet(){
  return json({ ok:false, message:'Use POST with the admin password.' }, 405);
}
