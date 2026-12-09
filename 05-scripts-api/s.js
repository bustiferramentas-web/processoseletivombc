const T="__FF_TOKEN__",L="78aGzbUMYe89mnaUuPH6";
(async()=>{
 let all=[];
 for(let p=1;p<6;p++){const r=await fetch(`https://services.leadconnectorhq.com/opportunities/search?location_id=${L}&pipeline_id=XUtpnglp02XulNLj1C4w&limit=100&page=${p}`,{headers:{Authorization:"Bearer "+T,Version:"2021-07-28"}});const j=await r.json();const o=j.opportunities||[];all.push(...o);console.log("page",p,r.status,o.length,JSON.stringify(j.meta||{}));if(o.length<100)break;}
 const c={};for(const o of all)c[o.pipelineStageId]=(c[o.pipelineStageId]||0)+1;console.log(all.length,JSON.stringify(c));
})();
