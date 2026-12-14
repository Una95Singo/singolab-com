import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {house} from '@/lib/house/content';
import {roomPath} from '@/lib/house/model';
import SceneStage from '../../SceneStage';
import MapDialog from '../../MapDialog';
import {FloorPlan,RoomCollections} from '../../views';
type Props={params:Promise<{room:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return Object.keys(house.rooms).filter(id=>id!=='home').map(room=>({room}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {room}=await params;const r=house.rooms[room];return r?{title:r.name,description:r.summary}:{};
}
export default async function RoomPage({params}:Props) {
  const id=(await params).room;const room=house.rooms[id];
  if(!room||id==='home')notFound();
  const pair=<><p className="house-eyebrow">{room.status==='study'?'Room study':'At the courtyard'}</p><h1>{room.name}</h1>
    <p className="house-lede">{room.summary}</p><div className="house-actions">
      {room.collections[0]&&<a className="house-button primary" href={'#collection-'+room.collections[0]}>{house.collections[room.collections[0]].title}</a>}
      <MapDialog><FloorPlan current={room.id} id="floor-plan-dialog"/></MapDialog>
    </div></>;
  return <>
    {room.scene?<SceneStage room={room} scene={house.scenes[room.scene]}>{pair}</SceneStage>:<div className="house-text-head">{pair}</div>}
    <RoomCollections room={room}/>
    <FloorPlan current={room.id}/>
    <nav className="house-return" aria-label="Return"><a href={roomPath('home')}>Return home</a></nav>
  </>;
}
