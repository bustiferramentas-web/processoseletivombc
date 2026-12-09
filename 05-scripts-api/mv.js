const T="__FF_TOKEN__",L="78aGzbUMYe89mnaUuPH6",P="XUtpnglp02XulNLj1C4w";
const Q="bb54295f-cd54-402d-8bbe-1d9908cdf515",E="a1cf432b-2dd0-46ff-bd93-c039f7f42ce8";
const h=(v)=>({Authorization:"Bearer "+T,Version:v,"Content-Type":"application/json"});
(async()=>{
 const now=Date.now();
 const ev=await (await fetch(`https://services.leadconnectorhq.com/calendars/events?locationId=${L}&calendarId=bAu0ukTgCLzzOVgr6RDD&startTime=${now-864e5}&endTime=${now+14*864e5}`,{headers:h("2021-04-15")})).json();
 const contacts=new Set(ev.events.map(e=>e.contactId));
 const all=[];for(let p=1;p<4;p++){const r=await (await fetch(`https://services.leadconnectorhq.com/opportunities/search?location_id=${L}&pipeline_id=${P}&limit=100&page=${p}`,{headers:h("2021-07-28")})).json();all.push(...(r.opportunities||[]));if((r.opportunities||[]).length<100)break;}
 for(const o of all){
  const cid=o.contact?.id||o.contactId;
  if(contacts.has(cid)&&o.pipelineStageId===Q){
   const r=await fetch("https://services.leadconnectorhq.com/opportunities/"+o.id,{method:"PUT",headers:h("2021-07-28"),body:JSON.stringify({pipelineId:P,pipelineStageId:E})});
   console.log(o.contact?.name||o.name,r.status);
  }
 }
})();
