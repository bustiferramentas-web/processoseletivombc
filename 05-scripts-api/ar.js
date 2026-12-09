const fs=require('fs');
const T=fs.readFileSync('C:/Users/DELL/AppData/Local/Temp/r2.js','utf8').match(/pit-[A-Za-z0-9-]+/)[0];
const h={Authorization:"Bearer "+T,Version:"2021-04-15"};
(async()=>{const g=await (await fetch("https://services.leadconnectorhq.com/calendars/events/appointments/MYIXjk30QNcf4iqqapp4",{headers:h})).json();const a=g.appointment||g;console.log(a.startTime,a.appointmentStatus,"addr:",a.address,"user:",a.assignedUserId);})();
