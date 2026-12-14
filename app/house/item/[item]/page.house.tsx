import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {house} from '@/lib/house/content';
import {roomPath} from '@/lib/house/model';
type Props={params:Promise<{item:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return Object.keys(house.items).map(item=>({item}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const found=house.items[(await params).item];return found?{title:found.title,description:found.summary}:{};
}
export default async function ItemPage({params}:Props){
  const id=(await params).item, item=house.items[id];if(!item)notFound();
  const places=Object.values(house.rooms).filter(r=>r.collections.some(c=>house.collections[c].items.includes(id)));
  return <article className="house-sheet">
    <p className="house-eyebrow">{item.kind==='article'?'From the Library':item.kind==='project'?'From the Gallery':'Planting study'}</p>
    <h1>{item.title}</h1><p className="house-lede">{item.summary}</p>
    {item.kind==='article'&&(item.date?<p><time dateTime={item.date}>{item.date}</time></p>:item.month?<p>{item.month}</p>:null)}
    {item.kind==='project'&&<dl className="house-evidence"><dt>Role</dt><dd>{item.role}</dd><dt>Stage</dt><dd>{item.stage}</dd><dt>Evidence</dt><dd>{item.evidence}</dd></dl>}
    {item.kind==='object'&&item.credit&&<p>{item.credit}</p>}
    {item.kind!=='object'&&<a className="house-button primary" href={item.url} target="_blank" rel="noopener noreferrer">
      {item.kind==='article'?'Read on Substack':'Try the study guide'} <span className="house-sr">(opens in a new tab)</span>
    </a>}
    <nav className="house-return" aria-label="Return">
      {places.map(room=><a key={room.id} href={roomPath(room.id)+'#row-'+id}>Back to {room.name}</a>)}
      <a href="/house/">Return home</a>
    </nav>
  </article>;
}
