const fs=require('fs');
const T=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/r2.js','utf8').match(/pit-[A-Za-z0-9-]+/)[0];
const F={Authorization:"Bearer "+T,Version:"2021-07-28","Content-Type":"application/json"};
(async()=>{
 for(const id of ["R6E2AoLR8kslWsg11Cp4","KqhydHqsXVPRlELI56G6","5pct76fmLowpqnJLfkQp"]){
  const r=await fetch(`https://services.leadconnectorhq.com/contacts/${id}/tags`,{method:"POST",headers:F,body:JSON.stringify({tags:["entrevista-confirmada"]})});
  console.log(id,r.status);
 }
})();
