
document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>NylosBridge.route(({home:'home',companion:'history',me:'manual'})[b.dataset.nav]||'manual'));
const ref=document.createElement('button');ref.id='shared-reference';ref.className='secondary';ref.textContent='管理手册参考权限';ref.onclick=()=>NylosBridge.route('reference');document.querySelector('.page').append(ref);
window.onNylosNavigate=()=>{state=readPreferences(state);overview();NylosBridge.report('manual',false)};NylosBridge.report('manual',false);
