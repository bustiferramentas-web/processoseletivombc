const fs=require('fs');
const T=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/r2.js','utf8').match(/pit-[A-Za-z0-9-]+/)[0];
const h={Authorization:"Bearer "+T,Version:"2021-07-28"};
(async()=>{
 for(const id of "3WfndGzum6sWaCoS2rjc GxXTSQLUGp9zIqADYjZJ 4g2IMQO0hAoe9vi4481v sXHvMf66Hv1qGTt7h2TJ XSn6RANYM32JSMnRRUZw Dzd0dykbSKMUov8Swt7v MROp46H9nzmxlwVsR8Ug".split(" ")){
  const c=(await (await fetch("https://services.leadconnectorhq.com/contacts/"+id,{headers:h})).json()).contact;
  console.log(c.firstName,c.tags.includes('convite-whatsapp-enviado')?'TEM tag (seria pulado)':'SEM tag');
 }
})();
