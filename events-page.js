/* Move elapsed events into the archive based on Bangladesh local date. No public write capability. */
(function(){
 const upcoming=document.getElementById('events-upcoming'),past=document.getElementById('events-past'),empty=document.getElementById('no-upcoming');
 if(!upcoming||!past||!empty)return;
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Dhaka',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const value=type=>parts.find(p=>p.type===type)?.value;
 const today=value('year')+'-'+value('month')+'-'+value('day');
 const posts=[...upcoming.querySelectorAll('article[data-start]'),...past.querySelectorAll('article[data-start]')];
 const active=posts.filter(p=>p.dataset.end>=today).sort((a,b)=>a.dataset.start.localeCompare(b.dataset.start));
 const previous=posts.filter(p=>p.dataset.end<today).sort((a,b)=>b.dataset.start.localeCompare(a.dataset.start));
 active.forEach(p=>upcoming.appendChild(p));previous.forEach(p=>past.appendChild(p));
 empty.hidden=active.length>0;
})();
