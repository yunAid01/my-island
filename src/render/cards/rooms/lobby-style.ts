import {lessonCss} from './lesson.ts'
// The lobby is one sheet of cream paper: pick a game, how many, what is at stake.
const at='#onlineCardRoom'
export const lobbyStyle=`
${at}{width:min(860px,calc(100vw - 16px));max-width:none;max-height:94dvh;box-sizing:border-box;padding:0;border:3px solid #fffaed;border-radius:28px;background:radial-gradient(#fbe4b677 1px,transparent 1.6px) 0 0/13px 13px,#fff7df;color:#4c2c42;box-shadow:0 6px #ce855b,0 9px #572c46,0 19px 52px #341b5280;overflow:hidden}
${at}[open]{display:flex;flex-direction:column}
${at}::backdrop{background:#4a2f1f7a}
${at} header{position:static;display:flex;align-items:center;gap:10px;padding:16px 20px 8px;background:none;box-shadow:none;flex:none}
${at} h2{margin:0 auto 0 0;font-size:24px;line-height:1.2}${at} h2 small{display:block;font-size:12px;color:#a34054}
${at} h3{margin:14px 0 6px;font-size:14px;color:#8a5a3c}
${at} main{min-height:0;flex:1;overflow:auto;overscroll-behavior:contain;padding:2px 20px 20px}
${at} button{border:0;cursor:pointer;color:inherit}
${at} .oc-purse{font-size:14px;padding:6px 12px;border-radius:14px;background:#fffdf3;box-shadow:0 2px 0 #e4c492;white-space:nowrap}
${at} .oc-shut{width:44px;height:44px;border-radius:14px;background:#f6dfb4;box-shadow:0 3px #d1a074;font-size:20px;padding:0}
${at} .oc-tiles{display:grid;grid-template-columns:repeat(9,1fr);gap:9px;padding:6px 3px 5px}
${at} .oc-tiles button{min-width:0;padding:6px 2px 9px;border-radius:14px;background:#ffe9c6;box-shadow:0 4px #e0b57f;font-size:15px;word-break:keep-all;line-height:1.2;transition:transform .15s}
${at} .oc-tiles button:nth-child(n+7):not(:last-child){background:#ffdcd3;box-shadow:0 4px #e2a493}${at} .oc-tiles button:last-child{background:#e9deff;box-shadow:0 4px #b7a5da}
${at} .oc-tiles canvas{display:block;width:100%;height:auto;margin-bottom:6px}
${at} .oc-tiles small{display:block;font-size:11px;color:#8d6b57}
${at} .oc-tiles [aria-pressed=true]{transform:translateY(-3px);outline:3px solid #5fae4b;background:#eaf8d9!important;box-shadow:0 5px #5fae4b!important}
${at} .oc-two{display:grid;grid-template-columns:1.25fr 1fr;gap:6px 22px;align-items:start}
${at} .oc-row{display:flex;flex-wrap:wrap;gap:7px}
${at} .oc-row button{flex:1;min-width:52px;min-height:44px;padding:6px 8px;border-radius:14px;background:#fffdf3;box-shadow:0 3px 0 #e4c492;font-size:15px}
${at} .oc-row [aria-pressed=true]{background:#ffd668;box-shadow:0 3px 0 #c98f38}
${at} .oc-row button:disabled{opacity:.45;cursor:default}
${at} .oc-note{margin:6px 0 0;font-size:12.5px;line-height:1.5;color:#8a6450;word-break:keep-all}
${at} .oc-go{display:block;width:100%;min-height:52px;margin:9px 0 0;border-radius:17px;background:#14786d;color:#fff;box-shadow:0 4px #12534c;font-size:17px}
${at} .oc-go.plum{background:#633c87;box-shadow:0 4px #462953}${at} .oc-go.plain{background:#f6dfb4;color:#4c2c42;box-shadow:0 3px #d1a074;min-height:44px;font-size:15px}
${at} .oc-go:disabled{background:#c9bba5;box-shadow:0 3px #a99a83;cursor:default}
${at} .oc-seats{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0}${at} .oc-seat{padding:9px 14px;border-radius:14px;background:#fffdf3;box-shadow:0 2px 0 #e4c492}
${at} .oc-error{margin:0;padding:0 20px 6px;min-height:1.3em;font-size:13px;color:#a14b36}${at} .oc-error[data-ok=true]{color:#2f7862}
${at} :is(button,select):focus-visible{outline:3px solid #00718b;outline-offset:2px}
@media(max-width:760px){${at} [data-oc=solo],${at} [data-oc=start]{position:sticky;bottom:4px;z-index:2}${at} .oc-tiles{grid-template-columns:repeat(3,1fr)}${at} .oc-two{grid-template-columns:1fr}${at} header{padding:12px 14px 6px}${at} main{padding:2px 14px 16px}${at} h2{font-size:21px}}
${at}.at-table>:is(header,main){display:none}
${at}.at-table>.oc-error{position:absolute;z-index:5;left:50%;top:84px;transform:translateX(-50%);width:max-content;max-width:86vw;padding:7px 15px;border-radius:15px;background:#fffaeaf4;box-shadow:0 5px 14px #20100b3d}
${at}.at-table>.oc-error:is([data-ok=true],:empty){display:none}
${lessonCss(at)}`
