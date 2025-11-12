
function $(s){ return document.querySelector(s); }
async function jsonFetch(url, opts={}){
  const r = await fetch(url, { headers:{'Content-Type':'application/json'}, ...opts });
  if(!r.ok) throw new Error((await r.text())||r.statusText);
  try{ return await r.json(); }catch{ return {}; }
}

function setupTabs(){
  const a=$('#tabAulas'), r=$('#tabRecursos'), pa=$('#panelAulas'), pr=$('#panelRecursos');
  if(!a||!r||!pa||!pr) return;
  a.onclick = ()=>{ a.classList.add('bg-cyan-700'); r.classList.remove('bg-cyan-700'); pa.classList.remove('hidden'); pr.classList.add('hidden'); };
  r.onclick = ()=>{ r.classList.add('bg-cyan-700'); a.classList.remove('bg-cyan-700'); pr.classList.remove('hidden'); pa.classList.add('hidden'); };
}

async function loadRooms(){
  const rooms = await jsonFetch('/api/aulas');
  const list = document.getElementById('roomList');
  if(!list) return;
  list.innerHTML = rooms.map(x=>`
    <div class="grid grid-cols-3 gap-2 items-center border border-slate-700/60 rounded-xl p-3 text-sm">
      <div class="font-semibold">${x.nombre}</div>
      <div>${x.modulo}</div>
      <div><button data-id="${x.id}" class="px-3 py-1 bg-rose-700 rounded">Eliminar</button></div>
    </div>
  `).join('');
  list.querySelectorAll('button[data-id]').forEach(btn=> btn.onclick = async()=>{
    if(!confirm('¿Eliminar aula?')) return;
    const r = await jsonFetch('/api/aulas/'+btn.dataset.id, { method:'DELETE' });
    if(r.error){ alert(r.error); return; }
    loadRooms(); loadRoomsIntoSelect();
  });
}

async function loadRoomsIntoSelect(){
  const rooms = await jsonFetch('/api/aulas');
  const sel = document.getElementById('resRoom'); if(!sel) return;
  sel.innerHTML = rooms.map(r=>`<option value="${r.id}">${r.nombre}</option>`).join('');
}

function setupRoomForm(){
  const form = document.getElementById('roomForm'); if(!form) return;
  form.onsubmit = async (e)=>{
    e.preventDefault();
    const nombre = document.getElementById('roomName').value.trim();
    const modulo = document.getElementById('roomModule').value.trim();
    const color = document.getElementById('roomColor').value || '#22c55e';
    if(!nombre || !modulo){ alert('Completa nombre y módulo'); return; }
    const r = await jsonFetch('/api/aulas', { method:'POST', body: JSON.stringify({ nombre, modulo, color }) });
    if(r.error){ alert(r.error); return; }
    form.reset(); document.getElementById('roomColor').value = color; loadRooms(); loadRoomsIntoSelect();
  };
}

function setupResForm(){
  const form = document.getElementById('resForm'); if(!form) return;
  form.onsubmit = async (e)=>{
    e.preventDefault();
    const tipo = document.getElementById('resType').value.trim();
    const codigo = document.getElementById('resCode').value.trim();
    const aula_id = +document.getElementById('resRoom').value;
    if(!tipo || !codigo || !aula_id){ alert('Completa todos los campos'); return; }
    const r = await jsonFetch('/api/recursos', { method:'POST', body: JSON.stringify({ tipo, codigo, aula_id }) });
    if(r.error){ alert(r.error); return; }
    form.reset(); loadRooms();
  };
}

document.addEventListener('DOMContentLoaded', ()=>{
  setupTabs();
  setupRoomForm();
  setupResForm();
  loadRooms();
  loadRoomsIntoSelect();
});
