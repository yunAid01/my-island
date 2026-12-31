// Touch screens and small windows: phones and tablets either way round, short laptops.
// The bottom right corner is a keypad of equal squares, and what can be done
// right here stands above it (upright) or beside it (on its side), so the
// middle of the picture stays free for the character.
export const small='(pointer:coarse),(max-width:675px),(max-height:560px),(max-width:1180px) and (max-height:720px)'
const sideways='(pointer:coarse) and (orientation:landscape) and (min-width:560px),(max-height:560px) and (min-width:560px),(min-width:676px) and (max-width:1180px) and (max-height:720px)'

export const compactLook=`
/* The open drawer stands alone, unless it is pinned open. */
#game.trayOpen:not(.trayPinned) :is(#orderRow,.fieldActions){display:none}
@media ${small}{
 #game:not(.fishing,.trayOpen,.walking,.indoors)>footer{display:grid;justify-items:end;gap:7px}
 #game .fieldActions{order:-1;max-width:calc(100vw - 2*var(--edge))}
 #game:not(.fishing) #orderRow,#petOrders .toys{gap:9px}
 #game#game:not(.fishing) #orderRow :is(.title,.bite){display:flex;flex-direction:column;justify-content:center;align-items:center;gap:1px;width:var(--sz);height:calc(var(--art) + 28px);padding:4px 0 5px;font-size:13px;line-height:1.15;border-radius:13px}
 #orderRow :is(.title,.bite)[hidden]{display:none!important}
 #game #orderRow :is(.title,.bite) :is(svg,i){flex:none;width:calc(var(--art) - 4px);height:calc(var(--art) - 4px);margin:0}
 /* Panels open above everything in the corner, never over a button. */
 #game#game:not(.fishing) #orderRow{position:static}
 #orderRow [aria-expanded=true]{background:#ffe9a8!important}
 #encounter{bottom:max(31%,200px)}
}
@media ${sideways}{
 #game:not(.fishing,.trayOpen,.walking,.indoors)>footer{grid-template-columns:auto auto;column-gap:9px}
 #game .fieldActions{grid-column:1;grid-row:1/3;align-self:end;max-width:min(250px,30vw)}
 #orderRow{grid-column:2;grid-row:1}
 #game .islandDock{grid-column:2;grid-row:2}
 #game:has(#orderRow [aria-expanded=true]):not(.fishing,.walking,.indoors) #pocketMap{display:none}
 #encounter{bottom:max(20%,66px)}
}
`
const query=typeof matchMedia==='function'?matchMedia(small):undefined
export const compact=()=>!!query?.matches
