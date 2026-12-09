const T="__FF_TOKEN__";
const o=require("C:/Users/DELL/AppData/Local/Temp/claude/b649d1847094d6ab/bfb974d6-fb26-462b-af2f-d13bddc98560/scratchpad/cal-original.json");
const c=o.calendar||o;console.log(JSON.stringify(c.openHours),c.timezone);
const aft=(d)=>({daysOfTheWeek:[d],hours:[{openHour:13,openMinute:0,closeHour:17,closeMinute:0}]});
const oh=c.openHours.filter(x=>x.daysOfTheWeek[0]>=4).concat([aft(1),aft(2),aft(3)]);
(async()=>{
 const r=await fetch("https://services.leadconnectorhq.com/calendars/bAu0ukTgCLzzOVgr6RDD",{method:"PUT",headers:{Authorization:"Bearer "+T,Version:"2021-04-15","Content-Type":"application/json"},body:JSON.stringify({openHours:oh})});
 const j=await r.json();console.log(r.status,JSON.stringify(j.calendar?.openHours),j.message||"");
 const s=await fetch(`https://services.leadconnectorhq.com/calendars/bAu0ukTgCLzzOVgr6RDD/free-slots?startDate=${Date.now()}&endDate=${Date.now()+9*864e5}&timezone=America/Sao_Paulo`,{headers:{Authorization:"Bearer "+T,Version:"2021-04-15"}});
 console.log(JSON.stringify(await s.json()).slice(0,900));
})();
