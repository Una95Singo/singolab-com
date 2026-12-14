import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {house} from '@/lib/house/content';
import {roomPath} from '@/lib/house/model';
import {CollectionRows} from '../../views';
type Props={params:Promise<{collection:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return Object.values(house.collections).filter(c=>c.items.length>0).map(c=>({collection:c.id}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const found=house.collections[(await params).collection];return found?{title:found.title}:{};
}
export default async function CollectionPage({params}:Props){
  const c=house.collections[(await params).collection];if(!c?.items.length)notFound();
  const rooms=Object.values(house.rooms).filter(r=>r.collections.includes(c.id));
  return <article className="house-sheet"><p className="house-eyebrow">Collection</p><h1>{c.title}</h1>
    <CollectionRows collection={c}/>
    <nav className="house-return" aria-label="Return">{rooms.map(r=><a key={r.id} href={roomPath(r.id)+'#collection-'+c.id}>Back to {r.name}</a>)}<a href="/house/">Return home</a></nav>
  </article>;
}
