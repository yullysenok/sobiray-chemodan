(async function loadCatalog() {
  const grid = document.querySelector('.guides-grid');
  const notice = document.createElement('p');
  notice.id='catalog-note';
  notice.setAttribute('role','status');
  grid.after(notice);
  const dialog=document.querySelector('#nextGuide');
  const buy=document.createElement('button');
  buy.type='button';
  buy.className='btn';
  buy.id='catalog-buy';
  buy.hidden=true;
  dialog.querySelector('form div').append(buy);
  const originalBali=document.getElementById('bali');
  function openDetailed(guide) {
    const modal=document.getElementById('bali-route').cloneNode(true);
    modal.id='studio-detail'; modal.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'));
    modal.querySelectorAll('[aria-labelledby], [aria-controls]').forEach(node=>{node.removeAttribute('aria-labelledby');node.removeAttribute('aria-controls')});
    modal.querySelector('.kicker').textContent=guide.status==='ready'?'Электронный гайд':'Скоро в продаже';
    modal.querySelector('h2').textContent=guide.cardTitle||guide.title;
    const text=modal.querySelector('.bali-vibe');
    if(text) text.textContent=guide.subtitle||guide.description;
    const atlas=modal.querySelector('.atlas-wrap');
    if(guide.map){const img=document.createElement('img');img.src=guide.map;img.alt='Карта: '+guide.title;img.style.cssText='display:block;width:100%;height:auto;border-radius:8px';atlas.replaceChildren(img)} else atlas.hidden=true;
    const panels=modal.querySelectorAll('.bali-panel');
    const list=panels[0].querySelector('ul');if(list){list.replaceChildren();(guide.inside||[]).forEach(item=>{const li=document.createElement('li');li.textContent=item;list.append(li)})}
    for(let i=1;i<4;i++){const r=guide.routes[i-1]||{};panels[i].querySelector('h3').textContent=r.title||('Маршрут '+i);panels[i].querySelector('p').textContent=r.text||'';}
    const galleries=[...modal.querySelectorAll('[data-gallery]')];
    galleries.forEach((gallery,i)=>{gallery.replaceChildren();(guide.routes?.[i]?.images||[]).slice(0,2).forEach((src,j)=>{const img=document.createElement('img');img.src=src;img.alt='Маршрут '+(i+1)+', изображение '+(j+1);img.loading='lazy';gallery.append(img)});gallery.hidden=true});
    const tabs=modal.querySelectorAll('[data-panel]');tabs.forEach((tab,i)=>{tab.onclick=()=>{tabs.forEach((t,j)=>t.setAttribute('aria-pressed',String(i===j)));panels.forEach((p,j)=>p.hidden=i!==j);atlas.hidden=i!==0||!guide.map;galleries.forEach((g,j)=>g.hidden=i!==j+1||!g.children.length)}});
    modal.querySelector('.guide-price').textContent=guide.price.toLocaleString('ru-RU')+' ₽';
    const buyButton=modal.querySelector('.bali-order button');buyButton.hidden=guide.status!=='ready';buyButton.onclick=()=>{modal.close();document.dispatchEvent(new CustomEvent('order-guide',{detail:guide.id}))};
    modal.addEventListener('close',()=>modal.remove());document.body.append(modal);modal.showModal();
  }
  function open(guide) {
    if(guide.status==='ready'||guide.routes?.some(r=>r.title||r.text||r.images?.length)||guide.inside?.length){openDetailed(guide);return;}
    dialog.querySelector('img').src=guide.cover;
    dialog.querySelector('h2').textContent=guide.title;
    dialog.querySelector('p').textContent=guide.description;
    dialog.querySelector('.kicker').textContent=guide.status==='ready'?'Электронный гайд':'Скоро в продаже';
    buy.hidden=guide.status!=='ready';
    buy.textContent='В корзину · '+guide.price.toLocaleString('ru-RU')+' ₽';
    buy.onclick=()=>{dialog.close();document.dispatchEvent(new CustomEvent('order-guide',{detail:guide.id}))};
    dialog.showModal();
  }
  function cardFor(guide,index) {
    const card=guide.id==='bali' && guide.status==='ready' && !guide.routes?.some(r=>r.title||r.text||r.images?.length) && !guide.inside?.length?originalBali:document.createElement('article');
    const ready=guide.status==='ready';
    if(card!==originalBali) {
      card.className='guide';
      card.id='sheet-'+guide.id;
      if(ready){
        card.innerHTML=originalBali.innerHTML;
        card.querySelector('.guide-price').textContent=guide.price.toLocaleString('ru-RU')+' ₽';
        const cartButton=card.querySelector('.guide-cart');
        cartButton.setAttribute('aria-label','Добавить гайд «'+guide.title+'» в корзину');
        cartButton.onclick=e=>{e.stopPropagation();document.dispatchEvent(new CustomEvent('order-guide',{detail:guide.id}))};
      }else{
        card.innerHTML='<img class="destination-cover" width="600" height="900" loading="lazy"><p class="cover-description"></p><button class="guide-card-link" type="button" aria-haspopup="dialog"></button><div class="g-bottom"><span class="g-soon">Скоро в продаже</span></div>';
      }
      card.querySelector('.guide-card-link').onclick=()=>open(guide);
    } else {
      const price=guide.price.toLocaleString('ru-RU')+' ₽';
      card.querySelector('.guide-price').textContent=price;
      document.querySelector('#bali-route .guide-price').textContent=price;
    }
    card.querySelector('.guide-card-link').setAttribute('aria-label','Открыть гайд «'+guide.title+'»');
    card.dataset.region=guide.region;
    card.style.setProperty('--o',index+1);
    card.querySelector('img').src=guide.cover;
    card.querySelector('img').alt=guide.title;
    card.querySelector('.cover-description').textContent=guide.description;
    const filter=document.querySelector('button[data-region][aria-pressed="true"]')?.dataset.region;
    card.hidden=!!filter && filter!=='all' && filter!==guide.region;
    return card;
  }
  try {
    const rows=window.initialGuides;
    const cards=rows.map(cardFor);
    Trip.guides.clear();
    rows.forEach(g=>Trip.guides.set(g.id,g));
    document.dispatchEvent(new CustomEvent('catalog-change',{detail:cards}));
    Trip.paintCart();
    if(!rows.length)notice.textContent='Каталог готовится к публикации.';
  } catch {grid.replaceChildren(); notice.textContent='Каталог временно недоступен. Попробуйте обновить страницу.';}
})();
