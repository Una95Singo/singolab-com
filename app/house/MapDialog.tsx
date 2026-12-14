'use client';
import {useRef,type MouseEvent} from 'react';
export default function MapDialog({children}:{children:React.ReactNode}) {
  const dlg=useRef<HTMLDialogElement>(null);
  const trigger=useRef<HTMLAnchorElement>(null);
  function open(e:MouseEvent<HTMLAnchorElement>){
    if(!dlg.current?.showModal||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();dlg.current.showModal();
  }
  return <>
    <a ref={trigger} className="house-button" href="#floor-plan" onClick={open}>Floor plan</a>
    <dialog ref={dlg} className="house-map-dialog" aria-label="Floor plan" onClose={()=>trigger.current?.focus()}>
      <form method="dialog"><button className="house-button">Close map</button></form>
      {children}
    </dialog>
  </>;
}
