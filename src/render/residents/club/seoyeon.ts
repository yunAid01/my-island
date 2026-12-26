import type {Kit} from '../newcomers/kit.ts'

// 서연's own hair and jacket: a side tail in a pale blue tie, the rest falling
// behind her shoulders and kicking out at the ends.
const black=0x262627,tie=0xa9f3fb
export function seoyeonHair(k:Kit){
 const h=k.hair
 h.rings(black,[[-.86,.5,.1,-.02,-.3],[-.78,.5,.15,-.02,-.31],[-.6,.5,.19,0,-.3],[-.4,.58,.23,0,-.28],[-.15,.66,.28,0,-.24],[.1,.62,.3,0,-.2]],22,.82)
 // Two locks frame the shoulders, turned out where the drawing flicks up.
 h.sweep(black,[[-.62,.12,-.06],[-.7,-.14,-.06],[-.66,-.44,-.1],[-.55,-.66,-.12],[-.58,-.82,-.12],[-.72,-.91,-.1]],.17,.05)
 h.sweep(black,[[.6,-.1,-.2],[.62,-.36,-.2],[.57,-.6,-.18],[.57,-.78,-.16],[.7,-.89,-.14]],.17,.05)
 h.sweep(black,[[-.2,-.5,-.36],[-.24,-.74,-.34],[-.34,-.92,-.3]],.16,.05);h.sweep(black,[[.24,-.5,-.36],[.26,-.74,-.34],[.38,-.9,-.3]],.16,.05)
 h.sweep(tie,[[.62,.33,-.3],[.79,.27,-.26],[.86,.1,-.24],[.8,-.02,-.28]],.09,.08)
 h.sweep(black,[[.72,.18,-.32],[.93,.22,-.33],[1.05,.03,-.32],[1,-.22,-.3],[.92,-.36,-.28],[.97,-.52,-.26]],.2,.025)
}
export function zipper(k:Kit){
 k.body.sweep(0x0c0c0f,[[0,.475,.183],[.004,.6,.178],[0,.74,.186],[-.004,.85,.156],[0,.92,.13]],.021)
 k.body.rings(0x2f63f6,[[.87,.13,.12],[.9,.135,.128],[.945,.128,.12],[.95,.11,.1]],18,.9)
 k.body.bead(0xdfe6ee,0,.86,.172,.018,.028,.012)
}
