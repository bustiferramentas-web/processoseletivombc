const fs=require('fs');
const T=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/r2.js','utf8').match(/pit-[A-Za-z0-9-]+/)[0];
const K=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/o1.js','utf8').match(/key_[A-Za-z0-9]+/)[0];
(async()=>{
 const c=(await (await fetch("https://services.leadconnectorhq.com/contacts/Qr374SUzfSMVajanHxdU",{headers:{Authorization:"Bearer "+T,Version:"2021-07-28"}})).json()).contact;
 console.log(c.firstName,c.lastName,c.phone);
 const H={"X-Api-Key":K,"Content-Type":"application/json"};
 const ph=c.phone.replace(/\D/g,'');
 const ex=await (await fetch("https://waha.atendimentombc.tech/api/contacts/check-exists?phone="+ph+"&session=ChatwootApi",{headers:H})).json();
 console.log(JSON.stringify(ex));
 if(!ex.numberExists)return;
 const text=`Olá, ${c.firstName}! Tudo bem?\n\nAqui é a Patrícia, da MBC. Tive um contratempo no horário de almoço e vou me atrasar para a nossa entrevista das 13h. Você consegue fazer às 14h hoje?\n\nSe não puder, me avisa que a gente combina outro horário. Obrigada pela compreensão!`;
 const r=await fetch("https://waha.atendimentombc.tech/api/sendText",{method:"POST",headers:H,body:JSON.stringify({session:"ChatwootApi",chatId:ex.chatId,text})});
 console.log("enviado",r.status);
})();
