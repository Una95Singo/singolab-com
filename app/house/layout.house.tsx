import type { Metadata } from 'next';
import {notFound} from 'next/navigation';
import './house.css';

export const metadata: Metadata = {
  title:{default:'Singolab House',template:'%s · Singolab House'},
  description:'An engineering preview of the Singolab house.',
  robots:{index:false,follow:false},
  alternates:{canonical:null},
};

export default function HouseLayout({children}:{children:React.ReactNode}) {
  if (process.env.SINGOLAB_HOUSE_PREVIEW !== '1') notFound();
  return <div className="house-shell">
    <a className="house-skip" href="#house-main">Skip to content</a>
    <header className="house-head">
      <div className="house-width house-mast">
        <a href="/house/" className="house-mark" aria-label="Singolab house home">singolab<span>.</span></a>
        <nav aria-label="House"><a href="/house/explore/">Room directory</a><a href="/house/explore/#floor-plan">Floor plan</a></nav>
      </div>
    </header>
    <main id="house-main" tabIndex={-1} className="house-width">{children}</main>
    <footer className="house-width house-footer"><span>Engineering preview. Temporary imagery.</span><a href="https://singolab.com/">Current Singolab site</a></footer>
  </div>;
}
