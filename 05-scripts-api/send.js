const fs=require('fs');
const T=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/r2.js','utf8').match(/pit-[A-Za-z0-9-]+/)[0];
const K=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/o1.js','utf8').match(/key_[A-Za-z0-9]+/)[0];
const F={Authorization:"Bearer "+T,Version:"2021-07-28","Content-Type":"application/json"};
const W={"X-Api-Key":K,"Content-Type":"application/json"};
const TAG='pedido-video-enviado';
const ag=["R6E2AoLR8kslWsg11Cp4","KqhydHqsXVPRlELI56G6","5pct76fmLowpqnJLfkQp","MROp46H9nzmxlwVsR8Ug","4g2IMQO0hAoe9vi4481v","XSn6RANYM32JSMnRRUZw","sXHvMf66Hv1qGTt7h2TJ","3WfndGzum6sWaCoS2rjc"].map(id=>({id,t:'ag'}));
const ql=["GxXTSQLUGp9zIqADYjZJ","Dzd0dykbSKMUov8Swt7v"].map(id=>({id,t:'ql'}));
const titulo=s=>s.toLowerCase().replace(/(^|\s)\S/g,m=>m.toUpperCase());
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 for(const p of [...ag,...ql]){
  const c=(await (await fetch("https://services.leadconnectorhq.com/contacts/"+p.id,{headers:F})).json()).contact;
  const nome=titulo((c.firstName||'').trim().split(/\s+/)[0]);
  if((c.tags||[]).includes(TAG)){console.log(nome,"pulado: ja enviado");continue}
  let tel=String(c.phone||'').replace(/\D/g,'');if(tel.length<=11)tel='55'+tel;
  const ex=await (await fetch("https://waha.atendimentombc.tech/api/contacts/check-exists?phone="+tel+"&session=ChatwootApi",{headers:W})).json();
  if(!ex.numberExists){console.log(nome,"PULADO: sem WhatsApp",tel);continue}
  const text=p.t==='ag'
   ?`Oi, ${nome}! Aqui é a Patrícia, da MBC. Estamos fazendo uma etapa a mais antes das entrevistas: um vídeo de até 2 minutos contando por que você quer entrar na MBC. Pode ser pelo celular, sem capricho. Me manda por aqui até 2 horas antes da sua entrevista. Depois que eu assistir, te confirmo a entrevista.`
   :`Oi, ${nome}! Aqui é a Patrícia, da MBC. Estamos fazendo uma etapa a mais antes das entrevistas: um vídeo de até 2 minutos contando por que você quer entrar na MBC. Pode ser pelo celular, sem capricho. Me manda por aqui, de preferência até amanhã. Depois que eu assistir, te libero o horário na agenda. E desculpa as mensagens repetidas que você recebeu de nós hoje!`;
  const r=await fetch("https://waha.atendimentombc.tech/api/sendText",{method:"POST",headers:W,body:JSON.stringify({session:"ChatwootApi",chatId:ex.chatId,text})});
  if(r.status===201){
   const g=await fetch(`https://services.leadconnectorhq.com/contacts/${p.id}/tags`,{method:"POST",headers:F,body:JSON.stringify({tags:[TAG]})});
   console.log(nome,p.t,"enviado, tag",g.status);
  } else console.log(nome,"FALHOU envio",r.status);
  await sleep(25000);
 }
 console.log("fim");
})();
