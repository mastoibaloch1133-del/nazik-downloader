// GET /api/settings — public site settings for the frontend.
// Add ?visit=1 on a real page view to count the visitor (no IPs stored).
import { getSettings, publicSettings, json, bumpStats } from '../_shared.js';

export async function onRequestGet(context){
  const { request, env } = context;
  const settings = await getSettings(env);
  const visit = new URL(request.url).searchParams.get('visit');
  if(visit){
    if(context.waitUntil) context.waitUntil(bumpStats(env, 'visit'));
    else await bumpStats(env, 'visit');
  }
  return json({ ok:true, settings: publicSettings(settings) }, 200);
}
