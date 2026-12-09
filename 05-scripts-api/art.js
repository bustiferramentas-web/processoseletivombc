const fs=require('fs');
const T=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/r2.js','utf8').match(/pit-[A-Za-z0-9-]+/)[0];
const K=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/o1.js','utf8').match(/key_[A-Za-z0-9]+/)[0];
const F={Authorization:"Bearer "+T,Version:"2021-07-28"};const W={"X-Api-Key":K,"Content-Type":"application/json"};
const link="https://meet.google.com/bon-fbrv-sny";
(async()=>{
 const c=(await (await fetch("https://services.leadconnectorhq.com/contacts/R6E2AoLR8kslWsg11Cp4",{headers:F})).json()).contact;
 const ex=await (await fetch("https://waha.atendimentombc.tech/api/contacts/check-exists?phone="+c.phone.replace(/\D/g,'')+"&session=ChatwootApi",{headers:W})).json();
 const text=`Oi, Arthur! Recebi o seu vídeo, obrigada! 😊\n\nSua entrevista está confirmada para hoje, às 14h (horário de Brasília).\n\nO link da reunião é este:\n👉 ${link}\n\nTe espero lá!`;
 const r=await fetch("https://waha.atendimentombc.tech/api/sendText",{method:"POST",headers:W,body:JSON.stringify({session:"ChatwootApi",chatId:ex.chatId,text})});
 console.log("msg",r.status);
 const p=await fetch("https://services.leadconnectorhq.com/calendars/events/appointments/MYIXjk30QNcf4iqqapp4",{method:"PUT",headers:{...F,Version:"2021-04-15","Content-Type":"application/json"},body:JSON.stringify({assignedUserId:"0wsbKK5ljc8nGjXj5QOq",address:link,toNotify:false,ignoreFreeSlotValidation:true})});
 console.log("ff",p.status);
})();
