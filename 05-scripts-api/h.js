const T="__FF_TOKEN__";
const g=async(p,v="2021-04-15")=>{const r=await fetch("https://services.leadconnectorhq.com"+p,{headers:{Authorization:"Bearer "+T,Version:v}});return [r.status,await r.json()]};
(async()=>{
 const [s1,a]=await g("/calendars/events/appointments/d3tFIm0SDjGMfAg27KqN");console.log(s1,JSON.stringify(a).slice(0,1500));
 const [s2,c]=await g("/calendars/bAu0ukTgCLzzOVgr6RDD");const k=c.calendar;
 console.log(s2,Object.keys(k).join(","));
 console.log(JSON.stringify({tm:k.teamMembers,gi:k.googleInvitationEmails,lc:k.locationConfigurations,lcs:k.locationConfiguration}));
 const [s3,u]=await g("/users/KCbabKkPKmxEwSHTA9en","2021-07-28");console.log(s3,JSON.stringify(u).slice(0,400));
})();
