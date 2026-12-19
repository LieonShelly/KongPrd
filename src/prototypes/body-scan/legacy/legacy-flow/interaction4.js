
document.addEventListener('click',e=>{const b=e.target.closest('[data-act],[data-nav]');if(!b)return;const act=b.dataset.act||b.dataset.nav;const route={calm:'calm',orb:'breath',bodyIntro:'body',sound:'sound',home:'home',talkEntry:'talk',taskEntry:'task',companion:'history',manual:'manual'}[act];if(route){e.preventDefault();e.stopImmediatePropagation();NylosBridge.route(route)}},true);
window.onNylosNavigate('@@route@@'||'calm');
