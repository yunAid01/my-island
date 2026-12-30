import * as T from 'three'
import type {IslandId} from '../../world/land/islands.ts'

type Pt=[number,number,number]
type XY=[number,number]
type Tones=[number,number,number,number]
// Shingle shadow, glaze, cut gem, highlights.
const hues:Record<IslandId,Tones>={
 lava:[0x862f35,0xe24b31,0xff6a31,0xffd969],
 ice:[0x30598b,0x4fa9cc,0x84eeff,0xf3ffff],
 sky:[0x286d9d,0x43cfc7,0xffc531,0xfff8d8],
 deep:[0x334074,0x6357a8,0x39e2d1,0xffdec2],
 amazon:[0x13544c,0x388956,0x93db3a,0xffee94],
 desert:[0xb35332,0xe18b36,0x42e4c5,0xffe586],
 moon:[0x3f3374,0x8567c9,0xebbaff,0xffed9a],
 squirrel:[0x91492b,0xd77927,0xf6ab2c,0xffef92]
}
const oak=0x955033,honey=0xcc7740,espresso=0x533337,brass=0xffb545,ivory=0xffefbe
const coal=0x302638,iron=0x514758,tin=0x8c95ac
const sides=[-1,1],{sin,cos,PI}=Math

// Bake the static joinery, roof tiles and sign into a single vertex-painted
// mesh. Moving parts use the same tools in their own pivot coordinates.
function mould(){
 const xyz:number[]=[],rgb:number[]=[],dye=new T.Color()
 function tri(c:number,a:Pt,b:Pt,d:Pt,light=1){
  xyz.push(...a,...b,...d)
  dye.setHex(c).multiplyScalar(light)
  for(let i=0;i<3;i++)rgb.push(dye.r,dye.g,dye.b)
 }
 function quad(c:number,a:Pt,b:Pt,d:Pt,e:Pt,gain=1){
  tri(c,a,b,d,gain);tri(c,a,d,e,gain)
 }
 function cut(c:number,z:number,d:number,path:XY[]){
  const cap=T.ShapeUtils.triangulateShape(path.map(p=>new T.Vector2(...p)),[])
  const face=(i:number,k:number):Pt=>[...path[i%path.length]!,z+k*d/2]
  for(const [a,b,f] of cap)for(const s of sides)tri(c,face(a!,s),face(b!,s),face(f!,s),s>0?1:.74)
  for(let i=0;i<path.length;i++)quad(c,face(i,1),face(i+1,1),face(i+1,-1),face(i,-1),.78)
 }
 function bar(c:number,x:number,y:number,z:number,w:number,h:number,d:number,a=0,b=0){
  const corner=(i:number,j:number,k:number):Pt=>{
   const u=i*w/2,v=j*h/2,f=k*d/2
   const t=v*cos(a)+u*sin(a)
   return [x+u*cos(a)-v*sin(a),y+t*cos(b)-f*sin(b),z+t*sin(b)+f*cos(b)]
  }
  for(const s of sides){
   quad(c,corner(s,1,-1),corner(s,1,1),corner(s,-1,1),corner(s,-1,-1),.84)
   quad(c,corner(-1,s,1),corner(1,s,1),corner(1,s,-1),corner(-1,s,-1),s>0?1.14:.56)
   quad(c,corner(-1,1,s),corner(1,1,s),corner(1,-1,s),corner(-1,-1,s))
  }
 }
 function beam(c:number,x:number,y:number,u:number,v:number,z:number,w:number,d=w){
  bar(c,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y),w,d,Math.atan2(v-y,u-x))
 }
 function turn(c:number,x:number,y:number,z:number,r:number,h:number,top:number,n=8,tilt=0){
  const p=(i:number,k:number):Pt=>{
   const angle=(i+.5)*2*PI/n,f=k?top:r
   return [x+f*cos(angle)+k*tilt,y+k*h,z+f*sin(angle)]
  }
  for(let i=0;i<n;i++){
   const a=p(i,0),b=p(i+1,0),l=p(i,1),m=p(i+1,1)
   tri(c,a,b,l,.86+.12*(i%2))
   if(top){
    tri(c,b,l,m,.86+.12*(i%2))
    tri(c,l,m,[x+tilt,y+h,z],1.07)
   }
  }
 }
 function gem(c:number,x:number,y:number,z:number,w:number,h:number,d:number){
  const a:Pt=[x,y,z+d],b:Pt=[x,y,z-d]
  for(const s of sides)for(const j of sides){
   tri(c,a,[x+s*w,y,z],[x,y+j*h,z],1+.17*j-.12*s)
   tri(c,b,[x+s*w,y,z],[x,y+j*h,z],.76)
  }
 }
 function star(c:number,x:number,y:number,z:number,r:number,n=4){
  const p=(i:number):Pt=>{
   const q=i%2?.42*r:r
   return [x+q*sin(i*PI/n),y+q*cos(i*PI/n),z]
  }
  for(let i=0;i<2*n;i++)tri(c,p(i),p(i+1),[x,y,z+.34*r],i%2?.71:1.25)
 }
 function cast(mat:T.Material,name:string){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.computeVertexNormals()
  const piece=new T.Mesh(g,mat)
  piece.name=name
  piece.castShadow=true;piece.receiveShadow=true
  return piece
 }
 return {bar,cut,quad,tri,gem,turn,beam,star,cast}
}
type Tooling=ReturnType<typeof mould>

function cabin(g:Tooling,[dark,roof,gem,pale]:Tones){
 const {bar,beam,gem:stud}=g
 bar(espresso,0,2.574,-1.084,3.68,.337,.124)
 // Raised planked porch, lap siding and two pegged trestle frames.
 bar(espresso,0,.07,0,3.98,.13,2.44)
 for(let i=-8;i<=8;i++)bar(i%2?honey:0xb0623c,i*.231,.155,0,.224,.056,2.43)
 for(let i=0;i<8;i++)bar(i%2?oak:0x82422e,0,.317+i*.294,-1.09,3.7,.287,.124)
 for(const s of sides){
  for(const z of [-1,.35]){
   const x=s*1.814
   bar(espresso,x,1.35,z,.209,2.36,.21)
   bar(honey,x,1.38,z+.109,.133,2.21,.02)
   for(const y of [.34,.54,2.14]){
    bar(iron,x,y,z,.239,.121,.25)
    stud(brass,x,y,z+.133,.05,.05,.034)
   }
   beam(oak,x,1.75,x-.526*s,2.344,z,.13,.14)
  }
  for(let j=0;j<4;j++)bar(oak,s*1.776,.329+j*.233,-.365,.12,.22,1.38)
  for(const y of [1.17,2.01])bar(espresso,s*1.765,y,-.36,.18,.101,1.41)
  for(const z of [-.71,-.39,-.07])bar(honey,s*1.78,1.588,z,.072,.78,.056)
 }
 bar(espresso,0,2.267,.373,3.8,.139,.23)
 bar(honey,0,2.285,.502,3.81,.075,.045)
 // Each rounded shingle folds over the course below it. Front roof plane
 // stops behind the anvil so that the crafting animation stays in view.
 for(const s of sides){
  const slope=s>0?.757:.891
  const length=s>0?1.02:.695
  const strip=s>0?5:3
  const angle=Math.atan(s*slope)
  bar(espresso,0,3.156-length*slope*.5,-.503+s*length/2,4.11,.138,length*Math.hypot(1,slope),0,angle)
  for(let j=0;j<strip;j++)for(let i=-6;i<=6;i++){
   const u=i*.31,l=j*length/strip,delta=length/strip
   const v=(w:number,f:number,offset=0):Pt=>[u+w,3.249-(l+f)*slope+offset+.005*j+.004*sin(i*4+j),-.503+s*(l+f)]
   const rim:XY[]=[[-.154,0],[.154,0],[.154,delta-.022],[.106,delta+.031],[0,delta+.05],[-.106,delta+.031],[-.154,delta-.022]]
   const color=(i+j*2+90)%5===0?dark:roof
   for(let k=0;k<rim.length;k++){
    const [x,y]=rim[k]!,[a,b]=rim[(k+1)%rim.length]!
    g.tri(color,v(x,y),v(a,b),v(0,delta*.58,.038),.94+.1*cos(16*i+4*j))
    if(k>1&&k<6)g.quad(dark,v(x,y),v(a,b),v(a,b,-.063),v(x,y,-.063))
   }
  }
  for(const t of sides)bar(brass,t*2.023,3.234-length*slope*.5,-.503+s*length/2,.112,.12,length*Math.hypot(1,slope)+.074,0,angle)
 }
 bar(dark,0,3.266,-.51,4.089,.154,.188)
 bar(brass,0,3.349,-.51,4.107,.036,.109)
 // Brass hooks and loose pennants on a scalloped cord beneath the eave.
 for(let i=-6;i<=6;i++){
  const x=i*.3,y=2.334-.13*cos(PI*x/1.8)
  if(i!==6)beam(brass,x,y,x+.3,2.334-.13*cos(PI*(x+.3)/1.8),.559,.022)
  if(Math.abs(i)<3)continue
  g.cut(i%2?dark:roof,.581,.038,[[x-.112,y],[x+.112,y],[x+.105,y-.15],[x,y-.24],[x-.105,y-.15]])
  stud(i%3?gem:pale,x,y-.103,.609,.057,.068,.027)
 }
}

// A different ornament breaks the ridge line on every island. It can be
// seen from behind the counter as well as from the main island footpath.
function finial(g:Tooling,id:IslandId,[dark,roof,gem,pale]:Tones){
 const {gem:stone,turn,bar,beam,star}=g
 const x=1.317,z=-.477
 const cut=(c:number,path:XY[],f=0)=>g.cut(c,z+f,.109,path.map(([u,v])=>[x+u,3.448+v]))
 turn(dark,x,3.278,z,.352,.131,.33,8)
 turn(brass,x,3.397,z,.338,.062,.281)
 if(id==='moon'){
  const arc:XY[]=[]
  for(let i=0;i<=17;i++){
   const a=.694+i*(PI*2-1.388)/17
   arc.push([.404*cos(a),.402+.404*sin(a)])
  }
  for(let i=0;i<=14;i++){
   const a=-1.051-i*(PI*2-2.102)/14
   arc.push([.168+.282*cos(a),.402+.299*sin(a)])
  }
  cut(pale,arc)
  star(gem,x+.176,3.858,z,.18,5)
 }else if(id==='squirrel'){
  turn(brass,x,3.456,z,.183,.276,.351,10)
  turn(gem,x,3.732,z,.351,.176,.314,10)
  turn(oak,x,3.892,z,.383,.101,.338,10)
  turn(honey,x,3.993,z,.337,.143,.117,10)
  beam(oak,x,4.109,x+.122,4.304,z,.104)
  stone(ivory,x-.122,3.762,z+.28,.048,.092,.037)
 }else if(id==='deep'){
  for(let i=-3;i<=3;i++){
   const t=i*.417
   const at=(a:number,r:number):XY=>[r*sin(a),r*cos(a)]
   cut(i%2?0xff886e:0xffcc9e,[[0,0],at(t-.22,.459),at(t,.537),at(t+.22,.459)])
  }
  turn(pale,x,3.461,z+.126,.118,.134,.201)
  turn(ivory,x,3.595,z+.126,.201,.158,.104)
  star(0xffffff,x-.089,3.636,z+.315,.064)
 }else if(id==='desert'){
  for(const y of [3.465,4.127])bar(brass,x,y,z,.707,.091,.281)
  for(const s of sides)bar(dark,x+s*.279,3.815,z,.047,.632,.062)
  turn(pale,x,3.51,z,.251,.292,.009,8)
  turn(gem,x,3.802,z,.009,.292,.239,8)
 }else if(id==='sky'){
  for(const s of sides)for(let j=0;j<3;j++){
   const p=j*.105
   cut(j%2?pale:0xffffff,[[0,.029+p],[s*.407,.11+p],[s*.56,.273+p],[0,.224+p]],j*.033)
  }
  cut(gem,[[-.019,.021],[.189,.434],[.06,.411],[.196,.791],[-.212,.32],[-.067,.336]],.177)
 }else if(id==='lava'){
  cut(gem,[[-.186,.008],[-.344,.173],[-.334,.556],[-.145,.316],[-.016,.621],[-.109,.906],[.195,.607],[.204,.364],[.336,.514],[.329,.182],[.183,.008]])
  cut(pale,[[-.155,0],[-.185,.243],[-.087,.156],[.052,.475],[.149,.223],[.109,0]],.093)
 }else{
  for(let i=-2;i<=2;i++){
   const c=i%2?gem:id==='ice'?pale:roof
   const d=Math.abs(i)
   const u=x+i*.084,h=.433-.116*d
   turn(c,u,3.451,z,.078,h,.116,5,i*.147)
   turn(c,u+i*.147,3.451+h,z,.116,.341-.061*d,0,5,i*.074)
  }
  if(id==='amazon')for(const s of sides)stone(0xff6350,x+s*.091,3.592,z+.137,.111,.125,.084)
 }
}

function hearth(g:Tooling,[dark,roof,gem]:Tones){
 const {bar,cut,turn}=g
 const x=-1.193
 // Tall coursed masonry flue, chimney pots and metal flashing.
 bar(espresso,x,2.579,-.353,.666,2.046,.603)
 for(let i=0;i<8;i++){
  const y=1.867+.247*i
  for(const s of sides)bar((i%2?1:-1)===s?0x9c4841:0xb15b43,x+s*.18,y,-.353,.345,.229,.64)
 }
 for(const y of [2.185,3.463,3.818])bar(iron,x,y,-.353,.806,.119,.753)
 bar(brass,x,3.751,-.353,.814,.047,.761)
 for(const s of sides){
  const u=x+s*.186,h=s>0?.167:.364
  turn(espresso,u,3.827,-.353,.159,h,.119)
  turn(honey,u,3.827+h,-.353,.163,.073,.143)
  turn(coal,u,3.899+h,-.353,.124,.012,.114)
 }
 cut(iron,.11,.915,[[x-.661,.18],[x+.661,.18],[x+.661,1.57],[x+.53,1.911],[x+.371,2.22],[x-.371,2.22],[x-.53,1.911],[x-.661,1.57]])
 bar(dark,x,.457,.423,1.278,.558,.393)
 for(let j=0;j<6;j++)bar(iron,x+(j-2.5)*.18,.453,.631,.136,.374,.073)
 bar(espresso,x,.701,.5,1.337,.137,.612)
 bar(tin,x,.789,.556,1.398,.061,.541)
 // Recessed glowing kiln with individual wedge-shaped voussoirs.
 bar(coal,x,1.014,.58,.889,.461,.055)
 for(let i=0;i<11;i++){
  const A=i*PI/11+.014,B=(i+1)*PI/11-.014
  const at=(a:number,r:number):XY=>[x+r*cos(a),1.217+r*sin(a)]
  cut(i===5?brass:i%2?0xaa5b43:0xc6764c,.621,.175,[at(A,.423),at(B,.423),at(B,.646),at(A,.646)])
  g.tri(coal,[x,1.204,.606],[...at(A,.44),.606],[...at(B,.44),.606])
 }
 for(const s of sides)for(let j=0;j<2;j++)
  bar(j?0xb85d3e:oak,x+s*.533,.921+j*.196,.632,.234,.186,.191)
 for(let i=-4;i<=4;i++){
  const c=i%2?0xe34120:0xff8b31
  g.gem(c,x+.099*i,.857,.732,.084,.081+.028*cos(i*7),.093)
 }
 // Brass-studded coal drawer with a loop handle.
 bar(espresso,x,.476,.704,.851,.273,.149)
 bar(honey,x,.467,.787,.769,.188,.054)
 bar(brass,x,.48,.824,.223,.049,.063)
 // Brick shoulders and gem on the keystone.
 for(const s of sides)bar(roof,x+s*.233,2.027,.389,.411,.208,.392)
 g.gem(gem,x,1.758,.729,.085,.086,.04)
}

function bench(g:Tooling,[dark,roof,gem,pale]:Tones){
 const {bar,cut,beam,turn}=g
 // Pegboard, leather tool loops, crossed tongs and two steel hammers.
 bar(espresso,.15,1.466,-.237,1.15,1.353,.152)
 for(let j=0;j<5;j++)bar(oak,.15+(j-2)*.205,1.46,-.137,.196,1.244,.07)
 for(let i=-1;i<=1;i++){
  const x=i*.317+.116
  bar(brass,x,1.827,-.034,.067,.067,.122)
  if(i===0){
   for(const s of sides){
    beam(tin,x-s*.111,1.155,x+s*.049,1.665,.045,.037)
    beam(iron,x+s*.049,1.665,x+s*.029,1.784,.045,.047)
   }
   g.gem(brass,x,1.504,.099,.052,.052,.042)
  }else{
   bar(honey,x,1.551,.026,.073,.562,.08)
   bar(tin,x,1.363,.089,.222,.145,.122)
   bar(iron,x,1.363,.151,.093,.146,.017)
  }
 }
 // The drive spindle is carried by a bracket on the furnace cheek.
 beam(iron,-.529,.711,-.486,1.2,.782,.108,.119)
 beam(iron,-.517,.643,-.442,.871,.81,.082)
 bar(brass,-.486,1.202,.89,.09,.09,.284)
 g.gem(iron,-.486,1.202,1.028,.069,.069,.032)
 g.gem(brass,-.486,1.202,1.066,.041,.041,.016)
 // Tree-trunk mounting, forged horn and a hot workpiece on the face.
 turn(oak,0,.178,.88,.391,.496,.336,10)
 for(let i=0;i<10;i++){
  const a=i*PI*.2
  bar(i%2?honey:espresso,.341*cos(a),.442,.88+.34*sin(a),.019,.452,.027)
 }
 for(const y of [.28,.556])turn(iron,0,y,.88,.386,.068,.379,10)
 turn(honey,0,.649,.88,.359,.043,.354,10)
 cut(iron,.889,.348,[[-.354,.684],[.322,.684],[.266,.744],[.171,.786],[.138,.859],[.459,.883],[.459,.994],[-.544,.994],[-.423,.913],[-.226,.864],[-.157,.809],[-.224,.752]])
 bar(tin,.039,.976,.886,.849,.088,.365)
 g.gem(brass,0,.798,1.072,.064,.071,.027)
 bar(0xff7b27,.061,1.039,.891,.631,.041,.127)
 bar(0xffcd4e,-.011,1.058,.891,.385,.013,.127)
 // Raised weapon case with an empty saddle for the equipped rare model.
 const x=1.27
 bar(espresso,x,.348,.671,1.134,.355,.886)
 for(let i=-2;i<=2;i++)bar(i%2?oak:honey,x+i*.21,.358,1.121,.202,.294,.053)
 for(const s of sides)bar(iron,x+.451*s,.341,1.151,.052,.274,.019)
 bar(brass,x,.537,.729,1.197,.067,.914)
 bar(dark,x,.596,.727,1.151,.057,.886)
 turn(iron,x,.618,.96,.176,.048,.156)
 turn(brass,x,.661,.96,.161,.026,.144)
 for(const s of sides){
  const u=x+s*.424
  for(let j=0;j<3;j++){
   const a=s*(j-1)*.076
   const c=j===1?gem:j?(s<0?roof:brass):pale
   turn(c,u+a,.623,.894+.073*(j%2),.068,.109+j*.028,.072,5,a*.36)
   turn(c,u+a*1.36,.732+j*.028,.894+.073*(j%2),.072,.112+j*.025,0,5,a*.46)
  }
 }
}

function display(g:Tooling,id:IslandId,[dark,roof,gem,pale]:Tones){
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

function flames(){
 const g=mould()
 for(let i=-2;i<=2;i++){
  const x=i*.131,h=.637-.127*Math.abs(i),dir=i%2?1:-1
  const path:XY[]=[[-.096,0],[-.12,.242],[-.047,.59],[-.078,1],[.073,.656],[.066,.42],[.133,.604],[.121,.173],[.087,0]]
  for(const [c,k,z] of [[0xff4a19,1,0],[0xffb128,.713,.032],[0xffea8a,.412,.061]] as const){
   g.cut(c,z+.002*i,.037,path.map(([u,v])=>[x+dir*u*k,h*v*k]))
  }
 }
 return g
}
function hammerhead(){
 const g=mould()
 g.bar(oak,.223,0,0,.633,.067,.076)
 g.bar(honey,.31,.024,.033,.31,.023,.023)
 g.bar(espresso,.033,0,0,.128,.104,.102)
 for(let j=0;j<3;j++)g.bar(j?iron:brass,.059+j*.044,0,0,.024,.091,.11)
 g.cut(iron,0,.212,[[.362,-.093],[.392,-.12],[.574,-.12],[.612,-.084],[.612,.084],[.576,.116],[.397,.116],[.362,.091]])
 for(const s of sides)g.bar(tin,.488,s*.118,0,.223,.04,.212)
 g.gem(brass,.483,0,.108,.064,.058,.023)
 return g
}
function pump(){
 const g=mould()
 for(let i=0;i<3;i++){
  const y=.067+i*.096
  g.cut(i===1?0x853735:0xab4c37,0,.236,[[-.314,y],[-.225,y-.057],[.21,y-.057],[.325,y],[.211,y+.058],[-.221,y+.058]])
  g.bar(espresso,0,y,.124,.53,.024,.021)
 }
 for(const y of [0,.324])g.bar(honey,-.032,y,0,.707,.049,.271)
 g.bar(iron,-.342,.163,0,.056,.342,.298)
 g.bar(brass,.331,.163,0,.039,.318,.198)
 return g
}

export function islandForge(base:T.Group,id:IslandId){
 const set=new T.Group()
 set.name='island-forge-'+id
 base.add(set)
 const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.71,side:T.DoubleSide})
 const hot=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide})
 const wood=mould(),shop=mould()
 cabin(wood,hues[id])
 hearth(wood,hues[id])
 finial(wood,id,hues[id])
 bench(wood,hues[id])
 display(shop,id,hues[id])
 const frame=wood.cast(solid,'forge-cabin'),window=shop.cast(solid,'forge-display')
 const fire=flames().cast(hot,'forge-fire'),hammer=hammerhead().cast(solid,'forge-hammer')
 const bellows=pump().cast(solid,'forge-bellows')
 fire.position.set(-1.193,.852,.684);fire.castShadow=false
 bellows.position.set(-.763,.224,1.026)
 hammer.position.set(-.486,1.202,.892)
 // Reuse a single instanced spray and transform. No timed allocations,
 // lights, or scene-level effects survive outside this lot.
 const sparkShape=new T.OctahedronGeometry(1)
 const sparkPaint=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false})
 const sparks=new T.InstancedMesh(sparkShape,sparkPaint,16)
 sparks.name='forge-sparks'
 sparks.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const grain=new T.Object3D()
 grain.position.set(0,1.061,.894)
 grain.scale.setScalar(0)
 grain.updateMatrix()
 for(let i=0;i<sparks.count;i++){
  sparks.setColorAt(i,new T.Color([0xff932f,0xffd54e,0xfffacc][i%3]!))
  sparks.setMatrixAt(i,grain.matrix)
 }
 sparks.boundingSphere=new T.Sphere(new T.Vector3(0,1.35,.923),1.17)
 set.add(frame,window,fire,hammer,bellows,sparks)
 let start:number|undefined,closed=false
 function tick(t:number,working:boolean){
  if(closed)return
  if(!working)start=undefined
  else if(start===undefined||start>t)start=t
  const phase=start===undefined?0:(t-start)%1
  const ease=(a:number,b:number)=>T.MathUtils.smoothstep(phase,a,b)
  const up=ease(.01,.396)*(1-ease(.396,.562))
  const bounce=ease(.578,.655)*(1-ease(.672,.845))
  hammer.rotation.z=.013+up*1.127+.257*bounce
  const air=ease(.07,.363)*(1-ease(.51,.92))
  bellows.scale.y=1-.625*air
  fire.scale.y=.733+.087*sin(16.41*t)+.048*sin(23*t)+.349*air
  fire.rotation.z=.047*sin(t*8.181)
  const age=(phase-.562)/.39
  sparks.visible=working&&age>=0&&age<1
  if(!sparks.visible)return
  for(let i=0;i<sparks.count;i++){
   const dx=sin(i*2.4+.8),height=.283+.53*(i%7)/6
   const sz=(.019+.015*(i%3))*(1-age*age)
   grain.position.set(dx*age*.781,1.058+4*height*age*(1-age),.908+.287*age*cos(i*2.4+.8))
   grain.rotation.z=-Math.atan2(.781*dx,4*height*(1-2*age))
   grain.scale.set(sz*.58,sz*1.91,sz*.58)
   grain.updateMatrix()
   sparks.setMatrixAt(i,grain.matrix)
  }
  sparks.instanceMatrix.needsUpdate=true
 }
 tick(0,false)
 function dispose(){
  if(closed)return
  closed=true
  set.removeFromParent()
  for(const part of [frame,window,fire,hammer,bellows,sparks])part.geometry.dispose()
  solid.dispose();hot.dispose();sparkPaint.dispose();sparks.dispose()
 }
 return {tick,dispose}
}
