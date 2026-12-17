(function(){
  var KEY='vizora_meds_v1',$=function(i){return document.getElementById(i)};
  var meds=[];try{meds=JSON.parse(localStorage.getItem(KEY)||'[]');}catch(e){meds=[];}
  function save(){localStorage.setItem(KEY,JSON.stringify(meds));}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]});}
  function draw(){
    var today=new Date(),ds=todayDoses(meds,today),box=$('doses');box.innerHTML='';
    var done=ds.filter(function(x){return x.taken}).length;
    $('cnt').textContent=done+'/'+ds.length;
    $('adh').textContent=adherence(meds,7,today).pct+'%';
    $('dempty').hidden=ds.length>0;
    ds.forEach(function(x){
      var el=document.createElement('div');el.className='dose'+(x.taken?' done':'');
      el.innerHTML='<span class="t">'+x.time+'</span><span class="n">'+esc(x.name)+'<small>'+esc(x.dose||'')+'</small></span>'+
        '<button data-t="'+x.id+'">'+(x.taken?'تم ✓':'علّم')+'</button>';
      box.appendChild(el);
    });
    var mb=$('meds');mb.innerHTML='';
    $('mempty').hidden=meds.length>0;
    meds.forEach(function(m,i){
      var el=document.createElement('div');el.className='med';
      el.innerHTML='<span>'+esc(m.name)+'<small>'+esc(m.dose||'')+' · '+esc(parseTimes(m.times).join(' , '))+'</small></span><button class="mini" data-d="'+i+'">حذف</button>';
      mb.appendChild(el);
    });
  }
  function mergeDupes(){
    var by={},out=[];
    meds.forEach(function(m){
      var k=medKey(m.name);
      if(!by[k]){by[k]=m;out.push(m);return;}
      var t=by[k];
      t.times=parseTimes((t.times||'')+','+(m.times||'')).join(',');
      if(!t.dose&&m.dose)t.dose=m.dose;
      var lg=Object.assign({},t.log||{});
      Object.keys(m.log||{}).forEach(function(x){if(m.log[x])lg[x]=true;});
      t.log=lg;
      if(m.active===false)t.active=false;
    });
    if(out.length!==meds.length){meds=out;save();}
  }
  $('add').onclick=function(){
    var n=$('name').value.replace(/\s+/g,' ').trim(),d=$('dose').value.trim(),t=parseTimes($('times').value);
    if(!n||!t.length){alert('اكتب اسم الدواء وموعد صحيح زي 08:00, 20:00');return;}
    var same=meds.filter(function(x){return medKey(x.name)===medKey(n);})[0];
    if(same){
      same.times=parseTimes((same.times||'')+','+t.join(',')).join(',');
      if(d)same.dose=d;
    }else{
      meds.push({id:'m'+Date.now()+Math.random().toString(36).slice(2,5),name:n,dose:d,times:t.join(','),log:{}});
    }
    $('name').value='';$('dose').value='';$('times').value='';
    save();draw();
  };
  $('doses').addEventListener('click',function(e){
    var b=e.target.closest('button[data-t]');if(!b)return;
    var id=b.getAttribute('data-t'),k=key(new Date()),parts=id.split('@');
    var m=meds.filter(function(x){return x.id===parts[0]})[0];if(!m)return;
    m.log=m.log||{};var kk=k+'_'+parts[1];
    if(m.log[kk])delete m.log[kk];else m.log[kk]=true;
    save();draw();
  });
  $('meds').addEventListener('click',function(e){
    var b=e.target.closest('button[data-d]');if(!b)return;
    var i=+b.getAttribute('data-d');
    if(confirm('تحذف الدواء ده وكل سجله؟')){meds.splice(i,1);save();draw();}
  });
  $('csv').onclick=function(){
    var blob=new Blob(['\ufeff'+toCsv(meds,7)],{type:'text/csv;charset=utf-8'});
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='med-schedule.csv';a.click();
  };
  mergeDupes();
  draw();
})();
