const T="__FF_TOKEN__";
(async()=>{
 const r=await fetch("https://services.leadconnectorhq.com/calendars/events/appointments/zJi8wHos7SCfqsp4pTQG",{method:"PUT",headers:{Authorization:"Bearer "+T,Version:"2021-04-15","Content-Type":"application/json"},body:JSON.stringify({startTime:"2026-12-04T15:30:00-03:00",endTime:"2026-12-04T16:00:00-03:00",toNotify:false,ignoreFreeSlotValidation:true})});
 console.log(r.status,(await r.text()).slice(0,900));
})();
