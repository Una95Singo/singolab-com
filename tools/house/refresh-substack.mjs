import {readFile,writeFile,rename,unlink} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

const archive = 'https://usingo.substack.com/api/v1/archive?sort=new&limit=30';
const file = new URL('../../lib/house/substack-cache.json', import.meta.url);
const keep = ['oh-my-agent'];
const strip = (v) => v.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
export function extractPublicPosts(raw) {
  if (!Array.isArray(raw)) throw new Error('Unexpected public archive response');
  const entries = new Map();
  for (const row of raw.slice(0,30)) {
    if (!row || typeof row!=='object' || typeof row.title!=='string' || typeof row.canonical_url!=='string') continue;
    // The public archive may list subscriber posts; ingest only explicitly everyone/public posts.
    if (row.audience!=='everyone' || row.is_published===false || row.published===false || row.isDraft ||
      row.draft || row.is_draft || row.is_paywalled || row.hidden || (row.status && row.status!=='published')) continue;
    let url;
    try {url=new URL(row.canonical_url);} catch {continue;}
    if (url.protocol!=='https:' || url.host!=='usingo.substack.com' || url.username || url.password ||
      !/^\/p\/[a-z0-9]+(?:-[a-z0-9]+)*\/?$/.test(url.pathname)) continue;
    const id=url.pathname.split('/')[2];
    const time=typeof row.post_date==='string'?Date.parse(row.post_date):NaN;
    if(!Number.isFinite(time)||time>Date.now()) continue;
    const title=strip(row.title).slice(0,180);
    if(!title)continue;
    const summary=typeof row.subtitle==='string'?strip(row.subtitle).slice(0,320):'';
    if(!entries.has(id)) entries.set(id,{id,title,summary:summary||'An essay by Una Singo on Substack.',
      source:'substack',kind:'article',status:'published',url:'https://usingo.substack.com/p/'+id,
      date:new Date(time).toISOString().slice(0,10)});
  }
  return Array.from(entries.values()).sort((a,b)=>b.date.localeCompare(a.date));
}
export async function refresh(fetcher=fetch,cache=file,now=new Date()) {
  const previous=JSON.parse(await readFile(cache,'utf8'));
  const temp=new URL(cache.href+'.tmp-'+process.pid);
  try {
    const reply=await fetcher(archive,{headers:{accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(7000)});
    if (!reply.ok) throw new Error('HTTP '+reply.status);
    const str=await reply.text();
    if(str.length>1_000_000)throw new Error('Unexpected archive size');
    const items=extractPublicPosts(JSON.parse(str));
    if(!items.length)throw new Error('No eligible articles in response');
    const pinned=previous.articles.filter(a=>keep.includes(a.id)&&!items.some(p=>p.id===a.id));
    await writeFile(temp,JSON.stringify({source:'public-archive',refreshedAt:now.toISOString(),articles:[...pinned,...items]},null,2)+'\n',{flag:'wx'});
    await rename(temp,cache);
    return {changed:true, size:pinned.length+items.length};
  } catch (e) {
    await unlink(temp).catch(()=>{});
    return {changed:false,reason:String(e.message),size:previous.articles.length};
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  console.log(JSON.stringify(await refresh()));
}
