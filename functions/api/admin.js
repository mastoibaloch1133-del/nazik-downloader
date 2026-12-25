// POST /api/admin  {action, ...}  with header  x-admin-password: <password>
// Every action needs the correct admin password. Unauthenticated -> 401 JSON.
import {
  getSettings, saveSettings, getStats, json, checkAdmin, adminConfigured,
  sha256, fetchJson, todayKey, defaultSettings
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
    return {
      ok: Array.isArray(medias) ? medias.length>0 : !!(data && (data.url || data.title)),
      ms: Date.now()-started,
      message: Array.isArray(medias) ? ('Working. Found '+medias.length+' format(s).') : 'Answered, but no formats list was found.'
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
      const clean = Object.assign(defaultSettings(), body.settings);
      // never store secrets inside settings
      delete clean.adminPassword; delete clean.password;
      const saved = await saveSettings(env, clean);
      return json({ ok:true, saved, kvReady,
        message: saved ? 'Settings saved.' : 'Settings could not be saved because the KV database (SETTINGS) is not connected yet.' });
    }

    case 'savePost': {
      const post = body.post || {};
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
      return json({ ok:true, saved, posts:settings.posts, message:'Post saved.' });
    }

    case 'deletePost': {
      settings.posts = (settings.posts||[]).filter(p=>p.id!==body.id);
      const saved = await saveSettings(env, settings);
      return json({ ok:true, saved, posts:settings.posts, message:'Post deleted.' });
    }

    case 'stats': {
      const stats = await getStats(env);
      const day = todayKey();
      const top = Object.entries(stats.platforms||{})
        .sort((a,b)=>b[1]-a[1])
        .map(([platform,count])=>({ platform, count }));
      return json({ ok:true, kvReady, stats:{
        visitorsToday: stats.visitors[day]||0, visitorsTotal: stats.visitorsTotal||0,
        downloadsToday: stats.downloads[day]||0, downloadsTotal: stats.downloadsTotal||0,
        topPlatforms: top, dailyVisitors: stats.visitors, dailyDownloads: stats.downloads
      }});
    }

    case 'testApi': {
      const apiUrl = String(body.url||'').trim();
      if(!/^https?:\/\//i.test(apiUrl)) return json({ ok:false, message:'Paste a full API link starting with https://' }, 400);
      const sample = body.sampleUrl || SAMPLES[body.platform] || SAMPLES.youtube;
      const result = await testApiUrl(apiUrl, sample);
      return json(Object.assign({ ok:result.ok }, result));
    }

    case 'health': {
      const checks = [];
      checks.push(Object.assign({ name:'Built-in backup API' },
        await testApiUrl('https://fak-media-downloaders.jokerkeep057.workers.dev/dl/?url=', SAMPLES.tiktok)));
      checks.push(Object.assign({ name:'YouTube route (Piped)' },
        await testApiUrl('https://api.piped.private.coffee/streams/dQw4w9WgXcQ?x=', '')));
      for(const api of (settings.customApis||[])){
        if(api && api.url) checks.push(Object.assign({ name: api.name || 'Custom API' },
          await testApiUrl(api.url, SAMPLES[api.platform] || SAMPLES.youtube)));
      }
      return json({ ok:true, checks });
    }

    case 'backup':
      return json({ ok:true, backup:{ exportedAt:new Date().toISOString(), settings } });

    case 'restore': {
      const incoming = body.backup && body.backup.settings ? body.backup.settings : body.settings;
      if(!incoming || typeof incoming!=='object' || !incoming.maintenance){
        return json({ ok:false, message:'That backup file does not look correct.' }, 400);
      }
      const clean = Object.assign(defaultSettings(), incoming);
      delete clean.adminPassword; delete clean.password;
      const saved = await saveSettings(env, clean);
      return json({ ok:true, saved, settings:clean, message:'Backup restored.' });
    }

    case 'changePassword': {
      if(!kvReady) return json({ ok:false, message:'Password change needs the KV database (SETTINGS) connected first.' }, 503);
      const next = String(body.newPassword||'');
      if(next.length < 6) return json({ ok:false, message:'New password must be at least 6 characters.' }, 400);
      await env.SETTINGS.put('adminPasswordHash', await sha256('gnt-admin:'+next));
      return json({ ok:true, message:'Password changed. Use the new password next time you log in.' });
    }

    default:
      return json({ ok:false, message:'Unknown action.' }, 400);
  }
}

export async function onRequestGet(){
  return json({ ok:false, message:'Use POST with the admin password.' }, 405);
}
