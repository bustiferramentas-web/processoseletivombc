const K="__WAHA_KEY__";
(async()=>{
 for(const ph of ["5527981317508","5527981317505"]){
  const ex=await (await fetch(`https://waha.atendimentombc.tech/api/contacts/check-exists?phone=${ph}&session=ChatwootApi`,{headers:{"X-Api-Key":K}})).json();
  console.log(ph,JSON.stringify(ex));
  if(ex.chatId){const r=await fetch(`https://waha.atendimentombc.tech/api/messages?session=ChatwootApi&chatId=${encodeURIComponent(ex.chatId)}&limit=4&downloadMedia=false`,{headers:{"X-Api-Key":K}});const j=await r.json();console.log((Array.isArray(j)?j:[]).map(m=>new Date(m.timestamp*1000).toISOString()+" fromMe="+m.fromMe+" "+String(m.body).slice(0,200).replace(/\n/g," ")).join("\n"));}
 }
})();
