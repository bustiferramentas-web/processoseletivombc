const T="__FF_TOKEN__",L="78aGzbUMYe89mnaUuPH6",P="XUtpnglp02XulNLj1C4w";
const h=(v)=>({Authorization:"Bearer "+T,Version:v});
const SN={"286b78a0-9598-44d6-83b5-d0960b37e14f":"Candidato","bb54295f-cd54-402d-8bbe-1d9908cdf515":"Qualificado","a1cf432b-2dd0-46ff-bd93-c039f7f42ce8":"Entrevista marcada","cd4932a6-8380-4040-84ca-cbbe2b8f202c":"Banco","a9abe124-631e-4c24-a115-b569e39b78ae":"Desq"};
(async()=>{
 const r=await (await fetch(`https://services.leadconnectorhq.com/opportunities/search?location_id=${L}&pipeline_id=${P}&limit=100`,{headers:h("2021-07-28")})).json();
 for(const o of r.opportunities){const s=SN[o.pipelineStageId];if(s==="Qualificado"||s==="Entrevista marcada")console.log(s,"|",o.contact?.name||o.name,"|",o.contact?.id,"|",o.lastStageChangeAt);}
 const now=Date.now();
 const ev=await (await fetch(`https://services.leadconnectorhq.com/calendars/events?locationId=${L}&calendarId=bAu0ukTgCLzzOVgr6RDD&startTime=${now-864e5}&endTime=${now+14*864e5}`,{headers:h("2021-04-15")})).json();
 console.log(ev.events.map(e=>e.title.trim()+":"+e.contactId).join("\n"));
})();
