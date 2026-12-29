import * as T from 'three'
import {bishop,knight,pawn,queen,rook} from '../../world/strategy/chess.ts'
import {clay} from './clay.ts'

// Plump turned pieces in milk and grape. Heights still tell them apart at a
// glance: pawn, rook, knight, bishop, queen, king.
const cream={body:0xfff0d0,trim:0xf0b95a,deep:0xd9b98a,blush:0xffa9a0,eye:0x4c2c42}
const grape={body:0x6b4a7c,trim:0xf0b95a,deep:0x4a3059,blush:0xe58aa0,eye:0x241529}
type Look=typeof cream
type Clay=ReturnType<typeof clay>
function foot(c:Clay,k:Look,r:number){
 c.turned(k.body,[[0,0],[r*.96,0],[r,.035],[r,.075],[r*.9,.12],[r*.7,.15]])
 c.turned(k.trim,[[r*.74,.128],[r*.8,.145],[r*.76,.17],[r*.6,.175]])
}
function horse(c:Clay,k:Look){
 // A round little horse that looks where it is going.
 c.oval(k.body,0,.36,.02,.21,.27,.22);c.oval(k.body,0,.55,-.03,.17,.24,.19,[-.35,0,0])
 c.oval(k.body,0,.72,-.09,.165,.165,.2);c.oval(k.body,0,.665,-.25,.125,.11,.15,[.25,0,0]);c.oval(k.deep,0,.64,-.335,.1,.075,.07)
 for(const s of [-1,1]){
  c.oval(k.body,s*.09,.885,-.03,.042,.09,.035,[0,0,-s*.2]);c.oval(k.blush,s*.09,.88,-.055,.02,.05,.018,[0,0,-s*.2])
  c.oval(k.eye,s*.128,.75,-.185,.026,.036,.026);c.oval(0xffffff,s*.139,.762,-.203,.009,.011,.009)
  c.oval(k.blush,s*.128,.675,-.2,.028,.02,.03);c.oval(k.eye,s*.04,.655,-.392,.012,.014,.01)
 }
 for(const [y,z,r] of [[.89,-.06,.055],[.84,.06,.075],[.72,.13,.085],[.58,.17,.085],[.45,.2,.07]] as const)c.oval(k.trim,0,y,z,.055,r,r)
}
function build(type:number,k:Look){
 const c=clay()
 if(type===pawn){foot(c,k,.27);c.turned(k.body,[[.2,.15],[.15,.24],[.105,.36],[.11,.42]]);c.turned(k.body,[[.1,.4],[.165,.42],[.17,.445],[.1,.47]]);c.oval(k.body,0,.585,0,.155)}
 else if(type===rook){
  foot(c,k,.31);c.turned(k.body,[[.24,.15],[.2,.25],[.18,.42],[.2,.54]]);c.turned(k.body,[[0,.52],[.22,.52],[.25,.55],[.25,.68],[.18,.68],[.18,.62],[0,.62]],false)
  for(let i=0;i<6;i++){const a=i*Math.PI/3,b=new T.BoxGeometry(.13,.1,.075);c.add(b,k.body,new T.Matrix4().makeRotationY(a).setPosition(.213*Math.sin(a),.72,.213*Math.cos(a)))}
 }else if(type===knight){foot(c,k,.31);horse(c,k)}
 else if(type===bishop){
  foot(c,k,.29);c.turned(k.body,[[.21,.15],[.15,.28],[.1,.48],[.11,.58]]);c.turned(k.trim,[[.09,.56],[.165,.575],[.165,.6],[.09,.62]])
  c.turned(k.body,[[.08,.6],[.15,.68],[.155,.77],[.09,.89],[0,.95]]);c.oval(k.trim,0,.975,0,.045)
  const cut=new T.BoxGeometry(.03,.2,.1);c.add(cut,k.deep,new T.Matrix4().makeRotationZ(-.5).setPosition(.07,.83,-.09))
 }else if(type===queen){
  foot(c,k,.33);c.turned(k.body,[[.24,.15],[.17,.3],[.115,.56],[.13,.7]]);c.turned(k.trim,[[.1,.68],[.185,.695],[.185,.725],[.1,.745]])
  c.turned(k.body,[[.11,.73],[.15,.82],[.225,.95],[.17,.945],[0,.9]])
  for(let i=0;i<8;i++){const a=i*Math.PI/4;c.oval(k.trim,.205*Math.sin(a),.965,.205*Math.cos(a),.038)}
  c.oval(k.body,0,.95,0,.13,.09,.13);c.oval(k.blush,0,1.06,0,.055)
 }else{
  foot(c,k,.34);c.turned(k.body,[[.25,.15],[.185,.32],[.135,.6],[.15,.76]]);c.turned(k.trim,[[.11,.74],[.205,.755],[.205,.79],[.11,.81]])
  c.turned(k.body,[[.12,.79],[.17,.88],[.21,1.0],[.17,1.05],[0,1.09]]);c.turned(k.trim,[[.19,.985],[.218,1.0],[.205,1.03],[.17,1.045]])
  c.add(new T.BoxGeometry(.055,.19,.05),k.trim,new T.Matrix4().makeTranslation(0,1.175,0));c.add(new T.BoxGeometry(.15,.055,.05),k.trim,new T.Matrix4().makeTranslation(0,1.19,0))
 }
 const g=c.done();if(type===rook||type===knight)return g
 return g
}
const made=new Map<number,T.BufferGeometry>()
// Kept for the whole visit: at most twelve small shapes.
export function chessPiece(v:number){
 let g=made.get(v);if(!g)made.set(v,g=build(Math.abs(v),v>0?cream:grape))
 return g
}
export const chessTall=(type:number)=>[0,.74,1.02,.97,.77,1.1,1.27][type]!
