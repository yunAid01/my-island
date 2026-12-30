import type {IslandId} from '../../../world/land/islands.ts'
import {type XY,type Tones,oak,honey,espresso,brass,ivory,tin,sides,type Tooling} from './clay.ts'

export function display(g:Tooling,id:IslandId,[dark,roof,gem,pale]:Tones){
 const {cut,beam,bar,star}=g
 const x=1.27
 // Scalloped velvet backing. The raised right-hand stand remains free for
 // the full-sized model, while the facade carries a matching silhouette.
 for(const [z,w,c] of [[.443,.594,espresso],[.511,.556,brass],[.549,.528,dark]] as const){
  cut(c,z,.077,[[x-w,.604],[x-w,1.998],[x-w*.67,2.164],[x,2.206],[x+w*.67,2.164],[x+w,1.998],[x+w,.604]])
 }
 for(const s of sides){
  const u=x+s*.411
  bar(roof,u,1.381,.599,.068,1.293,.023)
  for(let i=0;i<4;i++){
   const y=.886+.308*i
   g.gem(i%2?brass:gem,u,y,.632,.045,.072,.022)
  }
 }
 // Split ends and turned-up corners of a carved oak shop sign.
 const p=(a:number,b:number):XY=>[a+.086,b+2.665]
 const plaque:XY[]=[[-.86,-.306],[-1.144,-.236],[-1.008,-.033],[-1.144,.206],[-.806,.176],[-.498,.354],[0,.52],[.498,.354],[.806,.176],[1.144,.206],[1.008,-.033],[1.144,-.236],[.86,-.306],[.41,-.308],[0,-.458],[-.41,-.308]]
 for(const [z,s,c] of [[.529,1,espresso],[.632,.941,brass],[.69,.862,dark]] as const)
  cut(c,z,.095,plaque.map(([x,y])=>p(x*s,y*s)))
 for(const side of sides){
  for(let i=0;i<3;i++){
   const u=side*(.53+i*.121)
   star(i%2?gem:pale,...p(u,.019-.067*(i%2)),.749,i? .046:.085)
  }
  beam(brass,...p(side*.441,-.169),...p(side*.87,-.143),.742,.024)
 }
 // Hammer crossing the local blade on the sign. The cutting edge and
 // silhouette use a separate profile for each of the eight island guilds.
 beam(espresso,...p(.346,-.27),...p(-.296,.294),.76,.116,.08)
 beam(honey,...p(.337,-.248),...p(-.296,.283),.805,.072,.023)
 beam(tin,...p(-.421,.088),...p(-.198,.351),.811,.151,.089)
 beam(ivory,...p(-.446,.067),...p(-.384,.142),.811,.177,.113)
 beam(brass,...p(-.342,.185),...p(-.286,.25),.863,.179,.018)
 const blade=(a:number,b:number):XY=>p(.6*a+.805*b,.805*a-.6*b)
 const edge=(c:number,path:XY[],z=.902)=>cut(c,z,.033,path.map(([a,b])=>blade(a,b)))
 const hilt=(a:number,b:number,u:number,v:number,w:number,c:number,z=.9)=>beam(c,...blade(a,b),...blade(u,v),z,w,.033)
 const spear=['sky','deep','ice','squirrel'].includes(id)
 hilt(-.472,0,spear?.18:-.159,0,.066,oak)
 hilt(-.478,-.058,-.478,.058,.071,brass)
 if(!spear)hilt(-.198,-.193,-.198,.193,.063,brass)
 else hilt(-.179,0,.163,0,.044,pale,.933)
 switch(id){
  case 'lava':
   edge(gem,[[-.19,-.091],[.196,-.135],[.132,-.039],[.524,-.063],[.286,.093],[.019,.151],[.052,.071],[-.19,.08]])
   edge(pale,[[-.154,-.021],[.37,-.023],[.153,.034],[-.154,.034]],.947)
   break
  case 'ice':
   edge(gem,[[.05,0],[.21,-.13],[.513,0],[.21,.13]])
   edge(pale,[[.05,0],[.21,-.13],[.513,0]],.938)
   for(const s of sides)edge(0x9deaff,[[.059,0],[.26,s*.186],[.072,s*.118]],.926)
   break
  case 'sky':
   for(const s of sides)for(let j=0;j<3;j++)
    edge(pale,[[.054+j*.075,0],[.268+j*.055,s*(.202-j*.03)],[.205+j*.055,0]],.907)
   edge(gem,[[-.053,0],[.256,-.114],[.207,-.032],[.536,-.076],[.129,.102],[.161,.026]],.944)
   break
  case 'deep':
   hilt(.081,0,.482,0,.049,pale)
   for(const s of sides){
    hilt(.11,0,.197,s*.162,.051,brass)
    hilt(.191,s*.168,.391,s*.168,.049,gem)
    edge(gem,[[.333,s*.168],[.393,s*.216],[.472,s*.168],[.386,s*.116]])
   }
   g.gem(ivory,...blade(.164,0),.964,.083,.082,.058)
   break
  case 'amazon':
   edge(gem,[[-.192,-.037],[.01,-.143],[.304,-.087],[.483,0],[.21,.139],[-.066,.109],[-.176,.079]])
   hilt(-.176,0,.415,0,.027,pale,.942)
   for(const s of sides)for(let i=0;i<2;i++)edge(roof,[[i*.19,.02*s],[i*.19+.096,.213*s],[i*.19+.131,.093*s]],.953)
   break
  case 'desert':
   edge(pale,[[-.19,-.054],[.059,-.12],[.278,-.088],[.438,.027],[.526,.188],[.295,.081],[.151,.063],[-.174,.082]])
   edge(brass,[[-.17,0],[.213,-.041],[.378,.04],[.191,.008]],.938)
   star(gem,...blade(.078,.171),.927,.067)
   break
  case 'moon':
   edge(gem,[[-.187,-.083],[.31,-.066],[.48,0],[.31,.066],[-.187,.083]])
   star(pale,...blade(.199,0),.956,.164,5)
   star(pale,...blade(.349,-.155),.941,.047)
   star(ivory,...blade(-.051,.149),.941,.065)
   break
  case 'squirrel':
   edge(gem,[[.133,-.146],[.318,-.146],[.51,0],[.318,.146],[.133,.146]])
   edge(brass,[[.046,0],[.093,-.161],[.198,-.178],[.198,.178],[.093,.161]],.938)
   edge(pale,[[.224,-.093],[.354,-.077],[.426,0],[.224,0]],.944)
   for(const s of sides)g.gem(oak,...blade(.151,s*.073),.966,.026,.031,.01)
   break
 }
 g.gem(gem,...blade(spear?.034:-.185,0),.985,.069,.074,.044)
}
