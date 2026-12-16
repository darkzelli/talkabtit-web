// Cookie consent. The visitor's choice ("granted" | "denied") lives in
// localStorage under CONSENT_KEY; storing the choice itself is strictly
// necessary and needs no consent.
export const CONSENT_KEY = "tai-consent";

// Inline <head> script, run before gtag.js or anything else:
//  - Google consent mode defaults to denied (GA sends cookieless pings only)
//    unless the visitor accepted on an earlier visit;
//  - the Reddit pixel loads only once consent is granted;
//  - window.taiSetConsent(v) records a choice from the banner, updates
//    consent mode, loads the pixel on accept, and on reject clears any GA /
//    Reddit cookies set under an earlier accept.
// OBS stream overlays (/overlay/) never load the pixel (they reload all night
// inside OBS and are never a visit); GA skips them in the root layout.
export function consentScript(redditPixelId: string): string {
  return `(function(w,d){
var K='${CONSENT_KEY}',RID='${redditPixelId}';
w.dataLayer=w.dataLayer||[];
w.gtag=function(){w.dataLayer.push(arguments);};
var c=null;try{c=localStorage.getItem(K);}catch(e){}
function state(v){return{analytics_storage:v,ad_storage:v,ad_user_data:v,ad_personalization:v};}
w.gtag('consent','default',state(c==='granted'?'granted':'denied'));
function loadReddit(){
  if(!RID||w.rdt||location.pathname.indexOf('/overlay/')===0)return;
  var p=w.rdt=function(){p.sendEvent?p.sendEvent.apply(p,arguments):p.callQueue.push(arguments);};
  p.callQueue=[];
  var t=d.createElement('script');t.src='https://www.redditstatic.com/ads/pixel.js?pixel_id='+RID;t.async=true;
  var s=d.getElementsByTagName('script')[0];s.parentNode.insertBefore(t,s);
  w.rdt('init',RID);w.rdt('track','PageVisit');
}
function clearCookies(){
  var host=location.hostname,root=host.split('.').slice(-2).join('.');
  d.cookie.split(';').forEach(function(x){
    var n=x.split('=')[0].trim();
    if(!/^(_ga|_gid|_gat|_rdt|_gcl)/.test(n))return;
    ['',';domain='+host,';domain=.'+host,';domain=.'+root].forEach(function(dm){
      d.cookie=n+'=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/'+dm;
    });
  });
}
w.taiSetConsent=function(v){
  try{localStorage.setItem(K,v);}catch(e){}
  w.gtag('consent','update',state(v==='granted'?'granted':'denied'));
  if(v==='granted')loadReddit();else clearCookies();
};
if(c==='granted')loadReddit();
})(window,document);`;
}
