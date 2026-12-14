(async function loadCatalog() {
  if (!Trip.configured) return;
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
  function open(guide) {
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
    const card=guide.id==='bali' && guide.status==='ready'?originalBali:document.createElement('article');
    const ready=guide.status==='ready';
    if(card!==originalBali) {
      card.className='guide';
      card.id='sheet-'+guide.id;
      card.innerHTML='<img class="destination-cover" width="600" height="900" loading="lazy"><p class="cover-description"></p><button class="guide-card-link" type="button" aria-haspopup="dialog"></button><div class="g-bottom"><span class="g-soon"></span></div>';
      card.querySelector('button').onclick=()=>open(guide);
      card.querySelector('.g-soon').textContent=ready?guide.price.toLocaleString('ru-RU')+' ₽':'Скоро в продаже';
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
    const response=await fetch(window.shopEndpoint,{cache:'no-store',signal:AbortSignal.timeout(20000)});
    const data=await response.json();
    if(!data.ok || !Array.isArray(data.guides))throw Error();
    const rows=data.guides;
    const cards=rows.map(cardFor);
    Trip.guides.clear();
    rows.forEach(g=>Trip.guides.set(g.id,g));
    document.dispatchEvent(new CustomEvent('catalog-change',{detail:cards}));
    Trip.paintCart();
    if(!rows.length)notice.textContent='Каталог готовится к публикации.';
  } catch {notice.textContent='Каталог из таблицы пока недоступен. Показана сохранённая подборка.';}
})();
