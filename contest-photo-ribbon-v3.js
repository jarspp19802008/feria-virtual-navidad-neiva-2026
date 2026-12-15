/* Galería curada de los 25 finalistas en una sola relación continua. */
(() => {
  'use strict';
  const anchor = document.querySelector('#feria') || document.querySelector('main .hero');
  if (!anchor || !window.firebase || document.getElementById('contest-photo-ribbon')) return;

  const finalists = [
    {name:'AGROVETERINARIA LA MANADA',aliases:['LA MANADA'],category:'Otros',address:'Calle 10 3 76'},
    {name:'ALCAVA CASUAL CLOTHE',aliases:['ALCAVA'],category:'Moda',address:'Calle 10 4 60'},
    {name:'MISTIK BEAUTY STORE',aliases:['MISTIK'],category:'Belleza',address:'Calle 10 5 118'},
    {name:'COMFAMILIAR HUILA',aliases:['COMFAMILIAR DEL HUILA'],category:'Hogar',address:'Calle 11 5 63'},
    {name:'PIÑATERÍA FESTY PLOP',aliases:['FESTY PLOP'],category:'Regalos',address:'Calle 11 5 79'},
    {name:'SAMARA NOVIAS Y QUINCES',aliases:['SAMARA'],category:'Moda',address:'Calle 11 6 12'},
    {name:'MAURICIO CASTELLANOS estilista y diseñador',aliases:['MAURICIO CASTELLANOS'],category:'Belleza',address:'Calle 14 2 10'},
    {name:'MOTO SPORT CONCESIONARIA SAS',aliases:['MOTO SPORT'],category:'Otros',address:'Calle 4 6 44'},
    {name:'PIÑATERÍA FESTY GLOBOS',aliases:['FESTY GLOBOS'],category:'Otros',address:'Calle 6 6 28'},
    {name:'GUAPAS FASHION BOUTIQUE',aliases:['GUAPAS FASHION'],category:'Moda',address:'Calle 9 3 51'},
    {name:'JOYAS EL DORADO JS',aliases:['JOYAS EL DORADO'],category:'Joyería y accesorios',address:'Calle 9 4 19 local 120'},
    {name:'ALMACEN BONJOUR',aliases:['ALMACÉN BONJOUR'],category:'Calzado',address:'Calle 9 5 114'},
    {name:'BLUE STORE BOYS',aliases:[],category:'Moda',address:'Calle 9 5 53'},
    {name:'BLUE STORE MEN',aliases:[],category:'Moda',address:'Calle 9 5 69'},
    {name:'TRENDY STORE NEIVA',aliases:['TRENDY STORE'],category:'Moda',address:'Calle 9 5 83'},
    {name:'GRACIA SHOES & LEATHER',aliases:['GRACIA'],category:'Calzado',address:'Calle 9 5 84'},
    {name:'MENTTA INSUMOS Y BISUTERIA',aliases:['MENTTA INSUMOS Y BISUTERÍA','MENTTA'],category:'Joyería y accesorios',address:'Calle 9 6 11'},
    {name:'ZURIEL JOYAS',aliases:[],category:'Joyería y accesorios',address:'Calle 9 6 71'},
    {name:'IA TECNOLOGY',aliases:['IA TECHNOLOGY'],category:'Tecnología',address:'Carrera 2 8 05 local 1281'},
    {name:'ENTRE LANA',aliases:[],category:'Otros',address:'Carrera 3 9 05'},
    {name:'ALMACEN COSMOS 09',aliases:['ALMACÉN COSMOS 09','ALMACEN COSMOS','COSMOS 09'],category:'Calzado',address:'Carrera 6 8 79'},
    {name:'DIVAS ALTA PELUQUERIA & SPA',aliases:['DIVAS ALTA PELUQUERÍA & SPA','DIVAS ALTA PELUQUERIA','DIVAS'],category:'Belleza',address:'Carrera 6 9 53'},
    {name:'ORTODONCIA PLUS',aliases:[],category:'Salud',address:'Carrera 7 14 78'},
    {name:'RONIN COFFEE',aliases:['RONIN COFFEE ALTICO'],category:'Gastronomía',address:'Carrera 7 8 71'},
    {name:'CASA ROLDAN',aliases:['JOSE LUIS ROLDAN'],category:'Moda',address:'Carrera 8 9 35'}
  ];
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
  const aliases = new Map();
  finalists.forEach(item => [item.name,...item.aliases].forEach(value => aliases.set(normalize(value),item)));
  const section = document.createElement('section');
  section.id = 'contest-photo-ribbon';
  section.hidden = true;
  section.setAttribute('aria-labelledby','contest-ribbon-title');
  section.innerHTML = `
    <div class="cf-shell">
      <header class="cf-heading">
        <div class="cf-title-block"><p class="cf-eyebrow"><span aria-hidden="true">✦</span> Acciones por una Navidad Mágica y en Paz 2026</p><h2 id="contest-ribbon-title">A continuación presentamos a nuestros <span>25 finalistas</span></h2></div>
        <div class="cf-award-art" aria-hidden="true"><svg viewBox="0 0 220 220" role="presentation"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M62 166C37 147 29 116 39 84c5-17 15-30 28-39M158 166c25-19 33-50 23-82-5-17-15-30-28-39" stroke-width="3"/><path d="M55 145l-17-5 4 17M165 145l17-5-4 17" stroke-width="3"/><circle cx="110" cy="91" r="35" stroke-width="3"/><path d="M92 130l-7 39 25-14 25 14-7-39" stroke-width="3"/><path d="M110 69l6.8 13.8 15.2 2.2-11 10.7 2.6 15.1-13.6-7.1-13.6 7.1 2.6-15.1-11-10.7 15.2-2.2z" fill="currentColor" stroke-width="1.5"/><path d="M67 58l7 10M53 76l10 6M47 98l11 1M153 58l-7 10M167 76l-10 6M173 98l-11 1M48 121l10-3M172 121l-10-3" stroke-width="3"/></g></svg></div>
      </header>
      <div class="cf-toolbar"><div class="cf-summary"><strong>25</strong><span>comercios finalistas</span></div>
        <label class="cf-search"><span aria-hidden="true">⌕</span><span class="cf-sr-only">Buscar finalista</span><input type="search" placeholder="Busca un comercio..." autocomplete="off"></label>
      </div>
      <p class="cf-count" aria-live="polite"></p><div class="cf-grid" role="list"></div>
      <p class="cf-empty" hidden>No encontramos comercios con ese nombre. Prueba otra búsqueda.</p>
      <p class="cf-status" role="status" aria-live="polite"></p>
    </div>
    <dialog class="cf-dialog" aria-labelledby="cf-dialog-title"><div class="cf-dialog-head"><div><span class="cf-dialog-kicker"></span><h3 id="cf-dialog-title"></h3></div><button type="button" class="cf-close" aria-label="Cerrar galería">×</button></div><div class="cf-dialog-gallery"></div></dialog><dialog class="cf-lightbox" aria-label="Fotografía ampliada"><img class="cf-lightbox-image" alt=""><span class="cf-lightbox-hint">Pulsa la imagen para cerrar</span></dialog>`;
  if (anchor.id === 'feria') anchor.before(section); else anchor.after(section);

  const grid = section.querySelector('.cf-grid');
  const search = section.querySelector('input[type="search"]');
  const count = section.querySelector('.cf-count');
  const empty = section.querySelector('.cf-empty');
  const status = section.querySelector('.cf-status');
  const dialog = section.querySelector('.cf-dialog');
  const dialogTitle = section.querySelector('#cf-dialog-title');
  const dialogKicker = section.querySelector('.cf-dialog-kicker');
  const dialogGallery = section.querySelector('.cf-dialog-gallery');
  const lightbox = section.querySelector('.cf-lightbox');
  const lightboxImage = section.querySelector('.cf-lightbox-image');
  function openLightbox(url, alt) { lightboxImage.src = window.FeriaPhotos ? window.FeriaPhotos.full(url) : url; lightboxImage.alt = alt; lightbox.showModal(); }
  function closeLightbox() { if (lightbox.open) lightbox.close(); lightboxImage.removeAttribute('src'); }
  const normalizeUrl = value => {
    try {
      const full = window.FeriaPhotos ? window.FeriaPhotos.full(String(value || '')) : String(value || '');
      const url = new URL(full);
      return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
    } catch { return ''; }
  };
  let records = new Map();

  function render() {
    const query = normalize(search.value);
    const visible = finalists.filter(item => !query || normalize(`${item.name} ${item.aliases.join(' ')}`).includes(query));
    grid.replaceChildren();
    visible.forEach(item => {
      const record = records.get(item) || {photos:[],category:''};
      const card = document.createElement('article'); card.className = 'cf-card'; card.setAttribute('role','listitem');
      const cover = document.createElement('div'); cover.className = 'cf-cover';
      const badge = document.createElement('span'); badge.className = 'cf-badge'; badge.textContent = 'TOP 25'; cover.append(badge);
      if (record.photos.length) {
        const image = document.createElement('img'); image.src = window.FeriaPhotos ? window.FeriaPhotos.thumb(record.photos[0]) : record.photos[0]; image.alt = `Ampliar foto de ${item.name}`; image.loading = 'lazy'; image.decoding = 'async'; image.dataset.zoomPhoto = record.photos[0];
        image.addEventListener('error',()=>{cover.classList.add('cf-no-photo');image.remove();},{once:true}); cover.append(image);
        const photoCount = document.createElement('span'); photoCount.className = 'cf-photo-count'; photoCount.textContent = `${record.photos.length} ${record.photos.length===1?'foto':'fotos'}`; cover.append(photoCount);
      } else {
        cover.classList.add('cf-no-photo'); const pending = document.createElement('span'); pending.className = 'cf-photo-pending'; pending.textContent = 'Fotografía del concurso'; cover.append(pending);
      }
      const body = document.createElement('div'); body.className = 'cf-card-body';
      const meta = document.createElement('div'); meta.className = 'cf-card-meta'; meta.textContent = item.category || record.category || 'Comercio participante';
      const title = document.createElement('h3'); title.textContent = item.name;
      const action = document.createElement('button'); action.type = 'button'; action.className = 'cf-view'; action.dataset.finalist = item.name; action.disabled = !record.photos.length; action.textContent = record.photos.length ? `Ver galería · ${record.photos.length} ${record.photos.length===1?'foto':'fotos'} →` : 'Fotos próximamente';
      const location = document.createElement('p'); location.className='cf-address'; location.textContent = `📍 ${item.address}`; body.append(meta,title,location,action); card.append(cover,body); grid.append(card);
    });
    count.textContent = query ? `${visible.length} resultados` : '';
    empty.hidden = visible.length > 0;
  }

  function renderPhotos(item) {
    const record = records.get(item) || {photos:[]};
    dialogTitle.textContent = item.name;
    dialogKicker.textContent = `Comercio finalista · ${record.photos.length} ${record.photos.length===1?'foto':'fotos'}`;
    dialogGallery.replaceChildren();
    record.photos.forEach((url,index)=>{
      const link = document.createElement('button'); link.type='button'; link.className='cf-dialog-photo'; link.setAttribute('aria-label',`Ampliar foto ${index+1} de ${item.name}`); link.dataset.zoomPhoto=url;
      const image = document.createElement('img'); image.src = window.FeriaPhotos ? window.FeriaPhotos.thumb(url) : url; image.alt = `Ampliar foto ${index+1} de la propuesta de ${item.name}`; image.loading='lazy'; image.decoding='async';
      link.append(image); dialogGallery.append(link);
    });
    if (typeof dialog.showModal === 'function') dialog.showModal();
  }
  search.addEventListener('input',render);
  grid.addEventListener('click',event=>{const zoom=event.target.closest('[data-zoom-photo]');if(zoom){openLightbox(zoom.dataset.zoomPhoto,zoom.getAttribute('alt')||zoom.querySelector('img')?.alt||zoom.getAttribute('aria-label')||'Fotografía ampliada');return;}const button=event.target.closest('[data-finalist]');if(!button)return;const item=finalists.find(value=>value.name===button.dataset.finalist);if(item)renderPhotos(item);});
  section.querySelector('.cf-close').addEventListener('click',()=>dialog.close());
  lightboxImage.addEventListener('click',closeLightbox);
  lightbox.addEventListener('click',event=>{if(event.target===lightbox)closeLightbox();});
  lightbox.addEventListener('cancel',event=>{event.preventDefault();closeLightbox();});
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});

  firebase.database().ref('approvedShops/_contestEntries').on('value',snapshot=>{
    records = new Map(finalists.map(item=>[item,{photos:[],category:''}]));
    snapshot.forEach(child=>{
      const entry=child.val(); if(!entry||!entry.name)return;
      const item=aliases.get(normalize(entry.name)); if(!item)return;
      const record=records.get(item), seen=new Set(record.photos);
      (Array.isArray(entry.photoUrls)?entry.photoUrls:[]).forEach(value=>{const url=normalizeUrl(value);if(url&&!seen.has(url)){seen.add(url);record.photos.push(url);}});
      record.category=record.category||String(entry.cat||'');
    });
    section.hidden=false;
    status.textContent='';
    render();
  },()=>{section.hidden=false;status.textContent='No se pudieron cargar las galerías en este momento. Inténtalo de nuevo más tarde.';render();});
})();

