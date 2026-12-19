// Only the owning shell can command this feature frame; feature requests remain local.
window.NylosBridge={
 route:(route,payload={})=>parent.postMessage({type:'nylos-route',route,payload},'*'),
 report:(nav='home',immersive=false,sky)=>parent.postMessage({type:'nylos-feature-state',nav,immersive,sky},'*')
};
window.addEventListener('message',event=>{
 if(event.source!==parent)return;
 if(event.data?.type==='nylos-suspend'){document.querySelectorAll('audio,video').forEach(a=>a.pause());window.onNylosSuspend?.();}
 if(event.data?.type==='nylos-navigate')window.onNylosNavigate?.(event.data.route,event.data.payload||{});
});
// Use Shanghai dates and keep the newly authored demo's data separate from old files.
