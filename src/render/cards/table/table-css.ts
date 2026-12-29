// Name tags and the touch areas that lie exactly over what is drawn.
export const tableCss=`.ct{position:absolute;inset:0;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
.ct canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.ct .ct-keys button{all:unset!important;position:absolute!important;box-sizing:border-box!important;cursor:pointer!important;border-radius:8px!important;touch-action:none!important;color:transparent!important;font-size:1px!important;-webkit-tap-highlight-color:transparent!important;left:var(--x)!important;top:var(--y)!important;width:var(--w)!important;height:var(--h)!important;z-index:var(--z)!important}
.ct .ct-keys button[aria-disabled=true]{cursor:default!important}
.ct .ct-keys button:focus-visible{outline:3px solid #d9ffb0!important;outline-offset:1px!important}
.ct-keys [data-badge]:after{content:attr(data-badge);position:absolute;right:-7px;top:-9px;min-width:22px;height:22px;border-radius:11px;background:#e2543f;color:#fff8e6;font:800 13px/22px var(--island-font);text-align:center;box-shadow:0 2px 5px #0005}
.ct-name{position:absolute;transform:translate(-50%,-100%);display:grid;justify-items:center;padding:6px 14px 7px;border-radius:17px;background:#fffaeaf2;color:#5b4033;font-weight:800;font-size:14px;line-height:1.2;white-space:nowrap;box-shadow:0 3px 0 #cfb58e99,0 7px 16px #20100b44;pointer-events:none}
.ct-name small{font-size:11.5px;color:#8d6b57;font-weight:700}
.ct-name.current{background:#ffe07e;box-shadow:0 3px 0 #c98f38,0 0 0 4px #ffe9a455}
.ct-name.current:before{content:"";position:absolute;bottom:-7px;width:14px;height:14px;border-radius:4px;background:#ffe07e;transform:rotate(45deg);z-index:-1}
.ct-name.thinks small:after{content:" · 생각 중…";animation:ctThinks 1.1s ease-in-out infinite alternate}
.ct-name.edge em{display:none}
.ct-name em{font-style:normal;margin-top:4px;padding:3px 11px 4px;border-radius:12px;background:#d9f7bf;color:#33604a;font-size:14px;animation:ctSaid .35s cubic-bezier(.2,1.4,.4,1) .35s both}
@keyframes ctThinks{from{opacity:.35}}@keyframes ctSaid{from{opacity:0;scale:.6}}
@media(max-width:560px){.ct-name em{font-size:12px;padding:2px 9px 3px}.ct-name{font-size:12.5px;padding:4px 10px 5px}.ct-name small{font-size:10.5px}}
.ct-look{position:absolute!important;top:42%;width:40px;height:64px;min-height:0!important;padding:0!important;border:0!important;border-radius:20px!important;background:#fffaeacc!important;color:#5b4033!important;font-size:22px!important;line-height:1;box-shadow:0 3px 9px #20100b44!important;z-index:400;cursor:pointer}
.ct-look[data-look="-1"]{left:max(6px,env(safe-area-inset-left))}.ct-look[data-look="1"]{right:max(6px,env(safe-area-inset-right))}
.ct-look[aria-pressed=true]{background:#d9f7bf!important}.ct-look[hidden]{display:none}`
