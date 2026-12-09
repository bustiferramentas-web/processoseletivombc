const T="__FF_TOKEN__",L="78aGzbUMYe89mnaUuPH6";
const g=async(p,v="2021-07-28")=>{const r=await fetch("https://services.leadconnectorhq.com"+p,{headers:{Authorization:"Bearer "+T,Version:v}});return [r.status,await r.json()]};
(async()=>{
 console.log(new Date().toISOString(), new Date().toLocaleString("pt-BR",{timeZone:"America/Sao_Paulo"}));
 for(const q of ["mariapatricia.mbc@gmail.com","558596406924"]){
  const [s,j]=await g(`/contacts/?locationId=${L}&query=${q}&limit=5`);console.log(q,s,(j.contacts||[]).map(c=>c.id+" "+c.contactName+" "+c.phone+" "+c.email).join(" | "));
 }
})();
