export const DAY = ['morning', 'midday', 'golden', 'night'] as const;
export type Day = typeof DAY[number];
export type Composition = 'mobile' | 'desktop';
export type RoomId = string;
export type ItemId = string;
export type XY = { x: number; y: number }; // Normalized to composition, not viewport.
export type Crop = { src: string; width: number; height: number };
export type ResponsiveStill = {
  variants: readonly [Crop, ...Crop[]]; // Same aspect ratio; ordered by width.
  low: Crop;
};
export type SceneImage = {
  base: ResponsiveStill;
  foreground?: Crop;
  depthMap?: string;
  lightingMask?: string;
  ambient?: { webm: string; mp4?: string; poster: Crop };
};
export type SceneComposition = {
  camera: 'guest' | 'seat' | 'object';
  ratio: readonly [number, number];
  focal: XY;
  fallback: Day;
  states: Partial<Record<Day, SceneImage>>;
};
export type Scene = {
  id: string;
  status: 'temporary' | 'cleared';
  alt: string;
  compositions: Record<Composition, SceneComposition>;
  model?: { src: string; poster: Crop; label: string };
  transition: 'cut' | 'dissolve';
};
export type Media = { kind: 'image' | 'audio' | 'video' | 'model'; src: string; alt: string; credit: string };
type Entry = {
  id: ItemId; title: string; summary: string; media?: readonly Media[];
  status: 'published' | 'preview';
};
export type Article = Entry & { kind: 'article'; source: 'substack'; url: string; date?: string; month?:string };
export type Project = Entry & {
  kind: 'project'; url: string; role: string; stage: string; evidence: string;
};
export type ObjectEntry = Entry & { kind: 'object'; material?: string; credit?: string };
export type Item = Article | Project | ObjectEntry;
export type Placement = {
  id: string;
  item: ItemId;
  label: string;
  position: Partial<Record<Composition, XY>>;
};
export type Collection = { id: string; title: string; items: readonly ItemId[] };
export type Room = {
  id: RoomId; name: string; summary: string; status: 'open' | 'study'; plan: string;
  scene?: string;
  collections: readonly string[];
  placements: readonly Placement[];
  accent: { tone: 'linen' | 'warm' | 'violet'; level: number };
};
export type Link = { from: RoomId; to: RoomId; label: string };
export type House = {
  rooms: Readonly<Record<RoomId, Room>>;
  scenes: Readonly<Record<string, Scene>>;
  items: Readonly<Record<ItemId, Item>>;
  collections: Readonly<Record<string, Collection>>;
  links: readonly Link[];
};
export const roomPath = (id: string) => id === 'home' ? '/house/' : '/house/room/' + id + '/';
export const collectionPath = (id:string) => '/house/collection/' + id + '/';
export const itemPath = (id: string) => '/house/item/' + id + '/';
export function sceneState(comp: SceneComposition, day: Day): SceneImage | undefined {
  return comp.states[day] ?? comp.states[comp.fallback] ?? Object.values(comp.states)[0];
}
export function neighbors(house: House, id: RoomId): Room[] {
  return house.links.flatMap(({from,to}) => from === id ? [house.rooms[to]] : to === id ? [house.rooms[from]] : []);
}
export function validateHouse(h: House): string[] {
  const errors: string[] = [];
  const safeId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const within = ({x,y}: XY) => [x,y].every(v => Number.isFinite(v) && v >= 0 && v <= 1);
  const local = (s: string) => /^\/house\/(?:[a-z0-9-]+\/)*[a-z0-9.-]+$/i.test(s) && !s.includes('..');
  const pairs = new Set<string>();
  for (const key of ['rooms','items','scenes','collections'] as const) {
    for (const [id,value] of Object.entries(h[key])) {
      if (!safeId.test(id) || value.id !== id) errors.push('Bad ' + key + ' id: ' + id);
    }
  }
  if (h.rooms.home?.status !== 'open') errors.push('Open entrance required');
  for (const room of Object.values(h.rooms)) {
    if (room.scene && !h.scenes[room.scene]) errors.push('Missing scene: ' + room.scene);
    for (const id of room.collections) if (!h.collections[id]) errors.push('Missing collection: ' + id);
    const seen = new Set<string>();
    for (const p of room.placements) {
      if (!safeId.test(p.id) || seen.has(p.id) || !h.items[p.item] || !p.label.trim() ||
        Object.values(p.position).some(x => !within(x))) errors.push('Invalid placement: ' + p.id);
      seen.add(p.id);
    }
  }
  for (const c of Object.values(h.collections)) {
    if (new Set(c.items).size !== c.items.length) errors.push('Duplicate collection items: ' + c.id);
    for (const id of c.items) if (!h.items[id]) errors.push('Missing item: ' + id);
  }
  for (const [id, item] of Object.entries(h.items)) {
    if (item.kind !== 'object') {
      try {
        const url = new URL(item.url);
        if (url.protocol !== 'https:' || url.username || url.password ||
          (item.kind === 'article' && url.hostname !== 'usingo.substack.com')) errors.push('Unsafe link: ' + id);
      } catch { errors.push('Unsafe link: ' + id); }
    }
  }
  for (const s of Object.values(h.scenes)) {
    for (const c of Object.values(s.compositions)) {
      const [w,h] = c.ratio;
      if (!within(c.focal) || !c.states[c.fallback] || w <= 0 || h <= 0) errors.push('Invalid composition: ' + s.id);
      for (const state of Object.values(c.states)) {
        const {variants,low} = state.base;
        if (variants.some((v,i) => i > 0 && variants[i-1].width >= v.width)) errors.push('Unordered variants: ' + s.id);
        for (const v of [...variants,low,...(state.foreground ? [state.foreground] : []),...(state.ambient ? [state.ambient.poster] : [])]) {
          if (!local(v.src) || v.width <= 0 || v.height <= 0 || Math.abs(v.width / v.height - w / h) > .015) errors.push('Invalid image: ' + v.src);
        }
        for (const res of [state.depthMap,state.lightingMask,state.ambient?.webm,state.ambient?.mp4]) {
          if (res && !local(res)) errors.push('Invalid layer: ' + res);
        }
      }
    }
    if (s.model && (!local(s.model.src) || !local(s.model.poster.src) || !/\.gl(b|tf)$/.test(s.model.src))) errors.push('Invalid model: '+s.id);
  }
  for (const e of h.links) {
    const key = [e.from,e.to].sort().join(':');
    if (!h.rooms[e.from] || !h.rooms[e.to] || e.from === e.to || pairs.has(key)) errors.push('Invalid connection: ' + key);
    pairs.add(key);
  }
  const reachable = new Set(['home']);
  for (let i=0; i < Object.keys(h.rooms).length; i++) for (const e of h.links) {
    if (reachable.has(e.from) || reachable.has(e.to)) {reachable.add(e.from);reachable.add(e.to);}
  }
  for (const id of Object.keys(h.rooms)) if (!reachable.has(id)) errors.push('Unreachable room: ' + id);
  return errors;
}
