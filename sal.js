const src=require("fs").readFileSync("C:/Users/DELL/AppData/Local/Temp/ck.js","utf8");const T=src.match(/const T="([^"]+)"/)[1],L="78aGzbUMYe89mnaUuPH6";
const h={Authorization:"Bearer "+T,Version:"2021-07-28"};
(async()=>{
 const defs=await (await fetch(`https://services.leadconnectorhq.com/locations/${L}/customFields`,{headers:h})).json();
 const nm={};(defs.customFields||[]).forEach(f=>nm[f.id]=f.name);
 let ids={Camila:"4g2IMQO0hAoe9vi4481v"};
 const s=await (await fetch(`https://services.leadconnectorhq.com/contacts/?locationId=${L}&query=Luana`,{headers:h})).json();
 (s.contacts||[]).forEach(c=>console.log("found",c.contactName,c.id));
 const lu=(s.contacts||[]).find(c=>/luana dias/i.test(c.contactName));if(lu)ids.Luana=lu.id;ids.Luana2="dvNeMpv7feADEFThdIc4";ids.Luana1="geZhJlJaZifJeLhFyMpJ";
 for(const [n,id] of Object.entries(ids)){
  const c=(await (await fetch(`https://services.leadconnectorhq.com/contacts/${id}`,{headers:h})).json()).contact;
  console.log("==",n,c.firstName,c.lastName);
  for(const f of c.customFields||[]){const k=nm[f.id]||f.id;if(/remun|pretens|sal[aá]r|valor|bolsa/i.test(k))console.log(k,"=>",JSON.stringify(f.value));}
 }
})();
