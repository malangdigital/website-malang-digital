document.addEventListener('DOMContentLoaded',()=>{
  const render=()=>{
    const inv=document.querySelector('#inv-pricing'); const web=document.querySelector('#web-pricing');
    if(inv) inv.innerHTML=window.MD.invitationPackages.map((p,i)=>`<article class="price-card ${i===1?'featured':''}"><span class="tag">${i===1?'RECOMMENDED':'PILIHAN'}</span><h3>${p.name}</h3><div class="price-big">${p.price}</div><p style="font-size:11px;color:var(--muted)">${p.desc}</p><ul>${p.features.map(x=>`<li>${x}</li>`).join('')}</ul><a class="btn ${i===1?'btn-gold':'btn-primary'}" href="../order/undangan.html?package=${encodeURIComponent(p.name)}">Pesan / Konsultasi</a></article>`).join('');
    if(web) web.innerHTML=window.MD.websitePackages.map((p,i)=>`<article class="price-card ${i===1?'featured':''}"><span class="tag">${p.name==='Pro'?'RECOMMENDED':'PAKET'}</span><h3>${p.name}</h3><div class="price-big">${p.price}</div><p style="font-size:11px;color:var(--muted)">${p.desc}</p><ul>${p.features.map(x=>`<li>${x}</li>`).join('')}</ul><a class="btn ${i===1?'btn-gold':'btn-primary'}" href="../order/website.html?package=${encodeURIComponent(p.name)}">Konsultasi</a></article>`).join('');
  };
  render();
});
