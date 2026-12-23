// The stickers belong to the address, independent of wardrobe and display order.
const addresses=[
 ['park-pup','#ed6a52','#ae4034','M4 28L20 6L44 6L58 28Z',
  '<path d="M3 8Q9 5 15 10Q21 5 27 8V25Q21 22 15 27Q9 22 3 25Z" fill="#fff7df"/><path d="M15 10V26M7 13L11 14M7 18L11 19M23 13L19 14M23 18L19 19" stroke="#b77944" stroke-width="1.6"/>'],
 ['kang','#67b76d','#277358','M4 28Q15 21 21 6L43 6Q47 19 58 27Z',
  '<path d="M2 21Q0 14 6 14L10 7H21L25 14Q29 14 28 21Z" fill="#ed7457"/><path d="M11 9H20L22 13H9Z" fill="#fff" stroke="none"/><g fill="#704637"><circle cx="8" cy="22" r="3"/><circle cx="22" cy="22" r="3"/></g>'],
 ['min','#4bb6ac','#237d76','M4 28L18 10L31 3L45 10L58 28Z',
  '<path d="M5 24L2 8L10 14L15 4L20 14L28 8L25 24Z" fill="#ffc247"/><path d="M6 20H24" stroke="#e78235"/><circle cx="15" cy="16" r="2.3" fill="#ca446c" stroke="none"/>'],
 ['hyoseon','#f388a7','#b5456c','M4 28Q10 4 31 4Q51 4 58 28Z',
  '<path d="M11 25Q-2 17 4 10Q5 6 9 8Q14 1 20 7Q25 6 26 11Q32 17 19 25Z" fill="#ffae98"/><path d="M15 9V20M9 12L12 20M21 12L18 20" stroke="#fffae9"/>'],
 ['hyerin','#b7e76e','#477835','M4 28L12 10L38 5Q40 14 58 27Z',
  '<g fill="#854c39" stroke="none"><path d="M6 21Q15 3 24 21Q25 27 16 25Q6 28 6 21Z"/><ellipse cx="5" cy="13" rx="3" ry="4"/><ellipse cx="12" cy="7" rx="3" ry="4"/><ellipse cx="20" cy="8" rx="3" ry="4"/><ellipse cx="26" cy="14" rx="3" ry="4"/></g>']
] as const

function illustration(view:string,art:string){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" stroke="#603e30" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'+art+'</svg>'
 return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")'
}
function cottage([,tile,shade,shape,stamp]:typeof addresses[number]){
 return illustration('0 0 72 60',`
 <ellipse cx="33" cy="52" rx="29" ry="4" fill="#e1c298" stroke="none"/>
 <path fill="#c27851" d="M12 21V7H19V20"/>
 <rect fill="#fff6d8" x="10" y="4" width="11" height="5" rx="2"/>
 <path fill="#ffdf9c" d="M9 24H53V50Q34 54 9 50Z"/>
 <path fill="#dc9454" stroke="none" d="M10 29H52V35Q27 31 10 34ZM10 46L52 48V50H10"/>
 <path fill="${shade}" d="${shape}" transform="translate(0 3)"/>
 <path fill="${tile}" d="${shape}"/>
 <path d="M17 20L22 13M24 22L27 16M40 19L37 13" fill="none" stroke="#fff2d7" opacity=".58"/>
 <path d="M12 27L29 13Q32 11 35 14L49 28" fill="#fff0c7"/>
 <path d="M12 27L30 12Q32 10 35 13L50 27" fill="none" stroke="#fff9ef" stroke-width="4"/>
 <circle cx="31" cy="24" r="3.5" fill="#ffd252"/>
 <path d="M24 51V39C24 28 38 28 38 39V51Z" fill="${shade}"/>
 <path d="M28 40V37Q29 34 31 35" stroke="#fff4cd" stroke-width="1.6" fill="none"/>
 <circle cx="34" cy="43" r="1.8" fill="#ffde72" stroke="none"/>
 <path d="M14 35H21V43H14Z" fill="#fff8c9" stroke-width="1.6"/>
 <path d="M5 51Q2 47 6 45Q6 41 10 43Q15 44 13 51Z" fill="#8ac76d"/>
 <g transform="translate(42 29) rotate(-8 15 15)"><circle cx="15" cy="15" r="14.6" stroke="#fffdf1" stroke-width="2.8" fill="#ffe39e"/>${stamp}</g>`)
}
const sign=illustration('0 0 200 48',`
 <path d="M6 8L13 5L188 3L196 7L198 38L190 44L12 45L3 39L4 27L9 24L4 22Z" fill="#9c5b35" stroke="#794027"/>
 <path d="M6 9L13 6L188 4L195 8L196 35L191 38L10 40L5 36L5 28L12 25L5 21Z" fill="#b36b3e" stroke="none"/>
 <path d="M14 9L180 7M17 36L53 35M163 35L188 34M164 12Q175 9 184 12M13 13Q19 10 31 13" fill="none" stroke="#e49a60" stroke-width="1.6"/>
 <g fill="#ffce76" stroke-width="1.5"><circle cx="18" cy="23" r="3.3"/><circle cx="182" cy="22" r="3.3"/></g>`)
const clapper=illustration('0 0 42 42',`
 <g transform="rotate(-10 21 21)">
 <rect x="6" y="13" width="30" height="23" rx="4" fill="#39766a"/>
 <path d="M6 13H36V19H6Z" fill="#fff8d6"/>
 <path d="M6 13L8 19H13L11 13M20 13L22 19H27L25 13" fill="#593f32" stroke="none"/>
 <path d="M6 13L5 7L34 3L35 9Z" fill="#fff8d6"/>
 <path d="M12 6L10 12L16 11L18 5M25 4L23 10L29 9L31 4" fill="#593f32" stroke="none"/>
 <path fill="#fff9e1" stroke="none" d="M18 22L27 27L18 32Z"/></g>`)

const scope='#neighborPanel:not(.cottage)'
const skins=addresses.map(item=>`${scope} .neighborList li[data-neighbor="${item[0]}"],${scope}.talking[data-neighbor="${item[0]}"]{--address:${cottage(item)};--roof:${item[2]}}`).join('\n')

const sheet=skins+`
${scope}{
 color:#593f32;width:min(442px,94vw);max-height:94dvh;padding:17px 23px;
 background-color:#fff8e2;background-image:radial-gradient(#c98a4930 .7px,transparent .9px);background-size:8px 8px;
 border:4px solid #fffdf1;border-radius:34px 30px 39px 29px / 29px 35px 31px 37px;
 box-shadow:0 5px #ddbc8d,0 12px 32px #331f1b50,inset 0 0 0 1px #dfb9786e;
 scrollbar-width:thin;overscroll-behavior:contain;letter-spacing:-.04em;line-height:1.35
}
${scope}::backdrop{background:#18372f5e;backdrop-filter:blur(2px)}
${scope} .neighborTitle h2{display:flex;align-items:center;justify-content:center;color:#fff9df;background:${sign} center / contain no-repeat;font-size:20px;font-weight:900;text-shadow:0 2px #673f2dc7;transform:rotate(-1.5deg);height:49px;width:200px;padding-bottom:3px}
${scope} button{border:none;border-radius:18px 21px 18px 20px;background:#f5e6c4;color:#65412f;min-height:40px;font-weight:800;letter-spacing:-.04em;padding:8px 15px;box-shadow:inset 0 -3px #6b3b1b18;white-space:normal}
${scope} .close{font-size:13px;min-height:34px;padding:6px 12px;background:#efe0c1}
${scope} :is(.visit,.next){background:#26796a;color:#fffdf2;box-shadow:inset 0 -3px #13473240}
${scope} .visitHome,${scope} .neighborActions .houseVisit{background:#ffdf88!important;color:#624021}
${scope} .letter{background:#fbc9af}
${scope} button:focus-visible{outline:3px solid #d06f40;outline-offset:2px}
@media(hover:hover){${scope} button:hover{filter:brightness(.97);box-shadow:0 0 0 2px #fff9ea,0 0 0 4px #e7aa58}}
${scope} .neighborList{margin:14px 0 0}
${scope} .neighborList li{display:grid;grid-template-columns:minmax(0,1fr) auto auto;grid-template-rows:auto auto;column-gap:9px;row-gap:2px;position:relative;--picture:62px;padding:12px 0 12px calc(var(--picture) + 8px);border-top:1px dashed #d8bd92}
${scope} .neighborList strong{grid-column:1;grid-row:1;font-size:17px;font-weight:900}
${scope} .neighborList strong:before{content:"";clip-path:none;position:absolute;left:0;top:50%;transform:translateY(-50%);width:var(--picture);height:100%;background:var(--address) center/contain no-repeat}
${scope} .neighborList span{grid-column:1;grid-row:2;font-size:12px;color:#826245;word-break:keep-all}
${scope} .neighborList button{grid-row:1/3}
${scope} .neighborList+p{padding:10px 5px 0;margin:0;text-align:center;text-wrap:balance;border-top:1px dashed #d8bd92;color:#7a5b42}
${scope} .visitBotta{display:flex;gap:8px;justify-content:center;align-items:center;background:#f7dfb7;padding:5px;min-height:45px;margin-top:9px}
${scope} .visitBotta:before{content:"";width:31px;height:31px;background:${clapper} center / contain no-repeat}
${scope}.talking{width:min(542px,94vw);padding:12px 23px 19px;border-radius:43px 36px 49px 32px / 39px 47px 32px 40px;margin:auto auto max(4dvh,env(safe-area-inset-bottom))}
${scope}.talking::backdrop{background:linear-gradient(transparent 54%,#26352838);backdrop-filter:none}
${scope}.talking .neighborTitle h2{background:var(--roof);height:40px;width:auto;gap:6px;padding:0 17px 0 4px;border-radius:19px 25px 15px 21px;box-shadow:inset 0 -3px #60312126;font-size:18px}
${scope}.talking .neighborTitle h2:before{content:"";width:44px;height:43px;background:var(--address) center/contain no-repeat;transform:rotate(5deg)}
${scope} .neighborBio{display:block;margin:10px 0 0;color:#80614a;letter-spacing:-.02em;font-size:12px;word-break:keep-all}
${scope} .neighborLine{margin:7px 0 14px;font-size:clamp(17px,3vw,20px);font-weight:750;line-height:1.46;word-break:keep-all;overflow-wrap:anywhere}
${scope} .neighborActions{border-top:1px dashed #dbbf8c;padding-top:12px;gap:7px}
${scope} .neighborActions button{padding:8px 10px;font-size:14px;word-break:keep-all}
${scope} .neighborActions .shareTea{background:#d3eed3;color:#24604d}
${scope} .neighborActions .shareCookie{background:#ffe3aa;color:#7d3d1d}
${scope}.havingSnack :is(.neighborActions,.neighborBio){display:none}
${scope}.havingSnack .neighborLine{margin-block:7px 0;font-size:16px}
${scope}:not(.talking) .neighborTitle h2{white-space:nowrap;font-size:16px}
@media(max-width:490px){
 ${scope},${scope}.talking{padding:13px 14px 16px}
 ${scope} .neighborList li{--picture:52px;column-gap:6px}
 ${scope} .neighborList button{padding:8px 13px}
 ${scope} .neighborActions button{flex:1 0 42%;font-size:13px}
}
@media(max-width:365px){
 ${scope} .neighborList li{--picture:42px;padding-left:46px}
 ${scope} .neighborList span{font-size:11px}
 ${scope} .neighborList button{font-size:13px;padding:8px 10px}
 ${scope} .neighborTitle h2{width:172px;font-size:18px}
}
@media(max-height:650px){
 ${scope} .neighborList li{padding-block:7px;--picture:41px}
 ${scope} .neighborList{margin-top:6px}
}
@media(max-height:490px) and (min-width:490px){
 ${scope}.talking{padding:6px 16px 10px;margin-bottom:10px}
 ${scope}.talking .neighborTitle h2{height:33px;font-size:16px}
 ${scope} .neighborBio{margin:3px 0 0}
 ${scope} .neighborLine{margin:3px 0 7px;font-size:16px}
 ${scope} .neighborActions{padding-top:7px}
 ${scope} .neighborActions button{font-size:12px;padding:6px 8px;min-height:34px}
}
@media(prefers-reduced-motion:no-preference){
 @keyframes villageNoteIn{from{opacity:.4;transform:translateY(8px) rotate(-.8deg)}to{opacity:1;transform:none}}
 ${scope}[open]{animation:villageNoteIn .18s ease-out}
}
`

export function neighborStationery(panel:HTMLDialogElement):void{
 const doc=panel.ownerDocument
 if(doc.getElementById('villageStationery'))return
 const style=doc.createElement('style')
 style.id='villageStationery'
 style.textContent=sheet
 doc.head.append(style)
}
