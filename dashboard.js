
document.addEventListener('DOMContentLoaded', async () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const role = user.role || user.rol || '';
  const name = user.name || user.nombre || 'Usuario';
  if (!user || !role) { location.href = '/'; return; }

  const who = document.getElementById('who');
  if (who) who.textContent = `${name} · ${role}`;

  // Render aulas cards
  async function loadAulas(){
    try{
      const r = await fetch('/api/aulas');
      const aulas = await r.json();
      const container = document.getElementById('aulasContainer') || document.getElementById('croquisAulas') || document.querySelector('.aulas-container') || document.querySelector('.croquis-container');
      if(!container) return;
      container.innerHTML = aulas.map(a=>`
        <div class="aula-card cursor-pointer border border-slate-700/60 rounded-xl p-4 hover:bg-slate-800/50 transition" data-id="${a.id}">
          <div class="flex items-center gap-2">
            <span class="inline-block w-3 h-3 rounded-full" style="background:${a.color || '#22c55e'}"></span>
            <h3 class="font-semibold">${a.nombre}</h3>
          </div>
          <p class="text-sm text-slate-400">${a.modulo}</p>
          <p class="mt-1 estado ${a.estado==='Libre'?'text-emerald-400':'text-rose-400'}">${a.estado}</p>
        </div>
      `).join('');

      // Click to open room
      container.querySelectorAll('.aula-card').forEach(card=>{
        card.addEventListener('click',()=>{
          const id = card.getAttribute('data-id');
          location.href = `/room.html?id=${id}`;
        });
      });

      // Enrich with reservation status
      const tasks = aulas.map(async a=>{
        try{
          const r2 = await fetch(`/api/aulas/${a.id}/reserva_activa`);
          const j = await r2.json();
          const el = container.querySelector(`.aula-card[data-id="${a.id}"] .estado`);
          if(j && j.activa && el){
            const end = new Date(j.fin || j.end || Date.now()).toLocaleTimeString();
            el.innerHTML = `<span class="bg-clip-text text-transparent bg-gradient-to-r from-cyan-500 via-cyan-400 to-sky-400">Reservada por ${j.por || 'Usuario'} hasta ${end}</span>`;
          }else if(el){
            el.textContent = a.estado || 'Libre';
            el.classList.toggle('text-emerald-400', true);
            el.classList.toggle('text-rose-400', false);
          }
        }catch(e){}
      });
      await Promise.allSettled(tasks);
    }catch(e){ console.error(e); }
  }

  // Activity log for current user
  async function loadActividad(){
    try{
      const r = await fetch('/api/actividad?user_id=' + encodeURIComponent(user.id || 0));
      const data = await r.json();
      const wrap = document.getElementById('actividadLista') || document.querySelector('#actividad .list') || document.querySelector('#actividadList');
      if(!wrap) return;
      wrap.innerHTML = data.map(row=>{
        let d={}; try{ d = JSON.parse(row.detail || '{}'); }catch{}
        const when = new Date(row.created_at||Date.now()).toLocaleString();
        const icon = row.action.includes('reserva') ? '🕓' :
                     row.action.includes('danio') ? '🔧' :
                     row.action.includes('prestamo') ? '🧾' :
                     row.action.includes('aula') ? '🏫' : '•';
        const desc = row.action.replaceAll('_',' ');
        return `<div class="flex items-start gap-2 py-1">
          <div class="text-lg">${icon}</div>
          <div>
            <div class="text-sm">${desc}</div>
            <div class="text-xs text-slate-400">${when}</div>
          </div>
        </div>`;
      }).join('') || '<div class="text-sm text-slate-400">Sin actividad reciente</div>';
    }catch(e){ console.error(e); }
  }

  await loadAulas();
  await loadActividad();
  setInterval(loadAulas, 5000);
  setInterval(loadActividad, 5000);
});
