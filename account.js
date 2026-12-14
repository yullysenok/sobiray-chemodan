const Account = (() => {
  const {url,key}=window.accountConfig;
  const connected=/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url)&&Boolean(key);
  const storageKey='chemodan.account.'+(connected?url:'demo');
  const panel=document.querySelector('[data-view="account"]');
  const auth=panel.querySelector('form');
  const library=panel.querySelector('#my-guides');
  const status=panel.querySelector('#account-status');
  const exit=panel.querySelector('#account-exit');
  const info=panel.querySelector('#account-info');
  const example={email:'demo@example.com',password:'chemodan2026'};
  if(!connected) {
    auth.querySelector('[value="signup"]').hidden=true;
    auth.elements.email.value=example.email;
    auth.elements.password.value=example.password;
    auth.elements.email.autocomplete='off';
    auth.elements.password.autocomplete='off';
  }
  let session;
  try {session=JSON.parse(sessionStorage.getItem(storageKey));} catch {}
  const gift={guide_id:'new-year-gift',title:'Новогоднее путешествие',cover:'assets/2e882ba36c76d8d9.webp',pdf:null};
  function keep(value){
    session=value;
    if(value) sessionStorage.setItem(storageKey,JSON.stringify(value));
    else sessionStorage.removeItem(storageKey);
  }
  async function request(path,{method='GET',body,token}={}){
    const res=await fetch(url+path,{method,signal:AbortSignal.timeout(15000),headers:{
      apikey:key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),
      ...(path.startsWith('/rest/')&&method==='POST'?{Prefer:'resolution=ignore-duplicates'}:{})
    },...(body?{body:JSON.stringify(body)}:{})});
    const result=await res.json().catch(()=>null);
    if(!res.ok){
      const error=Error(result?.code==='email_not_confirmed'?'Подтверди адрес по ссылке из письма и войди снова.':res.status===429?'Слишком много попыток. Попробуй чуть позже.':path.includes('/auth/')?'Не удалось войти или зарегистрироваться. Проверь почту и пароль.':'Кабинет временно недоступен. Попробуй ещё раз.');
      error.httpStatus=res.status;
      throw error;
    }
    return result;
  }
  async function token(){
    if(!session) throw Error('Войди в кабинет и вернись к заказу.');
    if(session.expires_at>Date.now()/1000+60)return session.access_token;
    try{
      keep(await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.refresh_token}}));
      return session.access_token;
    } catch (error) {
      if(error.httpStatus===400||error.httpStatus===401){keep(null);refresh();throw Error('Сеанс закончился. Войди снова.');}
      throw error;
    }
  }
  function demoRows(){return JSON.parse(localStorage.getItem('chemodan.demo.guides')||'[]');}
  function siteFile(path){
    if(!path)return null;
    const asset=new URL(path,location.href);
    const root=new URL('./',location.href);
    if(asset.origin===root.origin && asset.pathname.startsWith(root.pathname) && !asset.username && !asset.password)return asset.href;
    return null;
  }
  function render(rows){
    library.replaceChildren();
    if(!rows.length){library.textContent='Здесь появятся твои гайды после оформления заказа.';return;}
    for(const entry of rows){
      const card=document.createElement('article');
      const heading=document.createElement('h3');
      heading.textContent=entry.title;
      const cover=siteFile(entry.cover);
      if(cover){
        const art=document.createElement('img');art.src=cover;art.alt='Обложка «'+entry.title+'»';art.loading='lazy';card.append(art);
      }
      card.append(heading);
      const pdf=siteFile(entry.pdf);
      if(pdf){
        const link=document.createElement('a');link.href=pdf;link.download=entry.guide_id+'.pdf';link.className='btn';link.textContent='Скачать PDF';card.append(link);
      }else if(entry.guide_id===gift.guide_id){
        const badge=document.createElement('span');badge.className='gift-label';badge.textContent='Подарок к заказу';card.append(badge);
      }
      library.append(card);
    }
  }
  async function refresh(){
    auth.hidden=Boolean(session);
    exit.hidden=!session;
    library.hidden=!session;
    panel.querySelector('#my-guides-title').hidden=!session;
    info.textContent=connected?(session?.user?.email||'Войди или зарегистрируйся, чтобы сохранить гайды.'):(session?'Демо-кабинет. Гайды сохраняются в этом браузере.':'В поля уже подставлены данные демо-аккаунта. Нажми «Войти».');
    status.textContent='';
    if(!session)return;
    try{
      const rows=connected?await request('/rest/v1/account_guides?select=guide_id,title,cover,pdf&order=added_at.asc',{token:await token()}):demoRows();
      if(session)render(rows);
    }catch(error){status.textContent=error.message;}
  }
  auth.addEventListener('submit',async e=>{
    e.preventDefault();
    const mode=e.submitter?.value||'signin';
    const {email,password}=Object.fromEntries(new FormData(auth));
    if(!connected){
      if(email.toLowerCase().trim()!==example.email||password!==example.password){
        status.textContent='Для демо используй demo@example.com и пароль chemodan2026.';
        return;
      }
      keep({demo:true});
      await refresh();
      return;
    }
    const actions=Array.from(auth.querySelectorAll('button'));
    actions.forEach(button=>button.disabled=true);
    status.textContent='Подключаемся…';
    try{
      const reply=await request(mode==='signup'?'/auth/v1/signup':'/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}});
      auth.reset();
      if(reply?.access_token){keep(reply);await refresh();}
      else status.textContent='Подтверди почту по письму о регистрации, затем войди.';
    }catch(error){status.textContent=error.message;}
    finally{actions.forEach(button=>button.disabled=false);}
  });
  exit.onclick=async ()=>{
    const old=session;
    keep(null);
    refresh();
    if(connected&&old?.access_token){try{await request('/auth/v1/logout?scope=local',{method:'POST',token:old.access_token});}catch{}}
  };
  window.addEventListener('hashchange',()=>{if(location.hash==='#account')refresh();});
  refresh();
  async function add(guide,withGift){
    const rows=[{guide_id:guide.id,title:guide.title,cover:guide.cover,pdf:guide.pdf}];
    if(withGift)rows.push(gift);
    if(connected){
      const id=session?.user?.id, access=await token();
      await request('/rest/v1/account_guides?on_conflict=user_id,guide_id',{method:'POST',token:access,body:rows.map(row=>({...row,user_id:id}))});
    }else{
      const records=new Map(demoRows().map(row=>[row.guide_id,row]));
      rows.forEach(row=>records.set(row.guide_id,row));
      localStorage.setItem('chemodan.demo.guides',JSON.stringify([...records.values()]));
    }
    await refresh();
  }
  return {signedIn:()=>Boolean(session),add};
})();
