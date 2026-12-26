import type {Kit} from '../newcomers/kit.ts'

// 서연's long black waves, parted in the middle: a full lock falls beside one
// cheek and the other side is tucked behind her ear. Below them the club's blue
// track top, zipped to the collar, over a cream pleated skirt.
const black=0x232122,lift=0x322f31,blue=0x4038ff,cream=0xfffbd6
type P=[number,number,number]
export function seoyeonHair(k:Kit){
 const h=k.hair
 h.rings(black,[[-.86,.52,.12,-.03,-.27],[-.74,.6,.18,-.02,-.29],[-.5,.6,.24,0,-.29],[-.25,.68,.3,0,-.25],[.02,.68,.32,0,-.2],[.2,.6,.3,0,-.18]],26,.82)
 for(let i=0;i<9;i++){
  const u=i/4-1,x=u*.56,z=-.46+.2*u*u,s=i%2?1:-1,l=.98-.07*Math.abs(u)-.05*(i%3)
  h.sweep(i%2?lift:black,[[x*.9,.2,z],[x+.05*s,-.12,z-.05],[x*1.1-.09*s,-l*.45,z-.05],[x*1.08+.09*s,-l*.75,z-.02],[x*1.06-.05*s,-l,z+.04]],.15,.085)
 }
 // The lock in front swings in at the jaw and out again at the ends.
 h.sweep(black,[[-.5,.3,.2],[-.63,.2,.17],[-.75,.02,.1],[-.74,-.24,.08],[-.63,-.46,.09],[-.66,-.68,.06],[-.61,-.93,.03]] as P[],.15,.085)
 h.sweep(lift,[[-.6,.24,.02],[-.76,.05,-.04],[-.78,-.28,-.06],[-.7,-.52,-.05],[-.76,-.76,-.07],[-.68,-.97,-.08]] as P[],.15,.08)
 // Behind the ear it falls straight, then flicks towards the shoulder.
 h.sweep(black,[[.56,.34,-.12],[.72,.1,-.24],[.75,-.2,-.24],[.65,-.48,-.2],[.66,-.72,-.17],[.78,-.92,-.13]] as P[],.17,.08)
 h.sweep(lift,[[.5,.1,-.34],[.66,-.24,-.33],[.55,-.56,-.3],[.58,-.8,-.27],[.7,-.96,-.23]] as P[],.15,.08)
 h.sweep(0x0b0a0c,[[-.1,.42,.585],[-.085,.53,.5],[-.06,.62,.36],[-.03,.665,.18]] as P[],.012,.006)
}
export function trackTop(k:Kit){
 k.body.sweep(0x0c0c0f,[[0,.475,.183],[.003,.6,.178],[0,.74,.186],[-.003,.85,.156],[0,.92,.13]],.015)
 k.body.rings(blue,[[.87,.13,.12],[.9,.138,.13],[.95,.13,.122],[.956,.11,.1]],18,.9)
 k.body.rings(0x2f28d6,[[.455,.232,.186],[.465,.24,.192],[.5,.238,.19],[.51,.23,.182]],20,.88)
 k.body.bead(0xe9edf5,0,.875,.142,.016,.026,.012)
 // Pleats fan out from the waistband.
 const n=20
 k.body.rings(cream,[[.285,.262,.222],[.3,.27,.23],[.46,.222,.176],[.475,.2,.16]],24,.9)
 for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI*2,s=Math.sin(a),c=Math.cos(a);k.body.sweep(i%2?cream:0xf7eeb4,[[s*.215,.47,c*.17],[s*.245,.38,c*.2],[s*.276,.275,c*.236]],.034,.042)}
}
