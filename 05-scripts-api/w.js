const fs=require('fs');
const K=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/o1.js','utf8').match(/key_[A-Za-z0-9]+/)[0];
const H={"X-Api-Key":K};
(async()=>{
 for(const p of ["5535998216809","5521964440944","5511914838880"]){
  const ex=await (await fetch("https://waha.atendimentombc.tech/api/contacts/check-exists?phone="+p+"&session=ChatwootApi",{headers:H})).json();
  if(!ex.numberExists){console.log(p,"sem whatsapp");continue}
  const m=await (await fetch("https://waha.atendimentombc.tech/api/messages?session=ChatwootApi&chatId="+encodeURIComponent(ex.chatId)+"&limit=3&downloadMedia=false",{headers:H})).json();
  console.log(p,Array.isArray(m)?m.map(x=>[new Date(x.timestamp*1000).toISOString(),x.fromMe,(x.body||'').slice(0,40)]):JSON.stringify(m).slice(0,200));
 }
})();
