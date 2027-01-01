/* pictures and videos open full screen: arrows, swipe, Escape */
(function(){
  var $=function(i){return document.getElementById(i)},view=$("view"),F=[].slice.call(document.querySelectorAll("#wall figure")),at=0,x=null;
  if(!F.length)return;
  function show(i){
    at=(i+F.length)%F.length;
    var b=F[at].querySelector("button"),m=F[at].querySelector("img");
    if($("clip"))$("clip").src="https://www.youtube-nocookie.com/embed/"+b.dataset.clip+"?autoplay=1&rel=0";
    else{$("big").src=m.src;$("big").alt=m.alt}
    $("cap").innerHTML=F[at].querySelector("figcaption").innerHTML;
  }
  F.forEach(function(f,i){f.querySelector("button").onclick=function(){show(i);view.showModal()}});
  $("prev").onclick=function(){show(at-1)};$("next").onclick=function(){show(at+1)};$("shut").onclick=function(){view.close()};
  view.addEventListener("keydown",function(e){if(e.key==="ArrowLeft")show(at-1);if(e.key==="ArrowRight")show(at+1)});
  view.addEventListener("touchstart",function(e){x=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
  view.addEventListener("touchend",function(e){
    if(x===null)return;
    var d=e.changedTouches[0].clientX-x;x=null;if(Math.abs(d)>50)show(at+(d<0?1:-1));
  });
  view.addEventListener("close",function(){if($("clip"))$("clip").src="about:blank";F[at].querySelector("button").focus()});
})();
