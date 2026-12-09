const K="__WAHA_KEY__";
const H={"X-Api-Key":K,"Content-Type":"application/json"};
(async()=>{
 const ex=await (await fetch("https://waha.atendimentombc.tech/api/contacts/check-exists?phone=5521966806779&session=ChatwootApi",{headers:H})).json();
 console.log(JSON.stringify(ex));
 if(!ex.numberExists)return;
 const text="Olá, Guilherme! Tudo bem?\n\nPassando para avisar que, na nossa entrevista das 14h, talvez eu precise de alguns minutos para entrar na sala. Assim que eu entrar, te aviso por aqui.\n\nObrigada pela compreensão!";
 const r=await fetch("https://waha.atendimentombc.tech/api/sendText",{method:"POST",headers:H,body:JSON.stringify({session:"ChatwootApi",chatId:ex.chatId,text})});
 console.log("enviado",r.status);
 const m=await (await fetch(`https://waha.atendimentombc.tech/api/messages?session=ChatwootApi&chatId=${encodeURIComponent(ex.chatId)}&limit=4&downloadMedia=false`,{headers:H})).json();
 console.log((Array.isArray(m)?m:[]).map(x=>new Date(x.timestamp*1000).toISOString()+" fromMe="+x.fromMe+" "+String(x.body).slice(0,140).replace(/\n/g," ")).join("\n"));
})();
