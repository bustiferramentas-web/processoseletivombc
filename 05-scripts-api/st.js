const fs=require('fs');
const K=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/o1.js','utf8').match(/key_[A-Za-z0-9]+/)[0];
const H={"X-Api-Key":K};
(async()=>{
 const r=await fetch("https://waha.atendimentombc.tech/api/sessions?all=true",{headers:H});
 const j=await r.json();
 for(const s of j)console.log(s.name,s.status,s.me&&s.me.id);
 const m=await fetch("https://waha.atendimentombc.tech/api/messages?session=ChatwootApi&chatId=558183733436@c.us&limit=3",{headers:H});
 console.log(m.status);
})();
