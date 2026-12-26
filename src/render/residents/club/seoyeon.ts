import type {Kit} from '../newcomers/kit.ts'

// 서연's updo and jacket: a soft two-humped bun on top, one curl let down in
// front of each ear, and a blue jacket left open over a white shirt.
const black=0x1b1a1d,lift=0x2b2a2f,blue=0x2f35f6
export function seoyeonHair(k:Kit){
 const h=k.hair
 h.bead(black,-.17,.68,-.05,.29,.17,.26);h.bead(black,.16,.71,-.05,.29,.18,.26);h.bead(black,0,.63,-.07,.42,.14,.32)
 for(const [x,y] of [[-.16,.78],[.17,.82]] as const)h.sweep(lift,[[x-.17,y-.06,.12],[x,y-.02,.14],[x+.16,y-.08,.1]],.03,.012)
 h.sweep(black,[[.64,.12,.24],[.71,-.08,.25],[.8,-.2,.24],[.88,-.32,.22],[.87,-.43,.22],[.79,-.47,.23]],.085,.015)
 h.sweep(black,[[-.64,.08,.24],[-.7,-.14,.26],[-.77,-.32,.24],[-.79,-.45,.23],[-.71,-.57,.25]],.085,.015)
}
export function openJacket(k:Kit){
 const at=(x:number)=>[[x,.475,.186],[x,.6,.182],[x,.74,.19],[x*.9,.85,.162],[x*.8,.92,.132]] as [number,number,number][]
 for(const x of [-.026,0,.026])k.body.sweep(0xfffefa,at(x),.024)
 for(const s of [-1,1])k.body.sweep(blue,at(s*.066),.027)
 k.body.rings(0xfffefa,[[.88,.11,.105],[.95,.115,.11],[.965,.1,.095]],18,.9)
}
