import type {Metadata} from 'next';
import {FloorPlan,RoomDirectory} from '../views';
export const metadata:Metadata={title:'Explore'};
export default function Explore() {
  return <>
    <p className="house-eyebrow">Singolab house</p><h1>Explore</h1>
    <p className="house-lede">Start with the Library or see how the rooms connect around the garden.</p>
    <div className="house-explore"><FloorPlan current="home"/><RoomDirectory/></div>
  </>;
}
