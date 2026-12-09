const T="__FF_TOKEN__";
(async()=>{
 const s=await fetch(`https://services.leadconnectorhq.com/calendars/bAu0ukTgCLzzOVgr6RDD/free-slots?startDate=${Date.now()}&endDate=${Date.now()+3*864e5}&timezone=America/Sao_Paulo`,{headers:{Authorization:"Bearer "+T,Version:"2021-04-15"}});
 console.log(JSON.stringify(await s.json()));
})();
