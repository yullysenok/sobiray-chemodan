(() => {
  const button=document.querySelector('#install'), hint=document.querySelector('#install-hint'), saved=document.querySelector('#saved-guide');
  const standalone=()=>matchMedia('(display-mode:standalone)').matches || navigator.standalone;
  button.hidden=standalone();
  let promptInstall;
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();promptInstall=event;});
  window.addEventListener('appinstalled',()=>{button.hidden=true;hint.textContent='Приложение установлено.';});
  button.onclick=async()=>{
    if(promptInstall){await promptInstall.prompt();await promptInstall.userChoice;promptInstall=null;return;}
    hint.textContent=/iPhone|iPad/.test(navigator.userAgent) || (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
      ? 'В Safari нажми «Поделиться» → «На экран Домой» → «Добавить».'
      : 'Открой меню браузера и выбери «Установить приложение» или «Добавить на главный экран», если пункт доступен.';
  };
  if(!('serviceWorker' in navigator) || !isSecureContext || !/^https?:$/.test(location.protocol))return;
  const registration=navigator.serviceWorker.register('./sw.js');
  registration.catch(()=>{hint.textContent='Офлайн-режим пока недоступен. PDF можно скачать после заказа.'});
  const storageKey='trip.offline.guide';
  const cacheName='chemodan-guides-'+new URL('./',location.href).pathname;
  async function restore(){
    try{
      const data=JSON.parse(localStorage.getItem(storageKey)||'null');
      if(!data || !(await (await caches.open(cacheName)).match(data.url)))return;
      saved.href=data.url;saved.textContent='Мой гайд офлайн · '+data.title;saved.hidden=false;
    } catch {}
  }
  restore();
  window.keepGuide=async guide=>{
    try {
      await registration;
      await navigator.serviceWorker.ready;
      const url=new URL(guide.pdf,location.href);
      if(url.origin!==location.origin) return;
      const response=await fetch(url,{cache:'reload'});
      if(!response.ok||!(await response.clone().blob()).size)throw Error();
      const bytes=await response.clone().arrayBuffer();
      if(String.fromCharCode(...new Uint8Array(bytes,0,5))!=='%PDF-')throw Error();
      const cache=await caches.open(cacheName);
      await cache.put(url.href,response);
      localStorage.setItem(storageKey,JSON.stringify({url:url.href,title:guide.title}));
      await restore();
      hint.textContent='Гайд сохранён на этом устройстве. Он откроется и без интернета.';
    }catch{hint.textContent='Для чтения в дороге сохрани PDF кнопкой «Скачать гайд».'}
  };
})();
