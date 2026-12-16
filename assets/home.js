/* الصفحة الرئيسية */
{
  const grid=document.getElementById("actGrid");
  const filtersEl=document.getElementById("filters");
  const moreBtn=document.getElementById("loadMore");
  postsReady.then(()=>{
  const sorted=sortedPosts();
  const cats=["الكل",...new Set(sorted.map(p=>p.type))];
  const step=()=>matchMedia("(max-width:640px)").matches?6:9;
  let cat="الكل",shown=step(),newestFirst=false;
  const render=()=>{
    let list=cat==="الكل"?sorted:sorted.filter(p=>p.type===cat);
    if(newestFirst) list=[...list].reverse();
    grid.innerHTML=list.slice(0,shown).map(cardHTML).join("");
    const left=list.length-shown;
    moreBtn.hidden=left<=0;
    if(left>0) moreBtn.textContent=`عرض المزيد (${left})`;
  };
  filtersEl.innerHTML=
    `<div class="f-chips">${cats.map((c,i)=>`<button type="button" class="${i?'':'on'}" aria-pressed="${i?'false':'true'}" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div>`+
    `<button type="button" class="f-sort" id="sortBtn" aria-label="تغيير ترتيب الأنشطة">الأقدم أولاً</button>`;
  const sortBtn=document.getElementById("sortBtn");
  filtersEl.addEventListener("click",e=>{
    const b=e.target.closest("button"); if(!b) return;
    if(b===sortBtn){
      newestFirst=!newestFirst;
      sortBtn.textContent=newestFirst?"الأحدث أولاً":"الأقدم أولاً";
    }else{
      filtersEl.querySelectorAll(".f-chips button").forEach(x=>{x.classList.toggle("on",x===b);x.setAttribute("aria-pressed",x===b)});
      cat=b.dataset.c;
    }
    shown=step(); render();
  });
  /* إشعار الأنشطة الجديدة: يطلع للزائر لو فيه منشورات ما شافهاش */
  const SEEN_KEY="gdra_seen_posts";
  let seen=null;
  try{const v=JSON.parse(localStorage.getItem(SEEN_KEY)||"null");if(Array.isArray(v))seen=new Set(v)}catch(e){}
  const today=new Date();const todayNum=today.getFullYear()*10000+(today.getMonth()+1)*100+today.getDate();
  const recent=p=>{const [y,m,d]=String(p.date).split("-").map(Number);const t=new Date(y,(m||1)-1,d||1);return (today-t)/864e5<=14};
  const fresh=seen?sorted.filter(p=>!seen.has(p.id)):sorted.filter(recent);
  const markSeen=()=>{try{localStorage.setItem(SEEN_KEY,JSON.stringify(sorted.map(p=>p.id)))}catch(e){}};
  if(!seen&&!fresh.length) markSeen();
  if(fresh.length){
    const latest=fresh[fresh.length-1];
    const bar=document.createElement("div");
    bar.className="new-note";bar.setAttribute("role","status");
    bar.innerHTML=`<button type="button" class="new-go"><span class="new-dot" aria-hidden="true"></span><span><b>${fresh.length>1?`${fresh.length} أنشطة جديدة`:"نشاط جديد"}</b><small>${esc(latest.title)}</small></span><span class="new-arrow" aria-hidden="true">${ICON.arrow}</span></button><button type="button" class="new-x" aria-label="إخفاء الإشعار">×</button>`;
    document.body.appendChild(bar);
    requestAnimationFrame(()=>bar.classList.add("show"));
    const hide=()=>{markSeen();bar.classList.remove("show");setTimeout(()=>bar.remove(),400)};
    bar.querySelector(".new-x").onclick=hide;
    bar.querySelector(".new-go").onclick=()=>{
      cat="الكل";newestFirst=false;sortBtn.textContent="الأقدم أولاً";
      filtersEl.querySelectorAll(".f-chips button").forEach((x,i)=>{x.classList.toggle("on",!i);x.setAttribute("aria-pressed",!i)});
      shown=sorted.length;render();
      const card=grid.querySelector(`[data-id="${CSS.escape(latest.id)}"]`);
      if(card){card.scrollIntoView({behavior:"smooth",block:"center"});card.classList.add("flash");setTimeout(()=>card.classList.remove("flash"),2600);card.focus({preventScroll:true})}
      hide();
    };
  }
  moreBtn.addEventListener("click",()=>{
    const first=grid.children.length;
    shown+=step(); render();
    const next=grid.children[first]; if(next) next.focus({preventScroll:true});
  });
  render();
  });


  /* المشاريع */
  const projEl=document.getElementById("projList");
  const extIco='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/></svg>';
  if(projEl&&typeof PROJECTS!=="undefined"){
    projEl.innerHTML=PROJECTS.map(p=>{
      const linked=p.post&&allPosts().find(x=>x.id===p.post);
      return `
      <article class="proj rv">
        <div class="proj-media">${p.image?`<img src="${esc(safeUrl(p.image))}" alt="${esc(p.name)}" loading="lazy">`:''}</div>
        <div class="proj-body">
          <span class="proj-tag">مشروع قائم</span>
          <h3>${esc(p.name)}</h3>
          <div class="proj-tagline">${esc(p.tagline||"")}</div>
          <p class="proj-desc">${esc(p.desc||"")}</p>
          ${p.features&&p.features.length?`<ul class="proj-feats">${p.features.map(f=>`<li>${esc(f)}</li>`).join("")}</ul>`:''}
          ${p.partner?`<p class="proj-partner">${esc(p.partner)}</p>`:''}
          <div class="proj-actions">
            ${p.url?`<a class="btn btn-primary" href="${esc(safeUrl(p.url))}" target="_blank" rel="noopener noreferrer">زور المنصة ${extIco}</a>`:''}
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
    const clip=(v,n)=>String(v||"").trim().slice(0,n);
    msgText=`السلام عليكم،\nالاسم: ${clip(f.get("name"),80)}\nالجامعة / الجهة: ${clip(f.get("org"),120)||"-"}\nنوع الطلب: ${clip(f.get("type"),60)}\n\n${clip(f.get("msg"),1500)}`;
    note.textContent="";
    modal.classList.add("open");
    document.getElementById("sendWa").focus();
  });
  const closeModal=()=>{if(!modal.classList.contains("open"))return;modal.classList.remove("open");form.querySelector("button[type=submit]").focus()};
  document.getElementById("modalClose").addEventListener("click",closeModal);
  modal.addEventListener("click",e=>{if(e.target===modal)closeModal()});
  addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
  document.getElementById("sendWa").addEventListener("click",()=>{
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msgText)}`,"_blank","noopener,noreferrer");
    closeModal();
  });
  document.getElementById("sendFb").addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(msgText);note.textContent="تم نسخ رسالتك ✓ الصقها في محادثة الماسنجر.";}
    catch(err){note.textContent="انسخ رسالتك يدوياً والصقها في الماسنجر.";}
    setTimeout(()=>window.open(`https://m.me/${FB_PAGE}`,"_blank","noopener,noreferrer"),900);
  });
}
