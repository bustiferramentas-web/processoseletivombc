const T="__FF_TOKEN__",L="78aGzbUMYe89mnaUuPH6";
(async()=>{
 const r=await fetch(`https://services.leadconnectorhq.com/opportunities/pipelines?locationId=${L}`,{headers:{Authorization:"Bearer "+T,Version:"2021-07-28"}});
 const j=await r.json(); const p=(j.pipelines||[]).find(x=>x.id==="XUtpnglp02XulNLj1C4w");
 console.log(r.status,JSON.stringify(p,null,1));
})();
