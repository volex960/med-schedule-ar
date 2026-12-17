// منظّم مواعيد الدواء — المنطق (يشتغل على Node)
function key(d){var y=d.getFullYear(),m=('0'+(d.getMonth()+1)).slice(-2),x=('0'+d.getDate()).slice(-2);return y+'-'+m+'-'+x;}
function parseTimes(s){
  return String(s||'').split(/[,\u060C\s]+/).map(function(t){return t.trim();})
    .filter(function(t){return /^([01]?\d|2[0-3]):[0-5]\d$/.test(t);})
    .map(function(t){var p=t.split(':');return ('0'+p[0]).slice(-2)+':'+p[1];})
    .filter(function(t,i,a){return a.indexOf(t)===i;})
    .sort();
}
function medKey(name){return String(name||'').replace(/\s+/g,' ').trim().toLowerCase();}
function todayDoses(meds,date){
  var k=key(date||new Date()),out=[],seen={};
  (meds||[]).forEach(function(m){
    if(m.active===false) return;
    if(m.start&&m.end&&(k<m.start||k>m.end)) return;
    parseTimes(m.times).forEach(function(t){
      var sk=medKey(m.name)+'@'+t,taken=!!(m.log&&m.log[k+'_'+t]);
      if(seen[sk]){ if(taken)seen[sk].taken=true; return; }
      var row={id:m.id+'@'+t,name:m.name,dose:m.dose||'',time:t,taken:taken};
      seen[sk]=row; out.push(row);
    });
  });
  return out.sort(function(a,b){return a.time.localeCompare(b.time);});
}
function adherence(meds,days,date){
  date=date||new Date();
  var total=0,taken=0;
  for(var i=0;i<days;i++){
    var d=new Date(date.getTime()); d.setDate(d.getDate()-i);
    todayDoses(meds,d).forEach(function(x){total++; if(x.taken)taken++;});
  }
  return {taken:taken,total:total,pct:total?Math.round(taken/total*100):0};
}
function toCsv(meds,days,date){
  date=date||new Date();
  var out=['التاريخ,الوقت,الدواء,الجرعة,الحالة'];
  for(var i=days-1;i>=0;i--){
    var d=new Date(date.getTime()); d.setDate(d.getDate()-i);
    todayDoses(meds,d).forEach(function(x){
      out.push([key(d),x.time,x.name,x.dose||'',x.taken?'تم':'لم يتم'].join(','));
    });
  }
  return out.join('\n');
}
if(typeof module!=='undefined')module.exports={key:key,medKey:medKey,parseTimes:parseTimes,todayDoses:todayDoses,adherence:adherence,toCsv:toCsv};
