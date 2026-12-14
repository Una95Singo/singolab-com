import {house} from '@/lib/house/content';
import SceneStage from './SceneStage';

export default function Home() {
  const room=house.rooms.home;
  return <SceneStage first room={room} scene={house.scenes.entry}>
    <p className="house-eyebrow">A house for a body of work</p>
    <h1>Una Singo</h1>
    <p className="house-lede">{room.summary}</p>
    <div className="house-actions">
      <a className="house-button primary" href="/house/room/gallery/#collection-featured">Featured work</a>
      <a className="house-button" href="/house/explore/">Explore</a>
    </div>
  </SceneStage>;
}
