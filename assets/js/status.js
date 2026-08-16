const GAS=(window.MD_CONFIG && window.MD_CONFIG.GAS_URL) || '';
function h(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
document.addEventListener('DOMContentLoaded',()=>{
  const form=document.querySelector('#status-form'); const result=document.querySelector('#status-result');
  if(!form) return;
  form.addEventListener('submit',async e=>{
    e.preventDefault(); const id=String(new FormData(form).get('orderId')||'').trim();
    if(!GAS){
      result.innerHTML='<div class="form-card"><p class="eyebrow">DEMO MODE</p><h3 style="font:600 30px var(--serif)">MD-INV-26001</h3><p style="font-size:11px;color:var(--muted)">Hubungkan GAS endpoint di assets/js/config.js untuk membaca data nyata dari Google Sheets.</p></div>'; return;
    }
    try{
      const res=await fetch(`${GAS}?orderId=${encodeURIComponent(id)}`,{cache:'no-store'}); const d=await res.json();
      if(!d.ok) throw new Error(d.message||'Order tidak ditemukan');
      result.innerHTML=`<div class="form-card"><p class="eyebrow">STATUS PESANAN</p><h3 style="font:600 30px var(--serif)">${h(d.orderId)}</h3><p style="font-size:11px">${h(d.customerName)} · ${h(d.service)} · ${h(d.package||'')}</p>${d.publicNote?`<div class="notice" style="margin:14px 0;padding:12px;background:var(--soft);border-radius:9px;font-size:11px"><strong>Catatan:</strong> ${h(d.publicNote)}</div>`:''}<div class="timeline">${(d.timeline||[]).map(x=>`<div class="timeline-item ${x.done?'done':''}"><div class="timeline-dot"></div><div><h4>${h(x.label)}</h4><p>${h(x.note||'')}</p></div></div>`).join('')}</div><p style="font-size:10px;color:var(--muted);margin-top:12px">Terakhir diperbarui: ${h(d.lastUpdated||'—')}</p></div>`;
    }catch(err){result.innerHTML=`<div class="form-card"><b>${h(err.message)}</b></div>`;}
  });
});
