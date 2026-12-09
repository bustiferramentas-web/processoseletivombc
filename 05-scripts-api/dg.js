const fs=require('fs');
const K=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/o1.js','utf8').match(/key_[A-Za-z0-9]+/)[0];
(async()=>{const m=await (await fetch("https://waha.atendimentombc.tech/api/messages?session=ChatwootApi&chatId="+encodeURIComponent("252977986203668@lid")+"&limit=6&downloadMedia=false",{headers:{"X-Api-Key":K}})).json();
for(const x of m)console.log(x.fromMe?"EU":"ELE",new Date(x.timestamp*1000).toISOString().slice(5,16),(x.body||'').replace(/\n+/g,' ').slice(0,400));})();
