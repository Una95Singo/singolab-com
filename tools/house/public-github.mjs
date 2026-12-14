// An optional editorial snapshot adapter, never run by the house or by default builds.
// GitHub events cannot measure a complete contributions calendar.
export async function getPublicProjects(fetcher=fetch) {
  const response = await fetcher('https://api.github.com/users/Una95Singo/repos?type=owner&sort=updated&per_page=12',{
    headers:{Accept:'application/vnd.github+json'},redirect:'error',signal:AbortSignal.timeout(5000),
  });
  if(!response.ok)throw new Error('Public GitHub endpoint: '+response.status);
  const list=await response.json();
  if(!Array.isArray(list))throw new Error('Unexpected GitHub response');
  return list.flatMap(r=>{
    if(r?.private!==false || r.visibility!=='public' || r.fork || r.archived || r.owner?.login!=='Una95Singo' ||
      typeof r.name!=='string' || !/^[A-Za-z0-9_.-]{1,100}$/.test(r.name) || r.name==='.' || r.name==='..')return [];
    return [{name:r.name,url:'https://github.com/Una95Singo/'+r.name,updatedAt:r.pushed_at??null}];
  }).slice(0,6);
}
