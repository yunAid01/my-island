// What lies over the picture on a trip: the bar with the way home, the loading
// pill, and the sea mist that hides the change from the ride to the island.
const css=`body.island-riding #game>:not(canvas){visibility:hidden!important}
#islandTrip{position:fixed;inset:0;z-index:90;display:grid;grid-template-rows:auto 1fr;color:#5f4636;overflow:hidden}
#islandTrip[hidden],#islandTrip [hidden]{display:none!important}
#islandTrip .top{position:relative;z-index:2;display:flex;align-items:center;gap:12px;padding:calc(6px + env(safe-area-inset-top)) 12px 6px;background:#fffaea}
#islandTrip button{min-height:44px;padding:0 18px;border:0;border-radius:14px;background:#ffdf93;color:#5b3a2b;font:inherit;font-weight:800;white-space:nowrap;cursor:pointer;box-shadow:0 3px 0 #dcb765}
#islandTrip button:active{transform:translateY(2px);box-shadow:0 1px 0 #dcb765}
#islandTrip button:focus-visible{outline:3px solid #f0a23a;outline-offset:2px}
#islandTrip b{font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#islandTrip b small{margin-left:8px;font-size:14px;color:#7d6250}
#islandTrip .view{position:relative;min-height:0}
#islandTrip iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
#islandTrip .mist{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .7s ease-in-out;background:radial-gradient(circle at 24% 38%,#fff 0 18%,#fff0 46%),radial-gradient(circle at 76% 62%,#fff 0 20%,#fff0 50%),linear-gradient(#dcecf2,#f3f7f4 58%,#cfe3e6)}
#islandTrip[data-stage=land] .mist,#islandTrip[data-stage=lost] .mist{opacity:1}
#islandTrip .wait{position:absolute;left:50%;bottom:calc(26px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2;display:grid;justify-items:center;gap:8px;padding:12px 18px;width:max-content;max-width:calc(100vw - 32px);box-sizing:border-box;border-radius:20px;background:#fffaeaf2;font-size:16px;font-weight:800;text-align:center;word-break:keep-all}
#islandTrip progress{width:min(260px,66vw);height:12px;accent-color:#3f9a8c}
#islandTrip[data-stage=clear]{pointer-events:none}#islandTrip[data-stage=clear] .top{visibility:hidden}
#islandTrip [data-trip-skip]{margin-left:auto}
#islandTrip:is([data-stage=out],[data-stage=home]) .top{background:linear-gradient(#fffaeae6,#fffaea00);padding-bottom:22px}
@media(max-width:560px){#islandTrip .top{gap:8px}#islandTrip button{padding:0 13px}#islandTrip b{font-size:16px}#islandTrip b small{display:block;margin:0;font-size:13px}}
@media(prefers-reduced-motion:reduce){#islandTrip .mist{transition:none}}
`
export type Stage='idle'|'out'|'land'|'clear'|'isle'|'home'|'lost'
export function tripHud(id='islandTrip',back='꾸익역'){
 const box=document.createElement('section');box.id=id;box.hidden=true
 box.innerHTML='<style>'+css.replaceAll('#islandTrip','#'+id)+'</style><div class="top"><button data-trip-home></button><b><span></span><small></small></b><button data-trip-skip>빨리 가기 ▸</button></div><div class="view"><div class="mist"></div><div class="wait"><span role="status"></span><progress max="1"></progress><button data-trip-retry>다시 해보기</button></div></div>'
 document.body.append(box)
 const find=<E extends HTMLElement>(q:string)=>box.querySelector<E>(q)!,put=(e:HTMLElement,t:string)=>{if(e.textContent!==t)e.textContent=t}
 const name=find('b span'),caption=find('b small'),wait=find('.wait'),text=find('.wait span'),bar=find<HTMLProgressElement>('progress')
 const home=find<HTMLButtonElement>('[data-trip-home]'),skip=find<HTMLButtonElement>('[data-trip-skip]'),again=find<HTMLButtonElement>('[data-trip-retry]')
 return {box,home,skip,again,
  stage(now:Stage){
   box.dataset.stage=now;box.hidden=now==='idle'
   document.body.classList.toggle('island-riding',now==='out'||now==='home'||now==='land')
   skip.hidden=now!=='out'&&now!=='home';wait.hidden=now==='isle'||now==='home'||now==='clear';again.hidden=now!=='lost';bar.hidden=now==='lost'
   put(home,now==='out'?'그만두기':back+'으로');home.hidden=now==='home'
  },
  title(to:string,where=''){put(name,to);put(caption,where)},
  say(words:string){put(text,words)},
  loaded(part:number){bar.value=part},
  /** The island sits under the mist, which then clears. */
  show(view:HTMLIFrameElement){find('.mist').before(view)}
 }
}
