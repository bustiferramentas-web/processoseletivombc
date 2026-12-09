const K="__WAHA_KEY__";
const H={"X-Api-Key":K,"Content-Type":"application/json"};
(async()=>{
 const ex=await (await fetch("https://waha.atendimentombc.tech/api/contacts/check-exists?phone=5535984514949&session=ChatwootApi",{headers:H})).json();
 console.log(JSON.stringify(ex));
 if(!ex.numberExists)return;
 const text="Olá, Otávio! Tudo bem?\n\nAqui é a Patrícia, da MBC. Sua entrevista está marcada para hoje às 15h, mas preciso de um pequeno ajuste: você consegue fazer às 15h30, no mesmo link?\n\nSe não der certo, é só me avisar que mantemos às 15h ou encontramos outro horário. Obrigada!";
 const r=await fetch("https://waha.atendimentombc.tech/api/sendText",{method:"POST",headers:H,body:JSON.stringify({session:"ChatwootApi",chatId:ex.chatId,text})});
 console.log("enviado",r.status);
})();
