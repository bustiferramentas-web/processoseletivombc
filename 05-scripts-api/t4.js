const T="__FF_TOKEN__",L="78aGzbUMYe89mnaUuPH6";
const h={Authorization:"Bearer "+T,Version:"2021-07-28","Content-Type":"application/json"};
(async()=>{
 let r=await fetch("https://services.leadconnectorhq.com/contacts/upsert",{method:"POST",headers:h,body:JSON.stringify({locationId:L,firstName:"Teste",lastName:"Lembrete",email:"mariapatricia.mbc@gmail.com",phone:"+558596406924",tags:["teste-lembrete"]})});
 let j=await r.json();console.log(r.status,JSON.stringify(j).slice(0,300));
 const cid=j.contact?.id;
 r=await fetch("https://services.leadconnectorhq.com/calendars/events/appointments",{method:"POST",headers:{...h,Version:"2021-04-15"},body:JSON.stringify({calendarId:"bAu0ukTgCLzzOVgr6RDD",locationId:L,contactId:cid,startTime:"2026-12-04T15:30:00-03:00",endTime:"2026-12-04T16:00:00-03:00",title:"Teste Lembrete",appointmentStatus:"confirmed",assignedUserId:"0wsbKK5ljc8nGjXj5QOq",ignoreDateRange:false,toNotify:false}) });
 console.log(r.status,(await r.text()).slice(0,1500));
})();
