// One style for the album, the decorating desk and the camera's own buttons.
export const photoCss=`
#photoBook{box-sizing:border-box;width:min(880px,96vw);max-width:96vw;height:min(680px,94dvh);max-height:94dvh;padding:0;border:0;border-radius:26px;background:#fff8e6;color:#5a3f30;overflow:hidden;box-shadow:0 14px 44px #3a261a66}
#photoBook:focus{outline:0}
#photoBook::backdrop{background:#33251c80}
#photoBook .pbPage{display:flex;flex-direction:column;height:100%;min-height:0}
#photoBook .pbHead{display:flex;align-items:center;gap:10px;padding:13px 16px 11px;background:#f7dfa9;border-bottom:3px dotted #e3bd77}
#photoBook h2{margin:0;font-size:21px;flex:1;min-width:0}
#photoBook h2 small{font-size:14px;font-weight:600;color:#8a6641;margin-left:6px}
#photoBook button{border:0;border-radius:13px;min-height:44px;padding:8px 15px;background:#fffdf4;color:#5a3f30;font:inherit;font-weight:700;font-size:15px;box-shadow:0 2px 0 #cfae7a;cursor:pointer;word-break:keep-all}
#photoBook button.main{background:#23766b;color:#fffbea;box-shadow:0 3px 0 #15544c}
#photoBook button.warn{background:#d9534a;color:#fff;box-shadow:0 3px 0 #a5352e}
#photoBook button:disabled{opacity:.5;cursor:default}
#photoBook button:focus-visible{outline:3px solid #23766b;outline-offset:2px}
#photoBook .pbNote{margin:0;padding:9px 18px;font-size:14px;background:#fff1cc;color:#7a5a35;word-break:keep-all}
#photoBook .pbNote:empty{display:none}
#photoBook .pbGrid{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:18px;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:16px;align-content:start;grid-auto-rows:max-content}
#photoBook .pbGrid button{position:relative;padding:8px 8px 9px;border-radius:9px;background:#fffefa;box-shadow:0 3px 9px #6b4a2a3d;display:grid;gap:6px;font-size:13px;color:#8a6641}
#photoBook .pbGrid img{width:100%;aspect-ratio:1;object-fit:contain;background:#efe5cd;border-radius:4px;display:block}
#photoBook .pbTag{position:absolute;top:2px;right:2px;background:#e8574f;color:#fff;border-radius:11px;padding:3px 9px;font-size:12px}
#photoBook .pbEmpty{grid-column:1/-1;margin:auto;text-align:center;line-height:1.7;padding:50px 12px;word-break:keep-all}
#photoBook .pbStage{flex:1;min-height:0;display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr);place-items:center;padding:14px;background:#efe2c4;position:relative;overflow:hidden}
#photoBook .pbStage canvas{max-width:100%;max-height:100%;border-radius:3px;box-shadow:0 5px 18px #5a3a1f55;touch-action:none}
#photoBook .pbLeaf{outline:0;touch-action:pan-y}
#photoBook .pbLeaf canvas{touch-action:pan-y;user-select:none}
#photoBook .pbLeaf .fromRight{animation:pbTurnIn .26s ease-out}
#photoBook .pbLeaf .fromLeft{animation:pbTurnIn .26s ease-out;--from:-34px}
@keyframes pbTurnIn{from{opacity:0;translate:var(--from,34px) 0}}
#photoBook .pbWait{margin:0;color:#8a6641;animation:pbWait .3s .35s both}
@keyframes pbWait{from{opacity:0}}
#photoBook .pbTurn{position:absolute;top:50%;translate:0 -50%;width:54px;height:54px;min-height:0;padding:0;border-radius:50%;background:#fffdf4;border:3px solid #f2b63f;box-shadow:0 4px 0 #d99a2b,0 7px 14px #5a3a1f40;display:grid;place-items:center;transition:scale .12s}
#photoBook .pbTurn.before{left:14px}#photoBook .pbTurn.after{right:14px}
#photoBook .pbTurn svg{width:28px;height:28px;fill:none;stroke:#e8743f;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
#photoBook .pbTurn:hover{background:#fff1cc;scale:1.07}
#photoBook .pbTurn:active{scale:.94;box-shadow:0 2px 0 #d99a2b}
#photoBook .pbPeople{display:flex;gap:8px;padding:12px 18px 0;overflow-x:auto;overscroll-behavior:contain;flex:none}
#photoBook .pbPeople button{flex:none;min-height:40px;padding:6px 14px;background:#f4e3bd;box-shadow:none}
#photoBook .pbPeople button[aria-pressed=true]{background:#23766b;color:#fffbea}
#photoBook .pbPic{width:100%;aspect-ratio:1;background:#efe5cd;border-radius:4px;display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr);place-items:center;overflow:hidden}
#photoBook .pbPic>*{width:100%;height:100%;object-fit:contain;display:block}
#photoBook .pbActs{display:flex;flex-wrap:wrap;justify-content:center;gap:9px;padding:12px 14px calc(13px + env(safe-area-inset-bottom))}
#photoBook .pbHint{flex-basis:100%;text-align:center;font-size:14px;color:#8a6641;margin:0;word-break:keep-all}
#photoBook nav{display:flex;gap:6px;padding:9px 12px 0}
#photoBook nav button{flex:1;padding:6px 2px;min-width:0;background:#f4e3bd;box-shadow:none;border-radius:14px 14px 0 0}
#photoBook nav button[aria-current=true]{background:#fff8e6;color:#1c665c;box-shadow:inset 0 3px 0 #23766b}
#photoBook .pbTray{height:112px;display:flex;align-items:center;gap:9px;padding:6px 14px;overflow-x:auto;overscroll-behavior:contain}
#photoBook .pbTray>*{flex:none}
#photoBook .pbTray button{min-width:66px}
#photoBook .pbTray button[aria-pressed=true]{box-shadow:0 0 0 3px #23766b}
#photoBook .pbTray .pic{padding:5px;display:grid;gap:3px;justify-items:center;font-size:12px;min-width:82px;background:#fffefa}
#photoBook .pbTray .pic canvas{width:70px;height:62px;object-fit:contain}
#photoBook .pbTray .ink{min-width:40px;width:40px;min-height:40px;padding:0;border-radius:50%;border:2px solid #d9bd8a}
#photoBook .pbTray .nib{min-width:44px;padding:0;display:grid;place-items:center}
#photoBook .pbTray .nib i{display:block;border-radius:50%;background:#5a3f30}
#photoBook .pbTray input{font:inherit;font-size:16px;width:min(230px,44vw);min-height:44px;box-sizing:border-box;padding:8px 13px;border:2px solid #d9bd8a;border-radius:14px;background:#fffefa;color:#5a3f30}
#photoBook .pbTools{position:absolute;left:50%;bottom:8px;translate:-50% 0;display:flex;gap:7px}
#photoBook .pbTools[hidden]{display:none}
#photoBook .pbTools button{min-height:40px;padding:5px 12px;font-size:14px}
@media(max-width:560px){#photoBook{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;border-radius:0}#photoBook .pbGrid{grid-template-columns:repeat(2,1fr);padding:13px;gap:12px}#photoBook .pbHead{padding:9px 11px}#photoBook h2{font-size:18px}#photoBook nav{padding:7px 7px 0;gap:4px}}
@media(max-height:460px){#photoBook{height:100dvh;max-height:100dvh}#photoBook .pbHead{padding:5px 11px}#photoBook .pbTray{height:74px}#photoBook .pbTray .pic{min-width:62px}#photoBook .pbTray .pic canvas{width:44px;height:36px}#photoBook .pbActs{padding:7px 12px}#photoBook button{min-height:40px}#photoBook .pbStage{padding:7px}}
#game.framing>:not(canvas,.photoKeep,#pad,#note){visibility:hidden}
#photoFrame{position:absolute;z-index:6;pointer-events:none;border:3px solid #fffdf4;border-radius:10px;box-shadow:0 0 0 200vmax #1d1712a3}
#photoFrame i{position:absolute;background:#ffffff59}
#photoFrame i:nth-child(1){left:33.3%;top:0;bottom:0;width:1px}#photoFrame i:nth-child(2){left:66.6%;top:0;bottom:0;width:1px}
#photoFrame i:nth-child(3){top:33.3%;left:0;right:0;height:1px}#photoFrame i:nth-child(4){top:66.6%;left:0;right:0;height:1px}
#photoFrame b{position:absolute;inset:0;display:grid;place-items:center;font-size:min(34vh,150px);color:#fffdf4;text-shadow:0 5px 0 #5a3f30b3}
#photoBar{position:absolute;z-index:9;left:0;right:0;bottom:max(12px,env(safe-area-inset-bottom));display:flex;align-items:center;justify-content:center;gap:9px;pointer-events:none}
#photoBar>*{pointer-events:auto}
#photoBar div{display:flex;gap:8px;flex-wrap:wrap}
#photoBar button{border:0;min-height:46px;padding:8px 14px;border-radius:13px;background:#fff8e6;color:#5a3f30;font:inherit;font-weight:700;font-size:15px;box-shadow:0 3px 0 #0003;word-break:keep-all}
#photoBar #photoShoot{width:82px;height:82px;border-radius:50%;padding:0;background:#e8574f;color:#fff;border:6px solid #fffdf4;font-size:18px;flex:none}
#photoFrame[hidden],#photoBar[hidden]{display:none}
#photoFlash{position:absolute;inset:0;z-index:12;background:#fff;pointer-events:none;opacity:0}
#photoFlash.go{animation:photoFlash .5s ease-out}
@keyframes photoFlash{0%{opacity:.95}100%{opacity:0}}
@media(max-width:620px){#photoBar{gap:7px;padding:0 8px}#photoBar div{display:grid;grid-template-columns:1fr 1fr;flex:1;gap:6px}#photoBar div:last-child{padding-right:0}#photoBar button{padding:5px 4px;font-size:13px;min-height:44px}#photoBar #photoShoot{width:74px;height:74px;font-size:16px}#game.framing #pad{bottom:132px}}
@media(max-height:500px){#photoBar #photoShoot{width:58px;height:58px;border-width:4px;font-size:14px}#photoBar button{min-height:42px;font-size:13px;padding:4px 10px}#photoBar{bottom:5px}}
@media(min-width:700px){#photoBook .pbLeaf{padding-inline:80px}#photoBook .pbTools{left:auto;right:12px;bottom:50%;translate:0 50%;flex-direction:column}}
@media(max-width:560px){#photoBook .pbTurn{width:48px;height:48px}#photoBook .pbTurn.before{left:8px}#photoBook .pbTurn.after{right:8px}#photoBook .pbPeople{padding:10px 13px 0}}
@media(prefers-reduced-motion:reduce){#photoFlash.go,#photoBook .pbLeaf canvas,#photoBook .pbWait{animation:none}}
`
let styled=false
export function photoLook(){if(styled)return;styled=true;const s=document.createElement('style');s.textContent=photoCss;document.head.append(s)}
export function el<K extends keyof HTMLElementTagNameMap>(tag:K,props:Partial<HTMLElementTagNameMap[K]>={},...inside:(Node|string)[]){
 const e=document.createElement(tag);Object.assign(e,props);e.append(...inside);return e
}
export const button=(text:string,onclick:()=>void,className='')=>el('button',{type:'button',className,onclick},text)
/** Asks once more on the button itself before doing what cannot be undone. */
export function sureButton(text:string,sure:string,run:()=>void){
 const b=button(text,()=>{if(b.className==='warn')return run();b.className='warn';b.textContent=sure;setTimeout(()=>{b.className='';b.textContent=text},4000)})
 return b
}
