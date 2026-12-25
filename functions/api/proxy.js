// GET /api/proxy?url=<media-url>
// Streams a media file through our own site so the browser can save it
// with a proper filename. Public http(s) URLs only.
import { json, fetchWithTimeout } from '../_shared.js';

function isBlockedHost(host){
  host = host.toLowerCase();
  if(host==='localhost' || host.endsWith('.local') || host.endsWith('.internal')) return true;
  if(/^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(host)) return true;
  if(/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return true;
  if(host==='::1' || host.startsWith('[')) return true;
  return false;
}

export async function onRequestGet(context){
  const target = new URL(context.request.url).searchParams.get('url') || '';
  let parsed;
  try{ parsed = new URL(target); }catch(e){
    return json({ statusCode:400, message:'Invalid file link.' }, 400);
  }
  if(!/^https?:$/.test(parsed.protocol) || isBlockedHost(parsed.hostname)){
    return json({ statusCode:403, message:'This file link is not allowed.' }, 403);
  }
  try{
    const range = context.request.headers.get('range');
    const res = await fetchWithTimeout(target, {
      headers: Object.assign(
        { 'user-agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36' },
        range ? { range } : {}
      )
    }, 30000);
    if(!res.ok && res.status!==206){
      return json({ statusCode:502, message:'The file server did not answer. Please try again.' }, 502);
    }
    const headers = new Headers();
    for(const h of ['content-type','content-length','content-range','accept-ranges']){
      const v = res.headers.get(h);
      if(v) headers.set(h, v);
    }
    if(!headers.get('content-type')) headers.set('content-type','application/octet-stream');
    return new Response(res.body, { status: res.status, headers });
  }catch(e){
    return json({ statusCode:502, message:'Download failed. Please try again.' }, 502);
  }
}
