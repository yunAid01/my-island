// Home editor stylesheet.
export const css=`
#game:not(.indoors) .roomPlay,#game.decorating .roomPlay{display:none}
#roomLeave{position:absolute;top:max(4vh,env(safe-area-inset-top));left:4vw;background:#16695e;color:#fff9ec}
#roomAdvice{position:absolute;top:max(4vh,env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:max-content;max-width:45vw;background:#fffaea;color:#5f4636;box-shadow:0 3px 0 #d8c096;font-weight:700;text-align:center;padding:10px 18px;border-radius:16px;line-height:1.5;word-break:keep-all;pointer-events:none}
#roomExtra{position:absolute;right:4vw;bottom:calc(6vh + 57px);background:#ffe19b;color:#684022}
#roomControls{position:absolute;right:4vw;top:max(calc(4vh + 120px),calc(env(safe-area-inset-top) + 120px));display:flex;align-items:center;gap:6px}
#roomControls :is(button,select){font:inherit;font-size:13px;padding:9px 10px;background:#ffefb9;border:0;border-radius:13px;color:#674529}
#game.indoors .fieldActions{display:flex}
@media(max-width:720px){
 #roomControls{top:max(calc(4vh + 168px),calc(env(safe-area-inset-top) + 168px))}
 #roomAdvice{top:max(calc(4vh + 55px),calc(env(safe-area-inset-top) + 55px));max-width:84vw;padding:8px 14px;font-size:13px}
 #game.indoors #leftHUD{top:max(calc(4vh + 122px),calc(env(safe-area-inset-top) + 122px))}
}
@media(max-height:500px) and (min-width:540px){
 #roomControls{top:calc(4vh + 104px)}
 #roomAdvice{top:3vh;max-width:43vw;font-size:12px;padding:7px 10px}
 #game.indoors #leftHUD{top:calc(4vh + 52px)}
 #game.indoors :is(#roomExtra,#roomLeave,#openRoomDecor,#use){font-size:12px;padding:9px 12px}
 #roomExtra{bottom:calc(6vh + 45px)}
}
`
