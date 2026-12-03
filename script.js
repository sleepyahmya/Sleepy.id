(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var card=$('card'),photo=$('photo'),photoImage=$('photo-image'),file=$('file'),msg=$('msg'),bday=$('bday'),zod=$('zod'),dl=$('dl'),downloadLink=$('download-link');
var STATS_ENDPOINT='https://script.google.com/macros/s/AKfycbx4HcWyitNk1dyi-kAWKty10Ss9QVYgttoS5YvFZXFAE5MuVri7IiXGtlJi9pJDwKkF/exec';
function say(t){msg.textContent=t;clearTimeout(say.t);if(t)say.t=setTimeout(function(){msg.textContent=''},4500)}
function recordStat(event){
 if(!STATS_ENDPOINT)return;
 fetch(STATS_ENDPOINT,{method:'POST',mode:'no-cors',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:'event='+encodeURIComponent(event)})
  .catch(function(error){console.warn('Could not send anonymous site statistics.',error)});
}
if(STATS_ENDPOINT){$('stats-notice').hidden=false;recordStat('page_view')}
function unit(){card.style.setProperty('--u',card.clientWidth/100+'px')}
function exportScale(){return Math.min(5,Math.max(2,2400/card.clientWidth))}
window.addEventListener('resize',unit);unit();

/* star border */
(function(){
 var h='',s=3.2,pad=2.2,W=100,H=62.5;
 function add(x,y){h+='<i class="star" style="left:calc(var(--u)*'+x+');top:calc(var(--u)*'+y+')">&#x0C84;</i>'}
 var nx=14,sx=(W-2*pad-s)/(nx-1);
 for(var i=0;i<nx;i++){add(pad+i*sx,pad);add(pad+i*sx,H-pad-s)}
 var ny=7,sy=(H-2*pad-s)/(ny+1);
 for(var j=1;j<=ny;j++){add(pad,pad+j*sy);add(W-pad-s,pad+j*sy)}
 $('stars').innerHTML=h;
})();

/* editable fields */
document.querySelectorAll('.f[contenteditable]').forEach(function(el){
 var max=+el.dataset.max||30;
 el.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();el.blur()}});
 el.addEventListener('paste',function(e){e.preventDefault();var t=(e.clipboardData||window.clipboardData).getData('text').replace(/\s+/g,' ');document.execCommand('insertText',false,t)});
 el.addEventListener('input',function(){
  if(el.textContent.length>max){el.textContent=el.textContent.slice(0,max);var r=document.createRange();r.selectNodeContents(el);r.collapse(false);var s=getSelection();s.removeAllRanges();s.addRange(r)}
  if(!el.textContent.trim())el.innerHTML='';
 });
});

/* permanent date of issue (automatic, not editable) */
var MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
(function(){var n=new Date();$('issued').textContent=MON[n.getMonth()]+' '+n.getDate()+', '+n.getFullYear()})();

/* birthday + zodiac */
var Z=[[1,20,'Aquarius'],[2,19,'Pisces'],[3,21,'Aries'],[4,20,'Taurus'],[5,21,'Gemini'],[6,21,'Cancer'],[7,23,'Leo'],[8,23,'Virgo'],[9,23,'Libra'],[10,23,'Scorpio'],[11,22,'Sagittarius'],[12,22,'Capricorn']];
function sign(m,d){var v=m*100+d,s='Capricorn';Z.forEach(function(z){if(v>=z[0]*100+z[1])s=z[2]});return s}
function mon(n){var i=MON.findIndex(function(x){return x.slice(0,3).toLowerCase()===n.slice(0,3).toLowerCase()});return i<0?null:i+1}
function parse(t){
 t=t.trim();var y,m,d,x;
 if(x=t.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/)){y=+x[1];m=+x[2];d=+x[3]}
 else if(x=t.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/)){m=+x[1];d=+x[2];y=+x[3]}
 else if(x=t.match(/^([A-Za-z]+)\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/)){m=mon(x[1]);d=+x[2];y=+x[3]}
 else if(x=t.match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)\.?,?\s+(\d{4})$/)){d=+x[1];m=mon(x[2]);y=+x[3]}
 else return null;
 if(!m)return null;
 var dt=new Date(y,m-1,d);
 if(dt.getFullYear()!==y||dt.getMonth()!==m-1||dt.getDate()!==d||y<1900||dt>new Date())return null;
 return{y:y,m:m,d:d};
}
function refresh(){var p=parse(bday.textContent);zod.textContent=p?sign(p.m,p.d):'—';return p}
bday.addEventListener('input',function(){
 var d=bday.textContent.replace(/\D/g,'').slice(0,8),s=d;
 if(d.length>4)s=d.slice(0,2)+'/'+d.slice(2,4)+'/'+d.slice(4);
 else if(d.length>2)s=d.slice(0,2)+'/'+d.slice(2);
 if(s!==bday.textContent){bday.textContent=s;var r=document.createRange();r.selectNodeContents(bday);r.collapse(false);var g=getSelection();g.removeAllRanges();g.addRange(r)}
 refresh();
});
bday.addEventListener('blur',function(){
 if(!bday.textContent.trim()){zod.textContent='—';return}
 var p=refresh();
 if(p){bday.textContent=('0'+p.m).slice(-2)+'/'+('0'+p.d).slice(-2)+'/'+p.y}
 else{bday.textContent='';bday.classList.add('shake');setTimeout(function(){bday.classList.remove('shake')},450);say('That is not a valid date. Type it like 03/05/2004 (month/day/year).')}
});

/* unique ID number */
(function(){
 var b=new Uint8Array(3);crypto.getRandomValues(b);
 var r=Array.prototype.map.call(b,function(v){return('0'+v.toString(16)).slice(-2)}).join('').toUpperCase();
 var n=new Date(),p=function(v){return('0'+v).slice(-2)};
 $('idn').textContent='SLP-'+String(n.getFullYear()).slice(2)+p(n.getMonth()+1)+p(n.getDate())+'-'+r;
})();

/* photo (browser only) */
photo.addEventListener('click',function(){file.click()});
photo.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();file.click()}});
file.addEventListener('change',function(){
 var f=file.files[0];if(!f)return;
 var ext=f.name.split('.').pop().toLowerCase();
 if(['image/jpeg','image/png','image/webp'].indexOf(f.type)<0||['jpg','jpeg','png','webp'].indexOf(ext)<0){say('Choose a JPG, PNG or WEBP image.');file.value='';return}
 if(f.size>5*1024*1024){say('That photo is over 5 MB. Choose a smaller one.');file.value='';return}
 var rd=new FileReader();
 rd.onload=function(){
  photoImage.onload=function(){
   var targetWidth=card.clientWidth*.37*exportScale(),targetHeight=targetWidth/.92;
   photo.classList.add('has');
   if(photoImage.naturalWidth<targetWidth||photoImage.naturalHeight<targetHeight)say('This photo may look soft in your ID. Use a higher-resolution photo for the sharpest result.');
   else say('');
  };
  photoImage.onerror=function(){say('That file could not be read as an image.')};
  photoImage.src=rd.result;
 };
 rd.onerror=function(){say('Could not read that file. Try again.')};
 rd.readAsDataURL(f);file.value='';
});

/* signature drawing */
(function(){
 var pad=$('sigpad'),cv=$('sigc'),ctx=cv.getContext('2d'),strokes=[],cur=null,color='#2b2226';
 function draw(){
  ctx.clearRect(0,0,cv.width,cv.height);
  ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=cv.width*.011;
  strokes.forEach(function(s){
   ctx.strokeStyle=s.c;ctx.beginPath();
   s.p.forEach(function(q,i){var x=q[0]*cv.width,y=q[1]*cv.height;if(i){ctx.lineTo(x,y)}else{ctx.moveTo(x,y)}});
   if(s.p.length===1){ctx.lineTo(s.p[0][0]*cv.width+.01,s.p[0][1]*cv.height)}
   ctx.stroke();
  });
  pad.classList.toggle('drawn',strokes.length>0);
 }
 function size(){var r=cv.getBoundingClientRect(),k=window.devicePixelRatio||1;cv.width=Math.round(r.width*k);cv.height=Math.round(r.height*k);draw()}
 function pt(e){var r=cv.getBoundingClientRect();return[Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))]}
 cv.addEventListener('pointerdown',function(e){e.preventDefault();cv.setPointerCapture(e.pointerId);cur={c:color,p:[pt(e)]};strokes.push(cur);draw()});
 cv.addEventListener('pointermove',function(e){if(!cur)return;cur.p.push(pt(e));draw()});
 ['pointerup','pointercancel'].forEach(function(n){cv.addEventListener(n,function(){cur=null})});
 $('undo').addEventListener('click',function(){strokes.pop();draw()});
 $('clr').addEventListener('click',function(){strokes=[];draw()});
 document.querySelectorAll('.dot[data-c]').forEach(function(b){b.addEventListener('click',function(){color=b.dataset.c;document.querySelectorAll('.dot[data-c]').forEach(function(o){o.setAttribute('aria-pressed',o===b?'true':'false')})})});
 document.querySelectorAll('.dot[data-theme]').forEach(function(b){b.addEventListener('click',function(){card.setAttribute('data-theme',b.dataset.theme);document.querySelectorAll('.dot[data-theme]').forEach(function(o){o.setAttribute('aria-pressed',o===b?'true':'false')})})});
 window.addEventListener('resize',size);size();
})();

/* download PNG */
dl.addEventListener('click',function(){
 if(document.activeElement)document.activeElement.blur();
 dl.disabled=true;var old=dl.textContent;dl.textContent='MAKING YOUR ID...';
 var run=function(){
  return html2canvas(card,{scale:exportScale(),backgroundColor:null,useCORS:true,
   onclone:function(d){d.getElementById('card').classList.add('exporting')}});
 };
 (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(run).then(function(c){
  var url=c.toDataURL('image/png');
  var nick=$('nick').textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  var filename='sleepy-id-'+(nick||'card')+'.png';
  downloadLink.href=url;downloadLink.download=filename;
  $('result').style.display='block';
  var a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();
  recordStat('id_download');
  say('Your ID is ready below.');
  $('result').scrollIntoView({behavior:'smooth',block:'nearest'});
 }).catch(function(){say('Something went wrong making your ID. Try again.')})
 .then(function(){dl.disabled=false;dl.textContent=old});
});
})();
