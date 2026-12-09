const fs=require('fs');
const T=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/r2.js','utf8').match(/pit-[A-Za-z0-9-]+/)[0];
const h={Authorization:"Bearer "+T,Version:"2021-04-15"};
const h2={Authorization:"Bearer "+T,Version:"2021-07-28"};
(async()=>{
 const s=Date.now(),e=s+30*864e5;
 const j=await (await fetch(`https://services.leadconnectorhq.com/calendars/events?locationId=78aGzbUMYe89mnaUuPH6&calendarId=bAu0ukTgCLzzOVgr6RDD&startTime=${s-864e5}&endTime=${e}`,{headers:h})).json();
 console.log("== AGENDADOS");
 for(const x of j.events||[]){
  if(x.appointmentStatus!=='confirmed')continue;
  const c=(await (await fetch("https://services.leadconnectorhq.com/contacts/"+x.contactId,{headers:h2})).json()).contact;
  console.log(x.startTime,x.title,'|',x.contactId,c.phone,c.tags.includes('pedido-video-enviado')?'JA-ENVIADO':'');
 }
 console.log("== QUALIFICADOS");
 const o=await (await fetch("https://services.leadconnectorhq.com/opportunities/search?location_id=78aGzbUMYe89mnaUuPH6&pipeline_id=XUtpnglp02XulNLj1C4w&pipeline_stage_id=bb54295f-cd54-402d-8bbe-1d9908cdf515&limit=100",{headers:h2})).json();
 for(const p of o.opportunities||[])console.log(p.contact.id,p.contact.name,p.contact.phone);
})();
