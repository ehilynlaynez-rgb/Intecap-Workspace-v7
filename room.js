
function $(s){ return document.querySelector(s); }
function el(tag, cls){ const e=document.createElement(tag); if(cls) e.className=cls; return e; }

async function jsonFetch(url, opts={}){
  const r = await fetch(url, { headers:{'Content-Type':'application/json'}, ...opts });
  if(!r.ok) throw new Error((await r.text())||r.statusText);
  try{ return await r.json(); }catch{ return {}; }
}

// Populate dropdowns and final table
async function populateResourcesForRoom(roomId, selectId){
  const sel = document.getElementById(selectId);
  if(!sel) return;
  try{
    const recursos = await jsonFetch(`/api/aulas/${roomId}/recursos`);
    sel.innerHTML = (recursos||[]).map((r,idx)=>{
      const label = `${r.tipo || 'Recurso'} ${r.codigo ? ('· '+r.codigo) : ''} — ${r.estado||'Libre'}`;
      return `<option value="${r.codigo||idx}">${label}</option>`;
    }).join('') || '<option value="">(sin recursos)</option>';
  }catch(e){
    sel.innerHTML = '<option value="">(error cargando recursos)</option>';
  }
}

async function renderResourceTable(roomId){
  const out = $('#resList'); if(!out) return;
  try{
    const recursos = await jsonFetch(`/api/aulas/${roomId}/recursos`);
    const row = (rc)=>{
      const status = (rc.estado||'Libre').toLowerCase();
      const badge = status.includes('dañ') || status.includes('dana') ? '🔴 Dañado' :
                    status.includes('prest') || status.includes('reser') ? '🟡 Prestado' : '🟢 Activo';
      return `<div class="grid grid-cols-3 gap-2 items-center bg-slate-900/60 border border-slate-800 rounded-xl p-3 text-sm">
        <div class="font-mono">${rc.codigo||''}</div>
        <div>${rc.tipo||''}</div>
        <div>${badge}</div>
      </div>`;
    };
    out.innerHTML = (recursos||[]).map(row).join('') || '<div class="text-sm text-slate-400">Sin recursos cargados</div>';
  }catch(e){
    out.innerHTML = '<div class="text-sm text-slate-400">Error cargando recursos</div>';
  }
}

async function loadDropdownsAndTable(aulaId){
  // Fill from-room select
  const rooms = await jsonFetch('/api/aulas');
  const loanFrom = $('#loanFromRoom');
  if(loanFrom){
    loanFrom.innerHTML = rooms.map(r=>`<option value="${r.id}">${r.nombre}</option>`).join('');
  }
  // Set resources for damage (current room)
  await populateResourcesForRoom(aulaId, 'damageResource');
  // For loan resources based on selected room
  if(loanFrom){
    const refresh = ()=> populateResourcesForRoom(+loanFrom.value, 'loanResource');
    loanFrom.onchange = refresh;
    await refresh();
  }
  // Final table
  await renderResourceTable(aulaId);
}

document.addEventListener('DOMContentLoaded', ()=>{
  const params = new URLSearchParams(location.search);
  const aulaId = +(params.get('id')||0);
  if(aulaId) loadDropdownsAndTable(aulaId);
});
