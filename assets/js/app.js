const WA_NUMBER = '6285813470569';
const GAS_ENDPOINT = (window.MD_CONFIG && window.MD_CONFIG.GAS_URL) || '';

function waLink(message){
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
}

function escapeHtml(value){
  return String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function initNav(){
  const toggle=document.querySelector('.mobile-toggle');
  if(!toggle) return;
  toggle.addEventListener('click',()=>document.body.classList.toggle('nav-open'));
}

function setWhatsAppLinks(){
  document.querySelectorAll('[data-wa-message]').forEach(a=>{
    a.href=waLink(a.dataset.waMessage); a.target='_blank'; a.rel='noopener';
  });
}

function initOrderQueryParams(){
  const params=new URLSearchParams(location.search);
  const packageParam=params.get('package');
  const templateParam=params.get('template');
  const projectParam=params.get('project');
  const form=document.querySelector('#order-form');
  if(!form) return;

  const pkg=form.querySelector('[name="package"]');
  if(pkg && packageParam){
    const target=packageParam.toLowerCase();
    const option=[...pkg.options].find(o=>o.value.toLowerCase()===target||o.text.toLowerCase()===target);
    if(option) pkg.value=option.value;
  }

  const template=form.querySelector('[name="template"]');
  if(template && templateParam){
    const target=templateParam.toLowerCase();
    const option=[...template.options].find(o=>o.value.toLowerCase()===target||o.text.toLowerCase()===target);
    if(option) template.value=option.value;
    else template.dataset.prefill=templateParam;
  }

  const projectType=form.querySelector('[name="projectType"]');
  if(projectType && projectParam){
    const existing=[...projectType.options].find(o=>o.value.toLowerCase()===projectParam.toLowerCase());
    if(existing) projectType.value=existing.value;
    else projectType.dataset.prefill=projectParam;
  }
}

async function loadPublicCatalog(){
  if(!window.MD) return;
  if(!GAS_ENDPOINT){
    console.error('[Malang Digital] GAS_URL belum tersedia. Pastikan assets/js/config.js dimuat sebelum app.js.');
    document.dispatchEvent(new CustomEvent('md:catalog-ready'));
    return;
  }

  const normalizeType = value => {
    const t=String(value??'').trim().toLowerCase();
    if(['invitation','undangan','undangan digital'].includes(t)) return 'invitation';
    if(['website','web','website profesional'].includes(t)) return 'website';
    return t;
  };
  const normalizeItem = item => {
    if(!item || typeof item!=='object') return null;
    const image = item.image || item.imageUrl || item.thumbnail || item.heroImage || item.heroImageUrl || '';
    return {
      ...item,
      type: normalizeType(item.type),
      image: String(image || '').trim(),
      heroImage: String(item.heroImage || item.heroImageUrl || image || '').trim(),
      name: item.name || item.title || '',
      desc: item.desc || item.description || '',
      slug: item.slug || item.id || ''
    };
  };

  const fetchCatalog = async () => {
    const url = `${GAS_ENDPOINT}?action=catalog_list&_=${Date.now()}`;
    const res = await fetch(url,{cache:'no-store',redirect:'follow'});
    if(!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const raw = Array.isArray(data.items) ? data.items : (Array.isArray(data.data) ? data.data : []);
    if(data.ok === false && !raw.length) throw new Error(data.message || 'Catalog GAS tidak tersedia');
    return raw.map(normalizeItem).filter(Boolean);
  };

  try{
    // Retry once so a slow GAS cold-start does not leave the catalog empty.
    let items=[];
    try { items=await fetchCatalog(); }
    catch(firstErr){
      await new Promise(r=>setTimeout(r,700));
      items=await fetchCatalog();
    }

    const inv=items.filter(x=>x.type==='invitation');
    const web=items.filter(x=>x.type==='website');
    window.MD.invitationTemplates=inv;
    window.MD.webProjects=web;
    console.info(`[Malang Digital] Catalog GAS loaded: ${inv.length} invitation, ${web.length} website.`);
  }catch(err){
    console.warn('[Malang Digital] Gagal memuat katalog dari GAS:', err);
    window.MD.invitationTemplates=[];
    window.MD.webProjects=[];
  }
  document.dispatchEvent(new CustomEvent('md:catalog-ready'));
}

function populateDynamicTemplateOptions(){
  const select=document.querySelector('#order-form [name="template"]');
  if(!select || !window.MD?.invitationTemplates) return;
  const current=select.value;
  select.innerHTML=window.MD.invitationTemplates.map(t=>`<option value="${escapeHtml(t.name)}">${escapeHtml(t.name)}</option>`).join('');
  const params=new URLSearchParams(location.search);
  const wanted=params.get('template') || current;
  if(wanted){
    const found=[...select.options].find(o=>o.value.toLowerCase()===wanted.toLowerCase());
    if(found) select.value=found.value;
  }
}

function initOrderForm(form){
  if(!form) return;
  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const submit=form.querySelector('[type=submit]');
    const out=form.querySelector('.form-message');
    const payload=Object.fromEntries(new FormData(form).entries());
    payload.createdAt=new Date().toISOString();
    if(!GAS_ENDPOINT){
      out.textContent='Form siap. Hubungkan GAS_URL di assets/js/config.js agar data masuk Google Sheets.';
      out.className='form-message error'; return;
    }
    submit.disabled=true; submit.textContent='Mengirim...';
    try{
      const res=await fetch(GAS_ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)});
      const data=await res.json();
      if(!data.ok) throw new Error(data.message||'Gagal mengirim order');
      sessionStorage.setItem('lastOrder',JSON.stringify(data));
      window.location.href=`../order-success.html?order=${encodeURIComponent(data.orderId)}`;
    }catch(err){
      out.textContent=err.message||'Gagal mengirim order.'; out.className='form-message error';
      submit.disabled=false; submit.textContent='Kirim Pesanan';
    }
  });
}

document.addEventListener('DOMContentLoaded',()=>{
  initNav(); setWhatsAppLinks(); initOrderQueryParams(); initOrderForm(document.querySelector('#order-form'));
  loadPublicCatalog().then(()=>{ populateDynamicTemplateOptions(); });
});

/* V5.5 — mobile testimonial carousel */
function initMobileTestimonialCarousel(){
  const carousel=document.querySelector('.testimonial-carousel');
  if(!carousel) return;
  const cards=[...carousel.querySelectorAll('.testimonial-card')];
  if(cards.length<2) return;

  let timer=null;
  let index=0;
  let pausedUntil=0;

  const isMobile=()=>window.matchMedia('(max-width: 700px)').matches;
  const scrollToIndex=(next, smooth=true)=>{
    if(!isMobile()) return;
    index=(next+cards.length)%cards.length;
    const card=cards[index];
    /* Scroll the carousel itself, never the page. scrollIntoView() can move
       the whole document when the testimonial section is below the viewport. */
    const left=card.offsetLeft-(carousel.clientWidth-card.offsetWidth)/2;
    carousel.scrollTo({left:Math.max(0,left),behavior:smooth?'smooth':'auto'});
  };
  const start=()=>{
    clearInterval(timer);
    if(!isMobile()) return;
    timer=setInterval(()=>{
      if(Date.now()<pausedUntil) return;
      scrollToIndex(index+1);
    },4500);
  };

  const pause=()=>{ pausedUntil=Date.now()+7000; };
  ['pointerdown','touchstart','wheel'].forEach(evt=>carousel.addEventListener(evt,pause,{passive:true}));
  carousel.addEventListener('scroll',()=>{
    if(!isMobile()) return;
    const center=carousel.scrollLeft+carousel.clientWidth/2;
    let nearest=0, distance=Infinity;
    cards.forEach((card,i)=>{
      const cardCenter=card.offsetLeft+card.offsetWidth/2;
      const d=Math.abs(cardCenter-center);
      if(d<distance){distance=d;nearest=i;}
    });
    index=nearest;
  },{passive:true});
  window.addEventListener('resize',start);
  start();
}

document.addEventListener('DOMContentLoaded',initMobileTestimonialCarousel);
