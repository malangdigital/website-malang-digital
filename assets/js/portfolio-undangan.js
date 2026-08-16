document.addEventListener('DOMContentLoaded',()=>{
  const root=document.querySelector('#template-grid'); if(!root)return; let list=[];
  const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function render(filter='all'){
    const items=list.filter(x=>(x.image||x.heroImage) && (filter==='all'||x.category===filter));
    root.innerHTML=items.map(t=>{
      const cover=(t.image||t.heroImage)?`<div class="template-cover image-cover"><img src="${escape(t.image||t.heroImage)}" alt="${escape(t.name)}" loading="lazy"></div>`:`<div class="template-cover ${escape(t.theme)}">${escape(t.name)}</div>`;
      const demo=t.demoUrl&&t.demoUrl!=='#'?`<a class="btn btn-primary" href="${escape(t.demoUrl)}" target="_blank" rel="noopener">Live Demo ↗</a>`:`<a class="btn btn-primary" href="../undangan/template.html?slug=${encodeURIComponent(t.slug)}">Lihat Demo</a>`;
      return `<article class="template-card">${cover}<div class="template-meta"><small>${escape(t.category)}</small><h3>${escape(t.name)}</h3><p>${escape(t.desc)}</p><div class="actions portfolio-template-actions"><a class="btn btn-secondary" href="../undangan/template.html?slug=${encodeURIComponent(t.slug)}">Detail</a>${demo}</div></div></article>`;
    }).join('')||'<p style="font-size:12px;color:var(--muted)">Belum ada katalog.</p>';
  }
  function start(){list=window.MD?.invitationTemplates||[]; render(); document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(x=>x.classList.remove('active'));btn.classList.add('active');render(btn.dataset.filter);}));}
  document.addEventListener('md:catalog-ready',start,{once:true}); if(document.readyState!=='loading') setTimeout(()=>{if(!list.length)start();},0);
});
