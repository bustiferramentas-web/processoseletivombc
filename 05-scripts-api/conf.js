const fs=require('fs');
const T=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/r2.js','utf8').match(/pit-[A-Za-z0-9-]+/)[0];
const K=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/o1.js','utf8').match(/key_[A-Za-z0-9]+/)[0];
const F={Authorization:"Bearer "+T,Version:"2021-07-28"};const W={"X-Api-Key":K,"Content-Type":"application/json"};
const L=[["KqhydHqsXVPRlELI56G6","Eduarda","15h","https://meet.google.com/iog-qhhq-jwg"],["5pct76fmLowpqnJLfkQp","Enzo","16h30","https://meet.google.com/ihn-jjnu-swe"]];
(async()=>{
 for(const [id,n,h,link] of L){
  const c=(await (await fetch("https://services.leadconnectorhq.com/contacts/"+id,{headers:F})).json()).contact;
  const ex=await (await fetch("https://waha.atendimentombc.tech/api/contacts/check-exists?phone="+c.phone.replace(/\D/g,'')+"&session=ChatwootApi",{headers:W})).json();
  const text=`Oi, ${n}! Recebi o seu vídeo, obrigada! 😊\n\nVamos seguir: sua entrevista está confirmada para hoje, às ${h} (horário de Brasília).\n\nO link da reunião é este:\n👉 ${link}\n\nTe espero lá!`;
  const r=await fetch("https://waha.atendimentombc.tech/api/sendText",{method:"POST",headers:W,body:JSON.stringify({session:"ChatwootApi",chatId:ex.chatId,text})});
  console.log(n,r.status);
 }
})();
