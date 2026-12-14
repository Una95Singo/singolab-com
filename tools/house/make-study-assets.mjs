import {mkdirSync,writeFileSync} from 'node:fs';
// Deliberately schematic original QA plates; never source art or final photography.
mkdirSync('public/house',{recursive:true});
const colors = {
 morning:['#d9c9ad','#b29573','#afc0a5','#647656','#f3dfb7','#4a382b'],
 midday:['#e9dfc8','#b9a185','#b8c9a6','#687b5b','#fff0c5','#594538'],
 golden:['#d6a979','#a77955','#b6a77e','#69724b','#ffe2a5','#604534'],
 night:['#4c4949','#69574b','#4b5558','#344742','#dfb779','#201e25'],
};
for (const room of ['entry','library']) for (const c of ['mobile','desktop']) for (const [day,p] of Object.entries(colors)) {
 const wide = c === 'desktop';
 const [W,H] = wide ? [1600,900] : [800,640];
 const a = (n) => n * W/100;
 const b = (n) => n * H/100;
 const [stone,wood,air,leaf,light,ink] = p;
 const x = room === 'entry' ? (wide ? 57:41) : (wide ? 41:26), w = room === 'entry' ? (wide ? 40:56) : (wide ? 56:71);
 const box = (x,y,w,h,fill,inset='') => '<rect x="'+a(x)+'" y="'+b(y)+'" width="'+a(w)+'" height="'+b(h)+'" fill="'+fill+'" '+inset+'/>';
 const path = (d,fill) => '<path d="'+d.map(([x,y],i)=>(i?'L':'M')+a(x)+' '+b(y)).join(' ')+'Z" fill="'+fill+'"/>';
 const tree = [[.47,.30,14,16],[.66,.37,13,13],[.26,.34,12,11],[.7,.54,16,12],[.37,.53,17,14]];
 const canopy = tree.map(([cx,cy,rx,ry],i)=>'<ellipse cx="'+a(x+w*cx)+'" cy="'+b(10+57*cy)+'" rx="'+a(rx*(wide?1:.87))+'" ry="'+b(ry)+'" fill="'+leaf+'" opacity="'+(.7+i*.055)+'"/>').join('');
 let furniture = '';
 if (room === 'library') {
   furniture = box(3,12,x-4,59,ink)+Array.from({length:5},(_,i)=>{
     const row=18+10*i;
     return box(4,row,x-6,.55,wood)+Array.from({length:wide?17:10},(_,j)=>
        box(4+j*(x-7)/(wide?17:10),row-4+(j%3)*.55,.65,4-(j%3)*.55,j%3===0?stone:wood)).join('');
   }).join('')+box(x+1,66,w-3,12,wood)+box(x+1,65,w-3,2,stone)+Array.from({length:8},(_,i)=>box(x+2+i*(w-5)/8,68,.25,8,ink)).join('');
 } else {
   furniture=box(12,28,wide?18:22,33,ink)+box(13,29,wide?16:20,31,wood)+box(15,32,wide?12:16,25,light)+
      '<circle cx="'+a(wide?21:23)+'" cy="'+b(43)+'" r="'+b(7)+'" fill="'+stone+'"/>'+
      path([[7,70],[29,70],[37,81],[30,94],[8,91]],wood)+box(8,70,21,9,stone)+box(10,82,19,2,ink);
 }
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'"><defs>'+
 '<linearGradient id="wall" x2="100%" y2="100%"><stop stop-color="'+light+'"/><stop offset="1" stop-color="'+stone+'"/></linearGradient>'+
 '<linearGradient id="floor" x2="0" y2="100%"><stop stop-color="'+wood+'"/><stop offset="1" stop-color="'+ink+'"/></linearGradient></defs>'+
 box(0,0,100,100,'url(#wall)')+path([[0,0],[100,0],[100,7],[x,11],[0,14]],wood)+box(x,10,w,58,ink)+box(x+.7,11,w-1.4,55,air)+
 canopy+path([[x+w*.42,66],[x+w*.48,38],[x+w*.32,26],[x+w*.47,30],[x+w*.49,22],[x+w*.53,40],[x+w*.64,33],[x+w*.54,44],[x+w*.55,66]],ink)+
 box(x+w*.5,10,.4,57,ink)+box(0,69,100,31,'url(#floor)')+
 '<g opacity=".26">'+path([[x+3,69],[x+w-3,69],[94,100],[25,100]],light)+'</g>'+
 furniture+box(0,0,100,100,'none','stroke="'+ink+'" stroke-opacity=".16"')+'</svg>';
 writeFileSync('public/house/'+room+'-'+c+'-'+day+'.svg',svg);
}
