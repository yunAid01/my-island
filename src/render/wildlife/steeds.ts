import type {Group} from 'three'
import {batch,group} from '../pets/toys.ts'
import {cut,badge,panel,wing,sides,cream,gold,ink,type Motion} from '../vehicles/transport.ts'
import type {Region} from '../../world/land/terrain.ts'

// Hips, knees and feet pivot independently below the rigid saddle frame.
// Each resting foot has the same lowest point on the boarding platform.
function leg(root:Group,s:number,x:number,bird:boolean,dragon:boolean,coat:number,pale:number,dark:number,animate:Motion[]){
 const thigh=group(root,x,-.51,s*.55)
 const knee=group(thigh,-.072,-.284,0)
 const foot=group(knee,.075,-.36,0)
 foot.name='mount-foot'
 cut(thigh,coat,[[-.286,.071],[-.106,.164],[.19,.113],[.241,-.09],[.11,-.312],[-.118,-.437],[-.299,-.246]],.371,.058)
 cut(knee,bird?gold:dark,[[-.132,.059],[.108,.111],[.163,-.281],[.127,-.395],[-.058,-.374],[-.139,-.121]],.214,.025)
 if(bird){
  cut(foot,gold,[[-.168,.042],[.173,.044],[.258,-.074],[-.093,-.119],[-.22,-.043]],.235,.022)
  for(const z of [-.071,.071])
   cut(foot,dark,[[.066,-.039],[.237,-.036],[.319,-.14],[.171,-.104],[.071,-.114]],.076,.012,0,0,z)
 }else{
  cut(foot,pale,[[-.176,.059],[.126,.102],[.29,-.018],[.263,-.112],[-.111,-.119],[-.205,-.045]],.292,.027)
  if(dragon)for(const z of [-.096,0,.096])
   cut(foot,cream,[[.174,.036],[.293,-.014],[.349,-.113],[.18,-.089]],.067,.012,0,0,z)
  else cut(foot,dark,[[-.119,-.088],[.264,-.082],[.204,-.149],[-.098,-.149]],.269,.008)
 }
 batch(foot)
 const rate=bird?6.15:dragon?4.96:2.13
 animate.push(t=>{
  const wing=t*rate-.61+(x>0?.42:0)
  const tuck=root.userData.berthed?0:(bird?.83:dragon?.68:.54)+.09*Math.sin(wing)
  thigh.position.y=-.51+.245*tuck
  thigh.rotation.z=-.78*tuck
  knee.rotation.z=.99*tuck
  foot.rotation.z=-(bird?.64:dragon?.43:.29)*tuck
 })
}

export function creature(root:Group,body:Group,id:Region,animate:Motion[]){
 const bird=id==='ice',dragon=id==='lava'
 const coat=bird?0x49bdec:dragon?0xe55c39:0xbd6e3b
 const pale=bird?0xdffbff:dragon?0xffc267:cream
 const dark=bird?0x266ba0:dragon?0x952e42:0x713e2b
 // Broad, level withers hold both saddles. The throat rises ahead of the grips.
 cut(body,coat,[[-1.96,-.41],[-1.51,.091],[-.89,.217],[.96,.217],[1.42,.159],[1.91,.589],[2.31,.17],[2.01,-.62],[1.19,-1.02],[-.57,-1.076],[-1.41,-.87]],1.324,.119)
 cut(body,pale,[[-1.28,-.81],[.68,-.794],[1.44,-.51],[1.94,-.21],[1.79,-.65],[1.02,-1.128],[-.414,-1.15]],1.361,.066)
 for(const s of sides){
  for(const x of [-1.09,.78]){
   cut(body,dark,[[x-.137,.207],[x+.092,.214],[x+.173,-.26],[x+.068,-.745],[x-.124,-.726],[x-.045,-.33]],.075,.014,0,0,s*.676)
   badge(body,gold,x,-.096,s*.722,.111,.125)
  }
  leg(root,s,bird?-.47:-1.17,bird,dragon,coat,pale,dark,animate)
  if(!bird)leg(root,s,1.18,bird,dragon,coat,pale,dark,animate)
  wing(root,id,s,animate)
 }
 const head=group(root,1.843,.127,0)
 head.name='mount-head'
 const eyes=group(root,0,0,0)
 cut(head,coat,[[-.203,.259],[-.073,.577],[.355,.901],[.871,.824],[1.168,.528],[1.237,.08],[.781,-.257],[.035,-.279],[-.177,-.064]],1.235,.113)
 for(const s of sides){
  const z=s*.621
  cut(head,pale,[[.02,-.198],[.27,.166],[.663,.103],[1.074,.296],[1.201,.114],[.829,-.192],[.406,-.329]],.081,.023,0,0,z)
  cut(eyes,ink,[[-.098,.105],[.067,.139],[.107,.028],[.054,-.118],[-.06,-.107],[-.107,-.021]],.044,.012,0,0,z)
  badge(eyes,cream,.036,.063,z+s*.028,.041,.048)
  cut(head,dark,[[.984,.626],[.758,.661],[.441,.794],[.572,.643],[.805,.566]],.056,.011,0,0,z)
  for(let i=0;i<2;i++)badge(head,0xff9b76,.477+i*.107,.222,z+s*.012,.046,.06)
 }
 if(bird){
  cut(head,gold,[[1.036,.357],[1.43,.309],[1.721,.135],[1.602,-.045],[1.518,.068],[1.037,.027]],.632,.034)
  cut(head,0xe9743c,[[1.064,.023],[1.504,.064],[1.249,-.144],[1.081,-.115]],.531,.026)
  for(let i=-1;i<=1;i++){
   const tuft=cut(head,i?pale:dark,[[.112,.699],[.573,.826],[.225,1.203],[-.288,1.352],[-.119,1.095]],.193,.023,0,0,.272*i)
   tuft.rotation.x=i*.132
  }
 }else if(dragon){
  cut(head,pale,[[.87,.322],[1.505,.403],[1.691,.263],[1.578,-.054],[1.143,-.139],[.88,-.088]],.981,.072)
  for(const s of sides){
   cut(head,cream,[[.034,.734],[.384,.768],[.228,1.021],[.063,1.393],[-.121,1.199],[-.095,.984]],.204,.034,0,0,s*.397)
   cut(head,dark,[[.212,.27],[-.328,.374],[-.182,.117],[-.309,-.093],[.064,-.046]],.188,.027,0,0,s*.592)
   badge(head,ink,1.406,.243,s*.495,.082,.051)
   cut(head,cream,[[1.136,.054],[1.29,.031],[1.19,-.137]],.057,.012,0,0,s*.49)
  }
 }else{
  cut(head,pale,[[.913,.303],[1.364,.311],[1.522,.11],[1.271,-.071],[.939,-.114]],.8,.047)
  cut(head,ink,[[1.386,.303],[1.583,.267],[1.492,.127],[1.357,.181]],.289,.024)
  for(const s of sides){
   cut(head,coat,[[.055,.666],[.102,1.237],[.341,1.336],[.529,1.022],[.48,.761]],.223,.05,0,0,s*.474)
   cut(head,0xffae85,[[.113,.773],[.192,1.169],[.321,1.213],[.432,1.018],[.397,.814]],.066,.02,0,0,s*.584)
  }
 }
 const tail=group(root,-1.596,-.368,0)
 tail.name='mount-tail'
 if(bird){
  for(let i=-2;i<=2;i++){
   const feather=group(tail,0,-.046*Math.abs(i),i*.08)
   const length=2.131-.27*Math.abs(i)
   feather.rotation.y=.22*i
   panel(feather,i%2?pale:coat,[[.214,-.155],[.224,.15],[-.635,.226],[-length,.004],[-.707,-.171]],.107,0)
   panel(feather,dark,[[-.577,-.056],[-.51,.052],[-length+.123,0]],.028,.053)
   batch(feather)
   animate.push(t=>{
    const flex=root.userData.berthed?0:Math.sin(t*6.15-1.28-.33*Math.abs(i))
    feather.rotation.z=.108*flex
    feather.rotation.y=i*(.22+.036*flex)
   })
  }
 }else if(dragon){
  cut(tail,coat,[[.246,.243],[-.304,.174],[-.99,-.078],[-1.647,.122],[-1.343,-.237],[-.875,-.332],[-.208,-.197],[.238,-.181]],.396,.062)
  for(let i=0;i<3;i++)cut(tail,dark,[[0,0],[-.198,.268],[-.342,-.129]],.127,.015,-.07-i*.287,.163-i*.101)
  batch(tail)
  const flame=group(tail,-1.445,-.058,0)
  cut(flame,gold,[[.147,-.033],[-.135,.366],[-.274,.27],[-.656,.61],[-.578,.164],[-.767,.248],[-.495,-.097],[-.207,-.176]],.247,.035)
  for(const s of sides)
   cut(flame,0xfff0a2,[[.025,.007],[-.149,.242],[-.227,.128],[-.418,.262],[-.367,-.016],[-.124,-.077]],.034,.009,0,0,.124*s)
  batch(flame)
  animate.push(t=>{
   flame.rotation.z=root.userData.berthed?0:.22*Math.sin(4.96*t-1.86)+.071*Math.sin(11.6*t)
   flame.rotation.y=root.userData.berthed?0:.14*Math.sin(t*3.3-1.2)
  })
 }else{
  cut(tail,coat,[[.13,-.279],[-.932,-.287],[-1.639,.329],[-1.882,1.245],[-1.651,1.919],[-1.047,2.178],[-.631,1.991],[-.459,1.486],[-1.129,1.586],[-.836,.643],[.122,.212]],.803,.104)
  for(const s of sides)cut(tail,pale,[[-.366,.065],[-1.324,.429],[-1.655,1.259],[-1.271,1.996],[-.708,1.766],[-1.276,1.736],[-1.325,.996],[-.928,.395]],.072,.027,0,0,s*.4)
 }
 if(!bird&&!dragon)batch(tail)
 batch(head);batch(eyes)
 head.add(eyes);eyes.position.set(.805,.423,0)
 animate.push(t=>{
  const wing=t*(bird?6.15:dragon?4.96:2.13)
  const perch=!!root.userData.berthed
  const bank=perch?0:Math.sin(root.rotation.z)
  const blink=Math.max(0,1-Math.abs((t+.21)%4.3-.21)/.105)
  head.rotation.z=perch?.015:(bird?.059:dragon?.039:.085)*Math.sin(wing-.61)-.31*bank
  head.rotation.y=perch?0:(dragon?.067:.097)*Math.sin(wing*.5-.44)
  eyes.scale.y=1-.915*blink
  tail.rotation.y=perch?0:(bird?.087:dragon?.219:.141)*Math.sin(wing*.5-1.11)
  tail.rotation.z=perch?0:(bird?.073:dragon?.109:.137)*Math.sin(wing-1.16)+.29*bank
 })
}
