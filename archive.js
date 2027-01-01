(function(){
 const search=document.getElementById('archiveSearch'), kind=document.getElementById('archiveKind');
 const list=document.getElementById('archiveList'), count=document.getElementById('archiveCount'), empty=document.getElementById('archiveEmpty'), status=document.getElementById('citationStatus');
 if(!search||!kind||!list||!count||!empty||!status)return;
 const rows=Array.from(list.querySelectorAll('.archive-record'));
 const norm=s=>s.toLowerCase().normalize('NFC').replace(/[‌‍]/g,'').replace(/[০-৯]/g,x=>String('০১২৩৪৫৬৭৮৯'.indexOf(x))).replace(/\s+/g,' ').trim();
 const data=rows.map(row=>norm(row.textContent+' '+(row.querySelector('button')?.dataset.citation||'')));
 function filter(){const words=norm(search.value).split(' ').filter(Boolean);let total=0;rows.forEach((row,i)=>{row.hidden=!(kind.value==='all'||kind.value===row.dataset.kind)||!words.every(w=>data[i].includes(w));if(!row.hidden)total++});count.textContent=total+'টি / '+rows.length+'টি রেকর্ড';empty.hidden=total!==0;}
 search.addEventListener('input',filter);kind.addEventListener('change',filter);filter();
 list.addEventListener('click',async e=>{
  const button=e.target.closest('button[data-citation]');if(!button)return;
  const text=button.dataset.citation;
  try{await navigator.clipboard.writeText(text);status.textContent='Citation কপি হয়েছে।';}
  catch{const field=document.createElement('textarea');field.value=text;field.setAttribute('readonly','');field.setAttribute('aria-label','Citation text');button.parentNode.appendChild(field);field.select();let ok=false;try{ok=document.execCommand('copy')}catch{}if(ok){field.remove();status.textContent='Citation কপি হয়েছে।'}else{status.textContent='Citation নির্বাচন করা হয়েছে; ম্যানুয়ালি কপি করুন।';}}
 });
})();
