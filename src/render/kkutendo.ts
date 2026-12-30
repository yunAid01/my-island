// The little sprouting speech bubble doubles as the handle of the island menu.
export const sprout=`<svg viewBox="0 0 48 48" aria-hidden="true">
<path fill="#25866e" d="M25 17Q23 1 39 2Q39 15 25 17"/>
<path fill="#8abd4c" d="M24 17Q23 4 10 6Q12 18 24 17"/>
<path fill="#e38b53" d="M10 35C-1 27 6 13 24 13C47 13 51 41 23 41L10 46Z"/>
<path fill="#ffb573" d="M11 33C-2 24 10 11 24 11C46 11 52 38 22 38L11 42Z"/>
<path fill="#fff4cf" d="M15 26C15 16 33 16 33 26S15 36 15 26"/>
<path stroke="#86412e" stroke-width="3.7" stroke-linecap="round" d="M20 25v2m8-2v2"/>
</svg>`

export const trayLook=`
#game #hudTray{display:none;width:min(364px,100vw - 2*var(--edge));grid-template-columns:repeat(12,minmax(0,1fr));gap:6px 0;padding:0 13px 9px;background:#fffbea;border-radius:34px 34px 40px 40px;box-shadow:0 5px #d5b783,0 13px 29px #46211547}
#game.trayOpen:not(.walking,.indoors,.working,.fishing) #hudTray{display:grid}
#game #hudTray>b{display:flex;justify-content:center;align-items:center;gap:5px;margin:0 -13px 3px;grid-column:1/-1;font-size:19px;color:#fffbea;letter-spacing:-.04em;background:radial-gradient(ellipse at top,#ffffff12 48%,transparent 50%) 0 0/34px 16px,#208773;border-radius:33px 33px 45% 45%/33px 33px 9px 9px;height:49px}
#hudTray>b svg{width:35px;margin-left:-10px;transform:rotate(-9deg)}
#game>footer>#hudTray button.stamp{grid-column:span 3;width:100%;height:auto;min-height:74px;background:none;box-shadow:none;--art:43px;font-size:15px;white-space:normal;word-break:keep-all;letter-spacing:-.015em}
#game #hudTray #crew.stamp{font-size:12px;overflow-wrap:anywhere}
#game>footer>#hudTray :is(#graphicsQuality,#leave,#scenicHud,#deskMode){grid-column:span 3;align-items:center;justify-content:center;min-height:44px;border-top:2px dotted #e7d6ae;border-radius:0;display:flex;flex-direction:row;gap:2px;font-size:14px;white-space:nowrap;--art:22px;color:#755737;background:none;padding:6px 0 2px;box-shadow:none}
#game #hudTray :is(#graphicsQuality,#leave):before{margin:0}
#game>footer>#hudTray button:is(:hover,:focus-visible,:active){color:#184f42;background:var(--brush)}
#game #hudTray :focus-visible{outline:2px solid #167460;outline-offset:-2px}
#game #hudMore{background:#fff0bb}
#game #hudMore[aria-expanded=true]{background:#ffe18c}
#game #hudMore[aria-expanded=true] svg{display:none}
#game #hudMore[aria-expanded=true]:before{content:'×';font-size:29px;line-height:1}
#game:not(.fishing,.scenicHud) #hudTray{max-height:calc(100dvh - 214px);overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:thin}
@media(max-width:675px){
 #game:not(.fishing,.scenicHud) #hudTray{width:min(336px,100vw - 2*var(--edge));margin-bottom:49px}
 #game>footer>#hudTray button.stamp{--art:38px;font-size:14px;min-height:66px}
}
@media(max-height:560px){
 #game:not(.fishing,.scenicHud) #hudTray{width:min(488px,100vw - 2*var(--edge));margin-bottom:22px;max-height:calc(100dvh - 155px);gap:1px}
 #game>footer>#hudTray button.stamp{grid-column:span 2;min-height:47px;--art:26px;padding:2px;font-size:12px}
 #game #hudTray>b{height:33px;font-size:15px}
 #hudTray>b svg{width:26px}
}
@media(max-height:560px) and (max-width:410px){
 #game>footer>#hudTray button.stamp{grid-column:span 3}
}
#game.scenicHud:not(.walking,.indoors,.working) #hudTray{display:block;width:auto;padding:0;background:none;box-shadow:none}
#game.scenicHud #hudTray>:not(#scenicHud){display:none!important}
#game.scenicHud>footer>#hudTray #scenicHud{border:0;border-radius:13px;background:#fff5d9;color:#5d4938;box-shadow:var(--shade);padding:8px 16px}
#game.scenicHud>aside,#game.scenicHud #hudMore{display:none!important}
`
