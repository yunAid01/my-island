// The look of the window in which the owner picks who comes along.
export const style=`
#petStay#petStay{width:min(94vw,620px);max-width:94vw;max-height:90dvh;box-sizing:border-box;padding:15px 17px 17px;border:0;border-radius:24px;background:#fff8ea;color:#5d4233;overflow:hidden;word-break:keep-all}
#petStay[open]{display:flex;flex-direction:column;gap:11px}
#petStay::backdrop{background:#3d332766}
#petStay button{font:inherit;font-weight:800;color:inherit;border:0;cursor:pointer}
#petStay button:focus-visible{outline:3px solid #d9822b;outline-offset:1px}
#petStay .front{display:flex;align-items:center}
#petStay h2{flex:1;margin:0;font-size:20px;letter-spacing:-.04em}
#petStay [data-close]{padding:0;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#f3e0c4;font-size:22px;line-height:1}
#petStay .sides{display:flex;flex-direction:column;gap:11px;min-height:0;overflow-y:auto;overscroll-behavior:contain}
#petStay section{padding:10px 12px 13px;border-radius:18px;background:#dcefcb}
#petStay section[data-side=home]{background:#ffe3c2}
#petStay h3{display:flex;justify-content:space-between;margin:0 2px 8px;font-size:15px}
#petStay .pets{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px;min-height:112px}
#petStay .pets:empty::after{content:'아무도 없어';grid-column:1/-1;align-self:center;text-align:center;opacity:.6;font-size:14px}
#petStay .pets button{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;position:relative;height:112px;padding:5px 3px 7px;border-radius:14px;background:#fffdf6;box-shadow:0 3px 0 #5d423326;font-size:14px;letter-spacing:-.05em;white-space:nowrap}
#petStay .pets canvas{width:78px;height:78px}
#petStay .pets button[data-away] canvas{opacity:.5}
#petStay .pets small{position:absolute;top:6px;right:6px;padding:2px 7px;border-radius:9px;background:#29826e;color:#fff;font-size:11px}
#petStay p{margin:0 3px;min-height:1.4em;font-size:14px;line-height:1.4}
#petStay .deal{display:flex;gap:9px}
#petStay .deal button{flex:1;min-height:46px;border-radius:14px;background:#f3e0c4;box-shadow:0 3px 0 #d9bd93;font-size:16px}
#petStay .deal [data-done]{flex:1.6;background:#2f8a68;box-shadow:0 3px 0 #1d6048;color:#fff}
#petStay .deal button:disabled{opacity:.45;cursor:default}
@media(max-height:520px){#petStay .sides{flex-direction:row;align-items:flex-start}#petStay section{flex:1;min-width:0}}
`
