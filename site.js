(function(){
  // The words themselves come from data/site.json, written on each page as NAMES.
  var T={en:"English",fr:"Français",es:"Español",ar:"العربية",ru:"Русский",zh:"中文"};
  var $=function(i){return document.getElementById(i)},root=document.documentElement,body=document.body;
  var edge=$("edge"),hour=$("hour"),mark=$("mark"),held=null,timer=0,startX=0;

  /* language */
  function setLang(l,save){
    root.lang=l==="zh"?"zh-Hans":l;root.dir=l==="ar"?"rtl":"ltr";
    var say=function(k){var n=window.NAMES&&NAMES[k];return n?n[l]||n.en:""};
    [].forEach.call(document.querySelectorAll("[data-t]"),function(n){var v=say(n.dataset.t);if(v){if(n.tagName==="IMG")n.alt=v;else n.textContent=v}});
    [].forEach.call(document.querySelectorAll("[data-l]"),function(n){n.setAttribute("aria-label",say(n.dataset.l))});
    mark.classList.toggle("ar",/[\u0600-\u06ff]/.test(mark.textContent));
    if(mark.textContent!=="Lyzior")document.title=mark.textContent+", Lyzior";
    edge.setAttribute("aria-label",say("day"));
    [].forEach.call(document.querySelectorAll("#langs button"),function(b){b.setAttribute("aria-pressed",b.dataset.l===l)});
    if(save)try{localStorage.setItem("lang",l)}catch(e){}
    fit();draw();
  }
  Object.keys(T).forEach(function(l){
    var li=document.createElement("li"),b=document.createElement("button"),s=document.createElement("span");
    b.type="button";b.dataset.l=l;b.lang=l;s.textContent=T[l];b.appendChild(s);
    b.onclick=function(){setLang(l,true)};li.appendChild(b);$("langs").appendChild(li);
  });
  function firstLang(){
    var s;try{s=localStorage.getItem("lang")}catch(e){}
    if(T[s])return s;
    var n=navigator.languages||[navigator.language||"en"];
    for(var i=0;i<n.length;i++){var c=n[i].slice(0,2).toLowerCase();if(T[c])return c}
    return "en";
  }

  /* the name fills the sheet */
  function fit(){
    if(mark.classList.contains("long"))return; // titles of texts run over several lines
    var m=mark.parentNode,up=getComputedStyle(mark).writingMode!=="horizontal-tb";
    mark.style.fontSize="100px";
    var r=mark.getBoundingClientRect(),long=up?r.height:r.width,wide=up?r.width:r.height;
    var a=up?m.clientHeight:m.clientWidth,b=up?m.clientWidth:m.clientHeight;
    mark.style.fontSize=Math.floor(Math.min(a/long,b/wide)*100)+"px";
  }

  /* the edge crosses the page once a day, on the visitor's clock */
  function now(){var d=new Date();return d.getHours()*60+d.getMinutes()+d.getSeconds()/60}
  function draw(){
    var m=held===null?now():held,w=body.clientWidth,x=m/1440*w,k=Math.floor(m);
    root.style.setProperty("--x",x+"px");
    edge.classList.toggle("flip",x+$("hour").parentNode.offsetWidth+8>w);
    hour.textContent=("0"+Math.floor(k/60)).slice(-2)+":"+("0"+k%60).slice(-2);
    edge.setAttribute("aria-valuenow",k);edge.setAttribute("aria-valuetext",hour.textContent);
  }
  function glide(){body.classList.add("glide");setTimeout(function(){body.classList.remove("glide")},950)}
  function hold(m){clearTimeout(timer);body.classList.remove("glide");held=Math.max(0,Math.min(1439,m));draw()}
  function release(ms){clearTimeout(timer);timer=setTimeout(function(){held=null;glide();draw()},ms)}
  edge.addEventListener("pointerdown",function(e){edge.setPointerCapture(e.pointerId);startX=e.clientX;hold(e.clientX/body.clientWidth*1440)});
  edge.addEventListener("pointermove",function(e){if(edge.hasPointerCapture(e.pointerId))hold(e.clientX/body.clientWidth*1440)});
  ["pointerup","pointercancel"].forEach(function(n){edge.addEventListener(n,function(){release(700)})});
  // a plain tap on a link or language lying under the edge still works
  edge.addEventListener("pointerup",function(e){
    if(Math.abs(e.clientX-startX)>5)return;
    document.elementsFromPoint(e.clientX,e.clientY).some(function(n){var b=n.closest(".langs button,.state a");if(b)b.click();return b});
  });
  edge.addEventListener("keydown",function(e){
    var s={ArrowRight:15,ArrowUp:15,ArrowLeft:-15,ArrowDown:-15}[e.key];if(!s)return;
    e.preventDefault();hold((held===null?now():held)+s);release(4000);
  });

  /* no zoom: iPhone ignores the viewport tag, trackpads and ctrl + wheel send "wheel" */
  ["gesturestart","gesturechange"].forEach(function(n){document.addEventListener(n,function(e){e.preventDefault()},{passive:false})});
  addEventListener("wheel",function(e){if(e.ctrlKey)e.preventDefault()},{passive:false});

  addEventListener("resize",function(){fit();draw()});
  document.addEventListener("visibilitychange",function(){if(!document.hidden)draw()});
  setInterval(function(){if(held===null)draw()},1000);
  setLang(firstLang(),false);
  function start(m){held=m;draw();held=null;requestAnimationFrame(function(){requestAnimationFrame(function(){glide();draw()})})}
  // after the opening (splash.js), the edge leaves from the middle, where the card closed
  if(window.OPENING)addEventListener("opened",function(){start(720)},{once:true});else start(0);
  if(document.fonts)document.fonts.ready.then(fit);
})();
