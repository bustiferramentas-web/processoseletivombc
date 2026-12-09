const T="__FF_TOKEN__",L="78aGzbUMYe89mnaUuPH6";
(async()=>{
 const now=Date.now();
 const r=await fetch(`https://services.leadconnectorhq.com/calendars/events?locationId=${L}&calendarId=bAu0ukTgCLzzOVgr6RDD&startTime=${now-7*864e5}&endTime=${now+30*864e5}`,{headers:{Authorization:"Bearer "+T,Version:"2021-04-15"}});
 const j=await r.json();console.log(r.status,JSON.stringify(j,null,1).slice(0,2500));
 console.log(new Date().toISOString());
})();
