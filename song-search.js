/* Full-text and Bengali variant search; theme tags are editorial discovery aids. */
(function () {
  const input=document.getElementById('songSearch'), list=document.getElementById('songList'), count=document.getElementById('songCount'), none=document.getElementById('noSongs');
  if (!input||!list||!count||!none) return;
  const rows=Array.from(list.querySelectorAll('.song')), sort=document.getElementById('songSort'), theme=document.getElementById('songTheme'), saved=document.getElementById('songSaved'), variant=document.getElementById('songVariant');
  const norm=s=>(s||'').toLowerCase().normalize('NFC').replace(/[‌‍]/g,'').replace(/[।॥.,;:'"‘’“”«»—–\-()[\]{}?!\/\\]/g,' ').replace(/\s+/g,' ').trim();
  const fold=s=>norm(s).replace(/[ী]/g,'ি').replace(/[ূ]/g,'ু').replace(/[শষ]/g,'স').replace(/ং/g,'ঙ').replace(/য়/g,'য়').replace(/ড়/g,'ড়').replace(/ঢ়/g,'ঢ়');
  const titles=rows.map(row=>norm(row.getAttribute('data-search'))), looseTitles=titles.map(fold);
  let index=null,looseIndex=null,pending=null,loadError=false;
  function load(){
    if(index||pending)return;
    loadError=false;
    pending=new Promise((resolve,reject)=>{
      const script=document.createElement('script'); script.src='/songs-data.js';
      script.onload=()=>{
        if(!Array.isArray(window.LALON_SONGS)||window.LALON_SONGS.length!==rows.length){script.remove();reject(Error('Index mismatch'));return;}
        index=window.LALON_SONGS.map((entry,i)=>norm(titles[i]+' '+entry[0].join(' ')+' '+entry[1]));looseIndex=index.map(fold);resolve();
      };
      script.onerror=()=>{script.remove();reject(Error('Index unavailable'));};document.head.appendChild(script);
    }).catch(()=>{loadError=true;}).finally(()=>{pending=null;filter(false);});
  }
  function savedList(kind){try{return JSON.parse(localStorage.getItem('lalon-'+kind)||'[]');}catch{return [];}}
  function filter(canLoad=true){
    const q=norm(input.value), words=q.split(' '), folded=fold(q).split(' ');let shown=0;
    const wanted=theme?.value||'', save=saved?.value||'', set=save?new Set(savedList(save)):null;
    rows.forEach((row,i)=>{
      const hay=index?index[i]:titles[i], loose=looseIndex?looseIndex[i]:looseTitles[i];
      const hit=(!q||words.every(w=>hay.includes(w))||(variant?.checked&&folded.every(w=>loose.includes(w))))&&(!wanted||(row.getAttribute('data-themes')||'').split(' ').includes(wanted))&&(!set||set.has(row.getAttribute('data-slug')));
      row.hidden=!hit;if(hit)shown++;
    });
    none.hidden=shown!==0 || (!!q&&!index&&!loadError);
    count.textContent=shown+' of '+rows.length+' entries'+(q&&!index?(loadError?' (title search only; full-text index unavailable)':' (loading full-text search…)'):'')+'.';
    if(q&&!index&&canLoad)load();
  }
  function reorder(){
    const ordered=rows.slice();
    if(sort?.value==='bn'){const collator=new Intl.Collator('bn');ordered.sort((a,b)=>collator.compare(a.getAttribute('data-bn')||'',b.getAttribute('data-bn')||''));}
    ordered.forEach(row=>list.appendChild(row));
  }
  input.addEventListener('input',()=>filter());
  [theme,saved,variant].forEach(el=>el?.addEventListener('change',()=>filter()));
  sort?.addEventListener('change',reorder);
  const params=new URLSearchParams(window.location.search);
  if(params.get('q'))input.value=params.get('q');
  if(theme&&Array.from(theme.options).some(o=>o.value===params.get('theme')))theme.value=params.get('theme');
  if(sort)reorder();filter();
})();
