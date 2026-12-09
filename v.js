const T="__FF_TOKEN__";
(async()=>{
 const r=await fetch("https://services.leadconnectorhq.com/calendars/bAu0ukTgCLzzOVgr6RDD",{headers:{Authorization:"Bearer "+T,Version:"2021-04-15"}});
 const k=(await r.json()).calendar;
 console.log(JSON.stringify({oh:k.openHours,av:(k.availabilities||[]).length,pd:k.appointmentPerDay,buf:k.slotBuffer,abf:k.allowBookingFor,u:k.allowBookingForUnit,tm:k.teamMembers}));
 const o=require("C:/Users/DELL/AppData/Local/Temp/claude/b649d1847094d6ab/bfb974d6-fb26-462b-af2f-d13bddc98560/scratchpad/cal-original.json");
 const c=o.calendar||o;console.log("orig oh",JSON.stringify(c.openHours).slice(0,300));
})();
