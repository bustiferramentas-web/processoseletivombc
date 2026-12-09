const fs=require('fs');
const T=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/r2.js','utf8').match(/pit-[A-Za-z0-9-]+/)[0];
const h={Authorization:"Bearer "+T,Version:"2021-07-28","Content-Type":"application/json"};
(async()=>{
 const L="78aGzbUMYe89mnaUuPH6",P="XUtpnglp02XulNLj1C4w";
 const j=await (await fetch("https://services.leadconnectorhq.com/opportunities/pipelines?locationId="+L,{headers:h})).json();
 const p=j.pipelines.find(x=>x.id===P);
 if(p.stages.some(s=>s.name==="Agendar entrevista")){console.log("ja existe");return}
 const st=p.stages.map(s=>({id:s.id,name:s.name,showInFunnel:s.showInFunnel,showInPieChart:s.showInPieChart}));
 const i=st.findIndex(s=>s.name==="Qualificado");
 st.splice(i+1,0,{name:"Agendar entrevista",showInFunnel:false,showInPieChart:false});st.forEach((s,k)=>s.position=k);
 const r=await fetch("https://services.leadconnectorhq.com/opportunities/pipelines/"+P,{method:"PUT",headers:h,body:JSON.stringify({name:p.name,stages:st,showInFunnel:p.showInFunnel,showInPieChart:p.showInPieChart})});
 const o=await r.json();console.log(r.status,JSON.stringify(o).slice(0,500));
 for(const s of (o.stages||[]))console.log(s.position,s.id,s.name);
})();
