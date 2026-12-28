/* Glosario global de Music (HE-213): búsqueda instantánea en español o inglés, sin tildes ni mayúsculas,
   filtro por nivel y audio (MP3 del sitio si existe; si no, voz gratuita del navegador). */
(function(){
  'use strict';
  var listo=false, actual=null;
  function norm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim()}
  var voz=null;
  function elegirVoz(){if(!('speechSynthesis' in window))return;var vs=speechSynthesis.getVoices();voz=null;['es-MX','es-US','es-419','es-CO','es-AR','es'].some(function(p){var v=vs.filter(function(x){return x.lang.replace('_','-').indexOf(p)===0})[0];if(v){voz=v;return true}})}
  if('speechSynthesis' in window){elegirVoz();speechSynthesis.onvoiceschanged=elegirVoz}
  function tts(t){if(!('speechSynthesis' in window))return;speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.lang=voz?voz.lang:'es-MX';if(voz)u.voice=voz;u.rate=.85;speechSynthesis.speak(u)}
  function sonar(texto,src){
    try{if(actual){actual.pause();actual=null}if('speechSynthesis' in window)speechSynthesis.cancel()}catch(e){}
    if(!src){tts(texto);return}
    var a=new Audio(src);actual=a;var fallo=false;
    function mal(){if(fallo)return;fallo=true;actual=null;tts(texto)}
    a.onerror=mal;var p=a.play();if(p&&p.catch)p.catch(mal);
  }
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function iniciar(){
    if(listo)return;
    var caja=document.getElementById('glosario-datos');if(!caja)return;
    if(document.querySelector('script[data-acceso-bloque]'))return;
    listo=true;
    var datos=JSON.parse(caja.textContent).items;
    datos.forEach(function(it){it._b=norm(it.es+' \u0001 '+it.en+(it.no_significa?' \u0001 '+it.no_significa:''))});
    var q=document.getElementById('glo-q'),lista=document.getElementById('glo-lista'),cuenta=document.getElementById('glo-cuenta'),vacio=document.getElementById('glo-vacio');
    var botones=[].slice.call(document.querySelectorAll('.glo-nivel')),nivel='todos';
    var CAT={vocabulario:'Vocabulary',frase:'Key phrase',falso:'False friend'};
    function pintar(){
      var t=norm(q.value),pal=t?t.split(' '):[];
      var res=datos.filter(function(it){
        if(nivel!=='todos'&&it.nivel_filtro!==nivel)return false;
        for(var i=0;i<pal.length;i++)if(it._b.indexOf(pal[i])<0)return false;
        return true});
      var h='';
      res.forEach(function(it){
        h+='<li class="glo-item" data-cat="'+it.cat+'" data-nivel="'+esc(it.nivel_filtro)+'" data-unidad="'+it.unidad+'"><div class="glo-fila"><div><p class="glo-es" lang="es">'+esc(it.es)+'</p><p class="glo-en" lang="en">'+esc(it.en)+'</p>'
          +(it.cat==='falso'&&it.no_significa?'<p class="glo-falso">Does not mean: '+esc(it.no_significa)+'</p>':'')
          +'</div><button type="button" class="glo-audio" data-texto="'+esc(it.es)+'"'+(it.audio?' data-audio="'+esc(it.audio)+'"':'')+' data-fuente="'+(it.audio?'mp3':'tts')+'" aria-label="Listen: '+esc(it.es)+'">🔊</button></div>'
          +'<div class="glo-meta"><span class="glo-badge">'+esc(it.nivel)+'</span><span class="glo-badge cat">'+CAT[it.cat]+'</span><a class="glo-unidad" href="'+esc(it.url)+'">Unit '+it.unidad+' · <span lang="es">'+esc(it.unidad_titulo)+'</span> →</a></div></li>';
      });
      lista.innerHTML=h;
      cuenta.textContent=res.length+(res.length===1?' result':' results')+' · '+datos.length+' entries';
      vacio.hidden=res.length>0;
    }
    q.addEventListener('input',pintar);
    botones.forEach(function(b){b.addEventListener('click',function(){nivel=b.getAttribute('data-nivel');botones.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});pintar()})});
    lista.addEventListener('click',function(e){var b=e.target.closest('.glo-audio');if(!b)return;sonar(b.getAttribute('data-texto'),b.getAttribute('data-audio'))});
    pintar();
    document.documentElement.setAttribute('data-glosario-listo','1');
  }
  document.addEventListener('DOMContentLoaded',iniciar);
  document.addEventListener('acceso:contenido',iniciar);
  if(document.readyState!=='loading')iniciar();
})();
