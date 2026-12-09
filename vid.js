const fs=require('fs');
const T=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/r2.js','utf8').match(/pit-[A-Za-z0-9-]+/)[0];
const K=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/o1.js','utf8').match(/key_[A-Za-z0-9]+/)[0];
const F={Authorization:"Bearer "+T,Version:"2021-07-28"};const W={"X-Api-Key":K};
const ids={"Arthur":"R6E2AoLR8kslWsg11Cp4","Eduarda":"KqhydHqsXVPRlELI56G6","Enzo":"5pct76fmLowpqnJLfkQp","Diego":"MROp46H9nzmxlwVsR8Ug","Camila":"4g2IMQO0hAoe9vi4481v","Samuel":"XSn6RANYM32JSMnRRUZw","Catarina":"sXHvMf66Hv1qGTt7h2TJ","Gabriela":"3WfndGzum6sWaCoS2rjc","Romulo":"GxXTSQLUGp9zIqADYjZJ","Giovani":"Dzd0dykbSKMUov8Swt7v","Luiz":"Qr374SUzfSMVajanHxdU"};
(async()=>{
 for(const [n,id] of Object.entries(ids)){
  const c=(await (await fetch("https://services.leadconnectorhq.com/contacts/"+id,{headers:F})).json()).contact;
  let tel=c.phone.replace(/\D/g,'');
  const ex=await (await fetch("https://waha.atendimentombc.tech/api/contacts/check-exists?phone="+tel+"&session=ChatwootApi",{headers:W})).json();
  if(!ex.numberExists){console.log(n,"sem zap");continue}
  const r=await fetch("https://waha.atendimentombc.tech/api/messages?session=ChatwootApi&chatId="+encodeURIComponent(ex.chatId)+"&limit=15&downloadMedia=false",{headers:W});
  const m=await r.json();
  const rec=(Array.isArray(m)?m:[]).filter(x=>!x.fromMe).map(x=>`${new Date(x.timestamp*1000).toISOString().slice(5,16)} ${x.hasMedia?'['+(x.media&&x.media.mimetype||x._data&&x._data.type||x.type||'midia')+']':''} ${(x.body||'').slice(0,60).replace(/\n/g,' ')}`);
  console.log(n,r.status,Array.isArray(m)?m.length:JSON.stringify(m).slice(0,100),"| recebidas:",rec.length?rec.join(" || "):"nenhuma");
 }
})();
