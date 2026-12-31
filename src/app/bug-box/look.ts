export const sheetLook=`
#bugBox{width:min(430px,94vw);padding:15px 22px 20px;max-height:92dvh;overflow-y:auto;overscroll-behavior:contain;box-sizing:border-box}
#bugBox form{margin:0;padding:0;display:block;width:auto;background:none;box-shadow:none}
#bugBox fieldset{border:0;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
#bugBox :is(legend,.words,h3){font-size:15px;font-weight:800;color:#5f4636;margin:0 0 7px;padding:0;display:block}
#bugBox .words{margin-top:15px}
#bugBox fieldset label{position:relative;display:block;margin:0}
#bugBox fieldset input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
#bugBox fieldset span{display:grid;place-content:center;min-height:44px;padding:3px 6px;border-radius:14px;background:#f5ebd0;color:#655037;font-size:14px;font-weight:700;text-align:center;word-break:keep-all;line-height:1.2}
#bugBox input:checked+span{background:#25866e;color:#fffbea}
#bugBox input:focus-visible+span{outline:3px solid #e3a52f;outline-offset:1px}
#bugBox textarea{display:block;width:100%;box-sizing:border-box;resize:vertical;min-height:96px;border:2px solid #e2cfa6;border-radius:14px;padding:10px 12px;background:#fffdf4;color:#4d3a2b;font:inherit;font-size:16px;line-height:1.5}
#bugBox p{font-size:13px;margin:7px 0 0;color:#735938;word-break:keep-all}
#bugBox .answer{min-height:20px;color:#116958;font-weight:700}
#bugBox .send{width:100%;min-height:48px;margin-top:6px;font-size:17px}
#bugBox section{margin-top:20px}
#bugBox ul{list-style:none;margin:0;padding:0}
#bugBox li{display:flex;gap:10px;justify-content:space-between;align-items:center;padding:8px 0;border-top:2px dotted #e9d9b6;font-size:14px;color:#5f4636}
#bugBox li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
#bugBox li b{flex:none;color:#846549;font-size:13px}#bugBox li b[data-state=fixed]{color:#116958}
`
