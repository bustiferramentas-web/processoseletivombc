const fs=require('fs');
const T=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/r2.js','utf8').match(/pit-[A-Za-z0-9-]+/)[0];
const K=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/o1.js','utf8').match(/key_[A-Za-z0-9]+/)[0];
const F={Authorization:"Bearer "+T,Version:"2021-07-28"};const W={"X-Api-Key":K,"Content-Type":"application/json"};
(async()=>{
 for(const [n,id] of [["Camila","4g2IMQO0hAoe9vi4481v"],["Diego","MROp46H9nzmxlwVsR8Ug"]]){
  const c=(await (await fetch("https://services.leadconnectorhq.com/contacts/"+id,{headers:F})).json()).contact;
  const ex=await (await fetch("https://waha.atendimentombc.tech/api/contacts/check-exists?phone="+c.phone.replace(/\D/g,'')+"&session=ChatwootApi",{headers:W})).json();
  const m=await (await fetch("https://waha.atendimentombc.tech/api/messages?session=ChatwootApi&chatId="+encodeURIComponent(ex.chatId)+"&limit=8&downloadMedia=false",{headers:W})).json();
  console.log(n,ex.chatId);
  for(const x of m)console.log("  ",x.id,x.fromMe,new Date(x.timestamp*1000).toISOString().slice(5,16),(x.body||'').slice(0,50).replace(/\n/g,' '));
 }
})();
