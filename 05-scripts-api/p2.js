const T="__FF_TOKEN__";
(async()=>{
 const body={teamMembers:[{userId:"0wsbKK5ljc8nGjXj5QOq",selected:true,priority:0.5,isZoomAdded:"false",locationConfigurations:[{kind:"google_conference",location:"",position:0,zoomOauthId:"",meetingId:"google_conference"}]}]};
 const r=await fetch("https://services.leadconnectorhq.com/calendars/bAu0ukTgCLzzOVgr6RDD",{method:"PUT",headers:{Authorization:"Bearer "+T,Version:"2021-04-15","Content-Type":"application/json"},body:JSON.stringify(body)});
 console.log(r.status,(await r.text()).slice(0,1200));
})();
