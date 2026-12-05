(function(root){
"use strict";
const shift=(d,n)=>{const x=new Date(d+"T12:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const last=m=>shift(m+"-01",new Date(Date.UTC(Number(m.slice(0,4)),Number(m.slice(5)),0)).getUTCDate()-1);
function anchor(m,t){return m===t.slice(0,7)?t:m<t.slice(0,7)?last(m):m+"-01"}
function select(rows,m,t,day,period){
const end=anchor(m,t),start=period==="month"?m+"-01":period==="day"?day:shift(end,1-Number(period)),stop=period==="month"?last(m):period==="day"?day:end;
const selected=rows.filter(x=>x.data>=start&&x.data<=stop).sort((a,b)=>b.data.localeCompare(a.data));
return {start,stop,rows:selected,total:selected.reduce((s,x)=>s+Math.round(x.valor*100),0)/100};
}
let month,day,period="day";
function render(rows,m,t,cats,fmt,esc,edit){
const host=document.getElementById("diary");if(!host)return;
if(month!==m){month=m;day=anchor(m,t);period="day"}
const end=anchor(m,t);if(day>end)day=end;
const result=select(rows,m,t,day,period),dateLabel=d=>d.slice(8)+"/"+d.slice(5,7),days=[];
for(let d=end;d>=m+"-01";d=shift(d,-1))days.push(d);
const scroll=host.querySelector(".diary-days")?.scrollLeft||0;
host.innerHTML='<h2>Diário financeiro</h2><div class="diary-days" aria-label="Selecionar dia">'+days.map(d=>'<button type="button" data-day="'+d+'" aria-pressed="'+(period==="day"&&day===d)+'"><small>'+(d===t?"Hoje":new Date(d+"T12:00:00Z").toLocaleDateString("pt-BR",{weekday:"short",timeZone:"UTC"}))+'</small><strong>'+d.slice(8)+'</strong></button>').join("")+'</div><div class="diary-filters" aria-label="Filtrar período">'+[["7","7 dias"],["14","14 dias"],["30","30 dias"],["month","Mês inteiro"]].map(([v,l])=>'<button type="button" data-period="'+v+'" aria-pressed="'+(period===v)+'">'+l+'</button>').join("")+'</div><div class="diary-summary"><small>'+(result.start===result.stop?dateLabel(result.start):dateLabel(result.start)+" – "+dateLabel(result.stop))+' · '+result.rows.length+' lançamento(s)</small><strong class="money">'+fmt(result.total)+'</strong></div><div class="diary-totals">'+cats.map(c=>'<div><span>'+esc(c)+'</span><b class="diary-value">'+fmt(result.rows.filter(x=>x.categoria===c).reduce((s,x)=>s+Math.round(x.valor*100),0)/100)+'</b></div>').join("")+'</div><div class="diary-list">'+(result.rows.length?[...new Set(result.rows.map(x=>x.data))].map(d=>'<section><h3>'+dateLabel(d)+(d===t?" · Hoje":"")+'</h3>'+cats.map(c=>{const group=result.rows.filter(x=>x.data===d&&x.categoria===c);return group.length?'<div class="diary-category"><strong>'+esc(c)+'</strong><b class="diary-value">'+fmt(group.reduce((s,x)=>s+Math.round(x.valor*100),0)/100)+'</b></div>'+group.map(x=>'<button type="button" class="diary-entry" data-row="'+rows.indexOf(x)+'"><span><strong>'+esc(x.local)+'</strong><small>'+esc(x.descricao)+'</small></span><b class="diary-value">'+fmt(x.valor)+'</b></button>').join(""):""}).join("")+'</section>').join(""):'<p>Nenhum gasto neste período.</p>')+'</div>';
host.querySelector(".diary-days").scrollLeft=scroll;
host.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.day){day=b.dataset.day;period="day"}else if(b.dataset.period){period=b.dataset.period===period?"day":b.dataset.period}else if(b.dataset.row!==undefined){edit(rows[Number(b.dataset.row)]);return}else return;render(rows,m,t,cats,fmt,esc,edit)};
}
root.GastoDiary={anchor,select,render};
})(globalThis);