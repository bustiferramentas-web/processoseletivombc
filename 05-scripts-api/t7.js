const T="__FF_TOKEN__",L="78aGzbUMYe89mnaUuPH6";
(async()=>{const now=Date.now();
 const r=await fetch(`https://services.leadconnectorhq.com/calendars/events?locationId=${L}&calendarId=bAu0ukTgCLzzOVgr6RDD&startTime=${now}&endTime=${now+14*864e5}`,{headers:{Authorization:"Bearer "+T,Version:"2021-04-15"}});
 for(const e of (await r.json()).events||[]) console.log(e.startTime,"|",e.title,"|",e.address||"(sem link)","|",e.assignedUserId,"|",e.appointmentStatus,"|",e.createdBy?.source,"|",e.dateAdded);
})();
