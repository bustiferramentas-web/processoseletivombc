const fs=require('fs');
const T=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/r2.js','utf8').match(/pit-[A-Za-z0-9-]+/)[0];
const h={Authorization:"Bearer "+T,Version:"2021-07-28"};
(async()=>{
 const j=await (await fetch("https://services.leadconnectorhq.com/opportunities/pipelines?locationId=78aGzbUMYe89mnaUuPH6",{headers:h})).json();
 const p=(j.pipelines||[]).find(x=>x.id==="XUtpnglp02XulNLj1C4w");
 console.log(JSON.stringify(p,null,1));
})();
