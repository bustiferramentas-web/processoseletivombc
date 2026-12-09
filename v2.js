const T="__FF_TOKEN__";
(async()=>{
 const r=await fetch("https://services.leadconnectorhq.com/calendars/bAu0ukTgCLzzOVgr6RDD",{headers:{Authorization:"Bearer "+T,Version:"2021-04-15"}});
 const k=(await r.json()).calendar;
 console.log(JSON.stringify(k.availabilities));
 const s=await fetch(`https://services.leadconnectorhq.com/calendars/bAu0ukTgCLzzOVgr6RDD/free-slots?startDate=${Date.now()}&endDate=${Date.now()+9*864e5}&timezone=America/Sao_Paulo`,{headers:{Authorization:"Bearer "+T,Version:"2021-04-15"}});
 const j=await s.json();console.log(s.status,JSON.stringify(j).slice(0,900));
})();
