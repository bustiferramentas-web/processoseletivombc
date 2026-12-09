const T="__FF_TOKEN__",L="78aGzbUMYe89mnaUuPH6";
const g=async(p,v="2021-07-28")=>{const r=await fetch("https://services.leadconnectorhq.com"+p,{headers:{Authorization:"Bearer "+T,Version:v}});return [r.status,await r.json()]};
(async()=>{
 const [s,u]=await g(`/users/?locationId=${L}`);console.log(s,(u.users||[]).map(x=>x.id+" | "+x.name+" | "+x.email).join("\n"));
 for(const x of (u.users||[])){const [s2,d]=await g(`/users/${x.id}`);console.log(x.name,JSON.stringify(d.googleCalendar||d.calendarProviders||Object.keys(d)).slice(0,300));}
 const [s3,c]=await g("/calendars/bAu0ukTgCLzzOVgr6RDD","2021-04-15");console.log(JSON.stringify(c.calendar.teamMembers),c.calendar.googleInvitationEmails);
 const [s4,cl]=await g(`/calendars/?locationId=${L}`,"2021-04-15");console.log(s4,(cl.calendars||[]).map(x=>x.id+" "+x.name).join("\n"));
})();
