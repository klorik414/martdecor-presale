const menuButton=document.querySelector('.menu');
const nav=document.querySelector('.header nav');
const bookingDialog=document.querySelector('#booking-dialog');
const catalogDialog=document.querySelector('#catalog-dialog');
const catalogPanel=catalogDialog?.querySelector('.catalog-dialog-panel');
const catalogItems=document.querySelector('#catalog-items');
const bookingForm=document.querySelector('#booking-form');
const bookingProduct=bookingForm?.querySelector('input[name="product"]');
const bookingProductLabel=document.querySelector('#booking-product');
const catalogSourceNote=document.querySelector('#catalog-source-note');
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let lastCatalogTrigger=null;
let catalogScrollY=0;

const catalogs={
  paints:{title:'Краски и покрытия',topic:'Краска или декоративное покрытие',items:[
    {name:'Декоративная штукатурка Lanors Соло «Структурная» — 15 кг, 2 мм',price:'от 4 423 ₽',image:'images/catalog/coating-structural-2mm.jpg'},
    {name:'Декоративная штукатурка Lanors Соло «Структурная» — 15 кг, 1,5 мм',price:'от 4 423 ₽',image:'images/catalog/coating-structural-15mm.jpg'},
    {name:'Декоративная штукатурка Lanors Соло «Короед» — 15 кг, 2 мм, силикон',price:'от 6 659 ₽',image:'images/catalog/coating-koroed-2mm.jpg'}
  ]},
  gypsum:{title:'Панели и лепной декор',topic:'Панели или лепной декор',items:[
    {name:'Гипсовые 3D панели (элементы) ORIGAMI',price:'от 232 ₽',image:'images/catalog/panel-origami.webp'},
    {name:'Гипсовые 3D панели (элементы) CUBE-Ex2',price:'от 209 ₽',image:'images/catalog/panel-cube-ex2.webp'},
    {name:'Гипсовые 3D панели (элементы) CUBE-Ex1',price:'от 209 ₽',image:'images/catalog/panel-cube-ex1.webp'}
  ]},
  stone:{title:'Каменный шпон',topic:'Каменный шпон',items:[
    {name:'Каменный шпон Verde Guatemala, 1220 × 2700 мм',price:'от 26 630 ₽',image:'images/catalog/stone-verde-guatemala.webp'},
    {name:'Каменный шпон Artic Storm, 1220 × 2700 мм',price:'от 26 630 ₽',image:'images/catalog/stone-artic-storm.webp'},
    {name:'Каменный шпон Tan, 1220 × 2700 мм',price:'от 23 950 ₽',image:'images/catalog/stone-tan.webp'}
  ]},
  bamboo:{title:'Стеновые панели',topic:'Панели или лепной декор',items:[
    {name:'Бамбуковая панель Decaro Metal Platinum — D1135',price:'от 6 900 ₽',image:'images/catalog/bamboo-d1135-roomset.jpg',imageMode:'room'},
    {name:'Бамбуковая панель Decaro Metal Steel — D1134',price:'от 6 900 ₽',image:'images/catalog/bamboo-d1134-pexels.jpg',imageMode:'texture',alt:'Иллюстративный пример фактуры бамбуковой панели; не фото модели Decaro D1134',imageCredit:true},
    {name:'Бамбуковая панель Decaro Metal Starlight — D1133',price:'от 6 900 ₽',image:'images/catalog/bamboo-d1133-roomset-b.jpg',imageMode:'room'}
  ]}
};

menuButton?.addEventListener('click',()=>{
  const isOpen=nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded',String(isOpen));
});

nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>nav.classList.remove('open')));

document.querySelectorAll('[data-open-booking]').forEach(button=>button.addEventListener('click',()=>{
  bookingProduct.value='';
  bookingProductLabel.hidden=true;
  bookingDialog?.showModal();
  bookingDialog?.querySelector('input[name="name"]')?.focus({preventScroll:true});
}));

document.querySelectorAll('[data-close-booking]').forEach(button=>button.addEventListener('click',()=>bookingDialog?.close()));

bookingDialog?.addEventListener('close',()=>{
  if(!bookingProduct?.value||!lastCatalogTrigger?.isConnected)return;
  window.requestAnimationFrame(()=>restorePageScroll(catalogScrollY));
});

bookingDialog?.addEventListener('click',event=>{
  if(event.target===bookingDialog) bookingDialog.close();
});

function closeCatalog(afterClose=()=>{},animate=true){
  if(!catalogDialog?.open||!catalogPanel){afterClose();return;}
  if(!animate||reducedMotion||!lastCatalogTrigger?.isConnected){
    catalogDialog.close();
    restorePageScroll(catalogScrollY);
    window.requestAnimationFrame(()=>{
      restorePageScroll(catalogScrollY);
      afterClose();
    });
    return;
  }
  const panelRect=catalogPanel.getBoundingClientRect();
  const triggerRect=lastCatalogTrigger.getBoundingClientRect();
  const scaleX=triggerRect.width/panelRect.width;
  const scaleY=triggerRect.height/panelRect.height;
  catalogPanel.style.transformOrigin='top left';
  catalogPanel.style.transition='transform .38s cubic-bezier(.2,.7,.2,1), opacity .24s ease';
  catalogPanel.style.transform=`translate(${triggerRect.left-panelRect.left}px,${triggerRect.top-panelRect.top}px) scale(${scaleX},${scaleY})`;
  catalogPanel.style.opacity='.72';
  let completed=false;
  const finish=()=>{
    if(completed)return;
    completed=true;
    catalogPanel.style.transition='';
    catalogPanel.style.transform='';
    catalogPanel.style.opacity='';
    catalogDialog.close();
    restorePageScroll(catalogScrollY);
    lastCatalogTrigger.focus({preventScroll:true});
    afterClose();
  };
  window.setTimeout(finish,400);
}

function restorePageScroll(scrollY){
  const root=document.documentElement;
  const previousBehavior=root.style.scrollBehavior;
  root.style.scrollBehavior='auto';
  window.scrollTo({top:scrollY,left:0,behavior:'auto'});
  window.requestAnimationFrame(()=>{
    window.scrollTo({top:scrollY,left:0,behavior:'auto'});
    root.style.scrollBehavior=previousBehavior;
  });
}

function openCatalog(trigger){
  const key=trigger.dataset.openCatalog;
  const catalog=catalogs[key];
  if(!catalog||!catalogDialog||!catalogPanel||!catalogItems)return;
  lastCatalogTrigger=trigger;
  catalogScrollY=window.scrollY;
  const sourceRect=trigger.getBoundingClientRect();
  document.querySelector('#catalog-title').textContent=catalog.title;
  catalogSourceNote.hidden=!catalog.items.some(item=>item.imageCredit);
  catalogItems.innerHTML=catalog.items.map((item,index)=>`<article class="catalog-item"><img class="product-image product-image--${item.imageMode||'detail'}" src="${item.image}" alt="${item.alt||item.name}" loading="eager" decoding="async"><span class="product-label">Пример позиции ${index+1}</span><h3>${item.name}</h3><p class="product-price">${item.price}</p><button class="product-select" type="button" data-product="${item.name}" data-topic="${catalog.topic}">Добавить к подбору <span aria-hidden="true">↗</span></button></article>`).join('');
  catalogPanel.style.transition='none';
  catalogPanel.style.transform='';
  catalogPanel.style.opacity='1';
  catalogDialog.showModal();
  restorePageScroll(catalogScrollY);
  const panelRect=catalogPanel.getBoundingClientRect();
  if(!reducedMotion){
    const scaleX=sourceRect.width/panelRect.width;
    const scaleY=sourceRect.height/panelRect.height;
    catalogPanel.style.transformOrigin='top left';
    catalogPanel.style.transform=`translate(${sourceRect.left-panelRect.left}px,${sourceRect.top-panelRect.top}px) scale(${scaleX},${scaleY})`;
    catalogPanel.style.opacity='.72';
    void catalogPanel.offsetWidth;
    window.requestAnimationFrame(()=>{
      catalogPanel.style.transition='transform .54s cubic-bezier(.2,.7,.2,1), opacity .28s ease';
      catalogPanel.style.transform='translate(0,0) scale(1,1)';
      catalogPanel.style.opacity='1';
    });
  }
  catalogDialog.querySelector('[data-close-catalog]')?.focus({preventScroll:true});
}

document.querySelectorAll('[data-open-catalog]').forEach(button=>button.addEventListener('click',()=>openCatalog(button)));
document.querySelectorAll('[data-close-catalog]').forEach(button=>button.addEventListener('click',()=>closeCatalog()));

catalogDialog?.addEventListener('cancel',event=>{
  event.preventDefault();
  closeCatalog();
});

catalogDialog?.addEventListener('click',event=>{
  if(event.target===catalogDialog) closeCatalog();
});

catalogItems?.addEventListener('click',event=>{
  const button=event.target.closest('[data-product]');
  if(!button||!bookingForm)return;
  bookingProduct.value=button.dataset.product;
  bookingProductLabel.textContent=`К подбору добавлено: ${button.dataset.product}`;
  bookingProductLabel.hidden=false;
  const topicSelect=bookingForm.querySelector('select[name="topic"]');
  if(topicSelect)topicSelect.value=button.dataset.topic;
  closeCatalog(()=>{
    bookingDialog.showModal();
    bookingForm.querySelector('input[name="name"]')?.focus({preventScroll:true});
    restorePageScroll(catalogScrollY);
  },false);
});

document.querySelectorAll('.request-form').forEach(form=>form.addEventListener('submit',event=>{
  event.preventDefault();
  const result=form.querySelector('.form-result');
  result.textContent='Заявка не отправлена и не сохранена: к прототипу пока не подключён российский сервер обработки заявок.';
}));
