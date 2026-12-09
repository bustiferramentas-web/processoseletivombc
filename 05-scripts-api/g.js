const T="__FF_TOKEN__",L="78aGzbUMYe89mnaUuPH6";
const g=async(p)=>{const r=await fetch("https://services.leadconnectorhq.com"+p,{headers:{Authorization:"Bearer "+T,Version:"2021-07-28"}});return r.json()};
(async()=>{
 const cf=await g(`/locations/${L}/customFields?model=contact`);
 const LAB=Object.fromEntries(cf.customFields.map(f=>[f.id,f.name.trim()]));
 let subs=[];for(let p=1;p<5;p++){const j=await g(`/forms/submissions?locationId=${L}&formId=wz81G7zt7VXt3LWmvurI&limit=100&page=${p}`);subs.push(...(j.submissions||[]));}
 const s=subs.filter(x=>x.contactId==="1VivVXEkFbxsBmKb6bgS");
 console.log("subs for contact",s.length);
 for(const x of s){console.log(x.createdAt);for(const k of Object.keys(x.others)){console.log(JSON.stringify(k),"label:",LAB[k]?"YES":"NO", String(JSON.stringify(x.others[k])).slice(0,50));}}
})();
