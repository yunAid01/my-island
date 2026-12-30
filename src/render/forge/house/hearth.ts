import {type XY,type Tones,oak,honey,espresso,brass,coal,iron,tin,sides,sin,cos,PI,mould,type Tooling} from './clay.ts'

export function hearth(g:Tooling,[dark,roof,gem]:Tones){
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
export function flames(){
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
