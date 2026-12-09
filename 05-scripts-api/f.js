const T="__FF_TOKEN__",L="78aGzbUMYe89mnaUuPH6";
const g=async(p)=>{const r=await fetch("https://services.leadconnectorhq.com"+p,{headers:{Authorization:"Bearer "+T,Version:"2021-04-15"}});return r.json()};
(async()=>{
 const o=await g(`/opportunities/search?location_id=${L}&pipeline_id=XUtpnglp02XulNLj1C4w&limit=100`);
 const ops=o.opportunities||[]; console.log("opps",ops.length);
 const seen=new Set();
 for(const op of ops){const cid=op.contact?.id||op.contactId; if(!cid)continue;
  const cv=await g(`/conversations/search?locationId=${L}&contactId=${cid}`);
  for(const c of (cv.conversations||[])){
   const m=await g(`/conversations/${c.id}/messages?limit=20`);
   for(const x of (m.messages?.messages||[])){ if(x.direction==="outbound"&&x.body&&!seen.has(x.body)){seen.add(x.body);console.log("---",x.messageType,x.type,op.name,"\n"+x.body.slice(0,700));}}
  }}
})();
