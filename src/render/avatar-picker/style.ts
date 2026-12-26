export const css=`<style>
#fishBook #openAvatars{display:flex;align-items:center;gap:9px;margin-top:10px;width:100%;padding:7px 14px;background:#f8e7cb;border:1px solid #ead4ae;border-radius:13px;color:#68452f;font-weight:800}
#openAvatars span{margin-left:auto;font-size:13px}
#avatarPicker{padding:18px;width:min(628px,95vw);max-width:95vw;max-height:94dvh;overflow:auto;overscroll-behavior:contain;border:4px solid #fffef4;border-radius:32px;background:#fff8e5;color:#234e48;box-shadow:0 6px #d8c69a,0 23px 66px #12373470;letter-spacing:-.035em;word-break:keep-all}
#avatarPicker::backdrop{background:#4a2f1f7a}
#avatarPicker button{box-shadow:none;padding:0;min-height:42px;font-weight:800}
#avatarPicker button:focus-visible{outline:3px solid #bf5527;outline-offset:2px}
#avatarPicker .title,#avatarPicker .bar{display:flex;gap:10px;align-items:center;justify-content:space-between}
#avatarPicker h2{margin:0 auto 0 0;font-size:22px}
#avatarPicker [data-close]{width:42px;font-size:25px;background:#efe5cc}
#avatarPicker .body{display:grid;grid-template-columns:43% 1fr;align-items:stretch;margin:14px 0;gap:14px}
#avatarPicker .mirror{display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;border-radius:23px;overflow:hidden;background:radial-gradient(ellipse at 50% 116%,#fffdf19c 45%,transparent 46%),radial-gradient(#fffa 1.6px,transparent 2px) 0 0/19px 19px,var(--tint);padding:4px 0 12px}
#avatarPicker .mirror canvas{width:100%;max-width:234px;aspect-ratio:1;touch-action:none;cursor:grab}
#avatarPicker .mirror canvas:active{cursor:grabbing}
#avatarPicker [data-turn]{position:absolute;right:8px;top:8px;width:42px;display:grid;place-items:center;background:#fffdf1e6}
#avatarPicker .caption{display:flex;align-items:center;gap:6px;padding:4px 11px;border-radius:20px;background:#fffdf0f5;font-size:13px}
#avatarPicker strong{color:#116456;font-size:16px}
#avatarPicker .roster{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:max-content;align-content:start;gap:9px;max-height:min(404px,58dvh);overflow:auto;overscroll-behavior:contain;padding:3px}
#avatarPicker h3{grid-column:1/-1;margin:3px 2px 0;font-size:13px;line-height:20px;color:#7a6a45}
#avatarPicker [data-avatar] canvas{flex:none}
#avatarPicker [data-avatar]{min-width:0;height:var(--row,118px);background:var(--card);border-radius:19px;font-size:15px;padding:6px 2px;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}
#avatarPicker [data-avatar] canvas{width:min(100%,88px);aspect-ratio:1}
#avatarPicker [aria-pressed=true]{box-shadow:inset 0 0 0 3px #116958;background:#f6ffee}
#avatarPicker [aria-pressed=true]::after{content:'✓';position:absolute;right:5px;top:5px;background:#116958;color:white;border-radius:50%;width:21px;line-height:21px;font-size:13px}
#avatarPicker .bar{border-top:2px dashed #d8caa9;padding:14px 2px 0}
#avatarPicker p{font-size:13px;line-height:1.55;margin:0;color:#586257}
#avatarPicker [data-choose-avatar]{flex:none;min-height:48px;padding:9px 21px;border-radius:13px;color:white;background:#106858;box-shadow:0 3px #0c4d45;font-size:16px}
@media(max-width:540px) and (orientation:portrait){
 #avatarPicker{padding:12px;width:min(395px,96vw);border-radius:24px}
 #avatarPicker .body{grid-template-columns:1fr;gap:9px;margin:9px 0}
 #avatarPicker .mirror canvas{width:clamp(120px,30dvh,214px)}
 #avatarPicker .roster{gap:6px;grid-template-columns:repeat(4,1fr);max-height:36dvh;--row:clamp(74px,13dvh,108px)}
 #avatarPicker [data-avatar] canvas{width:clamp(44px,10dvh,78px)}
 #avatarPicker .bar{padding-top:10px}
 #avatarPicker [data-choose-avatar]{padding:8px 14px;font-size:15px}
}
@media(max-height:480px) and (orientation:landscape){
 #avatarPicker .roster{grid-template-columns:repeat(4,1fr);max-height:52dvh;--row:calc(18dvh + 24px)}
 #avatarPicker{padding:8px 12px;border-radius:21px}
 #avatarPicker h2{font-size:18px}
 #avatarPicker .body{margin:5px 0;gap:9px;grid-template-columns:40% 1fr}
 #avatarPicker .bar{padding-top:5px}
 #avatarPicker .mirror{padding:0 0 5px}
 #avatarPicker .mirror canvas{width:min(100%,47dvh)}
 #avatarPicker [data-avatar]{padding:2px;font-size:13px}
 #avatarPicker [data-avatar] canvas{width:min(92%,18dvh)}
 #avatarPicker .caption,#avatarPicker p{font-size:12px}
 #avatarPicker [data-choose-avatar]{min-height:41px;padding:6px 14px}
}
</style>`
