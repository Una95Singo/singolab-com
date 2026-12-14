import type { Article, Composition, Day, House, Scene, SceneComposition } from './model';
import feed from './substack-cache.json';
const publicWriting = feed.articles as Article[];
const scene = (id: string): Scene => {
  const make = (c: Composition): SceneComposition => {
    const ratio = c === 'mobile' ? [5,4] as const : [16,9] as const;
    const [w,h] = ratio;
    const scale = c === 'mobile' ? 160 : 100;
    const states = Object.fromEntries(['morning','midday','golden','night'].map(d => {
      const src = '/house/' + id + '-' + c + '-' + d + '.svg';
      const still = {src,width:w*scale,height:h*scale};
      return [d,{base:{variants:[still],low:still}}];
    })) as SceneComposition['states'];
    return {camera:id === 'entry' ? 'guest' : 'seat',ratio,focal:{x:.5,y:.5},fallback:'midday',states};
  };
  return {id,status:'temporary',alt:'',transition:'dissolve',compositions:{mobile:make('mobile'),desktop:make('desktop')}};
};
export const house: House = {
  rooms: {
    home:{id:'home',name:'Entrance',status:'open',plan:'entry',scene:'entry',
      summary:'I advise business leaders, build products and make music.',collections:[],placements:[],accent:{tone:'warm',level:35}},
    library:{id:'library',name:'Library',status:'open',plan:'library',scene:'library',
      summary:'Writing on AI, making things and learning in public.',collections:['writing'],accent:{tone:'linen',level:45},
      placements:[{id:'reading-seat',item:'oh-my-agent',label:'Read Oh my agent!',position:{desktop:{x:.32,y:.68},mobile:{x:.34,y:.66}}}]},
    gallery:{id:'gallery',name:'Gallery',status:'study',plan:'gallery',
      summary:'A worktable for finished projects. The room is a study; the linked work is live.',
      collections:['featured','garden-study'],placements:[],accent:{tone:'linen',level:25}},
    garden:{id:'garden',name:'Garden',status:'study',plan:'garden',
      summary:'The courtyard ties the rooms together. This first planting record is a placeholder.',
      collections:['garden-study'],placements:[],accent:{tone:'warm',level:15}},
  },
  scenes:{entry:scene('entry'),library:scene('library')},
  items:{
    ...Object.fromEntries(publicWriting.map(a=>[a.id,a])),
    'robot-to-red-light':{id:'robot-to-red-light',kind:'project',title:'Robot to Red Light',
      summary:'A New York permit-test guide for drivers trained on South African roads.',
      status:'published',stage:'Live study guide',role:'Creator',evidence:'Try the guide in a browser.',
      url:'https://drive.singolab.com/'},
    'courtyard-specimen':{id:'courtyard-specimen',kind:'object',title:'Courtyard specimen',
      summary:'A sample record for a future plant along the garden path. Species and photograph are not selected.',
      status:'preview',credit:'No photograph or species claim in this fixture.'}
  },
  collections:{
    writing:{id:'writing',title:'Writing',items:publicWriting.map(a=>a.id)},
    featured:{id:'featured',title:'Featured work',items:['robot-to-red-light']},
    'garden-study':{id:'garden-study',title:'Planting study',items:['courtyard-specimen']},
  },
  links:[
    {from:'home',to:'gallery',label:'Worktable'},
    {from:'home',to:'garden',label:'Courtyard door'},
    {from:'gallery',to:'library',label:'Stairs to the Library'},
    {from:'garden',to:'library',label:'Courtyard view'},
  ],
};
