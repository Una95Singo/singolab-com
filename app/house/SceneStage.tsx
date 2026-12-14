'use client';
import {useEffect,useState,useRef,type CSSProperties} from 'react';
import type {Crop,Day,Placement,Room,Scene,SceneImage,ResponsiveStill} from '@/lib/house/model';
import {DAY, itemPath, sceneState} from '@/lib/house/model';
import {DAY_NAME, DEFAULT_PREFS, PREFS_KEY, houseDay, readPrefs, type Prefs, type Light} from '@/lib/house/lighting';
import {MediaLayer} from './media-layer';
const mobile = '(max-width: 700px)';
const tint: Record<Light['tone'],string> = {linen:'#fff5dc',warm:'#f8b36e',violet:'#a18dd6'};
const srcset = (s: ResponsiveStill,low:boolean) => low ? s.low.src : s.variants.map(v=>v.src+' '+v.width+'w').join(', ');
const largest = (s: ResponsiveStill,low:boolean): Crop => low ? s.low : s.variants[s.variants.length-1];

function Still({image,scene,low,onError}:{
  image: {mobile:SceneImage;desktop:SceneImage};scene:Scene;low:boolean;
  onError:()=>void;
}) {
  const d=largest(image.desktop.base,low);
  const m=image.mobile.foreground;
  const f=image.desktop.foreground;
  return <>
    <picture className="house-plate">
      <source media={mobile} srcSet={srcset(image.mobile.base,low)} sizes="100vw"/>
      {/* Native picture is required: these are separate art-directed compositions. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={d.src} srcSet={srcset(image.desktop.base,low)} sizes="(min-width: 1220px) 710px, 65vw"
        width={d.width} height={d.height} fetchPriority="high" alt={scene.alt} onError={onError}/>
    </picture>
    {(f || m) && !low && <picture className="house-foreground" aria-hidden="true">
      {m && <source media={mobile} srcSet={m.src}/>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={(f??m)?.src} alt="" loading="lazy" className={!f?'mobile-only':!m?'desktop-only':''}/>
    </picture>}
  </>;
}

export default function SceneStage({room,scene,children,first=false}:{
  room:Room;scene:Scene;children:React.ReactNode;first?:boolean;
}) {
  const [p,setP]=useState<Prefs>(DEFAULT_PREFS);
  const [ready,setReady]=useState(false);
  const [day,setDay]=useState<Day>('midday');
  const [systemStill,setSystemStill]=useState(false);
  const [systemLite,setSystemLite]=useState(false);
  const [pageVisible,setVisible]=useState(false);
  const [small,setSmall]=useState(false);
  const [shown,setShown]=useState<Day>('midday');
  const [previous,setPrevious]=useState<Day|null>(null);
  const transitionTimer=useRef<number>(0);
  const [failed,setFailed]=useState<Day|null>(null);
  const [failedFallback,setFailedFallback]=useState<Day|null>(null);
  const root=useRef<HTMLElement>(null);
  const [inFrame,setInFrame]=useState(false);
  useEffect(()=>{
    const mm=matchMedia('(prefers-reduced-motion: reduce)');
    const sm=matchMedia(mobile);
    const cn=(navigator as Navigator & {connection?: EventTarget & {saveData?:boolean;effectiveType?:string}}).connection;
    const onSystem=()=>{setSystemStill(mm.matches);setSmall(sm.matches);setSystemLite(!!cn?.saveData || ['slow-2g','2g'].includes(cn?.effectiveType??''));};
    const tick=()=>{const visible=!document.hidden;setVisible(visible);if(visible)setDay(houseDay(new Date()));};
    try{
      const saved=readPrefs(localStorage.getItem(PREFS_KEY));
      const preview=readPrefs(sessionStorage.getItem(PREFS_KEY+'-clock'));
      setP({...saved,clock:preview.clock});
    }catch{}
    onSystem();tick();setReady(true);
    mm.addEventListener('change',onSystem);sm.addEventListener('change',onSystem);cn?.addEventListener('change',onSystem);
    document.addEventListener('visibilitychange',tick);
    const timer=window.setInterval(tick,15000);
    const observer=new IntersectionObserver(([entry])=>setInFrame(entry.isIntersecting));
    if(root.current)observer.observe(root.current);
    return ()=>{window.clearInterval(timer);window.clearTimeout(transitionTimer.current);mm.removeEventListener('change',onSystem);sm.removeEventListener('change',onSystem);cn?.removeEventListener('change',onSystem);document.removeEventListener('visibilitychange',tick);observer.disconnect();};
  },[]);
  const low=p.data==='light'||(p.data==='auto'&&systemLite);
  const calm=systemStill||p.motion==='still';
  const current=p.clock==='auto'?day:p.clock;
  const comp=small?'mobile':'desktop';
  const imagesFor=(v:Day)=>({mobile:sceneState(scene.compositions.mobile,v)!,desktop:sceneState(scene.compositions.desktop,v)!});
  const accent=p.accents[room.id]??room.accent;
  const [motionOptIn,setMotionOptIn]=useState(false);
  useEffect(()=>{
    if(current===shown)return;
    let active=true;
    const fallback=scene.compositions[comp].fallback;
    const layer=(sceneState(scene.compositions[comp],current)??sceneState(scene.compositions[comp],fallback));
    if(!layer)return;
    const img=new Image();
    const finish=(next:Day,blend:boolean)=>{
      if(!active)return;
      window.clearTimeout(transitionTimer.current);
      setPrevious(blend ? shown : null);setShown(next);setFailed(null);setFailedFallback(null);
      if(blend)transitionTimer.current=window.setTimeout(()=>setPrevious(null),500);
    };
    const blend=!calm&&!low&&pageVisible&&scene.transition==='dissolve';
    img.onload=()=>finish(current,blend);
    img.onerror=()=>finish(fallback,false);
    // Match the rendered picture candidate to avoid warming a second resolution.
    if(!low){img.sizes=comp==='mobile'?'100vw':'(min-width: 1220px) 710px, 65vw';img.srcset=srcset(layer.base,false);}
    img.src=largest(layer.base,low).src;
    return ()=>{active=false;};
  },[current,shown,scene,comp,low,calm,pageVisible]);
  useEffect(()=>{
    if(calm||low||!pageVisible){window.clearTimeout(transitionTimer.current);setPrevious(null);}
  },[calm,low,pageVisible]);
  const update=(next:Prefs)=>{
    setP(next);
    try{localStorage.setItem(PREFS_KEY,JSON.stringify({...next,clock:'auto'}));}catch{}
    try{sessionStorage.setItem(PREFS_KEY+'-clock',JSON.stringify({clock:next.clock}));}catch{}
  };
  const reset=()=>{
    const accents={...p.accents};delete accents[room.id];
    update({...p,clock:'auto',accents});
  };
  const setAccent=(next:Light)=>update({...p,accents:{...p.accents,[room.id]:next}});
  const shownImages=imagesFor(shown);
  const visualFallback=scene.compositions[comp].fallback;
  const baseImage=failed===shown ? imagesFor(visualFallback) : shownImages;
  const missing=failed===shown && (shown===visualFallback || failedFallback===shown);
  const selected=baseImage[comp];
  const style={
    '--stage-mobile':scene.compositions.mobile.ratio.join(' / '),
    '--stage-desktop':scene.compositions.desktop.ratio.join(' / '),
    '--focal-mobile':scene.compositions.mobile.focal.x*100+'% '+scene.compositions.mobile.focal.y*100+'%',
    '--focal-desktop':scene.compositions.desktop.focal.x*100+'% '+scene.compositions.desktop.focal.y*100+'%',
    '--accent':tint[accent.tone],'--accent-alpha':accent.level*.005,
    '--accent-mask':selected.lightingMask?'url("'+selected.lightingMask+'")':'none',
  } as CSSProperties;
  const ambient=selected.ambient;
  return <section ref={root} aria-label={room.name + ' scene'} className={'house-scene'+(first?' house-entrance':'')} data-still={calm||low?'yes':'no'}>
    <div className="house-scene-copy">{children}</div>
    <div className="house-frame">
      <div className="house-view" style={style}>
        {missing?<div className="house-missing">Scene image unavailable</div>:
          <div key={shown+(failed===shown?'-fallback':'')} className="house-image-slot"><Still image={baseImage} scene={scene} low={low} onError={()=>failed===shown?setFailedFallback(shown):setFailed(shown)}/></div>}
        {previous && !missing && <div className="house-image-slot house-old" aria-hidden="true">
          <Still image={imagesFor(previous)} scene={scene} low={low} onError={()=>setPrevious(null)}/>
        </div>}
        <div className="house-light-layer" aria-hidden="true"/>
        {ambient&&motionOptIn&&!calm&&!low&&pageVisible&&inFrame&&<MediaLayer key={ambient.webm} asset={ambient}/>}
        {room.placements.map(pl=><Hotspot key={pl.id} placement={pl}/>)}
      </div>
      <div className="house-frame-cap"><span>{scene.status==='temporary'?'Temporary scene study':room.name}</span><span>{ready?DAY_NAME[failed?visualFallback:shown]:'Daylight'}</span></div>
      {scene.model && <p className="house-model"><a href={scene.model.src} download>Download 3D object: {scene.model.label}</a></p>}
      <details className="house-lights">
        <summary>Lighting settings</summary>
        <div className="house-controls">
          <label>Time of day<select disabled={!ready} value={p.clock} onChange={e=>update({...p,clock:e.target.value as Prefs['clock']})}>
            <option value="auto">Automatic</option>{DAY.map(d=><option key={d} value={d}>{DAY_NAME[d]}</option>)}
          </select></label>
          <label>Room light<select disabled={!ready} value={accent.tone} onChange={e=>setAccent({...accent,tone:e.target.value as Light['tone']})}>
            <option value="linen">Linen</option><option value="warm">Warm</option><option value="violet">Violet</option>
          </select></label>
          <button type="button" disabled={!ready} onClick={()=>setAccent({...accent,level:0})}>Turn room light off</button>
          <button type="button" disabled={!ready} onClick={reset}>Reset room lighting</button>
          <label>Brightness <output>{accent.level}%</output><input type="range" min="0" max="100" value={accent.level} disabled={!ready} onChange={e=>setAccent({...accent,level:Number(e.target.value)})}/></label>
          <label>Image quality<select disabled={!ready} value={p.data} onChange={e=>update({...p,data:e.target.value as Prefs['data']})}>
            <option value="auto">Automatic</option><option value="light">Low data</option><option value="full">Full quality</option>
          </select></label>
          <label>Motion<select disabled={!ready||systemStill} value={systemStill?'still':p.motion} onChange={e=>update({...p,motion:e.target.value as Prefs['motion']})}>
            <option value="system">Use device setting</option><option value="still">Still images</option>
          </select></label>
          {ambient&&!calm&&!low&&<button type="button" aria-pressed={motionOptIn} onClick={()=>setMotionOptIn(!motionOptIn)}>{motionOptIn?'Pause ambient motion':'Play ambient motion'}</button>}
        </div>
      </details>
    </div>
  </section>;
}
function Hotspot({placement:p}:{placement:Placement}) {
  const a=p.position.mobile,b=p.position.desktop;
  const style={'--x-mobile':(a?.x??.5)*100+'%','--y-mobile':(a?.y??.5)*100+'%',
    '--x-desktop':(b?.x??.5)*100+'%','--y-desktop':(b?.y??.5)*100+'%'} as CSSProperties;
  return <a className={'house-hotspot'+(!a?' desktop-only':'')+(!b?' mobile-only':'')} style={style} href={itemPath(p.item)} aria-label={p.label}><span aria-hidden="true">+</span></a>;
}
