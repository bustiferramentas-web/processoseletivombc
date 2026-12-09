const fs=require('fs');
const T=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/r2.js','utf8').match(/pit-[A-Za-z0-9-]+/)[0];
const h={Authorization:"Bearer "+T,Version:"2021-07-28"};
(async()=>{
 const r=await fetch("https://services.leadconnectorhq.com/opportunities/search?location_id=78aGzbUMYe89mnaUuPH6&pipeline_id=XUtpnglp02XulNLj1C4w&pipeline_stage_id=bb54295f-cd54-402d-8bbe-1d9908cdf515&limit=100",{headers:h});
 const j=await r.json();
 for(const o of j.opportunities||[]){const c=o.contact||{};console.log(c.name,c.phone,(c.tags||[]).filter(t=>/convite|whatsapp/.test(t)).join(','));}
})();
