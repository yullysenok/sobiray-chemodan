const Trip = (() => {
  const guides = new Map(initialGuides.map(guide => [guide.id, guide]));
  const configured = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(window.shopEndpoint);
  let selected = 'bali';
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
  }
  return {guides,configured,current,select,paintCart};
})();
