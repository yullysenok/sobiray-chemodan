// Карточки уже ведут на страницы выбранных эпизодов. При доступе к каталогу
// Яндекс Музыки используем прямые ссылки именно этой платформы.
(() => {
  let started=false;
  async function resolveEpisodes(){
    if(started || location.hash!=='#podcast')return;
    started=true;
    try{
      const response=await fetch('https://api.music.yandex.net/albums/6880299/with-tracks',{credentials:'omit',signal:AbortSignal.timeout(6000)});
      if(!response.ok)return;
      const data=(await response.json()).result;
      if(String(data?.id)!=='6880299')return;
      const episodes=data.volumes.flat();
      const clean=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]/gu,'');
      for(const card of document.querySelectorAll('#podcast .ep')){
        const title=clean(card.querySelector('.ep-listen').dataset.episodeTitle);
        const episode=episodes.find(e=>e.title && clean(e.title).includes(title));
        if(episode && /^\d+$/.test(episode.id))card.querySelector('.ep-listen').href='https://music.yandex.ru/album/6880299/track/'+episode.id;
      }
    }catch{}
  }
  addEventListener('hashchange',resolveEpisodes);
  resolveEpisodes();
})();
