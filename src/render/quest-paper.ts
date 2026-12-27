export const paper=`
#questPages,#islandTale{
 --inkLine:var(--brush,radial-gradient(ellipse 54% 15% at 50% 78%,#ffda66 80%,transparent 85%));
 font-family:var(--island-font,Jua,ui-rounded,'Malgun Gothic',sans-serif);letter-spacing:-.035em;word-break:keep-all
}
#questPages{width:min(94vw,530px);max-width:none;max-height:90dvh;border:0;overflow:hidden;background:#fffaea;color:#5f4636}
#questPages[open]{display:flex;flex-direction:column}
#questPages#questPages{padding:14px 17px 16px}
#questPages .cover,#questPages .nextStop,#questPages .headline{display:flex;gap:9px;align-items:center}
#questPages#questPages .cover{padding:0 5px 6px}
#questPages h2,#questPages h3,#questPages p{margin:0}
#questPages h2{font-size:21px;line-height:1.35}
#questPages .cover p{font-size:13px;color:#805f41}
#questPages .cover svg{width:40px;flex:none}
#questPages button{padding:8px 14px;flex:none;border:0;min-height:44px;font-size:15px;font-weight:750;cursor:pointer;color:#fffbea;background:#217664}
#questPages#questPages .cover button{margin-left:auto;width:44px;border-radius:50%;font-size:23px;padding:0;box-shadow:none}
#questPages#questPages#questPages #questTales{background:none!important;color:#186552;box-shadow:none;border-block:2px dotted #e9ddbf;border-radius:0;margin:4px 0 0!important;padding:6px}
#questPages button:focus-visible{outline:3px solid #d6863c;outline-offset:-2px}
#questPages#questPages .sheets{min-height:0;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:thin;scrollbar-color:#d6b482 transparent;margin:0;padding:6px 5px;background:none;box-shadow:none;border-radius:0}
#questPages#questPages .sheets h3{display:flex;gap:8px;align-items:center;justify-content:space-between;font-size:16px;background:none;color:#175e52;padding:8px 2px}
#questPages article{display:grid;grid-template-columns:52px 1fr;align-items:start;gap:12px;padding:14px 0;border-top:2px dotted #e6d8b6}
#questPages .stampArt{margin-top:5px}
#questPages .stampArt svg{width:100%}
#questPages .headline{flex-wrap:wrap;gap:4px 9px}
#questPages .headline b{font-size:17px;color:#16594e}
#questPages .headline span{font-size:14px;color:#745437}
#questPages .headline strong{margin-left:auto;line-height:1.3;font-size:14px;color:#72431e;background:#fff0bc;border-radius:12px;padding:2px 8px}
#questPages article p{margin:6px 0;font-size:15px;line-height:1.5}
#questPages .step{color:#1b6256;font-weight:800}
#questPages progress{display:block;width:100%;height:7px;border:none;border-radius:5px;overflow:hidden;accent-color:#29957a}
#questPages progress::-webkit-progress-bar{background:#eadcba}
#questPages progress::-webkit-progress-value{background:#29957a;border-radius:5px}
#questPages .timing{color:#775a43;font-size:13px;line-height:1.5;margin-top:6px;font-variant-numeric:tabular-nums}
#questPages .first{padding:18px 10px 23px;text-align:center;line-height:1.65;font-size:15px}
#questPages .first svg{width:86px;max-height:18dvh}
#questPages .first b{display:block;color:#206956;margin:0 0 6px;font-size:19px}
#questPages#questPages .nextStop{border-top:2px dotted #e5d8b8;color:#74583c;text-align:left;padding:10px 2px 0;font-size:13px;line-height:1.5;justify-content:space-between}
#questPages .life-evaluation{border:0;box-shadow:none;background:none}
#questPages .life-sheet{padding:0 3px}
#questPages .life-caption,#questPages .life-sheet li small,#questPages .life-journey ol li small{font-size:13px}
#questPages .life-sheet li,#questPages .life-journey ol li strong{font-size:14px}
#questPages .life-journey ol li{border:0;background:none}
#questPages .life-sheet li{border-bottom:2px dotted #e9ddbb}
@media(max-width:420px){
 #questPages#questPages{padding:13px}
 #questPages article{grid-template-columns:40px 1fr;gap:8px}
 #questPages button{font-size:14px;padding-inline:9px}
}
@media(max-height:510px){
 #questPages#questPages[open]{overflow-y:auto;display:block}
 #questPages .first svg{display:none}
}
`
