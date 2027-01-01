(function(){
 const controls=document.getElementById('songTools');if(!controls)return;
 const slug=controls.dataset.slug,status=document.getElementById('songToolStatus'), main=document.querySelector('.sp-main');
 const read=document.getElementById('readingMode');
 function get(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
 function put(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}}
 function updateMode(mode){if(!['both','bn','en'].includes(mode))mode='both';main.dataset.reading=mode;read.value=mode;}
 updateMode(get('lalon-reading','both'));
 read.addEventListener('change',()=>{updateMode(read.value);put('lalon-reading',read.value);});
 for(const kind of ['favorite','bookmark']){
   const btn=document.getElementById('song-'+kind), key='lalon-'+kind;
   const update=()=>{const on=get(key,[]).includes(slug);btn.setAttribute('aria-pressed',String(on));btn.textContent=on?(kind==='favorite'?'★ Favourited':'✓ Bookmarked'):(kind==='favorite'?'☆ Favourite':'Bookmark');};
   update();btn.addEventListener('click',()=>{const set=new Set(get(key,[]));if(set.has(slug))set.delete(slug);else set.add(slug);const ok=put(key,[...set]);update();status.textContent=ok?'Saved on this device.':'Browser storage unavailable; item not saved.';});
 }
 document.getElementById('copyCitation').addEventListener('click',async()=>{
   const citation=controls.dataset.citation+' Accessed '+new Date().toISOString().slice(0,10)+'.';
   try{await navigator.clipboard.writeText(citation);status.textContent='Citation copied.';}
   catch{const box=document.createElement('textarea');box.value=citation;controls.appendChild(box);box.select();let ok=false;try{ok=document.execCommand('copy');}catch{}if(ok){box.remove();status.textContent='Citation copied.';}else{box.setAttribute('aria-label','Citation to copy manually');status.textContent='Select and copy the citation below.';}}
 });
})();
