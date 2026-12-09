const fs=require('fs');
const src=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/r2.js','utf8');
const T=src.match(/pit-[A-Za-z0-9-]+/)[0];
const h={Authorization:"Bearer "+T,Version:"2021-04-15"};
(async()=>{
 const s=new Date("2026-12-09T00:00:00-03:00").getTime(),e=new Date("2026-12-08T00:00:00-03:00").getTime();
 const r=await fetch(`https://services.leadconnectorhq.com/calendars/events?locationId=78aGzbUMYe89mnaUuPH6&calendarId=bAu0ukTgCLzzOVgr6RDD&startTime=${s}&endTime=${e}`,{headers:h});
 const j=await r.json();
 for(const x of j.events||[])console.log(x.id,x.title,x.startTime,x.endTime,x.appointmentStatus,x.contactId,x.address);
})();
