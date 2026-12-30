import * as T from 'three'
import type {Region} from '../../world/land/terrain.ts'

// Each station describes height, half-width, spine and breast in hundredths.
// The rear and front are independent so the centreline can bend.
type Station=readonly [number,number,number,number]
const profiles={
 meteor:[[-100,53,-57,29],[-74,76,-98,67],[-32,100,-78,88],[16,86,-97,100],[42,97,-72,94],[71,44,-68,64],[100,33,-22,39]],
 moth:[[-100,24,-93,-51],[-61,54,-89,34],[-35,69,-74,88],[3,98,-91,100],[49,88,-68,93],[81,72,-32,71],[100,49,5,57]],
 burr:[[-100,22,-37,34],[-60,73,-83,76],[-29,98,-98,92],[9,100,-92,100],[57,78,-76,88],[86,41,-45,53],[100,14,-20,23]],
 coal:[[-100,66,-67,58],[-78,94,-96,87],[-22,80,-86,97],[15,100,-98,100],[52,91,-93,89],[71,52,-51,68],[100,45,-38,56]],
 thunder:[[-100,16,-41,32],[-48,49,-75,87],[-7,78,-96,99],[28,100,-83,100],[55,91,-67,82],[82,61,-36,62],[100,19,-12,33]],
 frost:[[-100,36,-51,36],[-68,59,-86,62],[-30,95,-91,93],[5,100,-98,100],[44,76,-92,98],[78,65,-71,58],[100,41,-56,30]],
 moss:[[-100,71,-74,64],[-81,100,-90,83],[-46,84,-100,95],[8,77,-92,100],[37,61,-80,96],[69,84,-65,70],[100,60,-43,51]],
 puffer:[[-100,30,-29,21],[-70,75,-62,69],[-39,97,-85,94],[5,100,-100,100],[49,91,-83,92],[71,61,-52,64],[100,16,-23,26]],
 dune:[[-100,51,-51,17],[-72,80,-94,62],[-32,67,-99,86],[8,93,-78,100],[35,100,-59,96],[78,58,-43,76],[100,23,-19,48]],
 nut:[[-100,13,-21,12],[-84,41,-53,39],[-50,79,-75,83],[12,96,-96,100],[57,100,-99,96],[75,88,-92,83],[100,46,-43,45]],
 finch:[[-100,29,-41,12],[-49,71,-93,81],[-12,98,-89,100],[27,100,-63,99],[55,70,-36,85],[82,56,-22,69],[100,26,1,49]],
 bat:[[-100,18,-73,-31],[-63,44,-94,44],[-22,72,-99,94],[17,100,-79,100],[48,79,-53,88],[84,65,-39,77],[100,31,-5,53]],
 ray:[[-100,12,-46,77],[-58,47,-84,94],[-11,87,-100,98],[26,100,-89,100],[57,64,-58,95],[83,38,-37,78],[100,14,-17,57]],
 owl:[[-100,26,-78,14],[-66,52,-97,56],[-29,78,-93,91],[12,97,-82,100],[54,100,-78,98],[79,83,-70,82],[100,51,-51,55]],
 wasp:[[-100,22,-23,38],[-57,58,-47,86],[-24,100,-77,98],[17,93,-85,100],[53,82,-74,91],[88,44,-41,62],[100,12,-12,42]],
 horse:[[-100,19,-77,-39],[-61,46,-93,48],[-36,85,-86,92],[16,100,-70,100],[46,64,-41,84],[79,47,-11,76],[100,42,8,71]],
 glass:[[-100,14,-84,-31],[-70,31,-100,17],[-32,60,-98,82],[18,100,-82,100],[45,97,-54,94],[78,51,-34,67],[100,26,-16,37]],
 maple:[[-100,31,-55,10],[-73,63,-95,61],[-24,71,-99,91],[16,96,-85,100],[46,100,-79,95],[72,61,-52,83],[100,34,-36,48]],
 hare:[[-100,47,-66,39],[-80,81,-93,56],[-45,100,-100,73],[-5,91,-89,88],[34,68,-60,100],[70,54,-24,89],[100,32,9,69]],
 haunch:[[-100,59,-74,44],[-70,89,-93,85],[-23,100,-100,99],[17,92,-95,93],[60,75,-69,61],[88,48,-48,22],[100,17,-29,-4]],
 lop:[[-100,38,-45,24],[-59,68,-41,69],[9,100,-46,95],[48,91,-76,53],[76,64,-91,8],[91,39,-100,-26],[100,14,-93,-63]]
} as const satisfies Record<string,readonly Station[]>
export type Anatomy=keyof typeof profiles
export const groundForms={moon:'meteor',home:'burr',lava:'coal',sky:'thunder',ice:'frost',amazon:'moss',deep:'puffer',desert:'dune',squirrel:'nut'} as const satisfies Record<Region,Anatomy>
export const airForms={moon:'moth',home:'finch',lava:'bat',sky:'ray',ice:'owl',amazon:'wasp',deep:'horse',desert:'glass',squirrel:'maple'} as const satisfies Record<Region,Anatomy>
const cache=new Map<Anatomy,T.BufferGeometry>()
const section=[[1,.47],[.91,.77],[.66,.94],[.31,.998],[0,1],[-.31,.998],[-.66,.94],[-.91,.77],[-1,.47],[-.94,.27],[-.68,.11],[-.33,.025],[0,0],[.33,.025],[.68,.11],[.94,.27]] as const
export function anatomy(kind:Anatomy){
 const old=cache.get(kind)
 if(old)return old
 const verts:number[]=[],triangles:number[]=[],n=section.length
 for(const [height,width,back,front] of profiles[kind]){
  const offset=verts.length/3
  section.forEach(([x,t],j)=>{
   verts.push(x*width/100,height/100,(back+(front-back)*t)/100)
   const i=offset+j,k=offset+(j+1)%n
   if(offset)triangles.push(i-n,i,k-n,k-n,i,k)
  })
 }
 const end=verts.length/3-n
 for(let i=1;i<n-1;i++)triangles.push(0,i,i+1,end,end+i+1,end+i)
 const g=new T.BufferGeometry()
 g.name=kind
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 g.setIndex(triangles)
 g.computeVertexNormals()
 cache.set(kind,g)
 return g
}
export function isAnatomy(name:string):name is Anatomy{
 return Object.hasOwn(profiles,name)
}
