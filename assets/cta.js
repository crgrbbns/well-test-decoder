/* Renders partner call-to-action boxes from window.WTD_PARTNERS (generated from data/partners.json). */
(function(){
  window.wtdCta=function(id,variant,prefix){
    var P=(window.WTD_PARTNERS||{})[id]; if(!P) return '';
    prefix=prefix||'';
    var url=(variant&&P['url_'+variant])||P.url, btn=(variant&&P['button_'+variant])||P.button;
    var rel=P.affiliate?'sponsored nofollow noopener':'noopener';
    var disc=P.affiliate?'<strong>Affiliate link:</strong> if you buy through it we may earn a commission, at no extra cost to you.':'<strong>Disclosure:</strong> regular link, not an affiliate link today. We may later join '+P.name+'&rsquo;s affiliate program; if so we may earn a commission at no extra cost to you.';
    return '<aside class="cta" aria-label="Partner suggestion"><p class="cta-h"><strong>'+P.headline+'</strong></p><p class="small">'+P.body+'</p><p><a class="btn" href="'+url+'" target="_blank" rel="'+rel+'" data-partner="'+id+'">'+btn+' &rarr;</a></p><p class="small muted cta-disc">'+disc+' Partners never change which results we flag. <a href="'+prefix+'disclosure.html">Disclosure policy</a>.</p></aside>';
  };
})();
