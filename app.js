// N2TheStorm JSA App - Enhanced
// Client-side only — data stored in localStorage

const STORAGE_KEY = 'n2thestorm_jsas';
const LOTO_KEY = 'n2thestorm_loto';
const JOURNEY_KEY = 'n2thestorm_journey';
const MAINT_KEY = 'n2thestorm_maintenance';
let maintParts = [];
let maintPhotos = []; // array of data URLs
let currentMaintId = null;
let maintTechSigPad = null;
let maintCustSigPad = null;

// Hazard library with default risk and controls
const HAZARDS = [
  { id: 'lifting', name: 'Lifting & Manual Material Handling', defaultRisk: 'High', hazards: 'Back strain, spinal disc compression, shoulder/muscle tears from heavy, awkward, or repetitive lifting.', controls: 'Use mechanical lifting aids (cranes, hoists, forklifts, rigging) whenever loads exceed 50 lbs. Keep loads close to the body, lift with the legs, and use multi-person team lifts for long or awkward items.' },
  { id: 'fall', name: 'Fall Potential (Work at Height & Slip/Trip/Fall)', defaultRisk: 'High', hazards: 'Catastrophic falls from elevated platforms, ladders, or scaffold decks; slipping on oil/slick surfaces; tripping over hoses, cables, and debris.', controls: '100% tie-off using a full-body harness and shock-absorbing lanyard when working above 6 feet. Inspect 3-point contact on ladders. Keep walkways clear of tools, cables, and fluid spills.' },
  { id: 'electrical', name: 'Electrical Shock & Arc Flash', defaultRisk: 'High', hazards: 'Contact with energized circuits, capacitive discharge, improper grounding, static electricity, or arc flash/blast.', controls: 'Apply Lockout/Tagout (LOTO) and perform zero-energy verification (Test-Before-Touch) using a calibrated meter. Use voltage-rated insulated hand tools, NFPA 70E rated Arc Flash PPE, GFCI protection on temporary power, and proper earth grounding/bonding.' },
  { id: 'chemical', name: 'Skin Irritants & Chemical Exposure', defaultRisk: 'Medium', hazards: 'Chemical burns, contact dermatitis, systemic toxicity, or absorption through the skin from acids, biocides, solvents, or petroleum products.', controls: 'Review the Safety Data Sheet (SDS) before handling. Wear chemical-resistant gloves (nitrile, neoprene, or butyl), face shields, aprons, or Tyvek suits. Stage operating safety showers and eyewash stations within 10 seconds of the work area.' },
  { id: 'confined', name: 'Confined Spaces', defaultRisk: 'High', hazards: 'Oxygen-deficient or oxygen-enriched atmospheres, toxic gas accumulation (H2S, CO), flammable vapor concentration, or physical engulfment inside tanks, vessels, or pits.', controls: 'Issue a Confined Space Entry Permit. Conduct continuous atmospheric gas monitoring at top, middle, and bottom levels. Establish forced-air mechanical ventilation and assign a dedicated, trained Confined Space Attendant outside the portal.' },
  { id: 'overhead', name: 'Elevated Loads & Overhead Work', defaultRisk: 'High', hazards: 'Rigging failure, dropped objects, or shifting loads striking personnel working beneath elevated equipment or crane booms.', controls: 'Establish clear Red Zone barricades and drop-zone signage beneath overhead work. Never position any part of the body under a suspended load. Use taglines to guide loads from a safe distance. Inspect all slings, shackles, and rigging before use.' },
  { id: 'sse', name: 'Short Service Employees (SSE)', defaultRisk: 'Medium', hazards: 'Lack of site-specific familiarity, unfamiliarity with emergency procedures, unrecognized hazards, or reluctance to ask questions due to inexperience (< 6 months on site/role).', controls: 'Visually identify SSE personnel (e.g., green hard hat or SSE sticker). Assign an experienced mentor to work alongside the SSE directly. Conduct a pre-job safety brief ensuring the SSE understands their specific role, Stop Work Authority (SWA), and evacuation routes.' },
  { id: 'energy', name: 'Potential Release of Energy (Stored Energy / Line Breaking)', defaultRisk: 'High', hazards: 'Sudden release of hydraulic, pneumatic, mechanical spring tension, chemical pressure, or thermal energy during equipment teardown.', controls: 'Apply LOTO to energy isolation points. Bleed down trapped line pressure, vent trapped gases to zero PSI, block/pin mechanical components, and verify zero energy before cracking flanges or opening lines.' },
  { id: 'fire', name: 'Fire & Explosion Potential', defaultRisk: 'High', hazards: 'Ignition of flammable vapors, gases, or combustible dust by hot work, non-rated electrical equipment, static discharge, or internal combustion engines.', controls: 'Issue a Hot Work Permit. Conduct continuous LEL gas monitoring. Maintain a 35-foot fire-safe radius cleared of combustibles with a dedicated Fire Watch present during and 30 minutes post-work. Use explosion-proof/intrinsically safe tools and establish ground/bond connections on fluid lines.' },
  { id: 'noise', name: 'High Noise Levels', defaultRisk: 'Medium', hazards: 'Noise-induced hearing loss (NIHL), tinnitus, or inability to hear critical safety alarms and verbal communications near high-horsepower machinery.', controls: 'Enforce single hearing protection (earplugs or earmuffs) above 85 dBA. Require double hearing protection (earplugs PLUS earmuffs) in high-noise zones exceeding 100 dBA. Use visual signaling or radio headsets.' },
  { id: 'pinch', name: 'Pinch, Crush, or Striking Hazards', defaultRisk: 'High', hazards: 'Hands, arms, or body getting caught in moving gears, rotating shafts, closing valves, heavy iron connections, or maneuvering machinery.', controls: 'Keep all factory guards, interlocks, and covers in place. Maintain a "Hands-Off" policy using push-sticks, taglines, or placement tools when handling iron, pipe, or rigging. Identify pinch points during pre-job walk-throughs.' },
  { id: 'sharp', name: 'Sharp Edges or Hot/Cold Surfaces', defaultRisk: 'Medium', hazards: 'Lacerations from sheet metal/cables/wire rope; severe thermal burns or frostbite from hot exhaust lines, steam lines, or cryogenic liquid/refrigerant lines.', controls: 'Wear cut-resistant gloves (ANSI Level A4 or higher) when handling wire rope or sheet metal. Install insulation covers or physical guards over hot exhaust manifolds and pipes. Wear thermal-insulated work gloves when handling extreme temperature components.' },
  { id: 'human', name: 'Participant Hazards (Human Factors / Ergonomics)', defaultRisk: 'Medium', hazards: 'Fatigue, heat stress, hypothermia, distraction, complacency, dehydration, or rushing, leading to impaired judgment and elevated error rates.', controls: 'Mandate work-rest rotations and enforce maximum shift-length guidelines. Provide climate-controlled break areas, hydration stations (water/electrolytes), and cold-weather gear. Empower all team members with Stop Work Authority (SWA) if fatigue or distraction is observed.' },
  { id: 'gen-gas', name: 'Hazardous Gas Leakage (Generator)', defaultRisk: 'High', hazards: 'Residual or leaking natural gas accumulating in the generator enclosure during maintenance, creating a fire or explosion hazard.', controls: 'Perform multi-gas monitor bump check and continuously monitor for LEL. Isolate and lock out main fuel supply valve. Depressurize and vent trapped natural gas to a safe outdoor area before servicing.' },
  { id: 'gen-crank', name: 'Accidental Engine Crank & High-Voltage Backfeed', defaultRisk: 'High', hazards: 'Generator automatically starting via remote signal during mechanical service, or voltage backfeeding.', controls: 'Switch engine controller to OFF/MANUAL and engage E-Stop. Disconnect negative battery cable. Apply LOTO to main output breaker and fuel shutoff. Verify zero voltage and zero fuel pressure.' },
  { id: 'gen-thermal', name: 'Thermal Burns & Pressurized Hot Coolant', defaultRisk: 'High', hazards: 'Contact with hot exhaust manifolds, turbochargers, or scalding coolant under pressure.', controls: 'Allow engine to cool below 120°F before loosening caps. Wear thermal-resistant gloves, safety glasses, and face shield. Use pressure relief tool or slowly release residual pressure.' },
  { id: 'gen-oil', name: 'High-Pressure Oil / Fuel Injection & Fluid Spills', defaultRisk: 'High', hazards: 'High-pressure lines spraying fluids onto hot surfaces or causing skin injection injuries; environmental contamination.', controls: 'Wrap fittings with shop rags when cracking connections. Position containment basins under drains. Keep oil-spill kit staged adjacent to the generator.' },
  { id: 'gen-entangle', name: 'Mechanical Entanglement with Rotating Parts', defaultRisk: 'High', hazards: 'Hands, loose clothing, or hair getting caught in belts, fans, or driveshafts.', controls: 'Verify all guards and covers are reinstalled before clearing LOTO. Tuck in clothing, remove jewelry, secure hair. Maintain safe distance from rotating assemblies during live checks.' }
];

let currentJsaId = null;
let selectedHazards = []; // array of hazard objects with residual risk
let participants = [];
let trailerItems = [];

// DOM refs
const listView = document.getElementById('listView');
const formView = document.getElementById('formView');
const previewView = document.getElementById('previewView');
const lotoView = document.getElementById('lotoView');
const journeyView = document.getElementById('journeyView');
const feedbackView = document.getElementById('feedbackView');
const maintenanceView = document.getElementById('maintenanceView');
const jsaList = document.getElementById('jsaList');
const form = document.getElementById('jsaForm');

let signaturePad = null;

document.addEventListener('DOMContentLoaded', () => {
  setDefaultDates();
  seedDefaultEquipment();
  seedAssetTracker();
  renderHazardCheckboxes();
  renderList();
  renderLotoList();
  renderJourneyList();
  renderSavedTrailers();
  renderSavedLoadItems();
  renderMaintEquipmentSelect();
  setupEventListeners();
  initSignaturePad();
  initLotoSignaturePad();
  registerServiceWorker();
  addParticipant();
  requestLocation(); // auto-request on load
});

function setDefaultDates() {
  const today = new Date().toISOString().split('T')[0];
  const jobDate = document.getElementById('jobDate');
  const signDate = document.getElementById('signDate');
  if (jobDate) jobDate.value = today;
  if (signDate) signDate.value = today;
}

function setupEventListeners() {
  document.getElementById('newJsaBtn').onclick = startNew;
  document.getElementById('startNewBtn').onclick = startNew;
  document.getElementById('savedBtn').onclick = () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelector('[data-view="list"]').classList.add('active');
    showView('list');
    renderList();
  };
  document.getElementById('saveDraftBtn').onclick = saveDraft;
  document.getElementById('previewBtn').onclick = showPreview;
  document.getElementById('printBtn').onclick = () => window.print();
  document.getElementById('backToFormBtn').onclick = () => showView('form');
  document.getElementById('forceUpdateBtn').onclick = forceUpdate;
  form.onsubmit = (e) => { e.preventDefault(); completeAndExport(); };

  // Feedback form
  document.getElementById('feedbackForm').onsubmit = (e) => {
    e.preventDefault();
    sendFeedback();
  };
  document.getElementById('feedbackAgainBtn').onclick = () => {
    document.getElementById('feedbackForm').classList.remove('hidden');
    document.getElementById('feedbackThanks').classList.add('hidden');
    document.getElementById('feedbackForm').reset();
  };

  document.getElementById('addParticipantBtn').onclick = () => addParticipant();
  document.getElementById('saveLotoBtn').onclick = saveLoto;
  document.getElementById('saveJourneyBtn').onclick = saveJourney;
  document.getElementById('addTrailerItemBtn').onclick = addTrailerItem;
  document.getElementById('addSavedLoadItemBtn').onclick = addSavedLoadItem;
  document.getElementById('manageTrailersBtn').onclick = showManageTrailers;
  document.getElementById('savedTrailerSelect').onchange = loadSavedTrailer;
  document.getElementById('departGpsBtn').onclick = () => fillGps('journeyDepart');
  document.getElementById('destGpsBtn').onclick = () => fillGps('journeyDest');
  document.getElementById('departMapsBtn').onclick = () => openMaps('journeyDepart');
  document.getElementById('destMapsBtn').onclick = () => openMaps('journeyDest');
  document.getElementById('getDirectionsBtn').onclick = openDirections;

  // Auto-load route when both fields have content
  ['journeyDepart', 'journeyDest'].forEach(id => {
    document.getElementById(id).addEventListener('blur', tryAutoRoute);
    document.getElementById(id).addEventListener('change', tryAutoRoute);
  });

  document.getElementById('saveMaintBtn').onclick = saveMaintenance;
  document.getElementById('sendJsaPdfBtn').onclick = sendJsaPdf;
  document.getElementById('sendLotoPdfBtn').onclick = sendLotoPdf;
  document.getElementById('sendJourneyPdfBtn').onclick = sendJourneyPdf;
  document.getElementById('sendMaintBtn').onclick = sendMaintenancePdf;
  ['maintTech', 'maintUnit', 'maintSite'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', () => el.classList.remove('required-missing'));
  });
  document.getElementById('newMaintBtn').onclick = clearMaintenanceForm;
  document.getElementById('maintEquipmentSelect').onchange = fillFromEquipment;
  renderMaintEquipmentSelect();
  document.getElementById('maintGpsBtn').onclick = () => fillGps('maintGps');
  document.getElementById('maintChargeBack').onchange = () => {
    document.getElementById('maintChargeBackFields').classList.toggle('hidden', !document.getElementById('maintChargeBack').checked);
  };
  document.getElementById('addPartBtn').onclick = addMaintPart;
  document.getElementById('addPhotoBtn').onclick = () => document.getElementById('maintPhotoInput').click();
  document.getElementById('maintPhotoInput').onchange = handleMaintPhotos;
  document.getElementById('clearTechSigBtn').onclick = () => clearCanvas('maintTechSig');
  document.getElementById('clearCustSigBtn').onclick = () => clearCanvas('maintCustSig');
  document.getElementById('maintFollowUp').onchange = () => {
    document.getElementById('maintFollowUpFields').classList.toggle('hidden', !document.getElementById('maintFollowUp').checked);
  };
  document.getElementById('maintNextHours').addEventListener('input', checkNextService);
  document.getElementById('emailUpcomingBtn').onclick = emailUpcomingServices;
  checkUpcomingServices();
  initMaintSignatures();
  document.querySelectorAll('input[name="maintOperable"]').forEach(r => {
    r.onchange = () => {
      document.getElementById('maintNotOperableFields').classList.toggle('hidden', r.value !== 'no' || !r.checked);
    };
  });
  document.getElementById('equipmentModal').onclick = (e) => {
    if (e.target.id === 'equipmentModal') closeEquipmentModal();
  };
  document.getElementById('closeModalBtn').onclick = closeEquipmentModal;
  const assetSearch = document.getElementById('assetSearch');
  if (assetSearch) assetSearch.oninput = () => renderAssetTrackerLibrary(assetSearch.value);
  const loadSearch = document.getElementById('loadItemSearch');
  if (loadSearch) loadSearch.oninput = () => renderSavedLoadItems(loadSearch.value);
  const trailerSearch = document.getElementById('trailerSearch');
  if (trailerSearch) trailerSearch.oninput = () => renderSavedTrailers(trailerSearch.value);
  const bulkBtn = document.getElementById('saveBulkIdsBtn');
  if (bulkBtn) bulkBtn.onclick = saveBulkIds;
  renderEquipmentLibrary();
  document.getElementById('clearSignatureBtn').onclick = clearSignature;
  document.getElementById('clearLotoSignatureBtn').onclick = clearLotoSignature;

  // Nav
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      showView(btn.dataset.view);
    };
  });
}

function showView(view) {
  [listView, formView, previewView, lotoView, journeyView, feedbackView, equipmentView, maintenanceView].forEach(v => v && v.classList.add('hidden'));
  if (view === 'list') listView.classList.remove('hidden');
  if (view === 'form') formView.classList.remove('hidden');
  if (view === 'preview') previewView.classList.remove('hidden');
  if (view === 'loto') lotoView.classList.remove('hidden');
  if (view === 'journey') journeyView.classList.remove('hidden');
  if (view === 'feedback') feedbackView.classList.remove('hidden');
  if (view === 'equipment') { equipmentView.classList.remove('hidden'); renderEquipmentLibrary(); renderAssetTrackerLibrary(); renderBulkEdit(); }
  if (view === 'maintenance') { maintenanceView.classList.remove('hidden'); renderMaintList(); checkUpcomingServices(); }
  window.scrollTo(0, 0);
}

function startNew() {
  currentJsaId = null;
  form.reset();
  setDefaultDates();
  selectedHazards = [];
  participants = [];
  participantsContainer.innerHTML = '';
  addParticipant();
  document.getElementById('selectedHazardsContainer').innerHTML = '';
  document.querySelectorAll('#hazardCheckboxes input').forEach(cb => cb.checked = false);
  showView('form');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.querySelector('[data-view="form"]').classList.add('active');
}

function renderHazardCheckboxes() {
  const container = document.getElementById('hazardCheckboxes');
  container.innerHTML = HAZARDS.map(h => `
    <label class="hazard-item">
      <input type="checkbox" value="${h.id}" onchange="toggleHazard('${h.id}')">
      ${h.name}
    </label>
  `).join('');
}

function toggleHazard(id) {
  const haz = HAZARDS.find(h => h.id === id);
  const checked = document.querySelector(`#hazardCheckboxes input[value="${id}"]`).checked;
  if (checked) {
    if (!selectedHazards.find(s => s.id === id)) {
      selectedHazards.push({ ...haz, residualRisk: 'Low' });
    }
  } else {
    selectedHazards = selectedHazards.filter(s => s.id !== id);
  }
  renderSelectedHazards();
}

function renderSelectedHazards() {
  const container = document.getElementById('selectedHazardsContainer');
  container.innerHTML = selectedHazards.map((h, i) => `
    <div class="hazard-card">
      <h4>${h.name} <span class="risk-badge risk-${h.defaultRisk.toLowerCase()}">Initial: ${h.defaultRisk}</span></h4>
      <p><strong>Hazards:</strong> ${h.hazards}</p>
      <p><strong>Controls:</strong> ${h.controls}</p>
      <div class="field">
        <label>Residual Risk After Controls</label>
        <div class="risk-badge risk-low" style="display:inline-block; padding:0.4rem 0.8rem;">Low</div>
      </div>
    </div>
  `).join('');
}

function updateResidual(id, risk) {
  const h = selectedHazards.find(s => s.id === id);
  if (h) h.residualRisk = risk;
}

function addParticipant(name = '', role = '', signature = '') {
  const id = Date.now() + Math.random();
  participants.push({ id, name, role, signature });
  const div = document.createElement('div');
  div.className = 'participant-row';
  div.style.marginBottom = '1rem';
  div.innerHTML = `
    <div class="field-row">
      <input type="text" placeholder="Name" value="${escapeHtml(name)}" data-id="${id}" data-field="name">
      <input type="text" placeholder="Role / Company" value="${escapeHtml(role)}" data-id="${id}" data-field="role">
      <button type="button" class="btn small secondary" onclick="removeParticipant('${id}')">✕</button>
    </div>
    <div class="field" style="margin-top:0.4rem;">
      <label style="font-size:0.85rem;">Signature</label>
      <canvas id="sig-${id}" width="350" height="100" class="signature-canvas" style="width:100%; max-width:350px;"></canvas>
      <button type="button" class="btn small secondary" onclick="clearParticipantSig('${id}')">Clear Signature</button>
    </div>
  `;
  document.getElementById('participantsContainer').appendChild(div);
  div.querySelectorAll('input').forEach(inp => {
    inp.addEventListener('input', updateParticipants);
  });
  initCanvasSignature(`sig-${id}`);
  if (signature) {
    const canvas = document.getElementById(`sig-${id}`);
    const img = new Image();
    img.onload = () => canvas.getContext('2d').drawImage(img, 0, 0);
    img.src = signature;
  }
}

function updateParticipants() {
  participants = Array.from(document.querySelectorAll('.participant-row')).map(row => {
    const nameInp = row.querySelector('[data-field="name"]');
    const id = nameInp.dataset.id;
    const canvas = document.getElementById(`sig-${id}`);
    return {
      id,
      name: nameInp.value,
      role: row.querySelector('[data-field="role"]').value,
      signature: canvas ? canvas.toDataURL('image/png') : ''
    };
  }).filter(p => p.name.trim());
}

function removeParticipant(id) {
  document.querySelector(`.participant-row input[data-id="${id}"]`).closest('.participant-row').remove();
  updateParticipants();
}

function clearParticipantSig(id) {
  const canvas = document.getElementById(`sig-${id}`);
  if (canvas) canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
  updateParticipants();
}

function initSignaturePad() {
  const canvas = document.getElementById('signatureCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let drawing = false;

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches ? e.touches[0] : e;
    return {
      x: (touch.clientX - rect.left) * (canvas.width / rect.width),
      y: (touch.clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  function start(e) { drawing = true; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); e.preventDefault(); }
  function move(e) {
    if (!drawing) return;
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.stroke();
    e.preventDefault();
  }
  function end() { drawing = false; }

  canvas.addEventListener('mousedown', start);
  canvas.addEventListener('mousemove', move);
  canvas.addEventListener('mouseup', end);
  canvas.addEventListener('mouseleave', end);
  canvas.addEventListener('touchstart', start, { passive: false });
  canvas.addEventListener('touchmove', move, { passive: false });
  canvas.addEventListener('touchend', end);
  signaturePad = { canvas, ctx };
}

function initLotoSignaturePad() {
  const canvas = document.getElementById('lotoSignatureCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let drawing = false;
  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches ? e.touches[0] : e;
    return { x: (touch.clientX - rect.left) * (canvas.width / rect.width), y: (touch.clientY - rect.top) * (canvas.height / rect.height) };
  }
  function start(e) { drawing = true; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); e.preventDefault(); }
  function move(e) { if (!drawing) return; const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke(); e.preventDefault(); }
  function end() { drawing = false; }
  canvas.addEventListener('mousedown', start);
  canvas.addEventListener('mousemove', move);
  canvas.addEventListener('mouseup', end);
  canvas.addEventListener('touchstart', start, { passive: false });
  canvas.addEventListener('touchmove', move, { passive: false });
  canvas.addEventListener('touchend', end);
  window.lotoSignaturePad = { canvas, ctx };
}

function clearLotoSignature() {
  if (window.lotoSignaturePad) window.lotoSignaturePad.ctx.clearRect(0, 0, window.lotoSignaturePad.canvas.width, window.lotoSignaturePad.canvas.height);
}

function getLotoSignature() {
  return window.lotoSignaturePad ? window.lotoSignaturePad.canvas.toDataURL('image/png') : '';
}

function clearSignature() {
  if (!signaturePad) return;
  signaturePad.ctx.clearRect(0, 0, signaturePad.canvas.width, signaturePad.canvas.height);
}

function getSignatureData() {
  if (!signaturePad) return '';
  return signaturePad.canvas.toDataURL('image/png');
}

function requestLocation() {
  const status = document.getElementById('locationStatus');
  if (!navigator.geolocation) {
    status.textContent = 'Geolocation is not supported by this device.';
    return;
  }
  status.textContent = 'Requesting location...';
  navigator.geolocation.getCurrentPosition(
    pos => {
      const lat = pos.coords.latitude.toFixed(6);
      const lon = pos.coords.longitude.toFixed(6);
      document.getElementById('latitude').value = lat;
      document.getElementById('longitude').value = lon;
      status.textContent = 'Location captured.';
      loadNearbyHospitals(lat, lon);
    },
    err => {
      status.textContent = 'Location is required. Please allow location access and reload the page.';
      alert('Location access is required to complete a JSA. Please enable location services and refresh.');
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
  );
}

async function loadNearbyHospitals(lat, lon) {
  const select = document.getElementById('nearestHospital');
  select.innerHTML = '<option value="">Loading hospitals...</option>';
  try {
    // Query nodes, ways, and relations for better coverage
    const query = `
      [out:json][timeout:25];
      (
        node["amenity"="hospital"](around:80467,${lat},${lon});
        way["amenity"="hospital"](around:80467,${lat},${lon});
        relation["amenity"="hospital"](around:80467,${lat},${lon});
      );
      out center;
    `;
    const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Overpass error');
    const data = await res.json();

    const hospitals = (data.elements || [])
      .map(e => {
        const name = e.tags && e.tags.name;
        if (!name) return null;
        const elat = e.lat || (e.center && e.center.lat);
        const elon = e.lon || (e.center && e.center.lon);
        let dist = 999999;
        if (elat && elon) {
          dist = Math.sqrt(Math.pow(elat - lat, 2) + Math.pow(elon - lon, 2));
        }
        return { name, dist };
      })
      .filter(Boolean)
      .filter((h, i, arr) => arr.findIndex(x => x.name === h.name) === i)
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 25);

    let options = '<option value="">Select nearest hospital...</option>';
    options += hospitals.map(h => `<option value="${escapeHtml(h.name)}">${escapeHtml(h.name)}</option>`).join('');
    options += '<option value="__manual__">— Enter hospital manually —</option>';
    select.innerHTML = options;

    if (!hospitals.length) {
      select.innerHTML = '<option value="">No hospitals found — use manual entry</option><option value="__manual__">— Enter hospital manually —</option>';
    }

    // Handle manual entry
    select.onchange = () => {
      const manualInput = document.getElementById('manualHospital');
      if (select.value === '__manual__') {
        if (!manualInput) {
          const input = document.createElement('input');
          input.type = 'text';
          input.id = 'manualHospital';
          input.placeholder = 'Type hospital name';
          input.className = 'field';
          input.style.marginTop = '0.5rem';
          select.parentNode.appendChild(input);
        } else {
          manualInput.style.display = 'block';
        }
      } else if (manualInput) {
        manualInput.style.display = 'none';
      }
    };
  } catch (e) {
    select.innerHTML = '<option value="">Could not load hospitals</option><option value="__manual__">— Enter hospital manually —</option>';
  }
}

function getFormData() {
  updateParticipants();
  const ppeChecked = Array.from(document.querySelectorAll('#ppeGrid input:checked')).map(el => el.value);
  const otherPpe = document.getElementById('otherPpe').value.trim();
  if (otherPpe) ppeChecked.push(otherPpe);

  return {
    id: currentJsaId || Date.now().toString(),
    jobName: document.getElementById('jobName').value.trim(),
    location: document.getElementById('location').value.trim(),
    jobDate: document.getElementById('jobDate').value,
    preparedBy: document.getElementById('preparedBy').value.trim(),
    supervisor: document.getElementById('supervisor').value.trim(),
    latitude: document.getElementById('latitude').value,
    longitude: document.getElementById('longitude').value,
    nearestHospital: (() => {
      const sel = document.getElementById('nearestHospital').value;
      if (sel === '__manual__') {
        const manual = document.getElementById('manualHospital');
        return manual ? manual.value.trim() : '';
      }
      return sel;
    })(),
    participants: [...participants],
    ppe: ppeChecked,
    hazards: selectedHazards.map(h => ({ id: h.id, name: h.name, residualRisk: h.residualRisk })),
    notes: document.getElementById('notes').value.trim(),
    signature: getSignatureData(),
    signDate: document.getElementById('signDate').value,
    createdAt: new Date().toISOString(),
    status: 'draft'
  };
}

function saveDraft() {
  const data = getFormData();
  if (!data.jobName) { alert('Please enter a Job / Task Name before saving.'); return; }
  const all = getAllJsas();
  const idx = all.findIndex(j => j.id === data.id);
  if (idx >= 0) all[idx] = data; else all.unshift(data);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  currentJsaId = data.id;
  alert('Draft saved!');
  renderList();
}

function completeAndExport() {
  const data = getFormData();
  if (!data.jobName || !data.preparedBy) {
    alert('Please complete Job Name and Prepared By.');
    return;
  }
  data.status = 'Complete';
  const all = getAllJsas();
  const idx = all.findIndex(j => j.id === data.id);
  if (idx >= 0) all[idx] = data; else all.unshift(data);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  currentJsaId = data.id;
  renderList();          // <-- refresh the list so completed JSAs appear
  showPreview();
}

function showPreview() {
  const data = getFormData();
  if (!data.jobName) { alert('Please enter a Job / Task Name.'); return; }
  renderReport(data);
  showView('preview');
}

function renderReport(data) {
  const ppeHtml = data.ppe.length ? data.ppe.map(p => `<span class="ppe-badge">${escapeHtml(p)}</span>`).join('') : '<em>None</em>';
  const partHtml = data.participants.length ? data.participants.map(p => `
    <div style="margin-bottom:0.75rem;">
      ${escapeHtml(p.name)} (${escapeHtml(p.role||'—')})
      ${p.signature ? `<br><img src="${p.signature}" style="max-width:200px; height:60px; border:1px solid #e2e8f0; border-radius:4px; margin-top:0.25rem;">` : ''}
    </div>
  `).join('') : '—';
  const hazHtml = data.hazards.map(h => {
    const full = HAZARDS.find(x => x.id === h.id) || {};
    return `<tr>
      <td>${escapeHtml(h.name)}</td>
      <td class="risk-${(full.defaultRisk||'').toLowerCase()}">${full.defaultRisk||'—'}</td>
      <td>${escapeHtml(full.controls||'')}</td>
      <td class="risk-${(h.residualRisk||'').toLowerCase()}">${h.residualRisk||'—'}</td>
    </tr>`;
  }).join('');

  document.getElementById('reportContent').innerHTML = `
    <div class="report-header">
      <div class="company">N2THESTORM / INTO THE STORM SERVICES</div>
      <h1>JOB SAFETY ANALYSIS</h1>
      <p>Status: <strong>${data.status || 'Draft'}</strong> • Generated ${new Date().toLocaleDateString()}</p>
    </div>
    <div class="report-meta">
      <div><strong>Job / Task</strong>${escapeHtml(data.jobName)}</div>
      <div><strong>Location</strong>${escapeHtml(data.location)||'—'}</div>
      <div><strong>Date</strong>${data.jobDate||'—'}</div>
      <div><strong>Prepared By</strong>${escapeHtml(data.preparedBy)}</div>
      <div><strong>Supervisor</strong>${escapeHtml(data.supervisor)||'—'}</div>
      <div><strong>GPS</strong>${data.latitude && data.longitude ? `${data.latitude}, ${data.longitude}` : '—'}</div>
      <div><strong>Nearest Hospital</strong>${escapeHtml(data.nearestHospital)||'—'}</div>
    </div>
    <h3>Participants</h3>
    <p>${partHtml}</p>
    <h3>PPE</h3>
    <div class="ppe-list">${ppeHtml}</div>
    <h3>Hazards & Controls</h3>
    <table class="steps-table">
      <thead><tr><th>Hazard</th><th>Initial Risk</th><th>Controls</th><th>Residual Risk</th></tr></thead>
      <tbody>${hazHtml || '<tr><td colspan="4">None selected</td></tr>'}</tbody>
    </table>
    <h3>Notes</h3>
    <p>${escapeHtml(data.notes)||'—'}</p>
    <div class="signature-block">
      <p><strong>Worker Signature:</strong></p>
      ${data.signature ? `<img src="${data.signature}" alt="Signature" style="max-width:250px; border:1px solid #e2e8f0; border-radius:6px;">` : '<em>No signature</em>'}
      <p><strong>Date Signed:</strong> ${data.signDate||'—'}</p>
    </div>
  `;
}

function getAllJsas() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
}

function renderList() {
  const jsas = getAllJsas();
  const lotos = JSON.parse(localStorage.getItem(LOTO_KEY) || '[]');
  const journeys = JSON.parse(localStorage.getItem(JOURNEY_KEY) || '[]');
  const maints = JSON.parse(localStorage.getItem(MAINT_KEY) || '[]');

  let html = '';

  if (jsas.length) {
    html += '<h3 style="margin:1rem 0 0.5rem; font-size:1rem;">JSAs</h3>';
    html += jsas.map(j => `
      <div class="jsa-card" onclick="loadJsa('${j.id}')">
        <h4>${escapeHtml(j.jobName)}</h4>
        <div class="meta">
          <span>${j.jobDate || ''}</span>
          <span class="status-badge status-${(j.status||'draft').toLowerCase()}">${j.status || 'Draft'}</span>
        </div>
      </div>
    `).join('');
  }

  if (lotos.length) {
    html += '<h3 style="margin:1rem 0 0.5rem; font-size:1rem;">LOTO Records</h3>';
    html += lotos.map(r => `
      <div class="jsa-card" onclick="loadLoto('${r.id}')">
        <strong>${escapeHtml(r.equipment||'Untitled LOTO')}</strong><br>
        <span class="meta">Applied: ${r.applied||'—'} | Removed: ${r.removed||'—'}</span>
      </div>
    `).join('');
  }

  if (journeys.length) {
    html += '<h3 style="margin:1rem 0 0.5rem; font-size:1rem;">Journey Plans</h3>';
    html += journeys.map(r => `
      <div class="jsa-card" onclick="loadJourney('${r.id}')">
        <strong>${escapeHtml(r.driver||'Untitled')} → ${escapeHtml(r.dest||'')}</strong><br>
        <span class="meta">${new Date(r.savedAt).toLocaleDateString()}</span>
      </div>
    `).join('');
  }

  if (maints.length) {
    html += '<h3 style="margin:1rem 0 0.5rem; font-size:1rem;">Maintenance Records</h3>';
    html += maints.map(r => `
      <div class="jsa-card" onclick="loadMaintenance('${r.id}')">
        <strong>${escapeHtml(r.unit || 'No Unit')} — ${escapeHtml(r.tech || '')}</strong><br>
        <span class="meta">${r.site || r.customer || ''} • ${new Date(r.savedAt).toLocaleDateString()}</span>
      </div>
    `).join('');
  }

  jsaList.innerHTML = html || '<p>No saved documents yet.</p>';
}

function loadJsa(id) {
  const all = getAllJsas();
  const j = all.find(x => x.id === id);
  if (!j) return;
  currentJsaId = id;
  document.getElementById('jobName').value = j.jobName || '';
  document.getElementById('location').value = j.location || '';
  document.getElementById('jobDate').value = j.jobDate || '';
  document.getElementById('preparedBy').value = j.preparedBy || '';
  document.getElementById('supervisor').value = j.supervisor || '';
  document.getElementById('latitude').value = j.latitude || '';
  document.getElementById('longitude').value = j.longitude || '';
  document.getElementById('nearestHospital').value = j.nearestHospital || '';
  document.getElementById('notes').value = j.notes || '';
  document.getElementById('signDate').value = j.signDate || '';
  if (j.signature && signaturePad) {
    const img = new Image();
    img.onload = () => signaturePad.ctx.drawImage(img, 0, 0);
    img.src = j.signature;
  }

  // Participants
  document.getElementById('participantsContainer').innerHTML = '';
  participants = [];
  (j.participants || []).forEach(p => addParticipant(p.name, p.role, p.signature || ''));
  if (!j.participants || !j.participants.length) addParticipant();

  // Hazards
  selectedHazards = [];
  document.querySelectorAll('#hazardCheckboxes input').forEach(cb => cb.checked = false);
  (j.hazards || []).forEach(h => {
    const full = HAZARDS.find(x => x.id === h.id);
    if (full) {
      selectedHazards.push({ ...full, residualRisk: h.residualRisk || full.defaultRisk });
      const cb = document.querySelector(`#hazardCheckboxes input[value="${h.id}"]`);
      if (cb) cb.checked = true;
    }
  });
  renderSelectedHazards();

  // PPE
  document.querySelectorAll('#ppeGrid input').forEach(cb => cb.checked = false);
  (j.ppe || []).forEach(p => {
    const cb = Array.from(document.querySelectorAll('#ppeGrid input')).find(x => x.value === p);
    if (cb) cb.checked = true;
  });

  showView('form');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.querySelector('[data-view="form"]').classList.add('active');
}

let currentLotoId = null;

// LOTO
function saveLoto() {
  const rec = {
    id: currentLotoId || Date.now().toString(),
    equipment: document.getElementById('lotoEquipment').value,
    signature: getLotoSignature(),
    applied: document.getElementById('lotoApplied').value,
    removed: document.getElementById('lotoRemoved').value,
    serials: document.getElementById('lotoSerials').value,
    handover: document.getElementById('lotoHandover').value,
    savedAt: new Date().toISOString()
  };
  const all = JSON.parse(localStorage.getItem(LOTO_KEY) || '[]');
  const idx = all.findIndex(r => r.id === rec.id);
  if (idx >= 0) all[idx] = rec; else all.unshift(rec);
  localStorage.setItem(LOTO_KEY, JSON.stringify(all));
  currentLotoId = null;
  document.getElementById('lotoForm').reset();
  clearLotoSignature();
  renderLotoList();
  alert('LOTO record saved.');
}

function renderLotoList() {
  const all = JSON.parse(localStorage.getItem(LOTO_KEY) || '[]');
  document.getElementById('lotoList').innerHTML = all.length ? '<h3>Saved LOTO Records</h3><p class="small-note">Tap a record to open and edit it. Note: records are stored on this device only.</p>' + all.map(r => `
    <div class="jsa-card" onclick="loadLoto('${r.id}')">
      <strong>${escapeHtml(r.equipment||'Untitled')}</strong><br>
      Applied: ${r.applied||'—'} | Removed: ${r.removed||'—'}<br>
      <small>${new Date(r.savedAt).toLocaleString()}</small>
    </div>
  `).join('') : '<p class="small-note">No LOTO records yet. Records are stored on this device only.</p>';
}

function loadLoto(id) {
  const all = JSON.parse(localStorage.getItem(LOTO_KEY) || '[]');
  const r = all.find(x => x.id === id);
  if (!r) return;
  currentLotoId = id;
  document.getElementById('lotoEquipment').value = r.equipment || '';
  document.getElementById('lotoApplied').value = r.applied || '';
  document.getElementById('lotoRemoved').value = r.removed || '';
  document.getElementById('lotoSerials').value = r.serials || '';
  document.getElementById('lotoHandover').value = r.handover || '';
  if (r.signature && window.lotoSignaturePad) {
    const img = new Image();
    img.onload = () => window.lotoSignaturePad.ctx.drawImage(img, 0, 0);
    img.src = r.signature;
  }
  showView('loto');
}

// Journey
function fillGps(fieldId) {
  if (!navigator.geolocation) { alert('Geolocation not available'); return; }
  navigator.geolocation.getCurrentPosition(pos => {
    document.getElementById(fieldId).value = `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`;
  }, () => alert('Could not get location'));
}

function openMaps(fieldId) {
  const val = document.getElementById(fieldId).value.trim();
  const q = val || 'current location';
  const url = `https://maps.google.com/?q=${encodeURIComponent(q)}`;
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function tryAutoRoute() {
  const from = document.getElementById('journeyDepart').value.trim();
  const to = document.getElementById('journeyDest').value.trim();
  if (!from || !to) return;
  const routeBox = document.getElementById('journeyRoute');
  routeBox.value = 'Loading route...';

  const fromCoord = parseCoord(from);
  const toCoord = parseCoord(to);

  if (fromCoord && toCoord) {
    // Use OSRM for step-by-step directions
    fetch(`https://router.project-osrm.org/route/v1/driving/${fromCoord.lon},${fromCoord.lat};${toCoord.lon},${toCoord.lat}?overview=false&steps=true`)
      .then(r => r.json())
      .then(data => {
        if (data.routes && data.routes[0] && data.routes[0].legs) {
          const steps = data.routes[0].legs[0].steps || [];
          const lines = steps.map((s, i) => {
            const dist = (s.distance / 1609.34).toFixed(1);
            const instruction = s.maneuver && s.maneuver.instruction ? s.maneuver.instruction : (s.name ? `Continue on ${s.name}` : 'Continue');
            return `${i + 1}. ${instruction} (${dist} mi)`;
          }).filter(Boolean);
          const totalDist = (data.routes[0].distance / 1609.34).toFixed(1);
          const totalMins = Math.round(data.routes[0].duration / 60);
          routeBox.value = lines.length
            ? `Total: ${totalDist} miles, ~${totalMins} min\n\n` + lines.join('\n')
            : `Approx. ${totalDist} miles, ${totalMins} minutes. Use Google Maps for full turn-by-turn.`;
        } else {
          routeBox.value = 'Route calculated. Use Get Google Maps Directions for full details.';
        }
      })
      .catch(() => { routeBox.value = 'Could not auto-load route. Use Get Google Maps Directions.'; });
  } else {
    routeBox.value = 'Addresses entered. Use Get Google Maps Directions for full route.';
  }
}

function parseCoord(str) {
  const m = str.match(/(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)/);
  if (m) return { lat: parseFloat(m[1]), lon: parseFloat(m[2]) };
  return null;
}

function seedDefaultEquipment() {
  const trailerKey = 'n2thestorm_trailer_specs';
  const itemKey = 'n2thestorm_load_items';

  const defaultTrailers = [
    {
      name: "35' Gooseneck (Dual Axle)",
      maxWeight: '36000',
      maxLength: '35',
      maxWidth: '8.5',
      maxHeight: '13.5',
      notes: 'Dual axles rated 18,000 lbs each. Trailer empty weight 7,000 lbs. Usable payload approx. 29,000 lbs.'
    },
    {
      name: 'Mesa Energy Solutions 350kW NG Generator (22L)',
      maxWeight: '16989',
      maxLength: '22',
      maxWidth: '8.6',
      maxHeight: '10.3',
      notes: 'Bumper-pull trailer-mounted natural gas generator. 350 kW prime, PSI 21.9L / 22L engine. Wet weight ~16,989 lbs. Enclosure approx. 260" L × 103" W × 124" H.'
    },
    {
      name: 'Mesa Energy Solutions 250kW NG Generator (14L)',
      maxWeight: '15289',
      maxLength: '22',
      maxWidth: '8.6',
      maxHeight: '10.3',
      notes: 'Bumper-pull trailer-mounted natural gas generator. 250 kW prime, PSI 14.6L engine. Wet weight ~15,289 lbs. Enclosure approx. 260" L × 103" W × 124" H.'
    },
    {
      name: 'Mesa Energy Solutions 170kW NG Generator (11L)',
      maxWeight: '10929',
      maxLength: '23',
      maxWidth: '7.3',
      maxHeight: '9.7',
      notes: 'Bumper-pull trailer-mounted natural gas generator. 170 kW prime, PSI 11.1L engine. Wet weight ~10,929 lbs. Enclosure approx. 272" L × 87" W × 116" H.'
    }
  ];

  const defaultItems = [
    {
      name: 'Atlas Copco PAC H108 E (PAC 108E)',
      weight: '7350',
      length: '10',
      width: '6',
      height: '5.5',
      notes: '350 HP electric boost pump. Max flow 6,400 USgpm, max head 360 ft. 10" suction / 8" discharge. Dry weight ~7,350 lbs. Dimensions approx. 10 ft L × 6 ft W × 5.5 ft H.'
    },
    {
      name: 'Atlas Copco PAC F44 E (PAC 44E)',
      weight: '2755',
      length: '7.8',
      width: '5.7',
      height: '3.7',
      notes: '50 HP electric pump. Max flow ~1,300 USgpm, max head ~150 ft. 4" suction / 4" discharge. Dry weight ~2,755 lbs. Dimensions approx. 7.8 ft L × 5.7 ft W × 3.7 ft H.'
    },
    {
      name: 'Atlas Copco PAC F66 E (PAC 66E)',
      weight: '3415',
      length: '7.8',
      width: '5.7',
      height: '3.9',
      notes: '75 HP electric pump. Max flow 2,640 USgpm, max head 166 ft. 6" suction / 6" discharge. Dry weight ~3,415 lbs. Dimensions approx. 7.8 ft L × 5.7 ft W × 3.9 ft H.'
    },
    {
      name: 'Atlas Copco PAC F88 E (PAC 88E)',
      weight: '4520',
      length: '7.8',
      width: '5.7',
      height: '4.4',
      notes: '150 HP electric pump. Max flow 3,950 USgpm, max head 200 ft. 8" suction / 8" discharge. Dry weight ~4,520 lbs. Dimensions approx. 7.8 ft L × 5.7 ft W × 4.4 ft H.'
    }
  ];

  // Always ensure built-ins exist
  let existingTrailers = JSON.parse(localStorage.getItem(trailerKey) || '[]');
  let existingTrailerNames = existingTrailers.map(t => t.name);
  defaultTrailers.forEach(d => {
    if (!existingTrailerNames.includes(d.name)) existingTrailers.push(d);
  });
  localStorage.setItem(trailerKey, JSON.stringify(existingTrailers));

  let existingItems = JSON.parse(localStorage.getItem(itemKey) || '[]');
  let existingItemNames = existingItems.map(i => i.name);
  defaultItems.forEach(d => {
    if (!existingItemNames.includes(d.name)) existingItems.push(d);
  });
  localStorage.setItem(itemKey, JSON.stringify(existingItems));
}

function renderBulkEdit() {
  const container = document.getElementById('bulkEditContainer');
  if (!container) return;
  const trailers = JSON.parse(localStorage.getItem('n2thestorm_trailer_specs') || '[]');
  const items = JSON.parse(localStorage.getItem('n2thestorm_load_items') || '[]');
  const all = [
    ...trailers.map(t => ({ ...t, _type: 'trailer' })),
    ...items.map(i => ({ ...i, _type: 'item' }))
  ];
  if (!all.length) {
    container.innerHTML = '<p>No equipment loaded yet.</p>';
    return;
  }
  container.innerHTML = all.map((eq, i) => `
    <div class="field-row" style="align-items:center; margin-bottom:0.5rem; flex-wrap:wrap;" data-bulk-index="${i}" data-bulk-type="${eq._type}" data-bulk-name="${escapeHtml(eq.name)}">
      <strong style="flex:2; min-width:140px;">${escapeHtml(eq.name)}</strong>
      <input type="text" placeholder="Unit #" value="${escapeHtml(eq.unit || '')}" data-field="unit" style="flex:1; min-width:90px;">
      <input type="text" placeholder="Serial #" value="${escapeHtml(eq.serial || '')}" data-field="serial" style="flex:1; min-width:90px;">
      <input type="text" placeholder="Plate #" value="${escapeHtml(eq.plate || '')}" data-field="plate" style="flex:1; min-width:90px;">
    </div>
  `).join('');
}

function saveBulkIds() {
  const rows = document.querySelectorAll('#bulkEditContainer [data-bulk-index]');
  const trailerUpdates = {};
  const itemUpdates = {};
  rows.forEach(row => {
    const type = row.dataset.bulkType;
    const name = row.dataset.bulkName;
    const unit = row.querySelector('[data-field="unit"]').value.trim();
    const serial = row.querySelector('[data-field="serial"]').value.trim();
    const plate = row.querySelector('[data-field="plate"]').value.trim();
    const update = { unit, serial, plate };
    if (type === 'trailer') trailerUpdates[name] = update;
    else itemUpdates[name] = update;
  });

  const trailers = JSON.parse(localStorage.getItem('n2thestorm_trailer_specs') || '[]');
  trailers.forEach(t => {
    if (trailerUpdates[t.name]) Object.assign(t, trailerUpdates[t.name]);
  });
  localStorage.setItem('n2thestorm_trailer_specs', JSON.stringify(trailers));

  const items = JSON.parse(localStorage.getItem('n2thestorm_load_items') || '[]');
  items.forEach(i => {
    if (itemUpdates[i.name]) Object.assign(i, itemUpdates[i.name]);
  });
  localStorage.setItem('n2thestorm_load_items', JSON.stringify(items));

  alert('All identification numbers saved.');
  renderMaintEquipmentSelect();
}

const ASSET_KEY = 'n2thestorm_asset_tracker';

function seedAssetTracker() {
  if (typeof ASSET_TRACKER_EQUIPMENT === 'undefined') return;
  const existing = JSON.parse(localStorage.getItem(ASSET_KEY) || '[]');
  const existingUnits = new Set(existing.map(e => e.unit));
  const toAdd = ASSET_TRACKER_EQUIPMENT.filter(e => !existingUnits.has(e.unit));
  let all = [...existing, ...toAdd];
  // Apply PAC 108E specs to TP units starting with 8
  const pac108 = { weight: '7350', length: '10', width: '6', height: '5.5', notes: '350 HP electric boost pump. Max flow 6,400 USgpm, max head 360 ft. 10" suction / 8" discharge. Dry weight ~7,350 lbs. Dimensions approx. 10 ft L × 6 ft W × 5.5 ft H.' };
  all.forEach(eq => {
    if (/^TP8/i.test(eq.unit || '')) Object.assign(eq, pac108);
  });
  localStorage.setItem(ASSET_KEY, JSON.stringify(all));
}

function renderAssetTrackerLibrary(filter = '') {
  const container = document.getElementById('assetTrackerLibrary');
  if (!container) return;
  let all = JSON.parse(localStorage.getItem(ASSET_KEY) || '[]');
  if (!all.length) { container.innerHTML = '<p>No asset tracker equipment loaded.</p>'; return; }
  all.sort((a, b) => (a.unit || '').localeCompare(b.unit || ''));
  if (filter) {
    const f = filter.toLowerCase();
    all = all.filter(eq => (eq.unit + ' ' + (eq.make || '') + ' ' + (eq.model || '')).toLowerCase().includes(f));
  }
  container.innerHTML = all.map(eq => `
    <div class="jsa-card" data-asset-unit="${escapeHtml(eq.unit)}" style="cursor:pointer;">
      <strong>${escapeHtml(eq.unit)}</strong> — ${escapeHtml(eq.make || '')} ${escapeHtml(eq.model || '')}<br>
      <span class="meta">VIN: ${escapeHtml(eq.vin || '—')} • Tracker: ${escapeHtml(eq.tracker || '—')}</span>
    </div>
  `).join('') || '<p>No matches.</p>';
  container.onclick = (e) => {
    const card = e.target.closest('[data-asset-unit]');
    if (card) showAssetDetail(card.dataset.assetUnit);
  };
}

function showAssetDetail(unit) {
  const all = JSON.parse(localStorage.getItem(ASSET_KEY) || '[]');
  const eq = all.find(e => e.unit === unit);
  if (!eq) { alert('Equipment not found: ' + unit); return; }
  const title = document.getElementById('modalTitle');
  const body = document.getElementById('modalBody');
  if (!title || !body) { alert('Modal elements missing'); return; }
  title.textContent = eq.unit;
  body.innerHTML = `
    <p><strong>Make:</strong> ${escapeHtml(eq.make || '—')}</p>
    <p><strong>Model:</strong> ${escapeHtml(eq.model || '—')}</p>
    <p><strong>VIN / Serial:</strong> ${escapeHtml(eq.vin || '—')}</p>
    <p><strong>Asset Tracker #:</strong> ${escapeHtml(eq.tracker || '—')}</p>
    <hr style="margin:1rem 0; border:none; border-top:1px solid #e2e8f0;">
    <h4>Identification Numbers</h4>
    <div class="field"><label>Unit #</label><input type="text" id="eqUnit" value="${escapeHtml(eq.unit || '')}"></div>
    <div class="field"><label>Serial / VIN</label><input type="text" id="eqSerial" value="${escapeHtml(eq.vin || '')}"></div>
    <div class="field"><label>License Plate #</label><input type="text" id="eqPlate" value="${escapeHtml(eq.plate || '')}"></div>
    <button type="button" class="btn primary" style="margin-top:0.75rem;" id="saveEqIdsBtn">Save IDs</button>
  `;
  const modal = document.getElementById('equipmentModal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
  }
  document.getElementById('saveEqIdsBtn').onclick = () => {
    eq.unit = document.getElementById('eqUnit').value.trim();
    eq.vin = document.getElementById('eqSerial').value.trim();
    eq.plate = document.getElementById('eqPlate').value.trim();
    const list = JSON.parse(localStorage.getItem(ASSET_KEY) || '[]');
    const idx = list.findIndex(e => e.unit === unit);
    if (idx >= 0) list[idx] = eq;
    localStorage.setItem(ASSET_KEY, JSON.stringify(list));
    alert('IDs saved.');
    closeEquipmentModal();
    renderAssetTrackerLibrary();
    renderMaintEquipmentSelect();
  };
}

function renderEquipmentLibrary() {
  // Always show built-in equipment directly so it appears even if localStorage is stale
  const builtInTrailers = [
    { name: "35' Gooseneck (Dual Axle)", maxWeight: '36000', maxLength: '35', maxWidth: '8.5', maxHeight: '13.5', notes: 'Dual axles rated 18,000 lbs each. Trailer empty weight 7,000 lbs. Usable payload approx. 29,000 lbs.' },
    { name: 'Mesa Energy Solutions 350kW NG Generator (22L)', maxWeight: '16989', maxLength: '22', maxWidth: '8.6', maxHeight: '10.3', notes: 'Bumper-pull trailer-mounted natural gas generator. 350 kW prime, PSI 21.9L / 22L engine. Wet weight ~16,989 lbs. Enclosure approx. 260" L × 103" W × 124" H.' },
    { name: 'Mesa Energy Solutions 250kW NG Generator (14L)', maxWeight: '15289', maxLength: '22', maxWidth: '8.6', maxHeight: '10.3', notes: 'Bumper-pull trailer-mounted natural gas generator. 250 kW prime, PSI 14.6L engine. Wet weight ~15,289 lbs. Enclosure approx. 260" L × 103" W × 124" H.' },
    { name: 'Mesa Energy Solutions 170kW NG Generator (11L)', maxWeight: '10929', maxLength: '23', maxWidth: '7.3', maxHeight: '9.7', notes: 'Bumper-pull trailer-mounted natural gas generator. 170 kW prime, PSI 11.1L engine. Wet weight ~10,929 lbs. Enclosure approx. 272" L × 87" W × 116" H.' }
  ];

  const builtInItems = [
    { name: 'Atlas Copco PAC H108 E (PAC 108E)', weight: '7350', length: '10', width: '6', height: '5.5', notes: '350 HP electric boost pump. Max flow 6,400 USgpm, max head 360 ft. 10" suction / 8" discharge. Dry weight ~7,350 lbs. Dimensions approx. 10 ft L × 6 ft W × 5.5 ft H.' },
    { name: 'Atlas Copco PAC F44 E (PAC 44E)', weight: '2755', length: '7.8', width: '5.7', height: '3.7', notes: '50 HP electric pump. Max flow ~1,300 USgpm, max head ~150 ft. 4" suction / 4" discharge. Dry weight ~2,755 lbs. Dimensions approx. 7.8 ft L × 5.7 ft W × 3.7 ft H.' },
    { name: 'Atlas Copco PAC F66 E (PAC 66E)', weight: '3415', length: '7.8', width: '5.7', height: '3.9', notes: '75 HP electric pump. Max flow 2,640 USgpm, max head 166 ft. 6" suction / 6" discharge. Dry weight ~3,415 lbs. Dimensions approx. 7.8 ft L × 5.7 ft W × 3.9 ft H.' },
    { name: 'Atlas Copco PAC F88 E (PAC 88E)', weight: '4520', length: '7.8', width: '5.7', height: '4.4', notes: '150 HP electric pump. Max flow 3,950 USgpm, max head 200 ft. 8" suction / 8" discharge. Dry weight ~4,520 lbs. Dimensions approx. 7.8 ft L × 5.7 ft W × 4.4 ft H.' }
  ];

  document.getElementById('trailerLibrary').innerHTML = builtInTrailers.map((t, i) => `
    <div class="jsa-card" data-type="trailer" data-idx="${i}" style="cursor:pointer;">
      <strong>${escapeHtml(t.name)}</strong><br>
      <span class="meta">Max ${t.maxWeight || '—'} lbs • ${t.maxLength || '—'} ft long</span>
    </div>
  `).join('');

  document.getElementById('loadItemLibrary').innerHTML = builtInItems.map((it, i) => `
    <div class="jsa-card" data-type="item" data-idx="${i}" style="cursor:pointer;">
      <strong>${escapeHtml(it.name)}</strong><br>
      <span class="meta">${it.weight || '—'} lbs</span>
    </div>
  `).join('');

  document.querySelectorAll('#trailerLibrary [data-type], #loadItemLibrary [data-type]').forEach(card => {
    card.onclick = () => showBuiltInDetail(card.dataset.type, parseInt(card.dataset.idx));
  });
}

function showBuiltInDetail(type, index) {
  const key = type === 'trailer' ? 'n2thestorm_trailer_specs' : 'n2thestorm_load_items';
  const list = JSON.parse(localStorage.getItem(key) || '[]');
  const builtInNames = type === 'trailer'
    ? ["35' Gooseneck (Dual Axle)", 'Mesa Energy Solutions 350kW NG Generator (22L)', 'Mesa Energy Solutions 250kW NG Generator (14L)', 'Mesa Energy Solutions 170kW NG Generator (11L)']
    : ['Atlas Copco PAC H108 E (PAC 108E)', 'Atlas Copco PAC F44 E (PAC 44E)', 'Atlas Copco PAC F66 E (PAC 66E)', 'Atlas Copco PAC F88 E (PAC 88E)'];
  const name = builtInNames[index];
  const item = list.find(x => x.name === name) || { name };
  if (!item) return;

  const title = document.getElementById('modalTitle');
  const body = document.getElementById('modalBody');
  title.textContent = item.name;

  let specs = '';
  if (type === 'trailer') {
    specs = `
      <p><strong>Max Weight Capacity:</strong> ${item.maxWeight || '—'} lbs</p>
      <p><strong>Length:</strong> ${item.maxLength || '—'} ft</p>
      <p><strong>Width:</strong> ${item.maxWidth || '—'} ft</p>
      <p><strong>Height:</strong> ${item.maxHeight || '—'} ft</p>
    `;
  } else {
    specs = `
      <p><strong>Weight:</strong> ${item.weight || '—'} lbs</p>
      <p><strong>Length:</strong> ${item.length || '—'} ft</p>
      <p><strong>Width:</strong> ${item.width || '—'} ft</p>
      <p><strong>Height:</strong> ${item.height || '—'} ft</p>
    `;
  }

  body.innerHTML = `
    ${specs}
    ${item.notes ? `<p style="margin-top:0.75rem;">${escapeHtml(item.notes)}</p>` : ''}
    <hr style="margin:1rem 0; border:none; border-top:1px solid #e2e8f0;">
    <h4>Identification Numbers</h4>
    <div class="field"><label>Unit #</label><input type="text" id="eqUnit" value="${escapeHtml(item.unit || '')}"></div>
    <div class="field"><label>Serial #</label><input type="text" id="eqSerial" value="${escapeHtml(item.serial || '')}"></div>
    <div class="field"><label>License Plate #</label><input type="text" id="eqPlate" value="${escapeHtml(item.plate || '')}"></div>
    <button type="button" class="btn primary" style="margin-top:0.75rem;" id="saveEqIdsBtn">Save IDs</button>
  `;
  document.getElementById('equipmentModal').classList.remove('hidden');
  document.getElementById('saveEqIdsBtn').onclick = () => saveEquipmentIds(type, name);
}

function saveEquipmentIds(type, name) {
  const key = type === 'trailer' ? 'n2thestorm_trailer_specs' : 'n2thestorm_load_items';
  const list = JSON.parse(localStorage.getItem(key) || '[]');
  let item = list.find(x => x.name === name);
  if (!item) {
    item = { name };
    list.push(item);
  }
  item.unit = document.getElementById('eqUnit').value.trim();
  item.serial = document.getElementById('eqSerial').value.trim();
  item.plate = document.getElementById('eqPlate').value.trim();
  localStorage.setItem(key, JSON.stringify(list));
  alert('Identification numbers saved.');
  renderMaintEquipmentSelect();
  closeEquipmentModal();
}

function showManageTrailers() {
  const all = JSON.parse(localStorage.getItem('n2thestorm_trailer_specs') || '[]');
  const builtIn = [
    "35' Gooseneck (Dual Axle)",
    'Mesa Energy Solutions 350kW NG Generator (22L)',
    'Mesa Energy Solutions 250kW NG Generator (14L)',
    'Mesa Energy Solutions 170kW NG Generator (11L)'
  ];
  const userTrailers = all.filter(t => !builtIn.includes(t.name));
  if (!userTrailers.length) {
    alert('You have no custom trailers saved yet.');
    return;
  }
  const names = userTrailers.map(t => t.name).join('\n');
  const toDelete = prompt('Your saved trailers:\n\n' + names + '\n\nType the exact name of the trailer you want to delete:');
  if (!toDelete) return;
  const idx = all.findIndex(t => t.name === toDelete.trim());
  if (idx >= 0 && !builtIn.includes(all[idx].name)) {
    all.splice(idx, 1);
    localStorage.setItem('n2thestorm_trailer_specs', JSON.stringify(all));
    renderSavedTrailers();
    alert('Trailer deleted.');
  } else {
    alert('Trailer not found or it is a built-in trailer.');
  }
}

function deleteLoadItem(index) {
  if (!confirm('Delete this load item? This cannot be undone.')) return;
  const all = JSON.parse(localStorage.getItem('n2thestorm_load_items') || '[]');
  all.splice(index, 1);
  localStorage.setItem('n2thestorm_load_items', JSON.stringify(all));
  renderEquipmentLibrary();
  renderSavedLoadItems();
}

function showEquipmentDetail(type, index) {
  const key = type === 'trailer' ? 'n2thestorm_trailer_specs' : 'n2thestorm_load_items';
  const list = JSON.parse(localStorage.getItem(key) || '[]');
  const item = list[index];
  if (!item) return;

  const title = document.getElementById('modalTitle');
  const body = document.getElementById('modalBody');
  title.textContent = item.name;

  let html = '';
  if (type === 'trailer') {
    html = `
      <p><strong>Max Weight Capacity:</strong> ${item.maxWeight || '—'} lbs</p>
      <p><strong>Length:</strong> ${item.maxLength || '—'} ft</p>
      <p><strong>Width:</strong> ${item.maxWidth || '—'} ft</p>
      <p><strong>Height:</strong> ${item.maxHeight || '—'} ft</p>
      ${item.notes ? `<p style="margin-top:0.75rem;">${escapeHtml(item.notes)}</p>` : ''}
    `;
  } else {
    html = `
      <p><strong>Weight:</strong> ${item.weight || '—'} lbs</p>
      <p><strong>Length:</strong> ${item.length || '—'} ft</p>
      <p><strong>Width:</strong> ${item.width || '—'} ft</p>
      <p><strong>Height:</strong> ${item.height || '—'} ft</p>
      ${item.notes ? `<p style="margin-top:0.75rem;">${escapeHtml(item.notes)}</p>` : ''}
    `;
  }
  body.innerHTML = html;
  document.getElementById('equipmentModal').classList.remove('hidden');
}

function closeEquipmentModal() {
  const modal = document.getElementById('equipmentModal');
  if (modal) {
    modal.classList.add('hidden');
    modal.style.display = '';
  }
}

function openDirections() {
  const from = document.getElementById('journeyDepart').value.trim();
  const to = document.getElementById('journeyDest').value.trim();
  if (!from || !to) { alert('Enter both departure and destination first.'); return; }
  const url = `https://maps.google.com/maps/dir/?api=1&origin=${encodeURIComponent(from)}&destination=${encodeURIComponent(to)}`;
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  document.getElementById('journeyRoute').value = `Directions opened in Google Maps from "${from}" to "${to}".`;
}

function saveTrailerSpec() {
  const name = document.getElementById('trailerName').value.trim();
  if (!name) { alert('Enter a trailer name to save.'); return; }
  const spec = {
    name,
    maxWeight: document.getElementById('trailerMaxWeight').value,
    maxLength: document.getElementById('trailerMaxLength').value,
    maxWidth: document.getElementById('trailerMaxWidth').value,
    maxHeight: document.getElementById('trailerMaxHeight').value
  };
  const all = JSON.parse(localStorage.getItem('n2thestorm_trailer_specs') || '[]');
  const idx = all.findIndex(t => t.name === name);
  if (idx >= 0) all[idx] = spec; else all.push(spec);
  localStorage.setItem('n2thestorm_trailer_specs', JSON.stringify(all));
  renderSavedTrailers();
  alert('Trailer specs saved.');
}

function renderSavedLoadItems(filter = '') {
  const select = document.getElementById('savedLoadItemSelect');
  if (!select) return;
  const items = JSON.parse(localStorage.getItem('n2thestorm_load_items') || '[]');
  const assets = JSON.parse(localStorage.getItem(ASSET_KEY) || '[]');
  let all = [
    ...items.map(it => ({ name: it.name, _src: 'item' })),
    ...assets.map(a => ({ name: a.name || a.unit, _src: 'asset', unit: a.unit }))
  ];
  all.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  if (filter) {
    const f = filter.toLowerCase();
    all = all.filter(it => (it.name || '').toLowerCase().includes(f));
  }
  select.innerHTML = '<option value="">— Select a saved load item or equipment —</option>' +
    all.map((it, i) => `<option value="${i}">${escapeHtml(it.name)}</option>`).join('');
  window._journeyLoadList = all;
}

function renderSavedTrailers(filter = '') {
  const select = document.getElementById('savedTrailerSelect');
  if (!select) return;
  const trailers = JSON.parse(localStorage.getItem('n2thestorm_trailer_specs') || '[]');
  const assets = JSON.parse(localStorage.getItem(ASSET_KEY) || '[]');
  let all = [
    ...trailers.map(t => ({ name: t.name, _src: 'trailer' })),
    ...assets.map(a => ({ name: a.name || a.unit, _src: 'asset', unit: a.unit }))
  ];
  all.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  if (filter) {
    const f = filter.toLowerCase();
    all = all.filter(t => (t.name || '').toLowerCase().includes(f));
  }
  select.innerHTML = '<option value="">— Select a saved trailer or equipment —</option>' +
    all.map((t, i) => `<option value="${i}">${escapeHtml(t.name)}</option>`).join('');
  window._journeyTrailerList = all;
}

function addSavedLoadItem() {
  const select = document.getElementById('savedLoadItemSelect');
  const idx = select.value;
  if (idx === '') return;
  const list = window._journeyLoadList || [];
  const item = list[idx];
  if (!item) return;
  trailerItems.push({
    id: Date.now(),
    name: item.name || item.unit || '',
    weight: 0,
    length: 0,
    width: 0,
    height: 0
  });
  renderTrailerItems();
  select.value = '';
}

function loadSavedTrailer() {
  const select = document.getElementById('savedTrailerSelect');
  const idx = select.value;
  if (idx === '') return;
  const list = window._journeyTrailerList || [];
  const item = list[idx];
  if (!item) return;
  if (item._src === 'asset') {
    document.getElementById('trailerName').value = item.name || item.unit || '';
  } else {
    const all = JSON.parse(localStorage.getItem('n2thestorm_trailer_specs') || '[]');
    const t = all.find(x => x.name === item.name);
    if (!t) return;
    document.getElementById('trailerName').value = t.name;
    document.getElementById('trailerMaxWeight').value = t.maxWeight || '';
    document.getElementById('trailerMaxLength').value = t.maxLength || '';
    document.getElementById('trailerMaxWidth').value = t.maxWidth || '';
    document.getElementById('trailerMaxHeight').value = t.maxHeight || '';
  }
}

let currentJourneyId = null;

function saveJourney() {
  const rec = {
    id: currentJourneyId || Date.now().toString(),
    driver: document.getElementById('journeyDriver').value,
    passengers: document.getElementById('journeyPassengers').value,
    vehicle: document.getElementById('journeyVehicle').value,
    plate: document.getElementById('journeyPlate').value,
    depart: document.getElementById('journeyDepart').value,
    dest: document.getElementById('journeyDest').value,
    route: document.getElementById('journeyRoute').value,
    stops: document.getElementById('journeyStops').value,
    departTime: document.getElementById('journeyDepartTime').value,
    arrival: document.getElementById('journeyEta').value,
    trailerName: document.getElementById('trailerName').value,
    maxWeight: document.getElementById('trailerMaxWeight').value,
    items: [...trailerItems],
    savedAt: new Date().toISOString()
  };
  const all = JSON.parse(localStorage.getItem(JOURNEY_KEY) || '[]');
  const idx = all.findIndex(r => r.id === rec.id);
  if (idx >= 0) all[idx] = rec; else all.unshift(rec);
  localStorage.setItem(JOURNEY_KEY, JSON.stringify(all));
  currentJourneyId = null;
  document.getElementById('journeyForm').reset();
  trailerItems = [];
  renderTrailerItems();
  renderJourneyList();
  alert('Journey plan saved.');
}

function renderJourneyList() {
  const all = JSON.parse(localStorage.getItem(JOURNEY_KEY) || '[]');
  document.getElementById('journeyList').innerHTML = all.length ? '<h3>Saved Journeys</h3><p class="small-note">Tap a journey to open and edit it.</p>' + all.map(r => `
    <div class="jsa-card" onclick="loadJourney('${r.id}')">
      <strong>${escapeHtml(r.driver||'Untitled')} → ${escapeHtml(r.dest||'')}</strong><br>
      <small>${new Date(r.savedAt).toLocaleString()}</small>
    </div>
  `).join('') : '';
}

function loadJourney(id) {
  const all = JSON.parse(localStorage.getItem(JOURNEY_KEY) || '[]');
  const r = all.find(x => x.id === id);
  if (!r) return;
  currentJourneyId = id;
  document.getElementById('journeyDriver').value = r.driver || '';
  document.getElementById('journeyPassengers').value = r.passengers || '';
  document.getElementById('journeyVehicle').value = r.vehicle || '';
  document.getElementById('journeyPlate').value = r.plate || '';
  document.getElementById('journeyDepart').value = r.depart || '';
  document.getElementById('journeyDest').value = r.dest || '';
  document.getElementById('journeyRoute').value = r.route || '';
  document.getElementById('journeyStops').value = r.stops || '';
  document.getElementById('journeyDepartTime').value = r.departTime || '';
  document.getElementById('journeyEta').value = r.arrival || '';
  document.getElementById('trailerName').value = r.trailerName || '';
  document.getElementById('trailerMaxWeight').value = r.maxWeight || '';
  trailerItems = r.items || [];
  renderTrailerItems();
  showView('journey');
}

// Trailer
function addTrailerItem() {
  const id = Date.now();
  trailerItems.push({ id, name: '', weight: 0, length: 0, width: 0, height: 0 });
  renderTrailerItems();
}

function renderTrailerItems() {
  const c = document.getElementById('trailerItemsContainer');
  c.innerHTML = trailerItems.map((item, i) => `
    <div class="trailer-item field-row" data-id="${item.id}">
      <input type="text" placeholder="Item name" value="${item.name}" data-field="name">
      <input type="number" placeholder="Weight (lbs)" value="${item.weight||''}" data-field="weight" step="1">
      <input type="number" placeholder="L (ft)" value="${item.length||''}" data-field="length" step="0.1">
      <input type="number" placeholder="W" value="${item.width||''}" data-field="width" step="0.1">
      <input type="number" placeholder="H" value="${item.height||''}" data-field="height" step="0.1">
      <button type="button" class="btn small secondary" onclick="removeTrailerItem('${item.id}')">✕</button>
    </div>
  `).join('');
  c.querySelectorAll('input').forEach(inp => inp.addEventListener('input', updateTrailerSummary));
  updateTrailerSummary();
}

function removeTrailerItem(id) {
  trailerItems = trailerItems.filter(i => i.id != id);
  renderTrailerItems();
}

function updateTrailerSummary() {
  document.querySelectorAll('.trailer-item').forEach(row => {
    const id = row.dataset.id;
    const item = trailerItems.find(i => i.id == id);
    if (item) {
      item.name = row.querySelector('[data-field="name"]').value;
      item.weight = parseFloat(row.querySelector('[data-field="weight"]').value) || 0;
      item.length = parseFloat(row.querySelector('[data-field="length"]').value) || 0;
      item.width = parseFloat(row.querySelector('[data-field="width"]').value) || 0;
      item.height = parseFloat(row.querySelector('[data-field="height"]').value) || 0;
    }
  });
  const totalWeight = trailerItems.reduce((s, i) => s + i.weight, 0);
  const maxW = parseFloat(document.getElementById('trailerMaxWeight').value) || 0;
  const over = maxW > 0 && totalWeight > maxW;
  const remaining = maxW > 0 ? maxW - totalWeight : null;

  let html = `<strong>Total Load Weight:</strong> ${totalWeight.toLocaleString()} lbs`;
  if (maxW > 0) {
    html += `<br><strong>Payload Capacity:</strong> ${maxW.toLocaleString()} lbs`;
    if (over) {
      html += `<br><span style="color:#dc2626; font-weight:700;">⚠ OVERLOADED by ${(totalWeight - maxW).toLocaleString()} lbs</span>`;
    } else {
      html += `<br><span style="color:#16a34a;">✓ Within capacity (${remaining.toLocaleString()} lbs remaining)</span>`;
    }
  }
  document.getElementById('trailerSummary').innerHTML = html;
}

function saveTrailer() {
  updateTrailerSummary();
  const rec = {
    id: Date.now().toString(),
    maxWeight: document.getElementById('trailerMaxWeight').value,
    maxLength: document.getElementById('trailerMaxLength').value,
    maxWidth: document.getElementById('trailerMaxWidth').value,
    maxHeight: document.getElementById('trailerMaxHeight').value,
    items: [...trailerItems],
    savedAt: new Date().toISOString()
  };
  const all = JSON.parse(localStorage.getItem(TRAILER_KEY) || '[]');
  all.unshift(rec);
  localStorage.setItem(TRAILER_KEY, JSON.stringify(all));
  alert('Trailer load plan saved.');
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>"']/g, m => ({'&':'&','<':'<','>':'>','"':'"',"'":'&#39;'}[m]));
}

function sendFeedback() {
  const name = document.getElementById('feedbackName').value.trim() || 'Anonymous';
  const type = document.getElementById('feedbackType').value;
  const message = document.getElementById('feedbackMessage').value.trim();
  if (!message) {
    alert('Please enter your feedback.');
    return;
  }

  const subject = encodeURIComponent(`JSA App Feedback: ${type}`);
  const body = encodeURIComponent(
    `Feedback Type: ${type}\n` +
    `From: ${name}\n` +
    `Date: ${new Date().toLocaleString()}\n\n` +
    `Message:\n${message}\n\n` +
    `---\nSent from N2TheStorm JSA App`
  );

  const mailto = `mailto:Dave@n2thestorm.com?subject=${subject}&body=${body}`;
  window.location.href = mailto;

  // Show thank you
  document.getElementById('feedbackForm').classList.add('hidden');
  document.getElementById('feedbackThanks').classList.remove('hidden');

  // Optional: store locally
  try {
    const all = JSON.parse(localStorage.getItem('n2thestorm_feedback') || '[]');
    all.unshift({ name, type, message, date: new Date().toISOString() });
    localStorage.setItem('n2thestorm_feedback', JSON.stringify(all.slice(0, 50)));
  } catch (e) {}
}

function updateMaintHistory() {
  const unit = document.getElementById('maintUnit').value.trim().toLowerCase();
  const serial = document.getElementById('maintSerial').value.trim().toLowerCase();
  const container = document.getElementById('maintHistoryList');
  if (!container) return;
  if (!unit && !serial) {
    container.innerHTML = '<p class="small-note">Enter a Unit # or Serial # to see history.</p>';
    return;
  }
  const all = JSON.parse(localStorage.getItem(MAINT_KEY) || '[]');
  const matches = all.filter(r => {
    const rUnit = (r.unit || '').toLowerCase();
    const rSerial = (r.serial || '').toLowerCase();
    return (unit && rUnit.includes(unit)) || (serial && rSerial.includes(serial));
  });
  if (!matches.length) {
    container.innerHTML = '<p class="small-note">No previous records found for this unit.</p>';
    return;
  }
  container.innerHTML = matches.map(r => `
    <div class="jsa-card" onclick="loadMaintenance('${r.id}')">
      <strong>${new Date(r.savedAt).toLocaleDateString()} — ${escapeHtml(r.tech || 'Unknown')}</strong><br>
      <span class="meta">${r.fullService ? 'Full Service' : ''} ${r.repair ? 'Repair' : ''} ${r.chargeBack ? 'Charge Back' : ''} • Hours: ${r.hours || '—'}</span><br>
      <small>${escapeHtml((r.notes || '').substring(0, 80))}${r.notes && r.notes.length > 80 ? '…' : ''}</small>
    </div>
  `).join('');
}

function sendChargeBackEmail() {
  const company = document.getElementById('maintCustomer').value.trim() || 'Unknown Company';
  const unit = document.getElementById('maintUnit').value.trim() || 'Unknown Unit';
  const details = document.getElementById('maintChargeBackDetails').value.trim();
  const tech = document.getElementById('maintTech').value.trim();
  const site = document.getElementById('maintSite').value.trim();
  const subject = `Charge Back ${company}`;
  const body = `Charge Back Request\n\nCompany: ${company}\nUnit #: ${unit}\nSite: ${site}\nTechnician: ${tech}\n\nParts & Hours to Charge Back:\n${details || '(none entered)'}\n\n---\nSent from N2TheStorm Maintenance Tracker`;
  const mailto = `mailto:Dave@n2thestorm.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href = mailto;
}

function addMaintPart() {
  const id = Date.now();
  maintParts.push({ id, name: '', partNum: '', qty: 1 });
  renderMaintParts();
}

function renderMaintParts() {
  const c = document.getElementById('partsContainer');
  if (!c) return;
  c.innerHTML = maintParts.map(p => `
    <div class="field-row" data-id="${p.id}" style="align-items:center; margin-bottom:0.4rem;">
      <input type="text" placeholder="Part name" value="${escapeHtml(p.name)}" data-field="name" style="flex:2;">
      <input type="text" placeholder="Part #" value="${escapeHtml(p.partNum)}" data-field="partNum" style="flex:1.5;">
      <input type="number" placeholder="Qty" value="${p.qty}" data-field="qty" min="1" style="width:70px;">
      <button type="button" class="btn small secondary" onclick="removeMaintPart('${p.id}')">✕</button>
    </div>
  `).join('');
  c.querySelectorAll('input').forEach(inp => {
    inp.addEventListener('input', () => {
      const row = inp.closest('[data-id]');
      const part = maintParts.find(x => x.id == row.dataset.id);
      if (part) part[inp.dataset.field] = inp.value;
    });
  });
}

function removeMaintPart(id) {
  maintParts = maintParts.filter(p => p.id != id);
  renderMaintParts();
}

function handleMaintPhotos(e) {
  const files = Array.from(e.target.files || []);
  const remaining = 8 - maintPhotos.length;
  files.slice(0, remaining).forEach(file => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      maintPhotos.push(ev.target.result);
      renderMaintPhotos();
    };
    reader.readAsDataURL(file);
  });
  e.target.value = '';
}

function renderMaintPhotos() {
  const c = document.getElementById('maintPhotosPreview');
  const note = document.getElementById('photoCountNote');
  if (!c) return;
  c.innerHTML = maintPhotos.map((src, i) => `
    <div style="position:relative; display:inline-block;">
      <img src="${src}" alt="Photo ${i+1}">
      <button type="button" onclick="removeMaintPhoto(${i})" style="position:absolute; top:-6px; right:-6px; background:#dc2626; color:white; border:none; border-radius:50%; width:18px; height:18px; font-size:12px; cursor:pointer;">✕</button>
    </div>
  `).join('');
  if (note) note.textContent = `${maintPhotos.length} / 8 photos`;
}

function removeMaintPhoto(index) {
  maintPhotos.splice(index, 1);
  renderMaintPhotos();
}

function initMaintSignatures() {
  ['maintTechSig', 'maintCustSig'].forEach(id => initCanvasSignature(id));
}

function initCanvasSignature(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let drawing = false;
  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches ? e.touches[0] : e;
    return { x: (touch.clientX - rect.left) * (canvas.width / rect.width), y: (touch.clientY - rect.top) * (canvas.height / rect.height) };
  }
  function start(e) { drawing = true; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); e.preventDefault(); }
  function move(e) {
    if (!drawing) return;
    const p = getPos(e);
    ctx.lineTo(p.x, p.y); ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke();
    e.preventDefault();
  }
  function end() { drawing = false; }
  canvas.addEventListener('mousedown', start);
  canvas.addEventListener('mousemove', move);
  canvas.addEventListener('mouseup', end);
  canvas.addEventListener('mouseleave', end);
  canvas.addEventListener('touchstart', start, { passive: false });
  canvas.addEventListener('touchmove', move, { passive: false });
  canvas.addEventListener('touchend', end);
}

function clearCanvas(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (canvas) canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
}

function checkUpcomingServices() {
  const all = JSON.parse(localStorage.getItem(MAINT_KEY) || '[]');
  const upcoming = [];
  const seen = new Set();
  all.forEach(r => {
    const key = (r.unit || r.serial || '').toLowerCase();
    if (!key || seen.has(key)) return;
    const current = parseFloat(r.hours) || 0;
    const next = parseFloat(r.nextHours) || 0;
    if (next > 0 && current > 0) {
      const remaining = next - current;
      if (remaining <= 100) {
        upcoming.push({ ...r, remaining });
        seen.add(key);
      }
    }
  });
  const banner = document.getElementById('upcomingServicesBanner');
  const list = document.getElementById('upcomingServicesList');
  if (!banner || !list) return;
  if (upcoming.length) {
    banner.classList.remove('hidden');
    list.innerHTML = upcoming.map(u => `
      <div style="margin:0.4rem 0;">
        <strong>${escapeHtml(u.unit || u.serial)}</strong> — ${u.remaining <= 0 ? 'OVERDUE' : u.remaining.toFixed(1) + ' hrs remaining'}
        (current ${u.hours}, due ${u.nextHours})
      </div>
    `).join('');
  } else {
    banner.classList.add('hidden');
  }
  window._upcomingServices = upcoming;
}

function emailUpcomingServices() {
  const upcoming = window._upcomingServices || [];
  if (!upcoming.length) return;
  const lines = upcoming.map(u =>
    `${u.unit || u.serial}: ${u.remaining <= 0 ? 'OVERDUE' : u.remaining.toFixed(1) + ' hrs remaining'} (current ${u.hours} / due ${u.nextHours}) — ${u.customer || ''} — Tech: ${u.tech || ''}`
  ).join('\n');
  const subject = 'Upcoming Services Within 100 Hours';
  const body = `The following units are within 100 hours of scheduled service or overdue:\n\n${lines}\n\n---\nSent from N2TheStorm Maintenance Tracker`;
  window.location.href = `mailto:Dave@n2thestorm.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function checkNextService() {
  const current = parseFloat(document.getElementById('maintHours').value) || 0;
  const next = parseFloat(document.getElementById('maintNextHours').value) || 0;
  const box = document.getElementById('nextServiceReminder');
  if (!box) return;
  if (next > 0 && current > 0) {
    const remaining = next - current;
    if (remaining <= 0) {
      box.classList.remove('hidden');
      box.innerHTML = `⚠ Service is due or overdue (current: ${current}, due at: ${next})`;
    } else if (remaining <= 50) {
      box.classList.remove('hidden');
      box.innerHTML = `Upcoming service in ${remaining.toFixed(1)} hours (due at ${next})`;
    } else {
      box.classList.add('hidden');
    }
  } else {
    box.classList.add('hidden');
  }
}

function renderMaintEquipmentSelect() {
  const select = document.getElementById('maintEquipmentSelect');
  if (!select) return;
  const trailers = JSON.parse(localStorage.getItem('n2thestorm_trailer_specs') || '[]');
  const items = JSON.parse(localStorage.getItem('n2thestorm_load_items') || '[]');
  const assets = JSON.parse(localStorage.getItem(ASSET_KEY) || '[]');
  const all = [
    ...trailers.map(t => ({ ...t, _src: 'trailer' })),
    ...items.map(i => ({ ...i, _src: 'item' })),
    ...assets.map(a => ({ name: a.name || a.unit, unit: a.unit, serial: a.vin, plate: a.plate || '', _src: 'asset' }))
  ];
  select.innerHTML = '<option value="">— Select equipment or enter manually —</option>' +
    all.map((eq, i) => `<option value="${i}">${escapeHtml(eq.name || eq.unit)}</option>`).join('');
  window._maintEquipmentList = all;
}

function fillFromEquipment() {
  const select = document.getElementById('maintEquipmentSelect');
  const idx = select.value;
  if (idx === '') return;
  const eq = (window._maintEquipmentList || [])[idx];
  if (!eq) return;
  if (eq.unit) document.getElementById('maintUnit').value = eq.unit;
  if (eq.serial) document.getElementById('maintSerial').value = eq.serial;
  if (eq.plate) document.getElementById('maintPlate').value = eq.plate;
  updateMaintHistory();
}

function saveMaintenance() {
  // Clear previous highlights
  document.querySelectorAll('.required-missing').forEach(el => el.classList.remove('required-missing'));

  const required = [
    { id: 'maintTech', label: 'Technician Name' },
    { id: 'maintUnit', label: 'Unit #' },
    { id: 'maintSite', label: 'Site Name' }
  ];
  const missing = [];
  required.forEach(f => {
    const el = document.getElementById(f.id);
    if (el && !el.value.trim()) {
      el.classList.add('required-missing');
      missing.push(f.label);
    }
  });

  if (missing.length) {
    alert('Please fill in the highlighted fields:\n• ' + missing.join('\n• '));
    document.querySelector('.required-missing')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  try {
    const techCanvas = document.getElementById('maintTechSig');
    const custCanvas = document.getElementById('maintCustSig');
    const rec = {
      id: currentMaintId || Date.now().toString(),
      tech: document.getElementById('maintTech')?.value || '',
      unit: document.getElementById('maintUnit')?.value || '',
      serial: document.getElementById('maintSerial')?.value || '',
      plate: document.getElementById('maintPlate')?.value || '',
      hours: document.getElementById('maintHours')?.value || '',
      nextHours: document.getElementById('maintNextHours')?.value || '',
      fullService: !!document.getElementById('maintFullService')?.checked,
      repair: !!document.getElementById('maintRepair')?.checked,
      chargeBack: !!document.getElementById('maintChargeBack')?.checked,
      chargeBackDetails: document.getElementById('maintChargeBackDetails')?.value || '',
      scheduled: document.querySelector('input[name="maintScheduled"]:checked')?.value || '',
      site: document.getElementById('maintSite')?.value || '',
      gps: document.getElementById('maintGps')?.value || '',
      customer: document.getElementById('maintCustomer')?.value || '',
      rep: document.getElementById('maintRep')?.value || '',
      dispatchedBy: document.getElementById('maintDispatchedBy')?.value || '',
      dispatchTime: document.getElementById('maintDispatchTime')?.value || '',
      leftTime: document.getElementById('maintLeftTime')?.value || '',
      arrivalTime: document.getElementById('maintArrivalTime')?.value || '',
      completeTime: document.getElementById('maintCompleteTime')?.value || '',
      notifyArrival: document.querySelector('input[name="maintNotifyArrival"]:checked')?.value || '',
      notifyDepart: document.querySelector('input[name="maintNotifyDepart"]:checked')?.value || '',
      operable: document.querySelector('input[name="maintOperable"]:checked')?.value || '',
      operableAfter: document.querySelector('input[name="maintOperableAfter"]:checked')?.value || '',
      notOperableReason: document.getElementById('maintNotOperableReason')?.value || '',
      notes: document.getElementById('maintNotes')?.value || '',
      parts: [...(maintParts || [])],
      photos: [...(maintPhotos || [])],
      techSig: techCanvas ? techCanvas.toDataURL() : '',
      custSig: custCanvas ? custCanvas.toDataURL() : '',
      status: document.getElementById('maintStatus')?.value || 'open',
      followUp: !!document.getElementById('maintFollowUp')?.checked,
      followUpNotes: document.getElementById('maintFollowUpNotes')?.value || '',
      savedAt: new Date().toISOString()
    };
    const all = JSON.parse(localStorage.getItem(MAINT_KEY) || '[]');
    const idx = all.findIndex(r => r.id === rec.id);
    if (idx >= 0) all[idx] = rec; else all.unshift(rec);
    localStorage.setItem(MAINT_KEY, JSON.stringify(all));
    currentMaintId = rec.id;
    renderMaintList();
    checkUpcomingServices();
    alert('Maintenance record saved. You can continue editing or use Send Form.');
  } catch (err) {
    console.error(err);
    alert('Could not save: ' + (err.message || 'Unknown error. Try removing photos if storage is full.'));
  }
}

function generateAndSendPdf(title, lines, filename) {
  if (typeof window.jspdf === 'undefined') {
    alert('PDF library is still loading. Please try again in a moment.');
    return;
  }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const margin = 15;
  let y = 20;
  doc.setFontSize(16);
  doc.text(title, margin, y);
  y += 10;
  doc.setFontSize(10);
  lines.forEach(line => {
    if (y > 270) { doc.addPage(); y = 20; }
    const wrapped = doc.splitTextToSize(line || ' ', 180);
    doc.text(wrapped, margin, y);
    y += wrapped.length * 5 + 2;
  });
  doc.save(filename);
  setTimeout(() => {
    const subject = encodeURIComponent(title);
    const body = encodeURIComponent(`Please see the attached PDF: ${filename}\n\n(The PDF was downloaded to your device. Attach it to this email before sending.)`);
    window.location.href = `mailto:Dave@n2thestorm.com?subject=${subject}&body=${body}`;
  }, 500);
}

function sendJsaPdf() {
  const data = {
    jobName: document.getElementById('jobName').value,
    location: document.getElementById('location').value,
    jobDate: document.getElementById('jobDate').value,
    preparedBy: document.getElementById('preparedBy').value,
    supervisor: document.getElementById('supervisor').value,
    notes: document.getElementById('notes').value
  };
  const lines = [
    `Job: ${data.jobName || '—'}`,
    `Location: ${data.location || '—'}`,
    `Date: ${data.jobDate || '—'}`,
    `Prepared By: ${data.preparedBy || '—'}`,
    `Supervisor: ${data.supervisor || '—'}`,
    '',
    'Participants:',
    ...(participants || []).map(p => `- ${p.name || ''} (${p.role || ''})`),
    '',
    'Notes:',
    data.notes || '(none)'
  ];
  generateAndSendPdf(`JSA — ${data.jobName || 'Report'}`, lines, `JSA_${(data.jobName || 'report').replace(/\s+/g, '_')}.pdf`);
}

function sendLotoPdf() {
  const lines = [
    `Equipment: ${document.getElementById('lotoEquipment').value || '—'}`,
    `Applied: ${document.getElementById('lotoApplied').value || '—'}`,
    `Removed: ${document.getElementById('lotoRemoved').value || '—'}`,
    `Serials: ${document.getElementById('lotoSerials').value || '—'}`,
    `Handover: ${document.getElementById('lotoHandover').value || '—'}`
  ];
  generateAndSendPdf('LOTO Record', lines, 'LOTO_Record.pdf');
}

function sendJourneyPdf() {
  const lines = [
    `Driver: ${document.getElementById('journeyDriver').value || '—'}`,
    `Vehicle: ${document.getElementById('journeyVehicle').value || '—'}`,
    `From: ${document.getElementById('journeyDepart').value || '—'}`,
    `To: ${document.getElementById('journeyDest').value || '—'}`,
    `Route: ${document.getElementById('journeyRoute').value || '—'}`,
    `Departure: ${document.getElementById('journeyDepartTime').value || '—'}`,
    `Arrival: ${document.getElementById('journeyEta').value || '—'}`
  ];
  generateAndSendPdf('Journey Plan', lines, 'Journey_Plan.pdf');
}

function sendMaintenancePdf() {
  if (!currentMaintId) {
    saveMaintenance();
    if (!currentMaintId) return;
  }
  const all = JSON.parse(localStorage.getItem(MAINT_KEY) || '[]');
  const r = all.find(x => x.id === currentMaintId);
  if (!r) { alert('Save the record first.'); return; }
  const lines = [
    `Technician: ${r.tech || ''}`,
    `Unit #: ${r.unit || ''}`,
    `Serial #: ${r.serial || ''}`,
    `Plate #: ${r.plate || ''}`,
    `Site: ${r.site || ''}`,
    `Customer: ${r.customer || ''}`,
    `Rep: ${r.rep || ''}`,
    `Dispatched by: ${r.dispatchedBy || ''}`,
    '',
    `Work Type: ${[r.fullService && 'Full Service', r.repair && 'Repair', r.chargeBack && 'Charge Back'].filter(Boolean).join(', ') || '—'}`,
    `Hours: ${r.hours || '—'} / Next: ${r.nextHours || '—'}`,
    `Operable at Arrival: ${r.operable || '—'}`,
    `Operable after Repair: ${r.operableAfter || '—'}`,
    '',
    'Work Performed:',
    r.notes || '(none)',
    '',
    `Status: ${r.status || '—'}`,
    `Saved: ${new Date(r.savedAt).toLocaleString()}`
  ];
  generateAndSendPdf(`Maintenance — ${r.unit || 'Report'}`, lines, `Maintenance_${(r.unit || 'report').replace(/\s+/g, '_')}.pdf`);
}

function sendMaintenanceForm() {
  // Save first if needed, then email
  if (!currentMaintId) {
    saveMaintenance();
    if (!currentMaintId) return;
  }
  const all = JSON.parse(localStorage.getItem(MAINT_KEY) || '[]');
  const r = all.find(x => x.id === currentMaintId);
  if (!r) { alert('Save the record first.'); return; }

  const subject = `Maintenance Report — ${r.unit || 'Unit'} — ${r.customer || r.site || ''}`;
  const body = [
    'N2TheStorm Maintenance Report',
    '',
    `Technician: ${r.tech || ''}`,
    `Unit #: ${r.unit || ''}`,
    `Serial #: ${r.serial || ''}`,
    `Plate #: ${r.plate || ''}`,
    `Site: ${r.site || ''}`,
    `GPS: ${r.gps || ''}`,
    `Customer: ${r.customer || ''}`,
    `Rep: ${r.rep || ''}`,
    `Dispatched by: ${r.dispatchedBy || ''}`,
    '',
    `Work Type: ${[r.fullService && 'Full Service', r.repair && 'Repair', r.chargeBack && 'Charge Back'].filter(Boolean).join(', ') || '—'}`,
    `Scheduled Maintenance: ${r.scheduled || '—'}`,
    `Hours at Service: ${r.hours || '—'}`,
    `Next Service Hours: ${r.nextHours || '—'}`,
    '',
    `Dispatch Time: ${r.dispatchTime || '—'}`,
    `Left for Site: ${r.leftTime || '—'}`,
    `Arrival: ${r.arrivalTime || '—'}`,
    `Work Complete: ${r.completeTime || '—'}`,
    '',
    `Operable at Arrival: ${r.operable || '—'}`,
    `Operable after Repair: ${r.operableAfter || '—'}`,
    r.notOperableReason ? `Not Operable Reason: ${r.notOperableReason}` : '',
    '',
    `Customer notified at arrival: ${r.notifyArrival || '—'}`,
    `Customer notified at departure: ${r.notifyDepart || '—'}`,
    '',
    `Status: ${r.status || '—'}`,
    r.followUp ? `Follow-up: ${r.followUpNotes || 'Yes'}` : '',
    '',
    'Parts Used:',
    (r.parts || []).map(p => `- ${p.name || ''} (#${p.partNum || ''}) x${p.qty || 1}`).join('\n') || '(none)',
    '',
    'Work Performed:',
    r.notes || '(none)',
    '',
    r.chargeBackDetails ? `Charge Back Details:\n${r.chargeBackDetails}` : '',
    '',
    `Saved: ${new Date(r.savedAt).toLocaleString()}`
  ].filter(Boolean).join('\n');

  window.location.href = `mailto:Dave@n2thestorm.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function clearMaintenanceForm() {
  const form = document.getElementById('maintenanceForm');
  if (form) form.reset();
  document.getElementById('maintNotOperableFields')?.classList.add('hidden');
  document.getElementById('maintChargeBackFields')?.classList.add('hidden');
  maintParts = [];
  renderMaintParts();
  maintPhotos = [];
  renderMaintPhotos();
  clearCanvas('maintTechSig');
  clearCanvas('maintCustSig');
  document.getElementById('maintFollowUpFields')?.classList.add('hidden');
  document.getElementById('nextServiceReminder')?.classList.add('hidden');
  currentMaintId = null;
}

function renderMaintList() {
  const all = JSON.parse(localStorage.getItem(MAINT_KEY) || '[]');
  const container = document.getElementById('maintList');
  if (!container) return;
  container.innerHTML = all.length
    ? '<h3>Saved Maintenance Records</h3><p class="small-note">Tap a record to open and edit it.</p>' + all.map(r => `
        <div class="jsa-card" data-maint-id="${r.id}" style="cursor:pointer;">
          <strong>${escapeHtml(r.unit || 'No Unit')} — ${escapeHtml(r.tech || 'Unknown Tech')}</strong><br>
          <span class="meta">${r.customer || ''} • ${new Date(r.savedAt).toLocaleString()}</span>
        </div>
      `).join('')
    : '<p>No maintenance records yet.</p>';
  container.querySelectorAll('[data-maint-id]').forEach(card => {
    card.onclick = () => loadMaintenance(card.dataset.maintId);
  });
}

function loadMaintenance(id) {
  try {
    const all = JSON.parse(localStorage.getItem(MAINT_KEY) || '[]');
    const r = all.find(x => x.id === id);
    if (!r) { alert('Record not found.'); return; }
    currentMaintId = id;

    const setVal = (elId, val) => {
      const el = document.getElementById(elId);
      if (el) el.value = val || '';
    };
    const setCheck = (elId, val) => {
      const el = document.getElementById(elId);
      if (el) el.checked = !!val;
    };

    setVal('maintTech', r.tech);
    setVal('maintUnit', r.unit);
    setVal('maintSerial', r.serial);
    setVal('maintPlate', r.plate);
    setVal('maintHours', r.hours);
    setVal('maintNextHours', r.nextHours);
    setCheck('maintFullService', r.fullService);
    setCheck('maintRepair', r.repair);
    setCheck('maintChargeBack', r.chargeBack);
    setVal('maintChargeBackDetails', r.chargeBackDetails);
    document.getElementById('maintChargeBackFields')?.classList.toggle('hidden', !r.chargeBack);
    if (r.scheduled) {
      const radio = document.querySelector(`input[name="maintScheduled"][value="${r.scheduled}"]`);
      if (radio) radio.checked = true;
    }
    setVal('maintSite', r.site);
    setVal('maintGps', r.gps);
    setVal('maintCustomer', r.customer);
    setVal('maintRep', r.rep);
    setVal('maintDispatchedBy', r.dispatchedBy);
    setVal('maintDispatchTime', r.dispatchTime);
    setVal('maintLeftTime', r.leftTime);
    setVal('maintArrivalTime', r.arrivalTime);
    setVal('maintCompleteTime', r.completeTime);
    if (r.notifyArrival) {
      const radio = document.querySelector(`input[name="maintNotifyArrival"][value="${r.notifyArrival}"]`);
      if (radio) radio.checked = true;
    }
    if (r.notifyDepart) {
      const radio = document.querySelector(`input[name="maintNotifyDepart"][value="${r.notifyDepart}"]`);
      if (radio) radio.checked = true;
    }
    if (r.operable) {
      const radio = document.querySelector(`input[name="maintOperable"][value="${r.operable}"]`);
      if (radio) radio.checked = true;
      document.getElementById('maintNotOperableFields')?.classList.toggle('hidden', r.operable !== 'no');
    }
    if (r.operableAfter) {
      const radio = document.querySelector(`input[name="maintOperableAfter"][value="${r.operableAfter}"]`);
      if (radio) radio.checked = true;
    }
    setVal('maintNotOperableReason', r.notOperableReason);
    setVal('maintNotes', r.notes);
    maintParts = r.parts || [];
    renderMaintParts();
    maintPhotos = r.photos || [];
    renderMaintPhotos();
    if (r.techSig) {
      const canvas = document.getElementById('maintTechSig');
      if (canvas) {
        const img = new Image();
        img.onload = () => canvas.getContext('2d').drawImage(img, 0, 0);
        img.src = r.techSig;
      }
    }
    if (r.custSig) {
      const canvas = document.getElementById('maintCustSig');
      if (canvas) {
        const img = new Image();
        img.onload = () => canvas.getContext('2d').drawImage(img, 0, 0);
        img.src = r.custSig;
      }
    }
    setVal('maintStatus', r.status || 'open');
    setCheck('maintFollowUp', r.followUp);
    setVal('maintFollowUpNotes', r.followUpNotes);
    document.getElementById('maintFollowUpFields')?.classList.toggle('hidden', !r.followUp);
    checkNextService();
    updateMaintHistory();
    showView('maintenance');
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    const navBtn = document.querySelector('[data-view="maintenance"]');
    if (navBtn) navBtn.classList.add('active');
    window.scrollTo(0, 0);
  } catch (err) {
    console.error(err);
    alert('Could not open record: ' + (err.message || 'Unknown error'));
  }
}

function forceUpdate() {
  if (!confirm('Force update the app? This will clear the cache and reload the latest version.')) return;
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(regs => {
      regs.forEach(reg => reg.unregister());
    }).then(() => {
      caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k))))
        .then(() => location.reload(true));
    });
  } else {
    location.reload(true);
  }
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js').catch(() => {});
  }
}
const ASSET_TRACKER_EQUIPMENT = [
  { unit: "SV001", make: "Consolidated", model: "", vin: "XCE-101406 N4", tracker: "2300373600", name: "SV001 \u2014 Consolidated" },
  { unit: "SV002", make: "Consolidated", model: "", vin: "XCE-101406 N4", tracker: "2300373876", name: "SV002 \u2014 Consolidated" },
  { unit: "SV003", make: "Consolidated", model: "", vin: "XCE-101406 N4", tracker: "2300374563", name: "SV003 \u2014 Consolidated" },
  { unit: "VFD401", make: "AID", model: "CCP5916-050", vin: "T06A126A0002PP", tracker: "2300373143", name: "VFD401 \u2014 AID CCP5916-050" },
  { unit: "CS01", make: "", model: "Chem Skid", vin: "", tracker: "2300395165", name: "CS01 \u2014  Chem Skid" },
  { unit: "VFD402", make: "AID", model: "CCP5916-050", vin: "T06A126A0009PP", tracker: "2300372864", name: "VFD402 \u2014 AID CCP5916-050" },
  { unit: "CS002", make: "", model: "Chem Skid", vin: "", tracker: "2300394343", name: "CS002 \u2014  Chem Skid" },
  { unit: "VFD403", make: "AID", model: "CCP5916-050", vin: "T06A126A0001PP", tracker: "2300374294", name: "VFD403 \u2014 AID CCP5916-050" },
  { unit: "CS003", make: "", model: "Chem Skid", vin: "", tracker: "", name: "CS003 \u2014  Chem Skid" },
  { unit: "VFD404", make: "AID", model: "CCP5916-050", vin: "T07A525A0003PP", tracker: "2300372986", name: "VFD404 \u2014 AID CCP5916-050" },
  { unit: "CS004", make: "", model: "Chem Skid", vin: "", tracker: "", name: "CS004 \u2014  Chem Skid" },
  { unit: "VFD405", make: "AID", model: "CCP5916-050", vin: "T22A260A0003UR", tracker: "2300372722", name: "VFD405 \u2014 AID CCP5916-050" },
  { unit: "Trailer 1", make: "PJ Trailer", model: "Deckover", vin: "3CV1C2028R2663066", tracker: "2300395007", name: "Trailer 1 \u2014 PJ Trailer Deckover" },
  { unit: "SS406", make: "BLS", model: "VMX-B-PLUS-96-CB-4", vin: "329809", tracker: "", name: "SS406 \u2014 BLS VMX-B-PLUS-96-CB-4" },
  { unit: "Trailer 2", make: "", model: "", vin: "", tracker: "", name: "Trailer 2" },
  { unit: "SS407", make: "BLS", model: "VMX-B-PLUS-96-CB-4", vin: "329810", tracker: "", name: "SS407 \u2014 BLS VMX-B-PLUS-96-CB-4" },
  { unit: "Trailer 3", make: "", model: "", vin: "", tracker: "", name: "Trailer 3" },
  { unit: "VFD601", make: "AID", model: "CCP5916-125", vin: "T1YA475A0005UR", tracker: "2300373674", name: "VFD601 \u2014 AID CCP5916-125" },
  { unit: "DLT01", make: "Allmand", model: "25kW Diesel Light Tower", vin: "11-005514", tracker: "2300394047", name: "DLT01 \u2014 Allmand 25kW Diesel Light Tower" },
  { unit: "VFD602", make: "AID", model: "CCP5916-125", vin: "T1ZA382A0001UR", tracker: "2300364959", name: "VFD602 \u2014 AID CCP5916-125" },
  { unit: "DLT02", make: "", model: "", vin: "", tracker: "", name: "DLT02" },
  { unit: "VFD603", make: "AID", model: "CCP5916-125", vin: "T1ZA382A0004UR", tracker: "2300356036", name: "VFD603 \u2014 AID CCP5916-125" },
  { unit: "DLT03", make: "", model: "", vin: "", tracker: "", name: "DLT03" },
  { unit: "VFD604", make: "AID", model: "CCP5916-125", vin: "T1YA475A0010UR", tracker: "2300373293", name: "VFD604 \u2014 AID CCP5916-125" },
  { unit: "DLT04", make: "", model: "", vin: "", tracker: "", name: "DLT04" },
  { unit: "VFD605", make: "AID", model: "CCP5916-125", vin: "T1ZA382A0008UR", tracker: "2300373456", name: "VFD605 \u2014 AID CCP5916-125" },
  { unit: "Safety Trailer", make: "GSSE", model: "7x20 TA Combo", vin: "7NSBE2026TG003497", tracker: "", name: "Safety Trailer \u2014 GSSE 7x20 TA Combo" },
  { unit: "VFD801", make: "AID", model: "CCP5916-350", vin: "T88A448A0002PP", tracker: "2300370162", name: "VFD801 \u2014 AID CCP5916-350" },
  { unit: "VFD802", make: "AID", model: "CCP5916-350", vin: "T88A501A0002PP", tracker: "2300363983", name: "VFD802 \u2014 AID CCP5916-350" },
  { unit: "VFD803", make: "AID", model: "CCP5916-350", vin: "T88A284A0002PP", tracker: "2300370164", name: "VFD803 \u2014 AID CCP5916-350" },
  { unit: "VFD804", make: "AID", model: "CCP5916-350", vin: "T87A368A0002PP", tracker: "2300374919", name: "VFD804 \u2014 AID CCP5916-350" },
  { unit: "NG-350-01", make: "350kW Gen", model: "22-19-018P", vin: "1H9BF2129KM657452", tracker: "2300390224", name: "NG-350-01 \u2014 350kW Gen 22-19-018P" },
  { unit: "VFD805", make: "AID", model: "CCP5916-350", vin: "T88A495A0002PP", tracker: "2300370539", name: "VFD805 \u2014 AID CCP5916-350" },
  { unit: "NG-350-02", make: "350kW Gen", model: "22-23-045", vin: "1H9BF2123RM657036", tracker: "2300393876", name: "NG-350-02 \u2014 350kW Gen 22-23-045" },
  { unit: "VFD806", make: "AID", model: "CCP5916-350", vin: "T88A482A0002PP", tracker: "2300374303", name: "VFD806 \u2014 AID CCP5916-350" },
  { unit: "NG-350-03", make: "350kW Gen", model: "22-24-048", vin: "1H9BF2129RM657039", tracker: "2300395167", name: "NG-350-03 \u2014 350kW Gen 22-24-048" },
  { unit: "VFD807", make: "AID", model: "CCP5916-350", vin: "T87A329A0002PP", tracker: "2300372343", name: "VFD807 \u2014 AID CCP5916-350" },
  { unit: "NG-350-04", make: "350kW Gen", model: "22019-070P", vin: "1H9BF2128KM657524", tracker: "2300394608", name: "NG-350-04 \u2014 350kW Gen 22019-070P" },
  { unit: "VFD808", make: "AID", model: "CCP5916-350", vin: "T46A0985A001WV", tracker: "2300368685", name: "VFD808 \u2014 AID CCP5916-350" },
  { unit: "NG-350-05", make: "350kW Gen", model: "22019-015P", vin: "1H9BF2121JM657444", tracker: "2300394543", name: "NG-350-05 \u2014 350kW Gen 22019-015P" },
  { unit: "VFD809", make: "AID", model: "CCP5916-350", vin: "T41HX42A0001WV", tracker: "2300369347", name: "VFD809 \u2014 AID CCP5916-350" },
  { unit: "NG-350-06", make: "350kW Gen", model: "22-24-049", vin: "1H9BF2127RM657038", tracker: "2300394371", name: "NG-350-06 \u2014 350kW Gen 22-24-049" },
  { unit: "VFD810", make: "AID", model: "CCP5916-350", vin: "T24A0163A002WV", tracker: "2300371109", name: "VFD810 \u2014 AID CCP5916-350" },
  { unit: "NG-350-07", make: "350kW Gen", model: "22-18-036P", vin: "1H9BE2126JM657345", tracker: "2300394924", name: "NG-350-07 \u2014 350kW Gen 22-18-036P" },
  { unit: "VFD811", make: "AID", model: "MD200-EQS", vin: "T27A008A0001UR", tracker: "2300372838", name: "VFD811 \u2014 AID MD200-EQS" },
  { unit: "NG-350-08", make: "350kW Gen", model: "22-18-085P", vin: "1H9BF2122JM657422", tracker: "2300394368", name: "NG-350-08 \u2014 350kW Gen 22-18-085P" },
  { unit: "VFD812", make: "AID", model: "CCP5916-350", vin: "T42A0286A002WV", tracker: "2300373730", name: "VFD812 \u2014 AID CCP5916-350" },
  { unit: "NG-350-09", make: "350kW Gen", model: "22-18-078P", vin: "1H9BF2126JM657410", tracker: "2300391653", name: "NG-350-09 \u2014 350kW Gen 22-18-078P" },
  { unit: "NG-350-10", make: "350kW Gen", model: "22-14-010P", vin: "1H9BF2129ES657034", tracker: "2300396628", name: "NG-350-10 \u2014 350kW Gen 22-14-010P" },
  { unit: "NG-350-11", make: "350kW Gen", model: "22-18-068P", vin: "1H9BF212XXXXXX382", tracker: "2300399522", name: "NG-350-11 \u2014 350kW Gen 22-18-068P" },
  { unit: "NG-350-12", make: "350kW Gen", model: "22-25-017P", vin: "1H9BF2120RM657060", tracker: "2300401110", name: "NG-350-12 \u2014 350kW Gen 22-25-017P" },
  { unit: "PT601", make: "Parallel Trailer", model: "", vin: "1M9BU102XTN631198", tracker: "2300396928", name: "PT601 \u2014 Parallel Trailer" },
  { unit: "PT602", make: "Parallel Trailer", model: "", vin: "1M9BU1026TN631196", tracker: "2300400493", name: "PT602 \u2014 Parallel Trailer" },
  { unit: "PT603", make: "Parallel Trailer", model: "", vin: "1M9BU1022TN631096", tracker: "2300395297", name: "PT603 \u2014 Parallel Trailer" },
  { unit: "PT604", make: "Parallel Trailer", model: "", vin: "1M9BU1022TN631292", tracker: "2300396948", name: "PT604 \u2014 Parallel Trailer" },
  { unit: "PT605", make: "Parallel Trailer", model: "", vin: "1M9BU1025TN631321", tracker: "2300396896", name: "PT605 \u2014 Parallel Trailer" },
  { unit: "VFD813", make: "AID", model: "CCP5916-350", vin: "T42A0286A001WV", tracker: "2300374304", name: "VFD813 \u2014 AID CCP5916-350" },
  { unit: "NG-170-01", make: "170kW Gen", model: "11-17-030", vin: "1T9P42164HM737282", tracker: "2300400800", name: "NG-170-01 \u2014 170kW Gen 11-17-030" },
  { unit: "new 200", make: "AID", model: "MD200-EQS", vin: "T4ZA0147A002GH", tracker: "2300390215", name: "new 200 \u2014 AID MD200-EQS" },
  { unit: "NG-170-02", make: "170kW Gen", model: "11-19-163", vin: "7KNP31653LM000253", tracker: "2300400384", name: "NG-170-02 \u2014 170kW Gen 11-19-163" },
  { unit: "VFD", make: "AID", model: "MD350-EQS", vin: "T2YA417A0001UR", tracker: "", name: "VFD \u2014 AID MD350-EQS" },
  { unit: "NG-170-03", make: "170kW Gen", model: "11-19-040", vin: "7KNP3165XKM000622", tracker: "2300401609", name: "NG-170-03 \u2014 170kW Gen 11-19-040" },
  { unit: "NG-170-04", make: "170kW Gen", model: "", vin: "", tracker: "", name: "NG-170-04 \u2014 170kW Gen" },
  { unit: "NG-170-05", make: "", model: "", vin: "", tracker: "", name: "NG-170-05" },
  { unit: "NG-25-01", make: "25kW Gen", model: "", vin: "4T91A1628SB468168", tracker: "2300395062", name: "NG-25-01 \u2014 25kW Gen" },
  { unit: "TP401", make: "Atlas Copco", model: "Pac F44E", vin: "ITH0085881", tracker: "2300373797", name: "TP401 \u2014 Atlas Copco Pac F44E" },
  { unit: "D-25-01", make: "25kW Diesel Gen", model: "Wacker Neuson", vin: "5XFGB0610PM003276", tracker: "2300395163", name: "D-25-01 \u2014 25kW Diesel Gen Wacker Neuson" },
  { unit: "TP402", make: "Atlas Copco", model: "Pac F44E", vin: "ITH0085941", tracker: "2300368379", name: "TP402 \u2014 Atlas Copco Pac F44E" },
  { unit: "D-25-02", make: "25kW Gen", model: "QAS25", vin: "AC29085", tracker: "2300394322", name: "D-25-02 \u2014 25kW Gen QAS25" },
  { unit: "TP403", make: "Atlas Copco", model: "Pac F44E", vin: "ITH0085882", tracker: "2300368803", name: "TP403 \u2014 Atlas Copco Pac F44E" },
  { unit: "D-25-03", make: "25kW Gen", model: "QAS25", vin: "AC28954", tracker: "2300394995", name: "D-25-03 \u2014 25kW Gen QAS25" },
  { unit: "TP404", make: "Atlas Copco", model: "Pac F44E", vin: "ITH0086055", tracker: "2300368837", name: "TP404 \u2014 Atlas Copco Pac F44E" },
  { unit: "TP405", make: "Atlas Copco", model: "Pac F44E", vin: "", tracker: "2300374253", name: "TP405 \u2014 Atlas Copco Pac F44E" },
  { unit: "D-36-01", make: "36kW Diesel", model: "WhisperWatt", vin: "5SLBG1227KB026220", tracker: "2300394416", name: "D-36-01 \u2014 36kW Diesel WhisperWatt" },
  { unit: "TP406", make: "", model: "", vin: "", tracker: "", name: "TP406" },
  { unit: "TP407", make: "", model: "", vin: "", tracker: "", name: "TP407" },
  { unit: "TP601", make: "Atlas Copco", model: "Pac F66E", vin: "ITH0085233", tracker: "2300369467", name: "TP601 \u2014 Atlas Copco Pac F66E" },
  { unit: "TP602", make: "Atlas Copco", model: "Pac F66E", vin: "ITH0084927", tracker: "2300373668", name: "TP602 \u2014 Atlas Copco Pac F66E" },
  { unit: "TP603", make: "Atlas Copco", model: "Pac F66E", vin: "ITH0084926", tracker: "2300374682", name: "TP603 \u2014 Atlas Copco Pac F66E" },
  { unit: "TP604", make: "Atlas Copco", model: "Pac F66E", vin: "ITH0085342", tracker: "2300356012", name: "TP604 \u2014 Atlas Copco Pac F66E" },
  { unit: "TP605", make: "Atlas Copco", model: "Pac F66E", vin: "ITH0081965", tracker: "2300362873", name: "TP605 \u2014 Atlas Copco Pac F66E" },
  { unit: "TP801", make: "Atlas Copco", model: "Pac H108E", vin: "ITH0089191", tracker: "2300361030", name: "TP801 \u2014 Atlas Copco Pac H108E" },
  { unit: "TP802", make: "Atlas Copco", model: "Pac H108E", vin: "ITH0089084", tracker: "2300370313", name: "TP802 \u2014 Atlas Copco Pac H108E" },
  { unit: "TP803", make: "Atlas Copco", model: "Pac H108E", vin: "ITH0087998", tracker: "2300370533", name: "TP803 \u2014 Atlas Copco Pac H108E" },
  { unit: "TP804", make: "Atlas Copco", model: "Pac H108E", vin: "ITH0085814", tracker: "2300373171", name: "TP804 \u2014 Atlas Copco Pac H108E" },
  { unit: "TP805", make: "Atlas Copco", model: "Pac H108E", vin: "ITH0088753", tracker: "2300373257", name: "TP805 \u2014 Atlas Copco Pac H108E" },
  { unit: "TP806", make: "Atlas Copco", model: "Pac H108E", vin: "ITH0089249", tracker: "2300373748", name: "TP806 \u2014 Atlas Copco Pac H108E" },
  { unit: "TP807", make: "Atlas Copco", model: "Pac H108E", vin: "ITH0112472", tracker: "2300356230", name: "TP807 \u2014 Atlas Copco Pac H108E" },
  { unit: "TP808", make: "Atlas Copco", model: "Pac H108E", vin: "ITH0087970", tracker: "2300373749", name: "TP808 \u2014 Atlas Copco Pac H108E" },
  { unit: "TP809", make: "Atlas Copco", model: "Pac H108E", vin: "ITH0089358", tracker: "2300369861", name: "TP809 \u2014 Atlas Copco Pac H108E" },
  { unit: "TP810", make: "Atlas Copco", model: "Pac H108E", vin: "ITH0088056", tracker: "2300374435", name: "TP810 \u2014 Atlas Copco Pac H108E" },
  { unit: "TP811", make: "Atlas Copco", model: "Pac F88 E SS", vin: "ITH0088281", tracker: "2300362480", name: "TP811 \u2014 Atlas Copco Pac F88 E SS" },
  { unit: "TP812", make: "Atlas Copco", model: "Pac H108E", vin: "ITH0090127", tracker: "2300373569", name: "TP812 \u2014 Atlas Copco Pac H108E" },
  { unit: "TP813", make: "Atlas Copco", model: "Pac H108E", vin: "ITH0090889", tracker: "2300374444", name: "TP813 \u2014 Atlas Copco Pac H108E" },
  { unit: "new 8x8", make: "Atlas Copco", model: "Pac F88 E SS", vin: "ITH0125840", tracker: "", name: "new 8x8 \u2014 Atlas Copco Pac F88 E SS" },
  { unit: "new 10x8", make: "Atlas Copco", model: "Pac H108E", vin: "ITH0087539", tracker: "2300373026", name: "new 10x8 \u2014 Atlas Copco Pac H108E" },
  { unit: "LT001", make: "Allmand", model: "Nite Lite G Series", vin: "26-001618", tracker: "2300373703", name: "LT001 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT002", make: "Allmand", model: "Nite Lite G Series", vin: "26-001718", tracker: "2300371482", name: "LT002 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT003", make: "Allmand", model: "Nite Lite G Series", vin: "26-001724", tracker: "2300370745", name: "LT003 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT004", make: "Allmand", model: "Nite Lite G Series", vin: "26-001725", tracker: "2300371922", name: "LT004 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT005", make: "Allmand", model: "Nite Lite G Series", vin: "26-001713", tracker: "2300372544", name: "LT005 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT006", make: "Allmand", model: "Nite Lite G Series", vin: "26-001625", tracker: "2300367574", name: "LT006 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT007", make: "Allmand", model: "Nite Lite G Series", vin: "26-001751", tracker: "2300374400", name: "LT007 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT008", make: "Allmand", model: "Nite Lite G Series", vin: "26-001651", tracker: "2300368314", name: "LT008 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT009", make: "Allmand", model: "Nite Lite G Series", vin: "26-001751", tracker: "2300372170", name: "LT009 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT010", make: "Allmand", model: "Nite Lite G Series", vin: "26-001746", tracker: "2300373128", name: "LT010 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT011", make: "Allmand", model: "Nite Lite G Series", vin: "26-001715", tracker: "2300368373", name: "LT011 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT012", make: "Allmand", model: "Nite Lite G Series", vin: "26-001783", tracker: "2300372214", name: "LT012 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT013", make: "Allmand", model: "Nite Lite G Series", vin: "26-001622", tracker: "2300368357", name: "LT013 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT014", make: "Allmand", model: "Nite Lite G Series", vin: "26-001628", tracker: "2300371425", name: "LT014 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT015", make: "Allmand", model: "Nite Lite G Series", vin: "26-001721", tracker: "2300366172", name: "LT015 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT016", make: "Allmand", model: "Nite Lite G Series", vin: "26-001648", tracker: "2300371357", name: "LT016 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT017", make: "Allmand", model: "Nite Lite G Series", vin: "26-001630", tracker: "2300366619", name: "LT017 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT018", make: "Allmand", model: "Nite Lite G Series", vin: "26-001621", tracker: "2300371657", name: "LT018 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT019", make: "Allmand", model: "Nite Lite G Series", vin: "26-001689", tracker: "2300373051", name: "LT019 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT020", make: "Allmand", model: "Nite Lite G Series", vin: "26-001714", tracker: "2300370565", name: "LT020 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT021", make: "Allmand", model: "Nite Lite G Series", vin: "26-001650", tracker: "2300366492", name: "LT021 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT022", make: "Allmand", model: "Nite Lite G Series", vin: "26-001690", tracker: "2300371962", name: "LT022 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT023", make: "Allmand", model: "Nite Lite G Series", vin: "26-001629", tracker: "2300364513", name: "LT023 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT024", make: "Allmand", model: "Nite Lite G Series", vin: "26-001624", tracker: "2300368362", name: "LT024 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT025", make: "Allmand", model: "Nite Lite G Series", vin: "26-001743", tracker: "2300366097", name: "LT025 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT026", make: "Allmand", model: "Nite Lite G Series", vin: "26-001753", tracker: "2300370906", name: "LT026 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT027", make: "Allmand", model: "Nite Lite G Series", vin: "26-001760", tracker: "2300372386", name: "LT027 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT028", make: "Allmand", model: "Nite Lite G Series", vin: "26-001719", tracker: "2300368534", name: "LT028 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT029", make: "Allmand", model: "Nite Lite G Series", vin: "26-001747", tracker: "2300368528", name: "LT029 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT030", make: "Allmand", model: "Nite Lite G Series", vin: "26-001720", tracker: "2300364234", name: "LT030 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT031", make: "Allmand", model: "Nite Lite G Series", vin: "26-001752", tracker: "2300356244", name: "LT031 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT032", make: "Allmand", model: "Nite Lite G Series", vin: "26-001726", tracker: "2300363892", name: "LT032 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT033", make: "Allmand", model: "Nite Lite G Series", vin: "26-001764", tracker: "2300374695", name: "LT033 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT034", make: "Allmand", model: "Nite Lite G Series", vin: "26-001749", tracker: "2300373773", name: "LT034 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT035", make: "Allmand", model: "Nite Lite G Series", vin: "26-001723", tracker: "2300373219", name: "LT035 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT036", make: "Allmand", model: "Nite Lite G Series", vin: "26-001779", tracker: "2300373438", name: "LT036 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT037", make: "Allmand", model: "Nite Lite G Series", vin: "26-001749", tracker: "2300367575", name: "LT037 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT038", make: "Allmand", model: "Nite Lite G Series", vin: "26-001647", tracker: "2300373673", name: "LT038 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT039", make: "Allmand", model: "Nite Lite G Series", vin: "26-001627", tracker: "2300369364", name: "LT039 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT040", make: "Allmand", model: "Nite Lite G Series", vin: "26-001710", tracker: "2300369426", name: "LT040 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT041", make: "Allmand", model: "Nite Lite G Series", vin: "26-001711", tracker: "2300370585", name: "LT041 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT042", make: "Allmand", model: "Nite Lite G Series", vin: "26-001623", tracker: "2300374618", name: "LT042 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT043", make: "Allmand", model: "Nite Lite G Series", vin: "26-001649", tracker: "2300374319", name: "LT043 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT044", make: "Allmand", model: "Nite Lite G Series", vin: "26-001712", tracker: "2300368838", name: "LT044 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT045", make: "Allmand", model: "Nite Lite G Series", vin: "26-001722", tracker: "2300374330", name: "LT045 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT046", make: "Allmand", model: "Nite Lite G Series", vin: "26-001717", tracker: "2300365989", name: "LT046 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT047", make: "Allmand", model: "Nite Lite G Series", vin: "26-001626", tracker: "2300373493", name: "LT047 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT048", make: "Allmand", model: "Nite Lite G Series", vin: "26-001716", tracker: "2300356704", name: "LT048 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT049", make: "Allmand", model: "Nite Lite G Series", vin: "26-001744", tracker: "2300374421", name: "LT049 \u2014 Allmand Nite Lite G Series" },
  { unit: "LT050", make: "Allmand", model: "Nite Lite G Series", vin: "26-001631", tracker: "2300353289", name: "LT050 \u2014 Allmand Nite Lite G Series" },
  { unit: "001", make: "Electric Horsepower", model: "CREH-118", vin: "", tracker: "", name: "001 \u2014 Electric Horsepower CREH-118" },
  { unit: "002", make: "Electric Horsepower", model: "CREH-118", vin: "", tracker: "", name: "002 \u2014 Electric Horsepower CREH-118" },
  { unit: "003", make: "Electric Horsepower", model: "CREH-118", vin: "", tracker: "", name: "003 \u2014 Electric Horsepower CREH-118" },
  { unit: "004", make: "Electric Horsepower", model: "CREH-118", vin: "", tracker: "", name: "004 \u2014 Electric Horsepower CREH-118" },
  { unit: "005", make: "Electric Horsepower", model: "CREH-118", vin: "", tracker: "", name: "005 \u2014 Electric Horsepower CREH-118" },
  { unit: "006", make: "Electric Horsepower", model: "CREH-118", vin: "", tracker: "", name: "006 \u2014 Electric Horsepower CREH-118" },
  { unit: "007", make: "Electric Horsepower", model: "CREH-118", vin: "", tracker: "", name: "007 \u2014 Electric Horsepower CREH-118" },
  { unit: "008", make: "Electric Horsepower", model: "CREH-118", vin: "", tracker: "", name: "008 \u2014 Electric Horsepower CREH-118" },
  { unit: "009", make: "Electric Horsepower", model: "CREH-118", vin: "", tracker: "", name: "009 \u2014 Electric Horsepower CREH-118" },
  { unit: "010", make: "Electric Horsepower", model: "CREH-118", vin: "", tracker: "", name: "010 \u2014 Electric Horsepower CREH-118" },
  { unit: "011", make: "Electric Horsepower", model: "CREH-118", vin: "", tracker: "", name: "011 \u2014 Electric Horsepower CREH-118" },
  { unit: "012", make: "Electric Horsepower", model: "CREH-118", vin: "", tracker: "", name: "012 \u2014 Electric Horsepower CREH-118" },
  { unit: "013", make: "Electric Horsepower", model: "CREH-118", vin: "", tracker: "", name: "013 \u2014 Electric Horsepower CREH-118" },
  { unit: "014", make: "Electric Horsepower", model: "CREH-118", vin: "", tracker: "", name: "014 \u2014 Electric Horsepower CREH-118" },
  { unit: "015", make: "Electric Horsepower", model: "CREH-119", vin: "", tracker: "", name: "015 \u2014 Electric Horsepower CREH-119" },
  { unit: "016", make: "Electric Horsepower", model: "CREH-120", vin: "", tracker: "", name: "016 \u2014 Electric Horsepower CREH-120" },
  { unit: "017", make: "Electric Horsepower", model: "REH-110KW-DV-GP", vin: "", tracker: "", name: "017 \u2014 Electric Horsepower REH-110KW-DV-GP" },
  { unit: "018", make: "Electric Horsepower", model: "REH- 150-DV", vin: "", tracker: "", name: "018 \u2014 Electric Horsepower REH- 150-DV" },
  { unit: "019", make: "Electric Horsepower", model: "CREH-10KW-63 KW", vin: "", tracker: "", name: "019 \u2014 Electric Horsepower CREH-10KW-63 KW" },
  { unit: "020", make: "Electric Horsepower", model: "CREH-10 to 53", vin: "", tracker: "", name: "020 \u2014 Electric Horsepower CREH-10 to 53" },
  { unit: "021", make: "", model: "", vin: "", tracker: "", name: "021" },
  { unit: "022", make: "", model: "", vin: "", tracker: "", name: "022" },
  { unit: "023", make: "", model: "", vin: "", tracker: "", name: "023" },
  { unit: "024", make: "", model: "", vin: "", tracker: "", name: "024" },
  { unit: "025", make: "", model: "", vin: "", tracker: "", name: "025" },
  { unit: "026", make: "", model: "", vin: "", tracker: "", name: "026" },
  { unit: "027", make: "", model: "", vin: "", tracker: "", name: "027" },
  { unit: "028", make: "", model: "", vin: "", tracker: "", name: "028" },
  { unit: "029", make: "", model: "", vin: "", tracker: "", name: "029" },
  { unit: "030", make: "", model: "", vin: "", tracker: "", name: "030" },
  { unit: "031", make: "", model: "", vin: "", tracker: "", name: "031" },
  { unit: "032", make: "", model: "", vin: "", tracker: "", name: "032" },
  { unit: "033", make: "", model: "", vin: "", tracker: "", name: "033" },
  { unit: "034", make: "", model: "", vin: "", tracker: "", name: "034" },
  { unit: "035", make: "", model: "", vin: "", tracker: "", name: "035" },
  { unit: "036", make: "", model: "", vin: "", tracker: "", name: "036" },
  { unit: "037", make: "", model: "", vin: "", tracker: "", name: "037" },
  { unit: "038", make: "", model: "", vin: "", tracker: "", name: "038" },
  { unit: "039", make: "", model: "", vin: "", tracker: "", name: "039" },
  { unit: "040", make: "", model: "", vin: "", tracker: "", name: "040" },
  { unit: "041", make: "", model: "", vin: "", tracker: "", name: "041" },
  { unit: "042", make: "", model: "", vin: "", tracker: "", name: "042" },
  { unit: "043", make: "", model: "", vin: "", tracker: "", name: "043" },
  { unit: "044", make: "", model: "", vin: "", tracker: "", name: "044" },
  { unit: "045", make: "", model: "", vin: "", tracker: "", name: "045" },
  { unit: "046", make: "", model: "", vin: "", tracker: "", name: "046" },
  { unit: "047", make: "", model: "", vin: "", tracker: "", name: "047" },
  { unit: "048", make: "", model: "", vin: "", tracker: "", name: "048" },
  { unit: "049", make: "", model: "", vin: "", tracker: "", name: "049" },
  { unit: "050", make: "", model: "", vin: "", tracker: "", name: "050" },
  { unit: "051", make: "", model: "", vin: "", tracker: "", name: "051" },
  { unit: "052", make: "", model: "", vin: "", tracker: "", name: "052" },
  { unit: "053", make: "", model: "", vin: "", tracker: "", name: "053" },
  { unit: "054", make: "", model: "", vin: "", tracker: "", name: "054" },
  { unit: "055", make: "", model: "", vin: "", tracker: "", name: "055" },
  { unit: "056", make: "", model: "", vin: "", tracker: "", name: "056" },
  { unit: "057", make: "", model: "", vin: "", tracker: "", name: "057" },
  { unit: "058", make: "", model: "", vin: "", tracker: "", name: "058" },
  { unit: "059", make: "", model: "", vin: "", tracker: "", name: "059" },
  { unit: "060", make: "", model: "", vin: "", tracker: "", name: "060" },
  { unit: "DFP01", make: "Filter Technology", model: "22-30-4F-3-150-CS-BS-PB-DP", vin: "", tracker: "", name: "DFP01 \u2014 Filter Technology 22-30-4F-3-150-CS-BS-PB-DP" },
  { unit: "DFP02", make: "Filter Technology", model: "22-30-4F-3-150-CS-BS-PB-DP", vin: "", tracker: "", name: "DFP02 \u2014 Filter Technology 22-30-4F-3-150-CS-BS-PB-DP" },
  { unit: "DFP03", make: "Filter Technology", model: "22-30-4F-3-150-CS-BS-PB-DP", vin: "", tracker: "", name: "DFP03 \u2014 Filter Technology 22-30-4F-3-150-CS-BS-PB-DP" },
  { unit: "DFP04", make: "Filter Technology", model: "22-30-4F-3-150-CS-BS-PB-DP", vin: "", tracker: "", name: "DFP04 \u2014 Filter Technology 22-30-4F-3-150-CS-BS-PB-DP" },
  { unit: "SFP01", make: "Filter Technology", model: "22-30-4F-3-150-CS-BS-PB-DP", vin: "", tracker: "", name: "SFP01 \u2014 Filter Technology 22-30-4F-3-150-CS-BS-PB-DP" },
  { unit: "SFP02", make: "Filter Technology", model: "22-30-4F-3-150-CS-BS-PB-DP", vin: "", tracker: "", name: "SFP02 \u2014 Filter Technology 22-30-4F-3-150-CS-BS-PB-DP" },
];
