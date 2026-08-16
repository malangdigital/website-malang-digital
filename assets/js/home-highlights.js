(function(){
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normalizeImage=(src)=>{ if(!src)return ''; if(/^https?:\/\//i.test(src)||src.startsWith('/'))return src; if(src.startsWith('../assets/'))return './assets/'+src.slice('../assets/'.length); return src; };
  function renderHomePortfolio(id,items,type){
    const root=document.getElementById(id); if(!root)return;
    const actual=(items||[]).filter(x=>x && (x.image||x.heroImage)).slice(0,3);
    if(type==='inv'){
      root.innerHTML=actual.map(x=>{
        const title=x.name||x.title||'Template Undangan';
        const img=normalizeImage(x.image||x.heroImage);
        const detail='./undangan/template.html?slug='+encodeURIComponent(x.slug);
        return `<article class="template-card home-invitation-card"><div class="template-cover image-cover"><img src="${esc(img)}" alt="${esc(title)}" loading="lazy"></div><div class="template-meta"><small>${esc(x.category||'')}</small><h3>${esc(title)}</h3><p>${esc(x.desc||'')}</p><a class="demo-link" href="${detail}">Lihat Detail →</a></div></article>`;
      }).join('') || '<p class="empty-catalog">Belum ada portfolio.</p>';
      return;
    }
    root.innerHTML=actual.map(x=>{
      const title=x.name||x.title||'Website Project'; const img=normalizeImage(x.image||x.heroImage);
      const detail='./website/project.html?slug='+encodeURIComponent(x.slug);
      return `<article class="project-card home-website-card"><div class="project-thumb image-thumb"><img src="${esc(img)}" alt="${esc(title)}" loading="lazy"></div><div class="project-body"><span>${esc(x.category||'')}</span><h3>${esc(title)}</h3><p>${esc(x.desc||'')}</p><a class="text-link" href="${detail}">Lihat Detail →</a></div></article>`;
    }).join('') || '<p class="empty-catalog">Belum ada portfolio.</p>';
  }
  function renderInvitationTemplates(){
    const root=document.getElementById('home-invitation-templates'); if(!root)return;
    const actual=(window.MD?.invitationTemplates||[]).filter(x=>x&&(x.image||x.heroImage)).slice(0,3);
    root.innerHTML=actual.map(x=>`<article class="template-card"><div class="template-cover image-cover"><img src="${esc(normalizeImage(x.image||x.heroImage))}" alt="${esc(x.name)}" loading="lazy"></div><div class="template-meta"><small>${esc(x.category||'')}</small><h3>${esc(x.name)}</h3><p>${esc(x.desc||'')}</p><a class="demo-link" href="./undangan/template.html?slug=${encodeURIComponent(x.slug)}">Lihat Detail →</a></div></article>`).join('') || '<p class="empty-catalog">Belum ada template.</p>';
  }
  function render(){
    renderHomePortfolio('home-invitation-portfolio',window.MD?.invitationTemplates,'inv');
    renderHomePortfolio('home-website-portfolio',window.MD?.webProjects,'web');
    renderInvitationTemplates();
    const webRoot=document.getElementById('home-website-projects');
    if(webRoot){
      const actual=(window.MD?.webProjects||[]).filter(x=>x&&(x.image||x.heroImage)).slice(0,3);
      webRoot.innerHTML=actual.map(x=>`<article class="project-card home-website-card"><div class="project-thumb image-thumb"><img src="${esc(normalizeImage(x.image||x.heroImage))}" alt="${esc(x.name||x.title||'Website Project')}" loading="lazy"></div><div class="project-body"><span>${esc(x.category||'')}</span><h3>${esc(x.name||x.title||'Website Project')}</h3><p>${esc(x.desc||'')}</p><a class="text-link" href="./website/project.html?slug=${encodeURIComponent(x.slug)}">Lihat Detail →</a></div></article>`).join('') || '<p class="empty-catalog">Belum ada project.</p>';
    }
  }
  // Home portfolio/template sections are catalog-driven. Wait for the public
  // catalog event so stale local/dummy data can never flash before GAS data arrives.
  document.addEventListener('md:catalog-ready',render,{once:true});
  if(document.readyState!=='loading' && (window.MD?.invitationTemplates?.length || window.MD?.webProjects?.length)) render();
})();