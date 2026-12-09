const T="__FF_TOKEN__",L="78aGzbUMYe89mnaUuPH6";
const g=async(p)=>{const r=await fetch("https://services.leadconnectorhq.com"+p,{headers:{Authorization:"Bearer "+T,Version:"2021-07-28"}});return r.json()};
(async()=>{
 const j=await g(`/opportunities/pipelines?locationId=${L}`);
 for(const p of j.pipelines){console.log("\n##",p.id,p.name);
  const cnt={};
  let page=1,tot=0;
  const r=await g(`/opportunities/search?location_id=${L}&pipeline_id=${p.id}&limit=100`);
  tot=r.meta?.total;
  for(const o of r.opportunities||[])cnt[o.pipelineStageId]=(cnt[o.pipelineStageId]||0)+1;
  console.log("total",tot, p.stages.map(s=>s.name+"="+(cnt[s.id]||0)).join(" | "));
 }
})();
