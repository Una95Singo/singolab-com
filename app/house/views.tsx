import {house} from '@/lib/house/content';
import {itemPath,neighbors,roomPath,collectionPath,type Collection,type Room,type RoomId} from '@/lib/house/model';

export function FloorPlan({current,id="floor-plan"}:{current:RoomId;id?:string}) {
  const known=Object.values(house.rooms);
  const here=house.rooms[current];
  return <section className="house-plan-block" id={id} aria-labelledby={id+"-title"}>
    <div className="house-plan-title"><div><p className="house-eyebrow">The courtyard</p><h2 id={id+"-title"}>Floor plan</h2></div><p>North <span aria-hidden="true">↑</span></p></div>
    <p>Choose a room. The drawing shows connections, not measured dimensions.</p>
    <div className="house-plan">
      <div className="house-wing" style={{gridArea:'lab'}}>West wing<br/><small>Not in this preview</small></div>
      <div className="house-wing" style={{gridArea:'record'}}>Record Room<br/><small>Not in this preview</small></div>
      {known.map(room=><a key={room.id} className={'house-room-cell'+(room.status==='study'?' study':'')}
        style={{gridArea:room.plan}} href={roomPath(room.id)} aria-current={current===room.id?'location':undefined}>
        <span>{room.name}</span>
        {current===room.id ? <small className="house-you">You are here</small> : room.status==='study'?<small>Room study</small>:null}
      </a>)}
    </div>
    {here&&<p className="house-connected"><strong>Connected to {here.name}:</strong>{' '}
      {neighbors(house,here.id).map((r,i)=><span key={r.id}>{i?', ':''}<a href={roomPath(r.id)}>{r.name}</a></span>)}.</p>}
  </section>;
}

export function RoomDirectory() {
  return <section className="house-index" aria-labelledby="directory">
    <h2 id="directory">Rooms</h2>
    <ul className="house-rows">{Object.values(house.rooms).filter(r=>r.id!=='home').map(r=>
      <li key={r.id}><a href={roomPath(r.id)}><span>{r.name}</span><small>{r.status==='study'?'Room study':'Open'}</small></a></li>
    )}</ul>
  </section>;
}

export function CollectionRows({collection}:{collection:Collection}) {
  return <ul className="house-rows">{collection.items.map(id=>{
    const item=house.items[id];
    return <li key={id}><a id={'row-'+id} href={itemPath(id)}><span>{item.title}</span><small>{item.kind==='article'?'Substack':item.status==='preview'?'Sample record':item.kind==='project'?item.stage:'Object'}</small></a></li>;
  })}</ul>;
}
export function RoomCollections({room}:{room:Room}) {
  return <div className="house-room-content">
    {room.collections.map(cid=>{
      const collection=house.collections[cid];
      if(!collection.items.length)return null;
      return <section key={cid} aria-labelledby={'collection-'+cid} className="house-index">
        <h2 id={'collection-'+cid}>{collection.title}</h2>
        <CollectionRows collection={collection}/>
        <p className="house-collection-link"><a href={collectionPath(cid)}>Link to {collection.title.toLowerCase()}</a></p>
      </section>;
    })}
  </div>;
}
