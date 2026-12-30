// A plain sheet of our own: slate and paper, no product's colours or marks.
export const officeLook=`
#office{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#fff;color:#22262b;overflow:hidden;
 --island-font:"Segoe UI","Malgun Gothic","Apple SD Gothic Neo",system-ui,sans-serif;font:400 13px/1.35 var(--island-font);letter-spacing:0;user-select:none}
#office[open]{display:grid;grid-template:auto auto auto minmax(0,1fr) auto auto/minmax(0,1fr) auto}
#office::backdrop{background:#fff}
#office :is(button,input){font:inherit;color:inherit;letter-spacing:0;border:0;border-radius:3px;background:none;box-shadow:none;margin:0;padding:4px 10px;min-height:0;width:auto;text-align:left;transform:none;animation:none}
#office button{cursor:default;white-space:nowrap}
#office button:hover{background:#e3e7ed}
#office :is(button,input,td):focus-visible{outline:2px solid #3f6596;outline-offset:-2px}
#office .kit{grid-column:1/-1;display:flex;align-items:center;gap:14px;padding:4px 14px;background:#f8f9fb;border-bottom:1px solid #cfd5dd;color:#4d5661;white-space:nowrap;overflow:hidden}
#office .kit span{padding-right:14px;border-right:1px solid #d5dae1}
#office .bar{grid-column:1/-1;display:flex;align-items:center;gap:2px;padding:5px 8px;background:#eef0f4;border-bottom:1px solid #cfd5dd;overflow-x:auto;scrollbar-width:none}
#office .bar strong{font-weight:600;padding:0 14px 0 6px;white-space:nowrap}
#office .bar i{flex:1}
#office .fx{grid-column:1/-1;display:flex;align-items:center;border-bottom:1px solid #cfd5dd;height:29px}
#office .fx output{width:64px;text-align:center;border-right:1px solid #cfd5dd;color:#4d5661}
#office .fx span{padding:0 10px;color:#87909c;font-style:italic}
#office .fx input{flex:1;min-width:0;height:100%;padding:0 6px;background:#fff;border-radius:0;user-select:text}
#office .fx input:not([readonly]){background:#fffdf0}
#office .paper{grid-column:1;overflow:auto;overscroll-behavior:contain;position:relative}
#office table{border-collapse:separate;border-spacing:0;table-layout:fixed;width:max-content}
#office :is(th,td){height:23px;padding:0 6px;border:0 solid #dde1e7;border-width:0 1px 1px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:400;box-sizing:border-box}
#office th{position:sticky;background:#f3f5f8;color:#5d6672;text-align:center;border-color:#cfd5dd;z-index:1}
#office thead th{top:0}#office tbody th{left:0}#office thead th:first-child{left:0;z-index:2}
#office .on{background:#dbe3ee;color:#22262b}
#office td{cursor:cell}
#office td.small{overflow:visible;color:#5d6672}
#office td.title{font-size:16px;font-weight:600;overflow:visible}
#office td.head{background:#e8ecf2;font-weight:600;text-align:center}
#office td.num{text-align:right;font-variant-numeric:tabular-nums}
#office td.mid{text-align:center}
#office td.part{background:linear-gradient(90deg,#cbdcef var(--part),transparent 0)}
#office td.todo{background:#fdf1d3;color:#7a5200}#office td.done{background:#dcefe0;color:#1f6135}#office td.wait{background:#eceef1;color:#68717c}
#office td.sum{font-weight:600;border-top:1px solid #6b7480}
#office td.pick{outline:2px solid #3f6596;outline-offset:-2px}
#office td.memo{background-image:linear-gradient(225deg,#c0563b 6px,transparent 0)}
#office .tabs{grid-column:1/-1;display:flex;background:#eef0f4;border-top:1px solid #cfd5dd;padding-left:46px;overflow-x:auto;scrollbar-width:none}
#office .tabs button{border-radius:0;padding:5px 16px;border-right:1px solid #cfd5dd}
#office .tabs [aria-selected=true]{background:#fff;font-weight:600;box-shadow:inset 0 -2px #3f6596}
#office .foot{grid-column:1/-1;display:flex;justify-content:space-between;gap:12px;padding:3px 12px;background:#eef0f4;border-top:1px solid #dde1e7;color:#5d6672;font-size:12px;white-space:nowrap}
#office .foot span:first-child{overflow:hidden;text-overflow:ellipsis}
#office .notes{grid-column:2;grid-row:4;width:270px;display:flex;flex-direction:column;border-left:1px solid #cfd5dd;background:#fafbfc}
#office .notes ol{flex:1;overflow:auto;margin:0;padding:8px;list-style:none;user-select:text}
#office .notes li{padding:7px 9px;margin-bottom:6px;background:#fff;border:1px solid #dde1e7;border-radius:3px;overflow-wrap:anywhere}
#office .notes strong{display:block;font-size:12px;font-weight:600;color:#3f6596}
#office .notes li.mine strong{color:#5d6672}
#office .notes form{display:flex;gap:4px;padding:8px;margin:0;border:0;border-radius:0;border-top:1px solid #dde1e7;background:none;box-shadow:none;width:auto}
#office .notes input{flex:1;min-width:0;background:#fff;border:1px solid #cfd5dd;user-select:text}
#office .notes form button{width:auto;background:#e3e7ed}
#office .pop{position:fixed;z-index:3;max-width:250px;padding:7px 10px;background:#fffbe0;border:1px solid #c9c197;box-shadow:1px 2px 5px #0002;overflow-wrap:anywhere;white-space:normal}
#office .pop strong{display:block;font-size:12px;font-weight:600}
#office .list{position:fixed;z-index:4;display:grid;background:#fff;border:1px solid #aeb6c1;box-shadow:1px 2px 6px #0003;min-width:120px}
#office .list button{border-radius:0;padding:6px 10px}
#office [hidden]{display:none!important}
@media(pointer:coarse),(max-width:720px){
 #office .kit{height:0;padding:0;border:0}
 #office :is(th,td){height:32px}#office :is(.bar,.tabs) button{padding:9px 12px}#office .fx{height:40px}
 #office input{font-size:16px}
 #office .notes{grid-column:1/-1;grid-row:4;width:auto;border:0;align-self:end;height:min(300px,55%);z-index:3;border-top:1px solid #aeb6c1}
}
`
