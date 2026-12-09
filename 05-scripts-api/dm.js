const fs=require('fs');
const K=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/o1.js','utf8').match(/key_[A-Za-z0-9]+/)[0];
(async()=>{
 const text="Oi, Diego! Tudo bem? Só um ajuste: aquela mensagem de confirmação de hoje foi automática. Sua entrevista fica confirmada depois que eu assistir ao seu vídeo. Você consegue me mandar por aqui, de preferência até 2 horas antes? Se tiver qualquer dificuldade, me avisa. 😊";
 const r=await fetch("https://waha.atendimentombc.tech/api/sendText",{method:"POST",headers:{"X-Api-Key":K,"Content-Type":"application/json"},body:JSON.stringify({session:"ChatwootApi",chatId:"252977986203668@lid",text})});
 console.log(r.status);
})();
