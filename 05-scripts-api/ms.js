const fs=require('fs');
const T=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/r2.js','utf8').match(/pit-[A-Za-z0-9-]+/)[0];
const h={Authorization:"Bearer "+T,Version:"2021-04-15"};
(async()=>{
 const r=await fetch("https://services.leadconnectorhq.com/conversations/messages/q92wkrXYuUGpkoat2rTS",{headers:h});
 const j=await r.json();console.log(r.status,JSON.stringify(j,null,1).slice(0,2500));
 const o=await fetch("https://services.leadconnectorhq.com/contacts/eDvR33lwMCCZ0Qf3rYHu",{headers:{...h,Version:"2021-07-28"}});
 const c=(await o.json()).contact;console.log(c.firstName,c.lastName,c.phone,c.tags);
})();
