const T="__FF_TOKEN__";
const h=(v)=>({Authorization:"Bearer "+T,Version:v,"Content-Type":"application/json"});
(async()=>{
 let r=await fetch("https://services.leadconnectorhq.com/calendars/events/WGJXqkXxfMLp74sPbttU",{method:"DELETE",headers:h("2021-04-15")});
 console.log("del appt",r.status,(await r.text()).slice(0,200));
 r=await fetch("https://services.leadconnectorhq.com/contacts/mcT0GM4fhMvNnPBWSgdP",{method:"PUT",headers:h("2021-07-28"),body:JSON.stringify({firstName:"patricia",lastName:"teste",phone:"+5586996406924"})});
 console.log("restore contact",r.status);
 r=await fetch("https://services.leadconnectorhq.com/contacts/mcT0GM4fhMvNnPBWSgdP/tags",{method:"DELETE",headers:h("2021-07-28"),body:JSON.stringify({tags:["teste-lembrete"]})});
 console.log("untag",r.status);
 r=await fetch("https://services.leadconnectorhq.com/contacts/mcT0GM4fhMvNnPBWSgdP",{headers:h("2021-07-28")});const c=(await r.json()).contact;console.log(c.firstName,c.lastName,c.phone,c.tags);
})();
