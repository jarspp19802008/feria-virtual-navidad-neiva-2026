/* Galería curada de los 25 finalistas, organizada por grupo de evaluación. */
(() => {
  'use strict';
  const anchor = document.querySelector('#feria') || document.querySelector('main .hero');
  if (!anchor || !window.firebase || document.getElementById('contest-photo-ribbon')) return;

  const finalists = [
    {group:1,name:'CASA ROLDAN',aliases:['JOSE LUIS ROLDAN']},
    {group:1,name:'MOTO SPORT CONCESIONARIA SAS',aliases:['MOTO SPORT']},
    {group:1,name:'PIÑATERÍA FESTY GLOBOS',aliases:['FESTY GLOBOS']},
    {group:1,name:'HOTEL LA SÉPTIMA VIP',aliases:['HOTEL VIP LA SEPTIMA','HOTEL LA SEPTIMA VIP']},
    {group:1,name:'RONIN COFFEE',aliases:['RONIN COFFEE ALTICO']},
    {group:2,name:'MAURICIO CASTELLANOS ESTILISTA Y DISEÑADOR',aliases:['MAURICIO CASTELLANOS']},
    {group:2,name:'SAMARA NOVIAS Y QUINCES',aliases:['SAMARA']},
    {group:2,name:'ORTODONCIA PLUS',aliases:[]},
    {group:2,name:'COMFAMILIAR HUILA',aliases:['COMFAMILIAR DEL HUILA']},
    {group:2,name:'PIÑATERÍA FESTY PLOP',aliases:['FESTY PLOP']},
    {group:3,name:'IA TECNOLOGY',aliases:['IA TECHNOLOGY']},
    {group:3,name:'ENTRE LANA',aliases:[]},
    {group:3,name:'BYM CELULARES Y ACCESORIOS',aliases:['BYM CELULARES']},
    {group:3,name:'VALERIAMSTORE',aliases:['VALERIA M STORE']},
    {group:3,name:'GANGAZO PAISA',aliases:[]},
    {group:4,name:'MENTTA INSUMOS Y BISUTERÍA',aliases:['MENTTA INSUMOS Y BISUTERIA','MENTTA']},
    {group:4,name:'GRACIA SHOES & LEATHER',aliases:['GRACIA']},
    {group:4,name:'ALMACÉN BONJOUR',aliases:['ALMACEN BONJOUR']},
    {group:4,name:'BLUE STORE BOYS',aliases:[]},
    {group:4,name:'BLUE STORE MEN',aliases:[]},
    {group:5,name:'MISTIK BEAUTY STORE',aliases:['MISTIK']},
    {group:5,name:'ALMACÉN COSMOS 09',aliases:['ALMACEN COSMOS','COSMOS 09']},
    {group:5,name:'DIVAS ALTA PELUQUERÍA & SPA',aliases:['DIVAS ALTA PELUQUERIA','DIVAS']},
    {group:5,name:'AGROVETERINARIA LA MANADA',aliases:['LA MANADA']},
    {group:5,name:'BISONTE & JEIBICI',aliases:['BISONTE JEIBICI']}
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
        <div><p class="cf-eyebrow">El talento de nuestros comerciantes · Neiva 2026</p><h2 id="contest-ribbon-title">Conoce a los 25 finalistas</h2><p class="cf-description">Recorre las propuestas destacadas por los cinco grupos de jurados y abre cada ficha para ver todas sus fotos.</p></div>
        <a class="cf-all-link" href="./concurso.html">Ver todos los comercios del concurso <span aria-hidden="true">→</span></a>
      </header>
      <div class="cf-summary" aria-label="Resumen de finalistas"><span><strong>25</strong> finalistas</span><i aria-hidden="true"></i><span><strong>5</strong> grupos de evaluación</span></div>
      <div class="cf-controls">
        <div class="cf-filters" role="group" aria-label="Filtrar finalistas por grupo"><button type="button" class="cf-filter is-active" data-group="all" aria-pressed="true">Todos</button>${[1,2,3,4,5].map(group=>`<button type="button" class="cf-filter" data-group="${group}" aria-pressed="false">Grupo ${group}</button>`).join('')}</div>
        <label class="cf-search"><span aria-hidden="true">⌕</span><span class="cf-sr-only">Buscar finalista</span><input type="search" placeholder="Buscar comercio…" autocomplete="off"></label>
      </div>
      <p class="cf-count" aria-live="polite"></p>
      <div class="cf-grid" role="list"></div>
      <p class="cf-empty" hidden>No encontramos finalistas con ese nombre o grupo. Prueba con otro filtro.</p>
      <p class="cf-status" role="status" aria-live="polite"></p>
    </div>
    <dialog class="cf-dialog" aria-labelledby="cf-dialog-title"><div class="cf-dialog-head"><div><span class="cf-dialog-kicker"></span><h3 id="cf-dialog-title"></h3></div><button type="button" class="cf-close" aria-label="Cerrar galería">×</button></div><div class="cf-dialog-gallery"></div></dialog>`;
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
  const normalizeUrl = value => {
    try {
      const full = window.FeriaPhotos ? window.FeriaPhotos.full(String(value || '')) : String(value || '');
      const url = new URL(full);
      return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
    } catch { return ''; }
  };
  let activeGroup = 'all';
  let records = new Map();

  function render() {
    const query = normalize(search.value);
    const visible = finalists.filter(item => (activeGroup === 'all' || item.group === Number(activeGroup)) && (!query || normalize(`${item.name} ${item.aliases.join(' ')}`).includes(query)));
    grid.replaceChildren();
    visible.forEach(item => {
      const record = records.get(item) || {photos:[],category:''};
      const card = document.createElement('article'); card.className = 'cf-card'; card.setAttribute('role','listitem');
      const cover = document.createElement('div'); cover.className = 'cf-cover';
      const badge = document.createElement('span'); badge.className = 'cf-badge'; badge.textContent = `Finalista · Grupo ${item.group}`; cover.append(badge);
      if (record.photos.length) {
        const image = document.createElement('img'); image.src = window.FeriaPhotos ? window.FeriaPhotos.thumb(record.photos[0]) : record.photos[0]; image.alt = `Vitrina o mostrador de ${item.name}`; image.loading = 'lazy'; image.decoding = 'async';
        image.addEventListener('error',()=>{cover.classList.add('cf-no-photo');image.remove();},{once:true}); cover.append(image);
        const photoCount = document.createElement('span'); photoCount.className = 'cf-photo-count'; photoCount.textContent = `${record.photos.length} ${record.photos.length===1?'foto':'fotos'}`; cover.append(photoCount);
      } else {
        cover.classList.add('cf-no-photo'); const pending = document.createElement('span'); pending.className = 'cf-photo-pending'; pending.textContent = 'Fotos en preparación'; cover.append(pending);
      }
      const body = document.createElement('div'); body.className = 'cf-card-body';
      const meta = document.createElement('div'); meta.className = 'cf-card-meta'; meta.textContent = record.category || `Grupo ${item.group}`;
      const title = document.createElement('h3'); title.textContent = item.name;
      const action = document.createElement('button'); action.type = 'button'; action.className = 'cf-view'; action.dataset.finalist = item.name; action.disabled = !record.photos.length; action.textContent = record.photos.length ? `Ver galería · ${record.photos.length} ${record.photos.length===1?'foto':'fotos'} →` : 'Fotos próximamente';
      body.append(meta,title,action); card.append(cover,body); grid.append(card);
    });
    const photosReady = visible.filter(item=>(records.get(item)?.photos.length||0)>0).length;
    count.textContent = query || activeGroup !== 'all' ? `${visible.length} de 25 finalistas · ${photosReady} con fotos` : `25 finalistas · ${photosReady} galerías disponibles`;
    empty.hidden = visible.length > 0;
  }

  function renderPhotos(item) {
    const record = records.get(item) || {photos:[]};
    dialogTitle.textContent = item.name;
    dialogKicker.textContent = `Finalista · Grupo ${item.group} · ${record.photos.length} ${record.photos.length===1?'foto':'fotos'}`;
    dialogGallery.replaceChildren();
    record.photos.forEach((url,index)=>{
      const link = document.createElement('a'); link.href = url; link.target='_blank'; link.rel='noopener noreferrer'; link.className='cf-dialog-photo';
      const image = document.createElement('img'); image.src = window.FeriaPhotos ? window.FeriaPhotos.thumb(url) : url; image.alt = `Foto ${index+1} de la propuesta de ${item.name}`; image.loading='lazy'; image.decoding='async';
      link.append(image); dialogGallery.append(link);
    });
    if (typeof dialog.showModal === 'function') dialog.showModal();
  }
  section.querySelector('.cf-filters').addEventListener('click',event=>{
    const button = event.target.closest('[data-group]'); if (!button) return;
    activeGroup = button.dataset.group;
    section.querySelectorAll('.cf-filter').forEach(filter=>{const selected=filter===button;filter.classList.toggle('is-active',selected);filter.setAttribute('aria-pressed',String(selected));});
    render();
  });
  search.addEventListener('input',render);
  grid.addEventListener('click',event=>{const button=event.target.closest('[data-finalist]');if(!button)return;const item=finalists.find(value=>value.name===button.dataset.finalist);if(item)renderPhotos(item);});
  section.querySelector('.cf-close').addEventListener('click',()=>dialog.close());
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

