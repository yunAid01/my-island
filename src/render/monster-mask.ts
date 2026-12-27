import type {Sculpture} from './monster-sculpt.ts'
import {type Species,type Breed,white,ivory,gold,ink,sides,dragon,stone,hare} from './monster-species.ts'
import {hoof,finned,plated} from './monster-frame.ts'
import {hide} from './monster-hide.ts'
import {vane} from './monster-vane.ts'
import {crest} from './monster-crest.ts'

const wooden=(b:Breed)=>b==='moss'||b==='grove'
const visor=(b:Breed)=>stone(b)||plated(b)||wooden(b)
const bug=(b:Breed)=>b==='glass'||b==='wasp'||b==='moth'
export function gaze(p:Sculpture,[b,,,d,l]:Species){
 const owl=b==='owl',frog=b==='frog',gentle=dragon(b)||b==='vixen'||hoof(b)||b==='bat'
 const w=bug(b)?.114:owl?.118:frog?.104:finned(b)?.083:visor(b)?.077:gentle?.087:.093
 const h=bug(b)?.131:owl?.129:frog?.098:visor(b)?.098:gentle?.095:.109
 for(const s of sides){
  const x=s*(frog?.293:owl?.196:bug(b)?.212:finned(b)?.298:b==='ray'?.294:.19)
  const z=frog?.293:visor(b)?.356:finned(b)?.309:b==='ray'?.288:bug(b)?.293:.294
  const slant=s*(visor(b)?-.12:gentle?-.07:0)
  p.part('bead',ink,x,0,z,w*1.11,h*1.107,.043,slant,0,s*.23)
  p.part('bead',l,x,-.005,z+.024,w,h,.031,slant,0,s*.23)
  p.part('bead',bug(b)?d:ink,x-.006*s,.009,z+.037,w*.888,h*.831,.026,slant,0,s*.23)
  p.part('bead',white,x-.024,.041,z+.06,w*.314,h*.258,.012)
  p.part('bead',ivory,x+.025,-.022,z+.061,.012,.013,.007)
 }
}

function helmet(p:Sculpture,[b,c,a,d,l]:Species){
 const wood=wooden(b),lunar=b==='sentinel'||b==='monolith'
 p.part('helm',d,0,0,0,.408,.316,.35)
 p.part('helm',ink,0,.01,.176,.346,.18,.187)
 for(const s of sides){
  p.part(wood?'shield':'rock',c,s*.322,-.043,.138,.123,.239,.143,s*.32)
  vane(p,c,a,[0,.232,.305],[s*.454,.139,.156],.09,.04)
  if(wood){
   p.stroke(d,[[s*.213,.14,0,.107],[s*.33,.43,-.11,.076],[s*.53,.55,-.06,.003]],c)
   p.stroke(c,[[s*.31,.38,-.1,.065],[s*.32,.641,-.16,.002]])
   for(let j=0;j<3;j++)vane(p,j?0x438752:a,a,[s*.21,.28,-.04],[s*(.36+.14*j),.73-j*.19,.16-j*.12],.115)
  }else if(lunar){
   p.part('crystal',a,s*.356,.28,-.064,.071,.287,.105,-s*.46)
   p.stroke(a,[[0,-.24,.29,.015],[s*.176,-.186,.31,.018],[s*.335,-.084,.269,.005]])
  }else if(b==='golem'||b==='basalt'){
   p.stroke(c,[[s*.271,.121,0,.123],[s*.488,.18,.1,.137],[s*.586,.421,.03,.072],[s*.531,.59,-.1,.026]],a)
  }else p.stroke(a,[[s*.241,-.08,.147,.08],[s*.337,-.12,.346,.068],[s*.264,.02,.464,.026]],ivory)
 }
 if(b==='golem')for(const j of [-1,0,1])p.stroke(a,[[j*.14,.17,0,.102],[.12*j,.425,.06,.117],[.21*j,.52,.01,.074],[.15*j,j?.61:.824,-.081,.002]],l)
 if(b==='scarab')p.stroke(gold,[[0,.16,.2,.105],[0,.367,.409,.082],[0,.625,.31,.045],[0,.665,.193,.002]])
 if(b==='sentinel')p.stroke(a,[[-.42,.1,-.21,.003],[-.455,.542,-.21,.044],[0,.761,-.21,.066],[.455,.542,-.21,.044],[.42,.1,-.21,.003]])
 p.part('crystal',l,0,.222,.338,.052,.082,.041)
 p.stroke(ivory,[[-.061,-.058,.367,.008],[0,-.083,.364,.012],[.061,-.058,.367,.008]])
}

export function mask(p:Sculpture,entry:Species){
 const [b,c,a,d,l]=entry
 if(visor(b))return helmet(p,entry)
 const frog=b==='frog',fish=finned(b),owl=b==='owl',fox=b==='fennec'||b==='vixen'
 const bird=owl||b==='maple'||b==='finch'
 if(b==='ray'){
  p.stroke(ink,[[-.082,-.027,.334,.007],[0,-.055,.37,.009],[.082,-.027,.334,.007]])
  hide(p,[[-.35,0,0,0],[-.13,.55,-.175,.18],[.147,.492,-.147,.178],[.32,.24,-.12,.109],[.366,0,0,0]],c,ivory)
  for(const s of sides)p.stroke(c,[[s*.378,-.002,.117,.091],[s*.472,.012,.355,.062],[s*.349,.089,.599,.006]],a)
  return
 }
 if(frog||fish){
  const h=frog?.21:b==='whale'?.31:.351
  hide(p,[[-.41,0,0,0],[-.18,.482,-h,h],[.083,.51,-h,h],[.294,.388,-h*.79,h*.71],[.429,.24,-.139,.13],[.48,0,-.074,-.074]],c,ivory,.86)
  for(const s of sides){
   if(frog)p.part('bead',c,.293*s,.154,.178,.167,.177,.142)
   p.stroke(ink,[[0,-.067,.486,.009],[.21*s,-.08,.442,.011],[.375*s,-.074,.306,.009],[.456*s,-.029,.162,.002]])
   for(let j=0;j<3;j++)p.part('bead',frog?d:l,(.394-.05*j)*s,.151+.019*j,.237+.039*j,.029,.026,.029)
  }
  if(fish&&b!=='whale'){
   p.part('bead',a,0,-.05,.473,.114,.078,.046)
   p.part('bead',ink,0,-.047,.514,.061,.032,.013)
  }
  return
 }
 const h=bug(b)?.25:bird?.353:.337,w=hoof(b)?.372:.42
 hide(p,[[-.349,0,0,0],[-.246,w*.76,-.215,h*.72],[-.038,w,-h*.91,h],[.18,w*.91,-h,h*.85],
  [.298,.26,-.201,.18],[.353,.108,-.143,.09],[.367,0,-.044,-.044]],c,fox||hoof(b)||bird||hare(b)?ivory:d,dragon(b)?.67:.9)
 crest(p,entry)
 if(owl)for(const s of sides){
  p.part('bead',ivory,.19*s,.006,.21,.203,.219,.105)
  vane(p,d,a,[.035*s,.217,.304],[.433*s,.166,.058],.074)
 }
 if(bird)p.part('plume',gold,0,-.097,.378,.083,.129,.109,Math.PI,-.72)
 else if(b==='horse'){
  p.stroke(c,[[0,-.062,.17,.148],[0,-.124,.468,.088],[0,-.063,.724,.104]],a)
  p.part('bead',d,0,-.05,.732,.082,.061,.026)
 }else if(!bug(b)){
  const long=dragon(b)||hoof(b)||fox,z=dragon(b)?.537:long?.477:.414
  const col=dragon(b)?a:hoof(b)&&b!=='frost'?d:ivory
  hide(p,[[.134,0,0,0],[.247,.213,-.251,.014],[z-.071,.164,-.216,-.006],[z,.104,-.164,-.049],[z+.014,0,-.106,-.106]],col,ivory,.72)
  if(!dragon(b))p.part('claw',ink,0,-.056,z,hare(b)?.046:.068,.032,.04)
  for(const s of sides){
   if(hoof(b)||fox||b==='hazel')vane(p,b==='vixen'||b==='hazel'?d:ivory,ivory,[s*.096,.164,.304],[s*.288,.132,.164],.029,.025)
   if(dragon(b)){
    p.part('bead',d,.086*s,-.053,z-.019,.029,.018,.018)
    p.part('plume',ivory,.134*s,-.169,z-.029,.022,.034,.024,Math.PI)
   }
   p.stroke(ink,[[0,-.121,z+.015,.009],[.071*s,-.149,z+.004,.011],[.128*s,-.116,z-.029,.005]])
  }
 }
}

export function crown(p:Sculpture,[b,,a,d,l]:Species){
 // Each chief's diadem grows out of its own crest.
 for(const s of sides){
  p.stroke(gold,[[0,0,.23,.024],[s*.196,-.022,.116,.029],[s*.238,-.036,-.108,.017]])
  if(b==='whale'){
   p.stroke(a,[[.192*s,-.051,.031,.046],[.314*s,.158,-.136,.032],[.408*s,.31,-.21,.003]],ivory)
   p.stroke(ivory,[[.298*s,.128,-.102,.033],[.432*s,.177,-.056,.005]])
  }else if(b!=='hare')vane(p,b==='vixen'?a:gold,l,[s*.064,.005,.136],[s*.29,b==='frog'?.249:.177,-.031],.061)
 }
 p.part('crystal',b==='frog'?d:l,0,.043,.204,.067,b==='scarab'?.081:.108,.047)
}
