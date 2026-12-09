const T="__FF_TOKEN__";
const m={d3tFIm0SDjGMfAg27KqN:"https://meet.google.com/iqa-sxsz-wyg",PQBqoAW2ZnktOMbDvd6n:"https://meet.google.com/cju-zoem-tte",Rtoi0iQl2T2nmWNcOE3K:"https://meet.google.com/ouk-fsqc-wia",zJi8wHos7SCfqsp4pTQG:"https://meet.google.com/emb-ivtj-yob"};
(async()=>{
 for(const [id,link] of Object.entries(m)){
  const r=await fetch("https://services.leadconnectorhq.com/calendars/events/appointments/"+id,{method:"PUT",headers:{Authorization:"Bearer "+T,Version:"2021-04-15","Content-Type":"application/json"},body:JSON.stringify({address:link,toNotify:false,ignoreFreeSlotValidation:true})});
  const j=await r.json();console.log(id,r.status,j.address||JSON.stringify(j).slice(0,200),j.startTime,j.assignedUserId);
 }
})();
