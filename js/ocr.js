(function(root){
"use strict";
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const money=s=>Number(s.replace(/\./g,"").replace(",","."));
function category(s){s=norm(s);return /\b(vestido|cal[cg]a|camisa|camiseta|sapato|tenis|bermuda|roupa)\b/.test(s)?"Roupas":/\b(sabao|amaciante)\b/.test(s)?"Mercado":null}
function parse(text,today){
const t=String(text).replace(/\r/g,""), n=norm(t);
const entries=[];let m;
const sms=/compra\s+aprovada\s+em\s+([\s\S]{2,100}?)\s*,?\s*R\$\s*([\d.]+,\d{2})\s*(?:em\s+(\d+)\s+vezes\s*,?)?\s*,?\s*(\d{2})\/(\d{2})(?:\/(\d{4}))?/gi;
if(/compra\s+aprovada\s+em/i.test(t)){
while((m=sms.exec(t))){let local=m[1].trim().replace(/,$/,""),data=(m[6]||today.slice(0,4))+"-"+m[5]+"-"+m[4];if(!m[6]&&data>today)data=(Number(today.slice(0,4))-1)+data.slice(4);if(!Number.isFinite(Date.parse(data))||new Date(data).toISOString().slice(0,10)!==data)continue;entries.push({local,valor:money(m[2]),data,categoria:null,descricao:m[3]?"Compra em "+m[3]+" vezes; valor integral":"Compra aprovada"})}
return result(entries,(t.match(/compra\s+aprovada\s+em/gi)||[]).length,"SMS");
}
if(!/shopee|minhas compras/.test(n)||!/total\s+de\s+\d+\s+ite/.test(n))return result([],0,"desconhecido");
const re=/total\s+de\s+\d+\s+ite(?:m|ns)\s*:\s*R\$\s*([\d.]+,\d{2})/gi;
const matches=[...t.matchAll(re)];let start=0;
for(let i=0;i<matches.length;i++){m=matches[i];const block=t.slice(start,m.index),tail=t.slice(m.index+m[0].length,matches[i+1]?.index??t.length);start=m.index+m[0].length;
const lines=block.split("\n").map(x=>x.trim()).filter(Boolean);
const product=lines.find(x=>/^(?:produto|nome do produto)\s*:/i.test(x))?.replace(/^[^:]+:\s*/,"")||lines.find(x=>category(x));
const seller=lines.find(x=>/^(?:loja|vendedor)\s*:/i.test(x))?.replace(/^[^:]+:\s*/,"")||lines.find(x=>/indicado/i.test(x))?.replace(/^.*?indicado\s*/i,"").replace(/\s+entregue.*$/i,"");
const status=norm(block+" "+tail.split(/(?:indicado|produto:)/i)[0]);
if(!product||!/entregue|confirmar entrega|status\s*:\s*pago/.test(status)||/cancelado|reembolso|status\s*:\s*a pagar/.test(status))continue;
entries.push({valor:money(m[1]),categoria:category(product),local:"Shopee"+(seller?" - "+seller:""),data:null,descricao:product});
}
return result(entries,matches.length,"Shopee");
}
function result(entries,expected,source){return {entries,expected,source,complete:expected>0&&expected<=20&&entries.length===expected&&entries.every(e=>Number.isFinite(e.valor)&&e.valor>0&&e.valor<=1000000),totalCents:entries.reduce((s,e)=>s+Math.round(e.valor*100),0)}}
let loading;
async function recognize(file,progress){
if(!root.Tesseract){loading ||= new Promise((resolve,reject)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";s.onload=resolve;s.onerror=()=>{loading=null;s.remove();reject(Error("OCR indisponível"))};document.head.append(s)});await loading}
let worker;try{worker=await root.Tesseract.createWorker("por",1,{logger:m=>progress?.(m.status==="recognizing text"?Math.round(m.progress*100):null)});const r=await worker.recognize(file);return {text:r.data.text,confidence:r.data.confidence}}finally{if(worker)await worker.terminate()}
}
root.ExpenseOCR={parse,recognize};
})(typeof globalThis!=="undefined"?globalThis:this);