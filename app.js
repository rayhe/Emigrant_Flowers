let DATA = [];
let FLOWERS = [];
let activeZone = 'all';
let activeConf = 'all';
let activeQuery = '';
const BATCH_SIZE = 40;
let visibleCount = BATCH_SIZE;

const ZONE_LABEL = { Z1: 'Z1 · Montane forest', Z2: 'Z2 · Subalpine', Z3: 'Z3 · Alpine' };

// Collapse "High (genus)" etc. into a 5-step confidence tier for badges/filtering.
function confTier(conf) {
  if (!conf) return 'Medium';
  if (conf.startsWith('High')) return 'High';
  if (conf.startsWith('Medium-High')) return 'Medium-High';
  if (conf.startsWith('Medium')) return 'Medium';
  if (conf.startsWith('Low-Medium')) return 'Low-Medium';
  if (conf.startsWith('Low')) return 'Low';
  return 'Medium';
}
const CONF_ORDER = ['High', 'Medium-High', 'Medium', 'Low-Medium', 'Low'];

// Best-effort clean scientific name for an external search link:
// take the first name before " or "/" (probable)"/parentheses, keep binomial.
function cleanSciName(sci) {
  if (!sci) return '';
  return sci.split(/ or | \(| \/ /)[0].replace(/\bcf\.\s*/g, '').trim();
}
function learnMoreUrl(d) {
  const q = encodeURIComponent(cleanSciName(d.scientific) || d.common);
  return `https://www.inaturalist.org/taxa/search?q=${q}`;
}

fetch('data.json')
  .then(r => r.json())
  .then(data => {
    DATA = data;
    FLOWERS = data.filter(d => d.is_flower);
    initStats();
    renderGallery();
    initMap();
    initControls();
  });

function initStats() {
  const families = new Set(FLOWERS.map(d => d.family)).size;
  const taxa = new Set(FLOWERS.map(d => d.scientific)).size;
  document.getElementById('stat-row').innerHTML = `
    <div class="stat"><span class="num">${FLOWERS.length}</span><span class="label">Photos</span></div>
    <div class="stat"><span class="num">${taxa}</span><span class="label">Species / taxa</span></div>
    <div class="stat"><span class="num">${families}</span><span class="label">Families</span></div>
    <div class="stat"><span class="num">3,400</span><span class="label">Ft of climbing</span></div>
  `;
  document.getElementById('about-count').textContent = `${DATA.length} (${FLOWERS.length} flowers/plants)`;
  document.getElementById('about-taxa').textContent = taxa;
}

function matchesFilters(d) {
  if (activeZone !== 'all' && d.zone !== activeZone) return false;
  if (activeConf !== 'all' && confTier(d.confidence) !== activeConf) return false;
  if (activeQuery) {
    const hay = `${d.common} ${d.scientific} ${d.family} ${d.notes}`.toLowerCase();
    if (!hay.includes(activeQuery)) return false;
  }
  return true;
}

function renderGallery() {
  const list = FLOWERS.filter(matchesFilters);
  const grid = document.getElementById('masonry');
  const showing = list.slice(0, visibleCount);
  document.getElementById('result-count').textContent =
    `Showing ${showing.length} of ${list.length} photos`;

  grid.innerHTML = showing.map(d => {
    const tier = confTier(d.confidence);
    return `
    <div class="tile" data-photo="${d.photo}">
      <span class="tile-zone-dot ${d.zone}"></span>
      <img src="images/thumb/${d.photo}.jpg" loading="lazy" alt="${d.common}">
      <span class="conf-pill conf-${tier.replace(/\s/g,'')}">${tier}</span>
      <div class="tile-caption">
        <span class="common">${d.common}</span>
        <span class="sci">${d.scientific}</span>
      </div>
    </div>
  `;
  }).join('');

  // Load-more button
  let btn = document.getElementById('load-more-btn');
  if (showing.length < list.length) {
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'load-more-btn';
      btn.className = 'chip';
      btn.style.cssText = 'display:block;margin:1.5rem auto;padding:0.7rem 2rem;font-size:0.95rem;min-height:44px;';
      btn.addEventListener('click', () => {
        visibleCount += BATCH_SIZE;
        renderGallery();
      });
      grid.parentNode.appendChild(btn);
    }
    btn.textContent = `Load more (${list.length - showing.length} remaining)`;
    btn.style.display = 'block';
  } else if (btn) {
    btn.style.display = 'none';
  }

  grid.querySelectorAll('.tile').forEach(tile => {
    tile.addEventListener('click', () => openModal(tile.dataset.photo));
  });
}

function initControls() {
  document.getElementById('search-box').addEventListener('input', (e) => {
    activeQuery = e.target.value.trim().toLowerCase();
    visibleCount = BATCH_SIZE;
    renderGallery();
  });
  document.querySelectorAll('#zone-filters .chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('#zone-filters .chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeZone = chip.dataset.zone;
      visibleCount = BATCH_SIZE;
      renderGallery();
    });
  });
  document.querySelectorAll('#conf-filters .chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('#conf-filters .chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeConf = chip.dataset.conf;
      visibleCount = BATCH_SIZE;
      renderGallery();
    });
  });
}

function openModal(photoId) {
  const d = FLOWERS.find(x => x.photo === photoId);
  if (!d) return;
  document.getElementById('modal-img').src = `images/full/${d.photo}.jpg`;
  document.getElementById('modal-img').alt = d.common;
  document.getElementById('modal-common').textContent = d.common;
  document.getElementById('modal-sci').textContent = d.scientific;
  const zoneBadge = document.getElementById('modal-zone');
  zoneBadge.textContent = ZONE_LABEL[d.zone] || '';
  zoneBadge.className = 'zone-badge ' + d.zone;
  document.getElementById('modal-family').textContent = d.family;
  document.getElementById('modal-elev').textContent = d.elev_ft ? `${d.elev_ft.toLocaleString()} ft elevation` : '';
  document.getElementById('modal-notes').textContent = d.notes || '';
  document.getElementById('modal-coords').textContent = `${d.photo} · ${d.lat?.toFixed(5)}, ${d.lon?.toFixed(5)}`;

  const tier = confTier(d.confidence);
  const confBadge = document.getElementById('modal-confidence');
  confBadge.textContent = `${d.confidence} confidence`;
  confBadge.className = 'conf-badge conf-' + tier.replace(/\s/g, '');

  const learnLink = document.getElementById('modal-learn-more');
  learnLink.href = learnMoreUrl(d);
  document.getElementById('modal-overlay').classList.add('open');
  document.getElementById('modal-overlay').setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  document.getElementById('modal-overlay').setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('modal-overlay').addEventListener('click', (e) => {
  if (e.target.id === 'modal-overlay') closeModal();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

function initMap() {
  const map = L.map('leaflet-map', { scrollWheelZoom: false });
  L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
    attribution: 'Map data: &copy; OpenStreetMap contributors, SRTM | Map style: &copy; OpenTopoMap (CC-BY-SA)',
    maxZoom: 17
  }).addTo(map);

  const zoneColor = { Z1: '#4c8a5a', Z2: '#3d7fa6', Z3: '#c07a2e' };
  const bounds = [];

  FLOWERS.forEach(d => {
    if (d.lat == null || d.lon == null) return;
    const marker = L.circleMarker([d.lat, d.lon], {
      radius: 7,
      color: '#fff',
      weight: 1.5,
      fillColor: zoneColor[d.zone] || '#888',
      fillOpacity: 0.9
    }).addTo(map);
    bounds.push([d.lat, d.lon]);

    const tier = confTier(d.confidence);
    marker.bindPopup(`
      <img src="images/thumb/${d.photo}.jpg" alt="${d.common}" data-photo="${d.photo}">
      <span class="popup-common">${d.common}</span>
      <span class="popup-sci">${d.scientific}</span><br>
      <small>${d.elev_ft ? d.elev_ft.toLocaleString() + ' ft' : ''} &middot;
      <span class="popup-conf conf-${tier.replace(/\s/g,'')}">${tier} confidence</span></small>
    `);
    marker.on('popupopen', () => {
      const img = document.querySelector(`.leaflet-popup-content img[data-photo="${d.photo}"]`);
      if (img) img.addEventListener('click', () => openModal(d.photo));
    });
  });

  if (bounds.length) map.fitBounds(bounds, { padding: [30, 30] });
  map.on('focus', () => map.scrollWheelZoom.enable());
  map.on('blur', () => map.scrollWheelZoom.disable());
}
