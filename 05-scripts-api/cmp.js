const fs=require('fs');
const T=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/r2.js','utf8').match(/pit-[A-Za-z0-9-]+/)[0];
const H={Authorization:"Bearer "+T,Version:"2021-07-28"};
(async()=>{
 const cnt={};let n=0;
 for(const st of ["286b78a0-9598-44d6-83b5-d0960b37e14f","bb54295f-cd54-402d-8bbe-1d9908cdf515","5719d78a-2cb7-4d59-8178-f7ab3541bb80","a1cf432b-2dd0-46ff-bd93-c039f7f42ce8","a60125ff-9530-46a7-be44-2e750bd16538","cd4932a6-8380-4040-84ca-cbbe2b8f202c","7d5b737d-4b6a-4d93-a1ce-7f8eeb46175d","a9abe124-631e-4c24-a115-b569e39b78ae"]){
  let after="",tot=0;
  for(let i=0;i<10;i++){
   const r=await (await fetch("https://services.leadconnectorhq.com/opportunities/search?location_id=78aGzbUMYe89mnaUuPH6&pipeline_id=XUtpnglp02XulNLj1C4w&pipeline_stage_id="+st+"&limit=100"+after,{headers:H})).json();
   tot+=(r.opportunities||[]).length;
   if(!r.meta||!r.meta.nextPageUrl||!(r.opportunities||[]).length)break;
   after="&startAfter="+r.meta.startAfter+"&startAfterId="+r.meta.startAfterId;
  }
  cnt[st.slice(0,8)]=tot;
 }
 console.log(JSON.stringify(cnt));
})();
