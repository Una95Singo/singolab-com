import assert from 'node:assert/strict';
import test from 'node:test';
import {join} from 'node:path';
import {existsSync,mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {extractPublicPosts,refresh} from '../tools/house/refresh-substack.mjs';
import {getPublicProjects} from '../tools/house/public-github.mjs';
const require=createRequire(import.meta.url);
const {house}=require(join(process.env.HOUSE_TEST_TARGET,'content.js'));
const {validateHouse,sceneState,itemPath,neighbors}=require(join(process.env.HOUSE_TEST_TARGET,'model.js'));
const {houseDay,readPrefs,DEFAULT_PREFS}=require(join(process.env.HOUSE_TEST_TARGET,'lighting.js'));
test('manifest is coherent on disk; no private room',()=>{
  assert.deepEqual(validateHouse(house),[]);
  assert.equal(house.rooms.cellar,undefined);
  for(const s of Object.values(house.scenes))for(const c of Object.values(s.compositions))
    for(const v of Object.values(c.states))for(const img of [...v.base.variants,v.base.low])
      assert.ok(existsSync('public'+img.src),img.src);
});
test('same specimen in gallery and garden has one URL and one source record',()=>{
  const id=house.collections['garden-study'].items[0];
  assert.equal(house.rooms.gallery.collections.includes('garden-study'),true);
  assert.equal(house.rooms.garden.collections.includes('garden-study'),true);
  assert.equal(itemPath(id),'/house/item/courtyard-specimen/');
  const change=structuredClone(house);
  change.items[id].title='Revised label';
  for(const room of ['gallery','garden']) assert.equal(change.items[change.collections[change.rooms[room].collections.find(c=>c==='garden-study')].items[0]].title,'Revised label');
});
test('invalid URLs, broken refs, duplicate links, and out-of-frame anchors are rejected',()=>{
  const change=structuredClone(house);
  change.items['oh-my-agent'].url='https://notusingo.example/p/oh-my-agent';
  change.links.push({...change.links[0]});
  change.rooms.library.placements[0].position.mobile.x=1.1;
  change.collections.writing.items.push('missing');
  assert.match(validateHouse(change).join('\n'),/Unsafe link.*\n.*Invalid connection/s);
  assert.equal(validateHouse(change).length,4);
});
test('routes follow courtyard connections; missing layer uses calibrated fallback',()=>{
  assert.deepEqual(neighbors(house,'library').map(r=>r.id),['gallery','garden']);
  const c=structuredClone(house.scenes.library.compositions.mobile);
  delete c.states.golden;
  assert.deepEqual(sceneState(c,'golden'),c.states.midday);
});
test('day boundaries use the fictional house clock and preferences are validated',()=>{
  const d=(time)=>new Date('2026-12-14T'+time+':00');
  assert.deepEqual(['05:59','06:00','11:00','16:00','19:00'].map(s=>houseDay(d(s))),['night','morning','midday','golden','night']);
  assert.deepEqual(readPrefs('{broken'),DEFAULT_PREFS);
  const stored=readPrefs('{"clock":"night","accents":{"library":{"tone":"violet","level":130},"entry":{"tone":"fake","level":50}}}');
  assert.equal(stored.clock,'night');assert.equal(stored.accents.library.level,100);assert.equal(stored.accents.entry,undefined);
});
const publicFixture={title:'Mock published title',subtitle:'Example only',canonical_url:'https://usingo.substack.com/p/mock-title?utm_source=test',
  audience:'everyone',post_date:'2026-12-12T12:00:00Z'};
test('archive only imports explicitly public live posts and canonicalizes',()=>{
  const p=extractPublicPosts([publicFixture,{...publicFixture,is_draft:true},{...publicFixture, audience:'only_paid'},
    {...publicFixture,audience:undefined},{...publicFixture,canonical_url:'https://different.example/p/y'},
    {...publicFixture,canonical_url:'https://usingo.substack.com/p/future',post_date:'2099-01-01'},publicFixture]);
  assert.equal(p.length,1);assert.equal(p[0].url,'https://usingo.substack.com/p/mock-title');
});
test('403 preserves cache byte for byte; a success keeps the pinned route',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'singo-feed-'));
  try{
    const f=join(dir,'cache.json');const old=JSON.stringify({articles:[{id:'oh-my-agent'}]});
    writeFileSync(f,old);let result=await refresh(async()=>new Response('',{status:403}),pathToFileURL(f));
    assert.deepEqual(result,{changed:false,reason:'HTTP 403',size:1});
    assert.equal(readFileSync(f,'utf8'),old);
    result=await refresh(async()=>Response.json([publicFixture]),pathToFileURL(f));
    assert.equal(result.size,2);assert.equal(JSON.parse(readFileSync(f,'utf8')).articles[0].id,'oh-my-agent');
  }finally{rmSync(dir,{force:true,recursive:true});}
});
test('GitHub snapshot never includes private, forked or malformed repos',async()=>{
  const r={name:'singolab-com',owner:{login:'Una95Singo'},private:false,visibility:'public'};
  const list=await getPublicProjects(async()=>Response.json([r,{...r,private:true},{...r,fork:true},{...r,name:'..'},{...r,visibility:'internal'}]));
  assert.equal(list.length,1);assert.match(list[0].url,/singolab-com$/);
});
