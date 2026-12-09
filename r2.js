const T="__FF_TOKEN__",L="78aGzbUMYe89mnaUuPH6";
const h={Authorization:"Bearer "+T,Version:"2021-04-15","Content-Type":"application/json"};
(async()=>{
 const r=await fetch("https://services.leadconnectorhq.com/calendars/events/appointments/zJi8wHos7SCfqsp4pTQG",{method:"PUT",headers:h,body:JSON.stringify({startTime:"2026-12-04T15:30:00-03:00",endTime:"2026-12-04T16:00:00-03:00",assignedUserId:"0wsbKK5ljc8nGjXj5QOq",address:"https://meet.google.com/emb-ivtj-yob",toNotify:false,ignoreFreeSlotValidation:true})});
 console.log(r.status,(await r.text()).slice(0,700));
 const g=await (await fetch("https://services.leadconnectorhq.com/calendars/events/appointments/zJi8wHos7SCfqsp4pTQG",{headers:h})).json();
 const a=g.appointment||g;console.log(a.startTime,a.endTime,a.address,a.assignedUserId,a.appointmentStatus);
})();
