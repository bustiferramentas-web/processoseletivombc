const K="__WAHA_KEY__";
(async()=>{
 const text="Olá, Luana! Sua entrevista com a MBC começa em breve, às 15h00.\n\nO link da reunião é este:\n👉 https://meet.google.com/cju-zoem-tte\n\nTe espero lá! Se tiver qualquer imprevisto, me avisa por aqui.";
 const r=await fetch("https://waha.atendimentombc.tech/api/sendText",{method:"POST",headers:{"X-Api-Key":K,"Content-Type":"application/json"},body:JSON.stringify({session:"ChatwootApi",chatId:"104999115841648@lid",text})});
 console.log(r.status,(await r.text()).slice(0,120));
})();
