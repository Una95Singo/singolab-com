export function MediaLayer({asset}:{asset:{webm:string;mp4?:string;poster:{src:string}}}) {
  return <video className="house-ambient" muted loop playsInline autoPlay preload="none" poster={asset.poster.src} aria-hidden="true">
    <source src={asset.webm} type="video/webm"/>{asset.mp4&&<source src={asset.mp4} type="video/mp4"/>}
  </video>;
}
