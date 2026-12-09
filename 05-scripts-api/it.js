const fs=require('fs');
const T=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/r2.js','utf8').match(/pit-[A-Za-z0-9-]+/)[0];
const K=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/o1.js','utf8').match(/key_[A-Za-z0-9]+/)[0];
const H={Authorization:"Bearer "+T,Version:"2021-07-28"};
(async()=>{
 // 1 simulação do fluxo do convite (sem enviar)
 for(const [nome,id,tag] of [["Qualificado","bb54295f-cd54-402d-8bbe-1d9908cdf515","pedido-video-enviado"],["Agendar entrevista","5719d78a-2cb7-4d59-8178-f7ab3541bb80","convite-whatsapp-enviado"]]){
  const r=await (await fetch("https://services.leadconnectorhq.com/opportunities/search?location_id=78aGzbUMYe89mnaUuPH6&pipeline_id=XUtpnglp02XulNLj1C4w&pipeline_stage_id="+id+"&limit=100",{headers:H})).json();
  const ops=r.opportunities||[];
  console.log("["+nome+"]",ops.length,"card(s)");
  for(const o of ops){const c=(await (await fetch("https://services.leadconnectorhq.com/contacts/"+o.contact.id,{headers:H})).json()).contact;
   console.log("  ",c.firstName,c.tags.includes(tag)||c.tags.includes('whatsapp-invalido')?"-> pularia (ja tem tag)":"-> ENVIARIA");}
 }
 // 2 funil completo
 const all=await (await fetch("https://services.leadconnectorhq.com/opportunities/search?location_id=78aGzbUMYe89mnaUuPH6&pipeline_id=XUtpnglp02XulNLj1C4w&limit=100",{headers:H})).json();
 const cnt={};for(const o of all.opportunities)cnt[o.pipelineStageId]=(cnt[o.pipelineStageId]||0)+1;
 console.log("cards por etapa",JSON.stringify(cnt),"total",all.meta&&all.meta.total);
 // 3 WAHA
 const s=await (await fetch("https://waha.atendimentombc.tech/api/sessions/ChatwootApi",{headers:{"X-Api-Key":K}})).json();
 console.log("WAHA ChatwootApi:",s.status);
 // 4 workflows FF
 const w=await (await fetch("https://services.leadconnectorhq.com/workflows/?locationId=78aGzbUMYe89mnaUuPH6",{headers:H})).json();
 for(const x of w.workflows||[])if(/est[aá]gio|marca|convite/i.test(x.name))console.log("FF workflow:",x.id.slice(0,8),x.name,x.status);
 // 5 site
 const page=await (await fetch("https://open-field-workshop.lovable.app/")).text();
 const js=[...page.matchAll(/src="([^"]+\.js)"/g)].map(m=>m[1]);
 let achou=false;for(const u of js){const t=await (await fetch(new URL(u,"https://open-field-workshop.lovable.app/"))).text();if(t.includes("5719d78a")){achou=true;break}}
 console.log("site publicado contem a etapa nova:",achou);
})();
