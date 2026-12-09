const T="__FF_TOKEN__",L="78aGzbUMYe89mnaUuPH6";
(async()=>{
 const now=Date.now();
 const r=await fetch(`https://services.leadconnectorhq.com/calendars/events?locationId=${L}&calendarId=bAu0ukTgCLzzOVgr6RDD&startTime=${now}&endTime=${now+3*864e5}`,{headers:{Authorization:"Bearer "+T,Version:"2021-04-15"}});
 const j=await r.json();
 for(const e of j.events||[]) if((e.title||"").includes("Teste")) console.log(JSON.stringify(e,null,1));
 console.log((j.events||[]).map(e=>e.startTime+" "+e.title+" addr="+e.address).join("\n"));
})();
