/* الصفحة الرئيسية */
{
  const grid=document.getElementById("actGrid");
  const filtersEl=document.getElementById("filters");
  postsReady.then(()=>{
  const sorted=sortedPosts();
  const cats=["الكل",...new Set(sorted.map(p=>p.type))];
  const render=cat=>{
    const list=cat==="الكل"?sorted:sorted.filter(p=>p.type===cat);
    grid.innerHTML=list.map(cardHTML).join("");
  };
  filtersEl.innerHTML=cats.map((c,i)=>`<button role="tab" class="${i?'':'on'}" data-c="${esc(c)}">${esc(c)}</button>`).join("");
  filtersEl.addEventListener("click",e=>{
    const b=e.target.closest("button"); if(!b) return;
    filtersEl.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));
    render(b.dataset.c);
  });
  render("الكل");
  });


  /* المشاريع */
  const projEl=document.getElementById("projList");
  const extIco='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/></svg>';
  if(projEl&&typeof PROJECTS!=="undefined"){
    projEl.innerHTML=PROJECTS.map(p=>{
      const linked=p.post&&allPosts().find(x=>x.id===p.post);
      return `
      <article class="proj rv">
        <div class="proj-media">${p.image?`<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">`:''}</div>
        <div class="proj-body">
          <span class="proj-tag">مشروع قائم</span>
          <h3>${esc(p.name)}</h3>
          <div class="proj-tagline">${esc(p.tagline||"")}</div>
          <p class="proj-desc">${esc(p.desc||"")}</p>
          ${p.features&&p.features.length?`<ul class="proj-feats">${p.features.map(f=>`<li>${esc(f)}</li>`).join("")}</ul>`:''}
          ${p.partner?`<p class="proj-partner">${esc(p.partner)}</p>`:''}
          <div class="proj-actions">
            ${p.url?`<a class="btn btn-primary" href="${esc(p.url)}" target="_blank" rel="noopener">زور المنصة ${extIco}</a>`:''}
            ${linked?`<a class="btn btn-ghost" href="${postUrl(linked)}">خبر الإطلاق</a>`:''}
          </div>
        </div>
      </article>`}).join("");
    reveal(projEl);
  }


  /* أعضاء الإدارة */
  const memEl=document.getElementById("members");
  if(memEl&&typeof MEMBERS!=="undefined"){
    const initial=n=>esc(n.replace(/^ال/,"").trim().charAt(0));
    const card=(m,lead)=>`
      <div class="mem rv${lead?' lead':''}">
        <span class="mem-mark" aria-hidden="true">${initial(m.name)}</span>
        <div><h3>${esc(m.name)}</h3><p>${esc(m.role)}</p></div>
      </div>`;
    const [head,...rest]=MEMBERS;
    const leaders=rest.filter(m=>m.role!=="عضو");
    const members=rest.filter(m=>m.role==="عضو");
    memEl.innerHTML=
      (head?card(head,true):"")+
      leaders.map(m=>card(m)).join("")+
      (members.length?`
      <div class="mem-group rv">
        <h3>الأعضاء</h3>
        <ul>${members.map(m=>`<li><span class="mem-dot" aria-hidden="true">${initial(m.name)}</span>${esc(m.name)}</li>`).join("")}</ul>
      </div>`:"");
    reveal(memEl);
  }

  /* زر الرئيسية: يطلع لفوق */
  document.querySelectorAll('a[href="#top"]').forEach(a=>a.addEventListener("click",e=>{e.preventDefault();scrollTo({top:0,behavior:"smooth"});history.replaceState(null,"",location.pathname)}));

  /* تمييز رابط القسم الحالي في القائمة */
  const links=[...document.querySelectorAll("#nav a")];
  const secObs=new IntersectionObserver(es=>es.forEach(en=>{
    if(en.isIntersecting) links.forEach(l=>l.classList.toggle("active",l.getAttribute("href")==="#"+en.target.id));
  }),{rootMargin:"-45% 0px -50% 0px"});
  document.querySelectorAll("main section[id]").forEach(s=>secObs.observe(s));

  /* الشريط المتحرك */
  const tk=document.getElementById("ticker"); tk.innerHTML+=tk.innerHTML;

  /* نموذج التواصل -> واتساب أو فيسبوك */
  const form=document.getElementById("contactForm");
  const modal=document.getElementById("sendModal");
  const note=document.getElementById("modalNote");
  let msgText="";
  form.addEventListener("submit",e=>{
    e.preventDefault();
    const f=new FormData(form);
    msgText=`السلام عليكم،\nالاسم: ${f.get("name")}\nالجامعة / الجهة: ${f.get("org")||"-"}\nنوع الطلب: ${f.get("type")}\n\n${f.get("msg")}`;
    note.textContent="";
    modal.classList.add("open");
  });
  const closeModal=()=>modal.classList.remove("open");
  document.getElementById("modalClose").addEventListener("click",closeModal);
  modal.addEventListener("click",e=>{if(e.target===modal)closeModal()});
  addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
  document.getElementById("sendWa").addEventListener("click",()=>{
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msgText)}`,"_blank","noopener");
    closeModal();
  });
  document.getElementById("sendFb").addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(msgText);note.textContent="تم نسخ رسالتك ✓ الصقها في محادثة الماسنجر.";}
    catch(err){note.textContent="انسخ رسالتك يدوياً والصقها في الماسنجر.";}
    setTimeout(()=>window.open(`https://m.me/${FB_PAGE}`,"_blank","noopener"),900);
  });
}
