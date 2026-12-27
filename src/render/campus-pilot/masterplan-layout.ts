// Conceptual compact campus art arrangement, no measured locations or access
// map. Relative educational/recreation group composition only; not gameplay.
export type Form='brick'|'glass'|'terraces'|'hall'|'gallery'|'residential'|'insangsa'|'union'|'law'|'international'|'library'|'gym'|'music'|'engineering'|'art'|'museum'|'heritage'|'memorial'
export type District={name:string,x:number,z:number,w:number,d:number,h:number,form:Form}
export const campusDistricts:readonly District[]=[
 // Near foreground: lower academic/media grouping around the landmark plaza.
 {name:'소프트웨어 ICT관',x:-42,z:44,w:24,d:15,h:11,form:'terraces'},
 {name:'미디어센터',x:-42,z:20,w:19,d:13,h:10,form:'glass'},
 {name:'복지관',x:64,z:23,w:20,d:14,h:10,form:'gallery'},
 // One coherent beige-brick academic ribbon, to the left of the civic axis.
 {name:'사범관',x:-48,z:-5,w:22,d:13,h:12,form:'insangsa'},
 {name:'상경관',x:-47,z:-25,w:22,d:13,h:13.5,form:'insangsa'},
 {name:'인문관',x:-45,z:-45,w:22,d:13,h:14.5,form:'insangsa'},
 {name:'중재관',x:-22,z:-70,w:24,d:14,h:13,form:'law'},
 // Civic/learning group behind the signature hall.
 {name:'퇴계기념중앙도서관',x:14,z:-47,w:28,d:15,h:13,form:'library'},
 {name:'혜당관',x:11,z:-71,w:27,d:15,h:12,form:'union'},
 {name:'석주선기념박물관',x:38,z:-84,w:22,d:13,h:8,form:'museum'},
 // Opposite side: coherent terracotta/teal engineering group.
 {name:'사회과학관',x:46,z:-13,w:21,d:13,h:12,form:'engineering'},
 {name:'공학관 권역',x:48,z:-36,w:30,d:17,h:14,form:'engineering'},
 {name:'과학·실험동 권역',x:63,z:-59,w:23,d:14,h:12,form:'glass'},
 {name:'국제관',x:77,z:-81,w:21,d:14,h:14,form:'international'},
 // Arts and athletics as the broad upper zone; vivid roof silhouettes.
 {name:'체육관·공연예술센터',x:-72,z:-106,w:27,d:18,h:9,form:'gym'},
 {name:'미술관',x:-40,z:-102,w:22,d:13,h:8,form:'art'},
 {name:'단국역사관',x:-28,z:-88,w:16,d:12,h:10,form:'heritage'},
 {name:'콘서트홀',x:-14,z:-108,w:19,d:14,h:10,form:'music'},
 {name:'난파음악관',x:9,z:-107,w:20,d:14,h:11,form:'music'},
 {name:'연민기념관',x:31,z:-107,w:18,d:13,h:7.5,form:'memorial'},
 {name:'무용관',x:53,z:-110,w:15,d:11,h:14,form:'international'},
 {name:'생활관 권역',x:83,z:-116,w:27,d:15,h:17,form:'residential'}
]
export const campusAthletics={x:-74,z:-79,w:36,d:23}
export const campusGreen={x:-74,z:-47,r:9}
// Artistic ribbons across the imagined landscape; not usable routes.
export const districtPath:readonly (readonly [number,number][])[]=[
 [[-20,36],[-26,24],[-27,8],[-28,-15],[-28,-37],[-31,-54],[-41,-59],[-59,-61]],
 [[-59,-61],[-51,-72],[-52,-84],[-54,-96]],
 [[-18,-96],[-3,-96],[20,-96],[43,-99],[65,-100],[79,-103]],
 [[35,26],[48,14],[55,4],[68,-6],[72,-32],[82,-53],[92,-67],[92,-87],[95,-102]],
 [[-13,-55],[-6.2,-59],[-6.2,-79],[-12,-92],[-18,-96]],
 [[-62,-40],[-59,-53],[-50,-58]]
] as const
export function masterplanAvoid(x:number,z:number){
 const s=campusAthletics,p=campusGreen
 if(Math.abs(x-s.x)<s.w/2+2&&Math.abs(z-s.z)<s.d/2+2||Math.hypot(x-p.x,z-p.z)<p.r+2)return true
 if(campusDistricts.some(b=>Math.abs(x-b.x)<b.w/2+2&&Math.abs(z-b.z)<b.d/2+2))return true
 for(const path of districtPath)for(let i=0;i<path.length-1;i++){
  const [ax,az]=path[i]!,[bx,bz]=path[i+1]!,dx=bx-ax,dz=bz-az
  const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)))
  if(Math.hypot(x-ax-dx*t,z-az-dz*t)<3)return true
 }
 return false
}
