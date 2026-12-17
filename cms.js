(function(){var u=window.CMS_URL||'site.json';
fetch(u+(u.indexOf('?')>-1?'&':'?')+'t='+Date.now()).then(function(r){return r.ok?r.json():{}}).catch(function(){return {}}).then(function(c){
document.querySelectorAll('[data-cms]').forEach(function(e){var v=c[e.getAttribute('data-cms')];if(typeof v==='string'&&v.trim())e.textContent=v});
if(typeof c.title==='string'&&c.title.trim())document.title=c.title;
if(c.ads&&typeof c.ads==='object')window.ADS_CONFIG=c.ads;
window.SITE=c;if(window.onSite)window.onSite(c);
if(window.runAds)window.runAds()})})();
