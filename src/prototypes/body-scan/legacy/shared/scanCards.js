function scanCards(items,editable=false){
  return items.map((m,i)=>{
    const point=Number.isFinite(m.x)&&Number.isFinite(m.y);
    const tag=editable?'button':'section';
    const copy=[m.degree,...m.words].filter(Boolean).join(' · ');
    return `<${tag} class="scan-card${point?'':' no-point'}" data-degree="${esc(m.degree||'')}" data-edit="${i}">
      <span class="scan-copy"><b>${i+1}</b><strong>${esc(m.location)}</strong><em>${esc(copy)}</em>${m.description?'<span>'+esc(m.description)+'</span>':''}</span>
      ${point?'<span class="scan-crop"><canvas width="356" height="232" data-crop="'+i+'"></canvas></span>':''}
    </${tag}>`;
  }).join('');
}
