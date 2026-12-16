/* صفحة المنشور الواحد */
{
  const root=document.getElementById("post");
  const moreEl=document.getElementById("more");
  const chev=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="${d}"/></svg>`;
  const fbIco='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 3h-2a4 4 0 00-4 4v3H6v4h2v7h4v-7h3l1-4h-4V7a1 1 0 011-1h2z"/></svg>';

  function show(){
    const id=decodeURIComponent(location.hash.slice(1));
    const p=allPosts().find(x=>x.id===id);
    scrollTo(0,0);
    if(!p){
      document.title="المنشور غير موجود";
      root.innerHTML=`<div class="empty"><h1>المنشور هذا مش موجود</h1><p>ممكن انحذف أو الرابط فيه غلط.</p><a class="btn btn-ghost" href="index.html#activities">ارجع للأنشطة</a></div>`;
      moreEl.hidden=true; return;
    }
    document.title=`${p.title} | الإدارة العامة للروبوتات والذكاء الاصطناعي`;
    const imgs=imgsOf(p);
    root.innerHTML=`
      <nav class="crumbs" aria-label="مسار الصفحة">
        <a href="index.html">الرئيسية</a><span aria-hidden="true">/</span>
        <a href="index.html#activities">أنشطتنا</a><span aria-hidden="true">/</span>
        <span>${esc(p.type)}</span>
      </nav>
      <div class="post-meta"><span class="pill">${esc(p.type)}</span><span>${fmt(p.date)}</span>${p.sample?'<span class="pill sample">مثال</span>':''}</div>
      <h1 class="post-title">${esc(p.title)}</h1>
      ${imgs.length?`
      <div class="gallery">
        <div class="g-track" id="gTrack">${imgs.map((src,i)=>`<img src="${esc(safeUrl(src))}" alt="${esc(p.title)} — صورة ${i+1}" decoding="async" ${i?'loading="lazy"':''}>`).join("")}</div>
        ${imgs.length>1?`
        <button class="g-btn g-prev" type="button" aria-label="الصورة السابقة">${chev("M9 6l6 6-6 6")}</button>
        <button class="g-btn g-next" type="button" aria-label="الصورة التالية">${chev("M15 6l-6 6 6 6")}</button>
        <div class="g-dots">${imgs.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join("")}</div>`:''}
      </div>
      ${imgs.length>1?`<div class="g-thumbs">${imgs.map((src,i)=>`<button type="button" class="${i?'':'on'}" data-i="${i}" aria-label="صورة ${i+1}"><img src="${esc(safeUrl(src))}" alt="" loading="lazy"></button>`).join("")}</div>`:''}
      `:''}
      <div class="post-text"></div>
      <div class="post-ctas">
        ${p.cta&&p.cta.url?`<a class="post-cta alt" href="${esc(safeUrl(p.cta.url))}" target="_blank" rel="noopener noreferrer">${esc(p.cta.label||"زور الرابط")}</a>`:''}
        <a class="post-cta" href="${esc(safeUrl(p.link||"https://www.facebook.com/"+FB_PAGE))}" target="_blank" rel="noopener noreferrer">${fbIco} شاهد المنشور على الصفحة الرسمية</a>
      </div>
      <a class="post-back" href="index.html#activities">${chev("M5 12h14M13 6l6 6-6 6")} كل الأنشطة</a>`;
    root.querySelector(".post-text").textContent=p.full||p.text;

    const tr=document.getElementById("gTrack");
    if(tr&&imgs.length>1){
      const dots=[...root.querySelectorAll(".g-dots i")];
      const thumbs=[...root.querySelectorAll(".g-thumbs button")];
      const goTo=i=>tr.children[i].scrollIntoView({behavior:"smooth",block:"nearest",inline:"center"});
      const idx=()=>Math.round(Math.abs(tr.scrollLeft)/tr.clientWidth);
      root.querySelector(".g-next").onclick=()=>goTo(Math.min(idx()+1,imgs.length-1));
      root.querySelector(".g-prev").onclick=()=>goTo(Math.max(idx()-1,0));
      thumbs.forEach(t=>t.onclick=()=>goTo(+t.dataset.i));
      tr.onscroll=()=>{const k=idx();dots.forEach((d,j)=>d.classList.toggle("on",j===k));thumbs.forEach((t,j)=>t.classList.toggle("on",j===k))};
      onkeydown=e=>{
        if(e.key==="ArrowLeft")goTo(Math.min(idx()+1,imgs.length-1));
        if(e.key==="ArrowRight")goTo(Math.max(idx()-1,0));
      };
    }

    const others=sortedPosts().filter(x=>x.id!==p.id).slice(-3).reverse();
    moreEl.hidden=!others.length;
    document.getElementById("moreGrid").innerHTML=others.map(cardHTML).join("");
  }
  addEventListener("hashchange",show);
  postsReady.then(show);
}
