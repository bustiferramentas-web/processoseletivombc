const K="__WAHA_KEY__";
(async()=>{
 const ex=await (await fetch("https://waha.atendimentombc.tech/api/contacts/check-exists?phone=5547997236477&session=ChatwootApi",{headers:{"X-Api-Key":K}})).json();
 console.log(JSON.stringify(ex));
 const r=await fetch(`https://waha.atendimentombc.tech/api/messages?session=ChatwootApi&chatId=${encodeURIComponent(ex.chatId)}&limit=3&downloadMedia=false`,{headers:{"X-Api-Key":K}});
 const j=await r.json();console.log(r.status,(Array.isArray(j)?j:[]).map(m=>new Date(m.timestamp*1000).toISOString()+" fromMe="+m.fromMe+" "+String(m.body).slice(0,160).replace(/\n/g," ")).join("\n"));
})();
