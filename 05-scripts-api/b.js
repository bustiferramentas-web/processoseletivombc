const T="__FF_TOKEN__",L="78aGzbUMYe89mnaUuPH6";
const g=async(p,v="2021-07-28")=>{const r=await fetch("https://services.leadconnectorhq.com"+p,{headers:{Authorization:"Bearer "+T,Version:v}});return r.json()};
(async()=>{
 const pl=await g(`/opportunities/pipelines?locationId=${L}`);const sn={};const pn={};
 for(const p of pl.pipelines){pn[p.id]=p.name;for(const s of p.stages)sn[s.id]=s.name;}
 const now=Date.now();
 const ev=await g(`/calendars/events?locationId=${L}&calendarId=bAu0ukTgCLzzOVgr6RDD&startTime=${now-864e5}&endTime=${now+14*864e5}`,"2021-04-15");
 for(const e of ev.events){
  const o=await g(`/opportunities/search?location_id=${L}&contact_id=${e.contactId}`);
  console.log(e.title.trim(),"=>",(o.opportunities||[]).map(x=>pn[x.pipelineId]+" / "+sn[x.pipelineStageId]).join(" ; ")||"(sem oportunidade)");
 }
 // Estágio MBC pipeline sample
 const r=await g(`/opportunities/search?location_id=${L}&pipeline_id=cfCgpa4ukAJd0Dnw6Z9W&limit=100`);
 const d=r.opportunities.map(x=>x.dateAdded||x.createdAt).sort();console.log("Estágio MBC range",d[0],d[d.length-1]);
})();
