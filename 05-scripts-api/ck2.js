const T="__FF_TOKEN__",L="78aGzbUMYe89mnaUuPH6",P="XUtpnglp02XulNLj1C4w";
const h=(v)=>({Authorization:"Bearer "+T,Version:v});
const SN={"286b78a0-9598-44d6-83b5-d0960b37e14f":"Candidato","bb54295f-cd54-402d-8bbe-1d9908cdf515":"Qualificado","a1cf432b-2dd0-46ff-bd93-c039f7f42ce8":"Entrevista marcada","cd4932a6-8380-4040-84ca-cbbe2b8f202c":"Banco","a9abe124-631e-4c24-a115-b569e39b78ae":"Desq"};
(async()=>{
 for(const c of ["BW20jYDQvDn1jYqhVWw1","KqhydHqsXVPRlELI56G6","geZhJlJaZifJeLhFyMpJ","dvNeMpv7feADEFThdIc4"]){
  const r=await (await fetch(`https://services.leadconnectorhq.com/opportunities/search?location_id=${L}&contact_id=${c}`,{headers:h("2021-07-28")})).json();
  console.log(c,(r.opportunities||[]).map(o=>o.id+" "+o.name+" "+(o.pipelineId===P?SN[o.pipelineStageId]:o.pipelineId)+" chg "+o.lastStageChangeAt).join(" ; ")||"(nenhuma)");
 }
 const ct=await (await fetch(`https://services.leadconnectorhq.com/contacts/geZhJlJaZifJeLhFyMpJ`,{headers:h("2021-07-28")})).json();console.log("evento Luana contato:",ct.contact?.contactName,ct.contact?.email,ct.contact?.phone);
 const ct2=await (await fetch(`https://services.leadconnectorhq.com/contacts/dvNeMpv7feADEFThdIc4`,{headers:h("2021-07-28")})).json();console.log("oportunidade Luana contato:",ct2.contact?.contactName,ct2.contact?.email,ct2.contact?.phone);
})();
