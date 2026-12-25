export const paper=`
#questPages{width:min(94vw,520px);max-width:none;max-height:88dvh;padding:0;border:4px solid #fffae8;border-radius:29px 24px 31px 19px;box-shadow:0 4px #edc081,0 9px #ad6343,0 17px 50px #402c2359;background:#fff9e8;color:#593f32;overflow:hidden;word-break:keep-all;letter-spacing:-.025em}
#questPages[open]{display:flex;flex-direction:column}
#questPages::backdrop{background:#4a2f1f7a}
#questPages .cover,#questPages .nextStop,#questPages .headline{display:flex;gap:10px;align-items:center}
#questPages .cover{background:repeating-linear-gradient(45deg,#ffffff10 0 4px,transparent 4px 10px),#26796a;color:#fffbea;border-bottom:2px dashed #fcf4caa6;box-shadow:0 4px #26796a;padding:12px 17px}
#questPages h2,#questPages h3,#questPages p{margin:0}
#questPages h2{font-size:22px;line-height:1.4;color:inherit}
#questPages .cover p{font-size:13px}
#questPages .cover svg{width:54px;flex:none;transform:rotate(-9deg)}
#questPages button{padding:10px 15px;flex:none;border:0;border-radius:13px 12px 17px 14px;font-weight:800;font-size:14px;cursor:pointer;line-height:1.45;color:white;background:#26796a;box-shadow:0 3px #16554e}
#questPages .cover button{margin-left:auto;color:#633a20;background:#ffce7a;box-shadow:0 3px #bd7043}
#questPages button:focus-visible{outline:3px solid #ed7258;outline-offset:3px}
#questPages button:hover{filter:brightness(1.07)}
#questPages .sheets{min-height:0;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:thin;scrollbar-color:#d6b482 transparent;padding:20px 18px 16px 32px;background:radial-gradient(circle at 13px 15px,#a68861 2px,#edddba 3px 5px,transparent 5.5px) 0 0/24px 33px repeat-y,linear-gradient(90deg,transparent 22px,#e49a8759 22px 23px,transparent 23px),repeating-linear-gradient(transparent 0 25px,#e9e7d3 25px 26px)}
#questPages h3{display:table;position:relative;color:#fff9ee;background:#26796a;font-size:15px;font-weight:800;padding:4px 15px;transform:rotate(-1deg);clip-path:polygon(0 0,100% 0,96% 50%,100% 100%,1% 100%,4% 53%)}
#questPages .active h3{background:#b54c3a}
#questPages .done h3{color:#604125;background:#ffcf77}
#questPages section+section{margin-top:18px}
#questPages article{display:grid;grid-template-columns:53px 1fr;align-items:start;gap:11px;padding:15px 0 11px}
#questPages article+article{border-top:2px dashed #dabf98}
#questPages .stampArt{display:block;background:#fbe7b3;border:2px solid #fffaef;outline:1.5px dashed #bc8858;border-radius:5px;transform:rotate(-5deg);margin:5px 2px}
#questPages article:nth-child(odd) .stampArt{background:#d7ead7;transform:rotate(4deg)}
#questPages .headline{flex-wrap:wrap;gap:3px 8px;line-height:1.35}
#questPages .headline b{font-size:16px;color:#184f49}
#questPages .headline span{font-size:13px;color:#644428}
#questPages .headline strong{margin-left:auto;border-bottom:4px solid #ffd39a;line-height:1.1;font-size:14px;color:#884219}
#questPages article p{margin:4px 0;font-size:14px;line-height:1.55}
#questPages .step{color:#176355;font-weight:800}
#questPages .timing{color:#75533c;font-size:12px;line-height:1.6;font-variant-numeric:tabular-nums}
#questPages .done article{padding-block:10px}
#questPages .first{padding:3px 10px 14px;text-align:center;line-height:1.7;font-size:14px}
#questPages .first svg{width:160px;max-height:18dvh}
#questPages .first b{display:block;color:#206956;margin:0 0 5px;font-size:18px}
#questPages .nextStop{border-top:2px dashed #e1bd7f;padding:12px 17px;background:#fff0c9;font-size:13px;line-height:1.55;justify-content:space-between}
@media(max-width:410px),(max-height:460px){
 #questPages .cover{padding:8px;gap:6px}
 #questPages .cover svg{width:38px}
 #questPages .cover h2{font-size:18px}
 #questPages .cover p{font-size:12px}
 #questPages .sheets{padding:16px 10px 12px 29px}
 #questPages article{grid-template-columns:36px 1fr;gap:7px}
 #questPages .headline b{font-size:14px}
 #questPages .headline strong{font-size:12px}
 #questPages .nextStop{padding:7px 9px;gap:6px;font-size:12px}
 #questPages button{font-size:13px;padding:8px}
}
@media(max-height:440px){
 #questPages{max-height:91dvh}
 #questPages .first svg{display:none}
 #questPages .cover h2,#questPages .cover p{display:inline;margin-right:6px}
}
`

