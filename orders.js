const Trip = (() => {
  const guides = new Map(initialGuides.map(guide => [guide.id, guide]));
  const configured = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(window.shopEndpoint);
  let selected = 'bali';
  let lastAttempt;
  function select(id) {
    selected = id;
    try { localStorage.setItem('trip.selection', id); } catch {}
  }
  function current() {
    try { selected = localStorage.getItem('trip.selection') || selected; } catch {}
    return guides.get(selected);
  }
  function paintCart() {
    const guide = current();
    if (!guide) return;
    const product = document.querySelector('.basket-product');
    const price = new Intl.NumberFormat('ru-RU').format(guide.price) + ' ₽';
    product.querySelector('img').src = guide.cover;
    product.querySelector('img').alt = guide.title;
    product.querySelector('h3').textContent = guide.id==='bali' ? guide.title+' · Три маршрута для соло-поездки' : guide.title;
    product.querySelector('.guide-price').textContent = price;
    product.querySelector('button').setAttribute('aria-label','Удалить гайд');
    document.querySelector('.basket-total dl div:last-child dd').textContent = price;
    document.querySelector('#cart-delivery').textContent = configured ? 'Пришлём PDF на эту почту. После оформления его также можно скачать.' : 'Сейчас доступно скачивание PDF. Доставка письмом ещё не подключена.';
  }
  async function order(guide, address) {
    if (!configured) return 'Гайд готов к скачиванию.';
    if (!navigator.onLine) throw Error('Для отправки письма нужно подключение к интернету.');
    const key = guide.id + ':' + address.toLowerCase();
    if (lastAttempt?.key !== key) lastAttempt = { key, token:crypto.randomUUID() };
    let reply;
    try {
      const response = await fetch(window.shopEndpoint,{method:'POST',body:new URLSearchParams({email:address,guide:guide.id,request:lastAttempt.token}),signal:AbortSignal.timeout(45000)});
      reply = await response.json();
    } catch { throw Error('Подтверждение отправки не получено. Проверь почту и повтори попытку.'); }
    if (!reply.ok) throw Error(reply.message || 'Не удалось отправить письмо. Попробуй позже.');
    lastAttempt = null;
    return 'PDF передан почтовому сервису для отправки на';
  }
  return {guides,configured,current,select,paintCart,order};
})();
