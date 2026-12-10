// FIELD OFFICER TRACKER - FARMER PROFILE SYSTEM

const FARMER_KEY = 'fieldOfficerTracker_farmers_v1';
const AI_KEY = 'fieldOfficerTracker_inseminations_v1';
const VILLAGE_KEY = 'fieldOfficerTracker_villages_v1';
const VISIT_VILLAGE_KEY = 'fieldOfficerTracker_visit_villages_v1';

let villages = [];

try {
  villages = JSON.parse(localStorage.getItem(VILLAGE_KEY) || '[]');
  if (!Array.isArray(villages)) villages = [];
} catch (e) {
  villages = [];
}

let visitVillages = [];

try {
  visitVillages = JSON.parse(localStorage.getItem(VISIT_VILLAGE_KEY) || '[]');
  if (!Array.isArray(visitVillages)) visitVillages = [];
} catch (e) {
  visitVillages = [];
}

let farmers = [];
let inseminations = [];

try {
  farmers = JSON.parse(localStorage.getItem(FARMER_KEY) || '[]');
  if (!Array.isArray(farmers)) farmers = [];
} catch (e) {
  farmers = [];
}

try {
  inseminations = JSON.parse(localStorage.getItem(AI_KEY) || '[]');
  if (!Array.isArray(inseminations)) inseminations = [];
} catch (e) {
  inseminations = [];
}

// ======================================
// VILLAGE / AREA MANAGEMENT
// ======================================

function getAllVillages() {
  const farmerVillages = farmers
    .map(f => String(f.village || '').trim())
    .filter(Boolean);

  return uniqueCaseInsensitive([
    ...villages,
    ...farmerVillages
  ]).sort((a, b) => a.localeCompare(b, 'si'));
}

function saveVillages() {
  villages = uniqueCaseInsensitive(villages);

  localStorage.setItem(VILLAGE_KEY, JSON.stringify(villages));
}

function refreshVillageDropdown(selectedValue = null) {
  const select = document.getElementById('profileVillage');
  if (!select) return;

  const currentValue =
    selectedValue !== null ? selectedValue : select.value;

  const allVillages = getAllVillages();

  select.innerHTML = '';

  const defaultOption = document.createElement('option');
  defaultOption.value = '';
  defaultOption.textContent = '-- ප්‍රදේශය තෝරන්න --';
  select.appendChild(defaultOption);

  allVillages.forEach(village => {
    const option = document.createElement('option');
    option.value = village;
    option.textContent = village;
    select.appendChild(option);
  });

  const matchedVillage = allVillages.find(
    village => normalizeFarmerMatchValue(village) === normalizeFarmerMatchValue(currentValue)
  );
  if (matchedVillage) select.value = matchedVillage;
}

function addVillage(villageName) {
  const name = String(villageName || '').trim();

  if (!name) {
    alert('ප්‍රදේශයේ නම ඇතුළත් කරන්න.');
    return false;
  }

  const exists = getAllVillages().some(
    v => normalizeFarmerMatchValue(v) === normalizeFarmerMatchValue(name)
  );

  if (!exists) {
    villages.push(name);
    saveVillages();
  }

  refreshVillageDropdown(name);
  return true;
}

function initializeVillageManagement() {
  refreshVillageDropdown();

  const addButton = document.getElementById('addVillageBtn');
  const input = document.getElementById('newVillageName');

  if (!addButton || !input) return;

  addButton.addEventListener('click', () => {
    if (addVillage(input.value)) {
      input.value = '';
    }
  });

  input.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addButton.click();
    }
  });
}

// ======================================
// FARM VISIT VILLAGE MANAGEMENT
// ======================================

function getAllVisitVillages() {
  return uniqueCaseInsensitive([
    ...getAllVillages(),
    ...visitVillages
  ]).sort((a, b) => a.localeCompare(b, 'si'));
}

function saveVisitVillages() {
  visitVillages = uniqueCaseInsensitive(visitVillages);

  localStorage.setItem(VISIT_VILLAGE_KEY, JSON.stringify(visitVillages));
}

function refreshVisitVillageDropdown(selectedValue = null) {
  const select = document.getElementById('village');
  if (!select) return;

  const currentValue =
    selectedValue !== null ? selectedValue : select.value;

  const allVillages = getAllVisitVillages();

  select.innerHTML = '';

  const defaultOption = document.createElement('option');
  defaultOption.value = '';
  defaultOption.textContent = '-- ප්‍රදේශය තෝරන්න --';
  select.appendChild(defaultOption);

  allVillages.forEach(village => {
    const option = document.createElement('option');
    option.value = village;
    option.textContent = village;
    select.appendChild(option);
  });

  const matchedVillage = allVillages.find(
    village => normalizeFarmerMatchValue(village) === normalizeFarmerMatchValue(currentValue)
  );
  if (matchedVillage) select.value = matchedVillage;
}

function addVisitVillage(villageName) {
  const name = String(villageName || '').trim();

  if (!name) {
    alert('ප්‍රදේශයේ නම ඇතුළත් කරන්න.');
    return false;
  }

  const exists = getAllVisitVillages().some(
    v => normalizeFarmerMatchValue(v) === normalizeFarmerMatchValue(name)
  );

  if (!exists) {
    visitVillages.push(name);
    saveVisitVillages();
  }

  refreshVisitVillageDropdown(name);
  return true;
}

function initializeVisitVillageManagement() {
  refreshVisitVillageDropdown();

  const addButton = document.getElementById('addVisitVillageBtn');
  const input = document.getElementById('newVisitVillageName');

  if (!addButton || !input) return;

  addButton.addEventListener('click', () => {
    if (addVisitVillage(input.value)) {
      input.value = '';
    }
  });

  input.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addButton.click();
    }
  });
}

function backupBeforeProfileChange() {
  try {
    const visits = JSON.parse(localStorage.getItem('fieldOfficerTracker_v1') || '[]');
    const oldFarmers = JSON.parse(localStorage.getItem(FARMER_KEY) || '[]');
    const oldAI = JSON.parse(localStorage.getItem(AI_KEY) || '[]');

    if (!Array.isArray(visits) ||
        !Array.isArray(oldFarmers) ||
        !Array.isArray(oldAI)) return;

    if (!oldFarmers.length && !oldAI.length) return;

    const key = 'fieldOfficerTracker_autoBackup_v1';
    let backups = JSON.parse(localStorage.getItem(key) || '[]');
    if (!Array.isArray(backups)) backups = [];

    const snapshot = {
      savedAt: new Date().toISOString(),
      visits,
      farmers: oldFarmers,
      inseminations: oldAI
    };

    const signature = JSON.stringify(snapshot);
    if (!backups.length ||
        JSON.stringify(backups[0].farmers || []) !== JSON.stringify(oldFarmers) ||
        JSON.stringify(backups[0].inseminations || []) !== JSON.stringify(oldAI)) {
      backups.unshift(snapshot);
      localStorage.setItem(key, JSON.stringify(backups.slice(0, 3)));
    }
  } catch (e) {
    console.log('Profile auto backup error:', e);
  }
}

function saveFarmers() {
  backupBeforeProfileChange();
  localStorage.setItem(FARMER_KEY, JSON.stringify(farmers));
  if (typeof refreshAreaStatisticsDashboard === 'function') {
    refreshAreaStatisticsDashboard();
  }
  if (window.syncProfileData) window.syncProfileData();
}

function saveInseminations() {
  backupBeforeProfileChange();
  localStorage.setItem(AI_KEY, JSON.stringify(inseminations));
  if (window.syncProfileData) window.syncProfileData();
}

function createFarmerId() {
  return 'farmer_' + Date.now().toString(36) +
    Math.random().toString(36).slice(2, 9);
}

function createRecordId() {
  return 'ai_' + Date.now().toString(36) +
    Math.random().toString(36).slice(2, 9);
}

// සත්ව වර්ගයක මුළු ගණන
function calculateAnimalTotal(animal) {
  if (animal && (
    Object.prototype.hasOwnProperty.call(animal, 'eggLaying') ||
    Object.prototype.hasOwnProperty.call(animal, 'eggNotLaying') ||
    Object.prototype.hasOwnProperty.call(animal, 'meat') ||
    Object.prototype.hasOwnProperty.call(animal, 'village') ||
    Object.prototype.hasOwnProperty.call(animal, 'legacyUnclassified')
  )) {
    return Number(animal.eggLaying || 0) +
      Number(animal.eggNotLaying || 0) +
      Number(animal.meat || 0) +
      Number(animal.village || 0) +
      Number(animal.legacyUnclassified || 0);
  }

  return Number(animal.female || 0) +
    Number(animal.male || 0) +
    Number(animal.femaleYoung || 0) +
    Number(animal.maleYoung || 0) +
    Number(animal.young || 0);
}

// මාස 3කින් Livestock Update කළ යුතුද?
function isLivestockUpdateDue(farmer) {
  if (!farmer.livestockUpdatedAt) return true;

  const last = new Date(farmer.livestockUpdatedAt);
  const next = new Date(last);
  next.setMonth(next.getMonth() + 3);

  return new Date() >= next;
}

// Farm Visit GPS Location එක Farmer Profile එකට ගැළපීමෙන් එකතු කිරීම
function normalizeFarmerMatchValue(value) {
  return String(value || '').normalize('NFC').trim().toLocaleLowerCase().replace(/\s+/g, ' ');
}

function uniqueCaseInsensitive(values) {
  const unique = new Map();
  values.forEach(value => {
    const original = String(value || '').trim();
    const key = normalizeFarmerMatchValue(original);
    if (key && !unique.has(key)) unique.set(key, original);
  });
  return [...unique.values()];
}

function isVisitForFarmer(visit, farmer) {
  if (!visit || !farmer) return false;

  if (visit.farmerId) {
    return !!farmer.id && String(visit.farmerId) === String(farmer.id);
  }

  const visitName = normalizeFarmerMatchValue(visit.name);
  const farmerName = normalizeFarmerMatchValue(farmer.name);
  if (!visitName || !farmerName || visitName !== farmerName) return false;

  const visitReg = normalizeFarmerMatchValue(visit.reg);
  const farmerReg = normalizeFarmerMatchValue(farmer.reg);
  if (visitReg && farmerReg && visitReg !== farmerReg) return false;

  const visitPhone = normalizeFarmerMatchValue(visit.phone);
  const farmerPhone = normalizeFarmerMatchValue(farmer.phone);
  if ((!visitReg || !farmerReg) && visitPhone && farmerPhone &&
      visitPhone !== farmerPhone) return false;

  return true;
}

// Farmer Profile එකේ Reg. අංකය ගැළපෙන සියලු පැරණි Farm Visit වලට එක් කිරීම.
function syncFarmerRegistrationToVisits(farmer) {
  if (!farmer || !farmer.reg || !Array.isArray(visits)) return false;
  const registrationNo = String(farmer.reg).trim();
  if (!registrationNo) return false;
  let changed = false;
  visits.forEach(visit => {
    if (!isVisitForFarmer(visit, farmer)) return;
    if (!String(visit.reg || '').trim()) {
      visit.reg = registrationNo;
      if (visit.status === 'new') visit.status = 'registered';
      changed = true;
    }
  });
  return changed;
}

// Farm Visit එකකින් අලුත් Reg. අංකයක් ලැබුණොත් Farmer Profile එකටත් සම්බන්ධ කරයි.
function syncFarmerRegistrationFromVisit(visit) {
  if (!visit || !String(visit.reg || '').trim() || !Array.isArray(farmers)) return false;
  let farmer = visit.farmerId
    ? farmers.find(f => String(f.id) === String(visit.farmerId))
    : null;
  if (!farmer) farmer = farmers.find(f => isVisitForFarmer(visit, f));
  if (!farmer) return false;
  const visitReg = normalizeFarmerMatchValue(visit.reg);
  const farmerReg = normalizeFarmerMatchValue(farmer.reg);
  if (farmerReg && farmerReg !== visitReg) return false;
  let changed = false;
  if (!farmerReg) {
    farmer.reg = String(visit.reg).trim();
    farmer.status = 'registered';
    farmer.updatedAt = new Date().toISOString();
    changed = true;
  }
  if (syncFarmerRegistrationToVisits(farmer)) changed = true;
  if (changed) saveFarmers();
  return changed;
}

function getLatestFarmerVisitLocation(farmer) {
  if (!farmer || !Array.isArray(visits)) return null;
  const matches = visits.filter(visit =>
    isVisitForFarmer(visit, farmer) &&
    visit.latitude !== '' && visit.latitude !== null &&
    visit.longitude !== '' && visit.longitude !== null &&
    Number.isFinite(Number(visit.latitude)) &&
    Number.isFinite(Number(visit.longitude))
  );

  matches.sort((a, b) => {
    const aTime = new Date(a.gpsTimestamp || a.date || 0).getTime() || 0;
    const bTime = new Date(b.gpsTimestamp || b.date || 0).getTime() || 0;
    return bTime - aTime;
  });

  return matches[0] || null;
}

function syncFarmerLocationFromVisit(visit) {
  if (!visit || !Array.isArray(farmers)) return false;

  let farmer = visit.farmerId
    ? farmers.find(f => String(f.id) === String(visit.farmerId))
    : null;

  if (!farmer) {
    farmer = farmers.find(f => isVisitForFarmer(visit, f));
  }

  if (!farmer ||
      visit.latitude === '' || visit.latitude === null ||
      visit.longitude === '' || visit.longitude === null ||
      !Number.isFinite(Number(visit.latitude)) ||
      !Number.isFinite(Number(visit.longitude))) return false;

  const visitTime = new Date(visit.gpsTimestamp || visit.date || Date.now()).getTime();
  const savedTime = farmer.locationUpdatedAt
    ? new Date(farmer.locationUpdatedAt).getTime()
    : 0;

  if (farmer.latitude && farmer.longitude &&
      (!Number.isFinite(visitTime) || visitTime < savedTime)) return false;

  const latitude = String(visit.latitude);
  const longitude = String(visit.longitude);
  if (String(farmer.latitude || '') === latitude &&
      String(farmer.longitude || '') === longitude) return false;

  farmer.latitude = latitude;
  farmer.longitude = longitude;
  farmer.gpsAccuracy = visit.gpsAccuracy || '';
  farmer.locationUpdatedAt = visit.gpsTimestamp || new Date().toISOString();
  farmer.locationSourceVisitId = visit.id || '';
  farmer.updatedAt = new Date().toISOString();

  saveFarmers();
  return true;
}

// Farmer Profile එකක් Save කිරීම
function addFarmerProfile(data) {
  const previousVisitLocation = getLatestFarmerVisitLocation({
    name: data.name,
    reg: data.reg,
    phone: data.phone
  });
  const farmer = {
    id: createFarmerId(),
    name: data.name || '',
    honorific: data.honorific || 'මහතා',
    reg: data.reg || '',
    phone: data.phone || '',
    status: data.status || 'new',
    village: data.village || '',
    latitude: data.latitude || previousVisitLocation?.latitude || '',
    longitude: data.longitude || previousVisitLocation?.longitude || '',
    gpsAccuracy: data.gpsAccuracy || previousVisitLocation?.gpsAccuracy || '',
    locationUpdatedAt: data.locationUpdatedAt || previousVisitLocation?.gpsTimestamp || '',
    locationSourceVisitId: previousVisitLocation?.id || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    livestock: data.livestock || {},
    livestockUpdatedAt: new Date().toISOString(),
    livestockHistory: []
  };

  farmers.push(farmer);

  // Profile එකට Reg. අංකයක් සමඟ එක් කළේ නම් පෙර තිබූ ගැළපෙන Visits වලටත් එය එක් කරයි.
  if (farmer.reg) syncFarmerRegistrationToVisits(farmer);

  saveFarmers();

  return farmer;
}

// මාස 3ක Livestock Update එකක්
function updateFarmerLivestock(farmerId, livestock, shouldSave = true) {
  const farmer = farmers.find(f => f.id === farmerId);

  if (!farmer) throw new Error('Farmer not found');

  if (farmer.livestock && farmer.livestockUpdatedAt) {
    farmer.livestockHistory = farmer.livestockHistory || [];

    farmer.livestockHistory.push({
      updatedAt: farmer.livestockUpdatedAt,
      livestock: JSON.parse(JSON.stringify(farmer.livestock))
    });
  }

  farmer.livestock = livestock;
  farmer.livestockUpdatedAt = new Date().toISOString();
  farmer.updatedAt = new Date().toISOString();

  // Reg. අංකය එකතු/වෙනස් කළ විට ගැළපෙන පැරණි Farm Visit සටහන් යාවත්කාලීන කරයි.
  if (farmer.reg) syncFarmerRegistrationToVisits(farmer);

  if (shouldSave) saveFarmers();
}

// Farmer Profile එකේ සාමාන්‍ය විස්තර Update කිරීම
function updateFarmerProfile(farmerId, data, shouldSave = true) {
  const farmer = farmers.find(f => f.id === farmerId);

  if (!farmer) throw new Error('Farmer not found');

  farmer.name = (data.name !== undefined && data.name !== null ? data.name : farmer.name);
  farmer.honorific = (data.honorific !== undefined && data.honorific !== null ? data.honorific : (farmer.honorific || 'මහතා'));
  farmer.reg = (data.reg !== undefined && data.reg !== null ? data.reg : farmer.reg);
  farmer.phone = (data.phone !== undefined && data.phone !== null ? data.phone : farmer.phone);
  farmer.status = (data.status !== undefined && data.status !== null ? data.status : farmer.status);
  farmer.village = (data.village !== undefined && data.village !== null ? data.village : farmer.village);
  farmer.latitude = (data.latitude !== undefined && data.latitude !== null ? data.latitude : farmer.latitude);
  farmer.longitude = (data.longitude !== undefined && data.longitude !== null ? data.longitude : farmer.longitude);
  farmer.updatedAt = new Date().toISOString();

  if (shouldSave) saveFarmers();
}

// AI වාර්තාවක් Save කළ විට අදාළ Farm Visit එකත් ස්වයංක්‍රීයව සෑදීම
function createAiFarmVisit(record) {
  if (!record || !Array.isArray(visits)) return null;

  // එකම AI වාර්තාවට Visit දෙකක් සෑදීම වළක්වයි.
  if (visits.some(v => String(v.aiRecordId || '') === String(record.id))) {
    return null;
  }

  const farmer = farmers.find(
    f => String(f.id) === String(record.farmerId)
  );
  const external = record.externalFarmer || {};

  const name = String(farmer?.name || external.name || '').trim();
  if (!name || !record.inseminationDate) return null;

  const reg = farmer?.reg || external.reg || '';

  const visit = {
    id: 'ai_visit_' + record.id,
    aiRecordId: record.id,
    voucherNo: record.voucherNo ? String(record.voucherNo).trim() : '',
    farmerId: record.farmerId || '',
    name,
    reg,
    phone: farmer?.phone || external.phone || '',
    status: farmer
      ? (farmer.status || 'registered')
      : (reg ? 'registered' : 'new'),
    date: record.inseminationDate,
    village: farmer?.village || external.village || '',
    activity: 'කෘතීම සිංචන',
    notes: [
      'AI වාර්තාව',
      record.species ? 'සත්ව වර්ගය: ' + record.species : '',
      record.animalTag ? 'සත්ව අංකය: ' + record.animalTag : '',
      record.semenStrawNo ? 'Straw No: ' + record.semenStrawNo : '',
      record.officer ? 'නිලධාරියා: ' + record.officer : '',
      record.isHistorical ? 'පැරණි AI වාර්තාව' : ''
    ].filter(Boolean).join(' | '),
    latitude: '',
    longitude: '',
    gpsAccuracy: '',
    gpsTimestamp: ''
  };

  visits.push(visit);

  // දැනට තිබෙන Farm Visit Save ක්‍රමයම භාවිත කරයි.
  if (typeof save === 'function') save();

  return visit;
}

// කෘත්‍රිම සිංචන වාර්තාවක් Save කිරීම
function addInseminationRecord(data) {
  const record = {
    id: createRecordId(),
    farmerId: data.farmerId,
    ...(data.externalFarmer ? {
      externalFarmer: {
        name: data.externalFarmer.name || '',
        phone: data.externalFarmer.phone || '',
        village: data.externalFarmer.village || '',
        reg: data.externalFarmer.reg || ''
      }
    } : {}),
    species: data.species || '',
    animalTag: data.animalTag || '',
    inseminationDate: data.inseminationDate || '',
    semenStrawNo: data.semenStrawNo || '',
    ...(data.voucherNo ? { voucherNo: String(data.voucherNo).trim() } : {}),
    officer: data.officer || '',
    isHistorical: data.isHistorical === true,
    historicalFollowupPending: data.isHistorical === true,
    historicalFollowupStep: data.isHistorical === true ? 'heat' : '',
    pregnancyCheckDate: '',
    result: 'not_checked',
    heatReturnStatus: 'pending',
    heatReturnCheckedAt: '',
    calvingStatus: 'pending',
    calfGender: '',
    createdAt: new Date().toISOString()
  };

  inseminations.push(record);
  createAiFarmVisit(record);
  saveInseminations();

  return record;
}
// LIVESTOCK INPUT SYSTEM

const livestockTypes = [
  {id:'goats',name:'එළුවන්',breeding:true},
  {id:'cattle',name:'ගවයන්',breeding:true},
  {id:'buffalo',name:'මී ගවයන්',breeding:true},
  {id:'chickens',name:'කුකුළන්'},
  {id:'quail',name:'වටුවන්'},
  {id:'pigs',name:'ඌරන්'},
  {id:'other',name:'වෙනත් සතුන්'}
];

let selectedLivestockTypes = [];

function renderLivestockInputs(){
  const box=document.getElementById('livestockInputs');
  if(!box)return;

  box.innerHTML=`
    <h3>සත්ව වර්ග තෝරන්න</h3>
    <div id="livestockTypeChoices" class="card"></div>
    <div id="livestockTypeForms"></div>
  `;

  const choices=document.getElementById('livestockTypeChoices');
  choices.innerHTML=livestockTypes.map(a=>`
    <label style="display:flex;align-items:center;gap:10px">
      <input type="checkbox" id="select_${a.id}" value="${a.id}"
        style="width:auto">
      ${a.name}
    </label>
  `).join('');

  const forms=document.getElementById('livestockTypeForms');
  forms.innerHTML=livestockTypes.map(a=>`
    <div class="card" id="form_${a.id}" style="display:none;background:#f8faf8">
      <h3>${a.name}</h3>
      ${a.id==='chickens' ? `
        <h4>🥚 බිත්තර සඳහා ඇති කරන කුකුළන්</h4>
        <label>බිත්තර දමන කිකිළියන්</label>
        <input type="number" min="0" id="chickens_eggLaying" value="0">
        <label>තවම බිත්තර නොදමන කිකිළියන්</label>
        <input type="number" min="0" id="chickens_eggNotLaying" value="0">
        <hr>
        <h4>🥩 මස් සඳහා ඇති කරන කුකුළන්</h4>
        <input type="number" min="0" id="chickens_meat" value="0">
        <hr>
        <h4>🐓 ගම් කුකුළන්</h4>
        <input type="number" min="0" id="chickens_village" value="0">
        <div id="chickens_legacyBox" style="display:none">
          <hr>
          <label>පැරණි වාර්තාවේ වර්ගීකරණය නොකළ කුකුළන්</label>
          <input type="number" min="0" id="chickens_legacyUnclassified" value="0">
          <small>පැරණි දත්ත ආරක්ෂා කර ඇත. අලුත් වර්ගවලට බෙදා ඇත්නම් මෙය 0 කරන්න.</small>
        </div>
        <p>මුළු කුකුළන් ගණන: <b id="chickens_total">0</b></p>
      ` : `
        <label>ගැහැණු සතුන්</label>
        <input type="number" min="0" id="${a.id}_female" value="0">
        <label>පිරිමි සතුන්</label>
        <input type="number" min="0" id="${a.id}_male" value="0">
        <label>ගැහැණු පැටවුන්</label>
        <input type="number" min="0" id="${a.id}_femaleYoung" value="0">
        <label>පිරිමි පැටවුන්</label>
        <input type="number" min="0" id="${a.id}_maleYoung" value="0">
        <p>මුළු පැටවුන් ගණන: <b id="${a.id}_youngTotal">0</b></p>
        <p>මුළු සතුන් ගණන: <b id="${a.id}_total">0</b></p>
      `}
      ${a.breeding?`
        <hr>
        <label>පළමු පැටවා බිහිකළ සතුන්</label>
        <input type="number" min="0" id="${a.id}_firstCalved" value="0">
        <label>තවම පැටවෙකු නොලැබූ, ගැබ් ගැනීමට සුදුසු සතුන්</label>
        <input type="number" min="0" id="${a.id}_eligible" value="0">
        <label>ජීවිත කාලය තුළ පැටවුන් 4ක් හෝ වැඩි ගණනක් ලැබූ සතුන්</label>
        <input type="number" min="0" id="${a.id}_multipleBirths" value="0">
      `:''}
    </div>
  `).join('');

  livestockTypes.forEach(a=>{
    const checkbox=document.getElementById('select_'+a.id);
    checkbox.addEventListener('change',()=>{
      const form=document.getElementById('form_'+a.id);
      form.style.display=checkbox.checked?'block':'none';
      if(checkbox.checked && !selectedLivestockTypes.includes(a.id)){
        selectedLivestockTypes.push(a.id);
      }else if(!checkbox.checked){
        selectedLivestockTypes=selectedLivestockTypes.filter(id=>id!==a.id);
      }
      updateProductionFields();
    });

    if(a.id==='chickens'){
      ['eggLaying','eggNotLaying','meat','village','legacyUnclassified']
        .forEach(type=>{
          const input=document.getElementById('chickens_'+type);
          if(input) input.addEventListener('input',()=>updateAnimalTotal('chickens'));
        });
    }else{
      ['female','male','femaleYoung','maleYoung'].forEach(type=>{
        document.getElementById(a.id+'_'+type)
          .addEventListener('input',()=>updateAnimalTotal(a.id));
      });
    }
  });
}

function setSelectedLivestockTypes(types=[]){
  selectedLivestockTypes=[...new Set(types)];
  livestockTypes.forEach(a=>{
    const checkbox=document.getElementById('select_'+a.id);
    const form=document.getElementById('form_'+a.id);
    if(!checkbox || !form)return;
    checkbox.checked=selectedLivestockTypes.includes(a.id);
    form.style.display=checkbox.checked?'block':'none';
  });
  updateProductionFields();
}

function updateProductionFields(){
  const groups = {
    milkCattleFields: ['cattle'],
    milkBuffaloFields: ['buffalo'],
    milkGoatFields: ['goats'],
    goatMeatFields: ['goats'],
    chickenEggFields: ['chickens'],
    chickenMeatFields: ['chickens'],
    quailEggFields: ['quail'],
    pigMeatFields: ['pigs']
  };

  Object.entries(groups).forEach(([elementId, species])=>{
    const el=document.getElementById(elementId);
    if(el) el.style.display=species.some(id=>
      selectedLivestockTypes.includes(id)
    )?'block':'none';
  });
}

function updateAnimalTotal(id){
  if(id==='chickens'){
    const total=['eggLaying','eggNotLaying','meat','village','legacyUnclassified']
      .reduce((sum,type)=>{
        const el=document.getElementById('chickens_'+type);
        return sum+Number(el?.value||0);
      },0);
    const totalEl=document.getElementById('chickens_total');
    if(totalEl) totalEl.textContent=total;
    return;
  }

  const female=Number(document.getElementById(id+'_female').value||0);
  const male=Number(document.getElementById(id+'_male').value||0);
  const femaleYoung=Number(document.getElementById(id+'_femaleYoung').value||0);
  const maleYoung=Number(document.getElementById(id+'_maleYoung').value||0);
  const young=femaleYoung+maleYoung;

  document.getElementById(id+'_youngTotal').textContent=young;
  document.getElementById(id+'_total').textContent=female+male+young;
}

function collectLivestockData(existingLivestock={}){
  const data=JSON.parse(JSON.stringify(existingLivestock||{}));

  livestockTypes.forEach(a=>{
    if(!data[a.id])data[a.id]={};

    if(!selectedLivestockTypes.includes(a.id))return;

    const old=data[a.id];
    let animal;

    if(a.id==='chickens'){
      animal={
        ...old,
        eggLaying:Number(document.getElementById('chickens_eggLaying').value||0),
        eggNotLaying:Number(document.getElementById('chickens_eggNotLaying').value||0),
        meat:Number(document.getElementById('chickens_meat').value||0),
        village:Number(document.getElementById('chickens_village').value||0),
        legacyUnclassified:Number(document.getElementById('chickens_legacyUnclassified')?.value||0)
      };
    }else{
      animal={
        ...old,
        female:Number(document.getElementById(a.id+'_female').value||0),
        male:Number(document.getElementById(a.id+'_male').value||0),
        femaleYoung:Number(document.getElementById(a.id+'_femaleYoung').value||0),
        maleYoung:Number(document.getElementById(a.id+'_maleYoung').value||0)
      };
    }

    // පැරණි young අගය වෙනස් නොකර ආරක්ෂා කරයි.
    animal.total=calculateAnimalTotal(animal);

    if(a.breeding){
      animal.firstCalved=Number(document.getElementById(a.id+'_firstCalved').value||0);
      animal.eligibleForPregnancy=Number(document.getElementById(a.id+'_eligible').value||0);
      animal.moreThanThreeOffspring=Number(document.getElementById(a.id+'_multipleBirths').value||0);
    }

    data[a.id]=animal;
  });

  data.selectedSpecies=[...selectedLivestockTypes];

  // තෝරාගත් සත්ව වර්ගවල නිෂ්පාදන පමණක් Update කරයි.
  // තෝරා නොගත් වර්ගවල පැරණි දත්ත ආරක්ෂා කරයි.
  const selected = selectedLivestockTypes;

  if(selected.includes('cattle')){
    data.milkAnimals=Number(document.getElementById('milkAnimals').value||0);
    data.milkLitres=Number(document.getElementById('milkLitres').value||0);
  }
  if(selected.includes('buffalo')){
    data.buffaloMilkAnimals=Number(document.getElementById('buffaloMilkAnimals').value||0);
    data.buffaloMilkLitres=Number(document.getElementById('buffaloMilkLitres').value||0);
  }
  if(selected.includes('goats')){
    data.goatMilkAnimals=Number(document.getElementById('goatMilkAnimals').value||0);
    data.goatMilkLitres=Number(document.getElementById('goatMilkLitres').value||0);
    data.monthlyGoatMeat=Number(document.getElementById('monthlyGoatMeat').value||0);
  }
  if(selected.includes('chickens')){
    data.dailyChickenEggs=Number(document.getElementById('dailyChickenEggs').value||0);
    data.monthlyChickenMeat=Number(document.getElementById('monthlyChickenMeat').value||0);
  }
  if(selected.includes('quail')){
    data.dailyQuailEggs=Number(document.getElementById('dailyQuailEggs').value||0);
  }
  if(selected.includes('pigs')){
    data.monthlyPork=Number(document.getElementById('monthlyPork').value||0);
  }

  // පැරණි dailyEggs දත්ත වෙනස් නොකර තබා ගනී.
  data.dailyEggs=Number(existingLivestock.dailyEggs||0);

  return data;
}

// Farmer Profile Dropdown
function refreshFarmerSelect(){
 refreshVillageDropdown();
 refreshVisitVillageDropdown();
 const visitSelect=document.getElementById('visitFarmerSelect');
 if(visitSelect){
  const previous=visitSelect.value;
  visitSelect.innerHTML='<option value="">-- ගොවියෙක් තෝරන්න / Select Farmer --</option>';
  farmers.forEach(f=>{
   const option=document.createElement('option');
   option.value=f.id;
   option.textContent=f.name+(f.reg?' ('+f.reg+')':'');
   visitSelect.appendChild(option);
  });
  if(farmers.some(f=>String(f.id)===previous))visitSelect.value=previous;
 }
  if (typeof refreshAreaStatisticsDashboard === 'function') {
    refreshAreaStatisticsDashboard();
  }
  if (typeof renderFarmerDirectory === 'function') renderFarmerDirectory();
  const farmerCount=document.getElementById('farmers');
  if(farmerCount) farmerCount.textContent=String(farmers.length);

  const select=document.getElementById('farmerSelect');
  if(!select)return;

  const selected=select.value;

  select.innerHTML='<option value="">-- ගොවියෙකු තෝරන්න --</option>';

  farmers.forEach(f=>{
    const option=document.createElement('option');
    option.value=f.id;
    option.textContent=f.name+' ('+(f.reg||'ලියාපදිංචි අංකයක් නැත')+')';
    select.appendChild(option);
  });

  select.value=selected;
}

let editingLivestockFarmerId = null;
let editingFarmerMode = null;

function farmerHasSpecies(livestock, id){
  const selected=Array.isArray(livestock.selectedSpecies)
    ? livestock.selectedSpecies : [];
  return selected.includes(id) ||
    calculateAnimalTotal(livestock[id]||{})>0;
}

function showFarmerDetails(farmer){
  const box=document.getElementById('farmerDetails');
  if(!box)return;

  if(!farmer){
    box.innerHTML='';
    return;
  }

  const livestock=farmer.livestock||{};

  const animalRows=livestockTypes.map(a=>{
    const v=livestock[a.id]||{};

    if(a.id==='chickens'){
      const hasNewChickenFields=[
        'eggLaying','eggNotLaying','meat','village','legacyUnclassified'
      ].some(key=>Object.prototype.hasOwnProperty.call(v,key));

      const total=hasNewChickenFields
        ? calculateAnimalTotal(v)
        : Number(v.total||calculateAnimalTotal(v));

      // සතුන් නැත්නම් මේ වර්ගය පෙන්වන්න එපා
      if(total <= 0) return '';

      return `
        <p><b>🐓 ${a.name}</b> — මුළු: ${total}</p>
        ${hasNewChickenFields ? `
          <p>🥚 බිත්තර දමන කිකිළියන්: ${Number(v.eggLaying||0)}
          | 🥚 තවම බිත්තර නොදමන කිකිළියන්: ${Number(v.eggNotLaying||0)}</p>
          <p>🥩 මස් සඳහා: ${Number(v.meat||0)}
          | 🐓 ගම් කුකුළන්: ${Number(v.village||0)}</p>
          ${Number(v.legacyUnclassified||0)>0
            ? `<p>පැරණි වර්ගීකරණය නොකළ: ${Number(v.legacyUnclassified||0)}</p>`
            : ''}
        ` : `
          <p>ගැහැණු: ${Number(v.female||0)}
          | පිරිමි: ${Number(v.male||0)}
          | පැටවුන්: ${
            Number(v.femaleYoung||0)+
            Number(v.maleYoung||0)+
            Number(v.young||0)
          }</p>
        `}
      `;
    }

    const total = Number(v.total || calculateAnimalTotal(v));

    // සතුන් නැත්නම් මේ වර්ගය පෙන්වන්න එපා
    if(total <= 0) return '';

    return `
      <p><b>${a.name}</b> — මුළු: ${total}
      | ගැහැණු: ${Number(v.female||0)}
      | පිරිමි: ${Number(v.male||0)}
      | ගැහැණු පැටවුන්: ${Number(v.femaleYoung||0)}
      | පිරිමි පැටවුන්: ${Number(v.maleYoung||0)}
      | මුළු පැටවුන්: ${
        Number(v.femaleYoung||0)+
        Number(v.maleYoung||0)+
        Number(v.young||0)
      }</p>
      ${a.breeding?`
        <p>පළමු පැටවා ලැබූ: ${Number(v.firstCalved||0)}
        | ගැබ් ගැනීමට සුදුසු: ${Number(v.eligibleForPregnancy||0)}
        | පැටවුන් 4+: ${Number(v.moreThanThreeOffspring||0)}</p>
      `:''}
    `;
  }).join('');

  box.innerHTML=`
    <hr>
    <h3>👨‍🌾 ${farmer.name}</h3>
    <p>ලියාපදිංචි අංකය: ${farmer.reg||'නැත'}</p>
    <p>දුරකථනය: ${farmer.phone||'නැත'}</p>
    <p>ගම: ${farmer.village||'නැත'}</p>

    <h3>🐄 සත්ව තොරතුරු</h3>
    ${animalRows}

    ${farmerHasSpecies(livestock,'cattle') ? `
      <h3>🥛 එළ ගව කිරි නිෂ්පාදනය</h3>
      <p>කිරි දෙන එළ ගවයන්: ${Number(livestock.milkAnimals||0)}</p>
      <p>දිනකට කිරි: ${Number(livestock.milkLitres||0)} ලීටර්</p>
    `:''}

    ${farmerHasSpecies(livestock,'buffalo') ? `
      <h3>🥛 මී ගව කිරි නිෂ්පාදනය</h3>
      <p>කිරි දෙන මී ගවයන්: ${Number(livestock.buffaloMilkAnimals||0)}</p>
      <p>දිනකට කිරි: ${Number(livestock.buffaloMilkLitres||0)} ලීටර්</p>
    `:''}

    ${farmerHasSpecies(livestock,'goats') ? `
      <h3>🐐 එළු නිෂ්පාදනය</h3>
      <p>කිරි දෙන එළුවන්: ${Number(livestock.goatMilkAnimals||0)}</p>
      <p>දිනකට එළු කිරි: ${Number(livestock.goatMilkLitres||0)} ලීටර්</p>
      <p>මාසික එළු මස්: ${Number(livestock.monthlyGoatMeat||0)} kg</p>
    `:''}

    ${farmerHasSpecies(livestock,'chickens') ? `
      <h3>🐓 කුකුළු නිෂ්පාදනය</h3>
      <p>දිනකට බිත්තර: ${
        Object.prototype.hasOwnProperty.call(livestock,'dailyChickenEggs')
          ? Number(livestock.dailyChickenEggs||0)
          : Number(livestock.dailyEggs||0)
      }</p>
      <p>මාසික කුකුළු මස්: ${Number(livestock.monthlyChickenMeat||0)} kg</p>
    `:''}

    ${farmerHasSpecies(livestock,'quail') ? `
      <h3>🐦 වටු බිත්තර නිෂ්පාදනය</h3>
      <p>දිනකට වටු බිත්තර: ${Number(livestock.dailyQuailEggs||0)}</p>
    `:''}

    ${farmerHasSpecies(livestock,'pigs') ? `
      <h3>🐖 ඌරු මස් නිෂ්පාදනය</h3>
      <p>මාසික ඌරු මස්: ${Number(livestock.monthlyPork||0)} kg</p>
    `:''}

    <p>Livestock අවසන් Update:
    ${farmer.livestockUpdatedAt?
      new Date(farmer.livestockUpdatedAt).toLocaleDateString():'නැත'}</p>

    <p>${isLivestockUpdateDue(farmer)?
      '⚠️ මාස 3ක Livestock Update එක අවශ්‍යයි.':
      '✅ Livestock Update තවම අවශ්‍ය නැහැ.'}</p>

    <button type="button" id="editFarmerProfileBtn">✏️ ගොවි විස්තර සංස්කරණය කරන්න</button>

    ${isLivestockUpdateDue(farmer)?
      '<button type="button" id="updateLivestockBtn">🐄 Livestock Update කරන්න</button>':''}

    <hr>
    <button type="button" id="deleteFarmerBtn" class="danger">
      🗑️ ගොවි පැතිකඩ Delete කරන්න
    </button>
  `;

  const deleteBtn = document.getElementById('deleteFarmerBtn');
  if (deleteBtn) {
    deleteBtn.addEventListener('click', () => {
      const relatedAI = inseminations.filter(
        r => String(r.farmerId) === String(farmer.id)
      );

      const message =
        'ඔබට "' + farmer.name + '" ගොවි පැතිකඩ Delete කිරීමට අවශ්‍යද?\n\n' +
        'ගොවි පැතිකඩ සහ අදාළ AI වාර්තා ' + relatedAI.length +
        ' ක් Delete වේ.\n\n' +
        'පැරණි Visit History එක Delete නොවේ.';

      if (!confirm(message)) return;

      // Queue cloud deletions before removing local records.
      if (window.queueProfileCloudDelete) {
        window.queueProfileCloudDelete('farmers', farmer.id);
        relatedAI.forEach(r => {
          window.queueProfileCloudDelete('inseminations', r.id);
        });
      }

      farmers = farmers.filter(
        f => String(f.id) !== String(farmer.id)
      );

      inseminations = inseminations.filter(
        r => String(r.farmerId) !== String(farmer.id)
      );

      backupBeforeProfileChange();
      localStorage.setItem(FARMER_KEY, JSON.stringify(farmers));
      localStorage.setItem(AI_KEY, JSON.stringify(inseminations));
      if (window.syncProfileData) window.syncProfileData();

      editingLivestockFarmerId = null;
      document.getElementById('farmerProfileForm').style.display = 'none';

      refreshFarmerSelect();
      refreshAiFarmerSelect();

      document.getElementById('farmerSearchInput').value = '';
      document.getElementById('farmerSearchResults').innerHTML = '';

      document.getElementById('farmerSelect').value = '';
      document.getElementById('aiFarmerSelect').value = '';
      document.getElementById('aiRecordForm').style.display = 'none';
      document.getElementById('aiRecordsList').innerHTML = '';

      showFarmerDetails(null);

      alert('ගොවි පැතිකඩ සහ අදාළ AI වාර්තා Delete කළා. පැරණි Visit History එක ආරක්ෂිතයි.');
    });
  }

  const editProfileBtn=document.getElementById('editFarmerProfileBtn');
  if(editProfileBtn){
    editProfileBtn.addEventListener('click',()=>{
      editingLivestockFarmerId=farmer.id;
      editingFarmerMode='profile';

      document.getElementById('profileName').value=farmer.name||'';
      document.getElementById('profileHonorific').value=farmer.honorific||'මහතා';
      document.getElementById('profileReg').value=farmer.reg||'';
      document.getElementById('profilePhone').value=farmer.phone||'';
      refreshVillageDropdown(farmer.village||'');
      document.getElementById('profileVillage').value=farmer.village||'';
      document.getElementById('profileStatus').value=farmer.status||'registered';

      document.getElementById('farmerProfileForm').style.display='block';
      document.getElementById('saveFarmerBtn').textContent='💾 ගොවි විස්තර Update කරන්න';
      alert('ගොවි විස්තර වෙනස් කර Save කරන්න.');
    });
  }

  const updateBtn=document.getElementById('updateLivestockBtn');
  if(updateBtn){
    updateBtn.addEventListener('click',()=>{
      editingLivestockFarmerId=farmer.id;
      editingFarmerMode='livestock';
      const v=farmer.livestock||{};

      document.getElementById('profileName').value=farmer.name||'';
      document.getElementById('profileHonorific').value=farmer.honorific||'මහතා';
      document.getElementById('profileReg').value=farmer.reg||'';
      document.getElementById('profilePhone').value=farmer.phone||'';
      refreshVillageDropdown(farmer.village||'');
      document.getElementById('profileVillage').value=farmer.village||'';
      document.getElementById('profileStatus').value=farmer.status||'registered';

      const savedTypes = livestockTypes
        .filter(a=>{
          const animal=v[a.id]||{};
          return calculateAnimalTotal(animal)>0;
        })
        .map(a=>a.id);

      const selectedTypes = Array.isArray(v.selectedSpecies)
        ? [...new Set(v.selectedSpecies.filter(id=>
            livestockTypes.some(a=>a.id===id)
          ))]
        : savedTypes;

      setSelectedLivestockTypes(selectedTypes);

      livestockTypes.forEach(a=>{
        const animal=v[a.id]||{};
        if(a.id==='chickens'){
          const hasNewChickenFields=[
            'eggLaying','eggNotLaying','meat','village','legacyUnclassified'
          ].some(key=>Object.prototype.hasOwnProperty.call(animal,key));

          document.getElementById('chickens_eggLaying').value=animal.eggLaying||0;
          document.getElementById('chickens_eggNotLaying').value=animal.eggNotLaying||0;
          document.getElementById('chickens_meat').value=animal.meat||0;
          document.getElementById('chickens_village').value=animal.village||0;

          const legacyBox=document.getElementById('chickens_legacyBox');
          const legacyInput=document.getElementById('chickens_legacyUnclassified');
          const legacyCount=hasNewChickenFields
            ? Number(animal.legacyUnclassified||0)
            : calculateAnimalTotal(animal);

          legacyInput.value=legacyCount;
          legacyBox.style.display=legacyCount>0?'block':'none';
        }else{
          ['female','male','femaleYoung','maleYoung'].forEach(type=>{
            document.getElementById(a.id+'_'+type).value=animal[type]||0;
          });
        }
        if(a.breeding){
          document.getElementById(a.id+'_firstCalved').value=animal.firstCalved||0;
          document.getElementById(a.id+'_eligible').value=animal.eligibleForPregnancy||0;
          document.getElementById(a.id+'_multipleBirths').value=animal.moreThanThreeOffspring||0;
        }
        updateAnimalTotal(a.id);
      });

      ['milkAnimals','milkLitres','buffaloMilkAnimals','buffaloMilkLitres',
       'goatMilkAnimals','goatMilkLitres','dailyEggs','monthlyPork',
       'dailyChickenEggs','monthlyChickenMeat','dailyQuailEggs',
       'monthlyGoatMeat'].forEach(id=>{
        const el=document.getElementById(id);
        if(el) el.value=v[id]||0;
      });

      if(!Object.prototype.hasOwnProperty.call(v,'dailyChickenEggs') &&
         selectedLivestockTypes.includes('chickens')){
        document.getElementById('dailyChickenEggs').value=v.dailyEggs||0;
      }
      updateProductionFields();

      document.getElementById('farmerProfileForm').style.display='block';
      document.getElementById('saveFarmerBtn').textContent='💾 Livestock Update Save කරන්න';
      alert('දත්ත වෙනස් කර Save කරන්න.');
    });
  }
}

// New Farmer
document.getElementById('newFarmerBtn').addEventListener('click',()=>{
  editingLivestockFarmerId=null;
  editingFarmerMode=null;
  document.getElementById('saveFarmerBtn').textContent='💾 ගොවි පැතිකඩ Save කරන්න';

  const fields = [
    'profileName','profileReg','profilePhone','profileVillage',
    'milkAnimals','milkLitres','buffaloMilkAnimals','buffaloMilkLitres',
    'goatMilkAnimals','goatMilkLitres','dailyEggs','monthlyPork',
    'dailyChickenEggs','monthlyChickenMeat','dailyQuailEggs',
    'monthlyGoatMeat'
  ];

  fields.forEach(id=>{
    const el=document.getElementById(id);
    if(el) el.value='';
  });

  document.getElementById('profileStatus').value='registered';
  document.getElementById('profileHonorific').value='මහතා';

  setSelectedLivestockTypes([]);

  livestockTypes.forEach(a=>{
    if(a.id==='chickens'){
      ['eggLaying','eggNotLaying','meat','village','legacyUnclassified']
        .forEach(type=>{
          const el=document.getElementById('chickens_'+type);
          if(el) el.value=0;
        });
      const legacyBox=document.getElementById('chickens_legacyBox');
      if(legacyBox) legacyBox.style.display='none';
    }else{
      ['female','male','femaleYoung','maleYoung','firstCalved','eligible','multipleBirths']
        .forEach(type=>{
          const el=document.getElementById(a.id+'_'+type);
          if(el) el.value=0;
        });
    }
    updateAnimalTotal(a.id);
  });

  document.getElementById('farmerProfileForm').style.display='block';
});

// Save Farmer
document.getElementById('saveFarmerBtn').addEventListener('click',()=>{
  const name=document.getElementById('profileName').value.trim();

  if(!name){
    alert('ගොවි නම ඇතුළත් කරන්න.');
    return;
  }

  if (!editingLivestockFarmerId) {
    const reg = normalizeFarmerMatchValue(document.getElementById('profileReg').value);
    const phone = normalizeFarmerMatchValue(document.getElementById('profilePhone').value);
    const duplicate = farmers.find(existing => {
      if (normalizeFarmerMatchValue(existing.name) !== normalizeFarmerMatchValue(name)) {
        return false;
      }
      const existingReg = normalizeFarmerMatchValue(existing.reg);
      const existingPhone = normalizeFarmerMatchValue(existing.phone);
      return (!reg || !existingReg || reg === existingReg) &&
        (!phone || !existingPhone || phone === existingPhone);
    });

    if (duplicate) {
      alert('මෙම නමට ගැළපෙන ගොවි පැතිකඩක් දැනටමත් තිබෙනවා. නැවත Register නොකර එම පැතිකඩ තෝරන්න.');
      document.getElementById('farmerSelect').value = String(duplicate.id);
      showFarmerDetails(duplicate);
      document.getElementById('farmerProfileForm').style.display = 'none';
      return;
    }
  }

  let farmer;

  if(editingLivestockFarmerId){
    const farmerId=editingLivestockFarmerId;

    updateFarmerProfile(farmerId,{
      name,
      honorific:document.getElementById('profileHonorific').value,
      reg:document.getElementById('profileReg').value.trim(),
      phone:document.getElementById('profilePhone').value.trim(),
      status:document.getElementById('profileStatus').value,
      village:document.getElementById('profileVillage').value.trim()
    }, false);

    if(editingFarmerMode==='livestock'){
      const existingFarmer=farmers.find(f=>String(f.id)===String(farmerId));
      updateFarmerLivestock(
        farmerId,
        collectLivestockData(existingFarmer?.livestock||{}),
        false
      );
    }

    saveFarmers();

    editingLivestockFarmerId=null;
    editingFarmerMode=null;
    farmer=farmers.find(f=>f.id===farmerId);
    document.getElementById('saveFarmerBtn').textContent='💾 ගොවි පැතිකඩ Save කරන්න';
  } else {
    farmer=addFarmerProfile({
      name,
      honorific:document.getElementById('profileHonorific').value,
      reg:document.getElementById('profileReg').value.trim(),
      phone:document.getElementById('profilePhone').value.trim(),
      status:document.getElementById('profileStatus').value,
      village:document.getElementById('profileVillage').value.trim(),
      livestock:collectLivestockData()
    });
  }

  refreshVillageDropdown(farmer.village || '');
  refreshFarmerSelect();
  refreshAiFarmerSelect();
  document.getElementById('farmerSearchInput').value = '';
  document.getElementById('farmerSearchResults').innerHTML = '';
  document.getElementById('farmerSelect').value=farmer.id;
  showFarmerDetails(farmer);

  document.getElementById('farmerProfileForm').style.display='none';

  alert('ගොවි පැතිකඩ සාර්ථකව Save කළා.');
});

// Farmer Search
const farmerSearchInput = document.getElementById('farmerSearchInput');
const farmerSearchResults = document.getElementById('farmerSearchResults');

if (farmerSearchInput && farmerSearchResults) {
  farmerSearchInput.addEventListener('input', () => {
    const query = normalizeFarmerMatchValue(farmerSearchInput.value);
    farmerSearchResults.innerHTML = '';

    if (!query) return;

    const matches = farmers.filter(f => {
      const name = normalizeFarmerMatchValue(f.name);
      const reg = normalizeFarmerMatchValue(f.reg);
      const phone = normalizeFarmerMatchValue(f.phone);

      return name.includes(query) ||
             reg.includes(query) ||
             phone.includes(query);
    });

    if (!matches.length) {
      farmerSearchResults.innerHTML = '<p>ගැළපෙන ගොවියෙකු හමු වුණේ නැහැ.</p>';
      return;
    }

    matches.forEach(farmer => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'secondary';
      button.style.display = 'block';
      button.style.width = '100%';
      button.style.margin = '6px 0';
      button.textContent =
        farmer.name + ' | ලියාපදිංචි අංකය: ' +
        (farmer.reg || 'නැත') + ' | දුරකථනය: ' +
        (farmer.phone || 'නැත');

      button.addEventListener('click', () => {
        const select = document.getElementById('farmerSelect');
        select.value = String(farmer.id);
        showFarmerDetails(farmer);
        farmerSearchResults.innerHTML = '';
        farmerSearchInput.value = '';
      });

      farmerSearchResults.appendChild(button);
    });
  });
}

// Select Farmer
document.getElementById('farmerSelect').addEventListener('change',e=>{
  const farmer=farmers.find(f=>f.id===e.target.value);
  showFarmerDetails(farmer);
});


// ARTIFICIAL INSEMINATION RECORDS
function refreshAiFarmerSelect(){
  const select=document.getElementById('aiFarmerSelect');
  select.innerHTML='<option value="">-- ගොවියෙකු තෝරන්න --</option>';

  farmers.forEach(f=>{
    const option=document.createElement('option');
    option.value=f.id;
    option.textContent=f.name;
    select.appendChild(option);
  });
}


function aiDateAddDays(value, days) {
  if (!value) return '';
  const [y,m,d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y,m-1,d));
  date.setUTCDate(date.getUTCDate()+days);
  return date.toISOString().slice(0,10);
}

function aiDateAddMonths(value, months) {
  if (!value) return '';
  const [y,m,d] = value.split('-').map(Number);
  const first = new Date(Date.UTC(y,m-1+months,1));
  const last = new Date(Date.UTC(
    first.getUTCFullYear(), first.getUTCMonth()+1, 0
  )).getUTCDate();
  return new Date(Date.UTC(
    first.getUTCFullYear(), first.getUTCMonth(), Math.min(d,last)
  )).toISOString().slice(0,10);
}

function aiToday() {
  const d = new Date();
  return d.getFullYear()+'-'+
    String(d.getMonth()+1).padStart(2,'0')+'-'+
    String(d.getDate()).padStart(2,'0');
}

function aiSafeText(value) {
  return String(value || '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}

function updateAiFollowup(recordId, action) {
  const r = inseminations.find(x => x.id === recordId);
  if (!r) return;

  const today = aiToday();

  if (action === 'heat_yes') {
    r.heatReturnStatus = 'yes';
    r.heatReturnCheckedAt = today;
    r.result = 'not_pregnant';
  } else if (action === 'heat_no') {
    r.heatReturnStatus = 'no';
    r.heatReturnCheckedAt = today;
  } else if (action === 'pregnant') {
    r.result = 'pregnant';
    r.pregnancyCheckDate = today;
    r.calvingStatus = 'pending';
  } else if (action === 'not_pregnant') {
    r.result = 'not_pregnant';
    r.pregnancyCheckDate = today;
  } else if (action === 'calf_female' || action === 'calf_male') {
    r.calvingStatus = 'born';
    r.calfGender = action === 'calf_female' ? 'ගැහැනු' : 'පිරිමි';
    r.calvingDate = today;
  } else if (action === 'calf_not_born') {
    r.calvingStatus = 'pending';
    r.calfGender = '';
    r.calvingDate = today;
    r.nextCalvingCheckDate = aiDateAddDays(today, 1);
  } else {
    return;
  }

  saveInseminations();
  renderAiFollowups();
  renderAiDashboard();

  const select = document.getElementById('aiFarmerSelect');
  if (selectedExternalFarmer) {
    renderAiRecords(selectedExternalFarmer.id);
  } else if (select && select.value) {
    renderAiRecords(select.value);
  }
}

function renderAiFollowups() {
  const box = document.getElementById('aiFollowupsDashboard');
  if (!box) return;

  const today = aiToday();
  const tasks = [];

  inseminations.forEach(r => {
    if (!r.inseminationDate) return;

    // පැරණි වාර්තාවේ පසු විපරම් තීරණය කරන තුරු සාමාන්‍ය Reminder නොපෙන්වන්න.
    if (r.isHistorical && r.historicalFollowupPending) return;

    const farmer = farmers.find(f => f.id === r.farmerId);
    const farmerName = farmer
      ? farmer.name
      : (r.externalFarmer && r.externalFarmer.name)
        ? r.externalFarmer.name
        : 'නොදන්නා ගොවියා';
    const animal = r.animalTag ? ' | '+r.animalTag : '';
    const base = aiSafeText(farmerName)+
      ' | '+aiSafeText(r.species)+animal;

    const heatStatus = r.heatReturnStatus || 'pending';

    if (heatStatus === 'pending' &&
        r.result === 'not_checked') {
      const due = aiDateAddDays(r.inseminationDate,21);
      if (due <= today) {
        tasks.push(`<div class="card">
          <p><b>🔔 දින 21 පසු විපරම</b></p>
          <p>${base}</p>
          <p>සිංචන දිනය: ${aiSafeText(r.inseminationDate)}</p>
          <p>නැවත මදයට ආවාද?</p>
          <button type="button" onclick="updateAiFollowup('${r.id}','heat_yes')">ආවා</button>
          <button type="button" onclick="updateAiFollowup('${r.id}','heat_no')">ආවේ නැහැ</button>
        </div>`);
      }
    }

    if (heatStatus === 'no' && r.result === 'not_checked') {
      const due = aiDateAddMonths(r.inseminationDate,3);
      if (due <= today) {
        tasks.push(`<div class="card">
          <p><b>🧪 ගැබ් පරීක්ෂාව</b></p>
          <p>${base}</p>
          <p>පරීක්ෂණයට නියමිත දිනය: ${due}</p>
          <button type="button" onclick="updateAiFollowup('${r.id}','pregnant')">P - ගැබ්ගෙන ඇත</button>
          <button type="button" onclick="updateAiFollowup('${r.id}','not_pregnant')">NP - ගැබ්ගෙන නැත</button>
        </div>`);
      }
    }

    if (r.result === 'pregnant' &&
        (r.calvingStatus || 'pending') === 'pending') {
      const due = r.nextCalvingCheckDate ||
        aiDateAddDays(r.inseminationDate,285);
      if (due <= today) {
        tasks.push(`<div class="card">
          <p><b>🐄 පැටවා ලැබීමේ පසු විපරම</b></p>
          <p>${base}</p>
          <p>නියමිත දිනය: ${due}</p>
          <button type="button" onclick="updateAiFollowup('${r.id}','calf_female')">ගැහැනු පැටවා ලැබුණා</button>
          <button type="button" onclick="updateAiFollowup('${r.id}','calf_male')">පිරිමි පැටවා ලැබුණා</button>
          <button type="button" onclick="updateAiFollowup('${r.id}','calf_not_born')">තවම ලැබී නැහැ</button>
        </div>`);
      }
    }
  });

  box.innerHTML = tasks.length
    ? tasks.join('')
    : '<p>අද කළ යුතු AI පසු විපරම් නැත. ✅</p>';
}


function renderAiRecords(farmerId){
  const box=document.getElementById('aiRecordsList');
  const records=inseminations.filter(r=>r.farmerId===farmerId);

  if(!records.length){
    box.innerHTML='<p>මෙම ගොවියාට AI වාර්තා තවම නැත.</p>';
    return;
  }

  const speciesNames={
    goats:'එළුවන්', cattle:'ගවයන්',
    buffalo:'මී ගවයන්', other:'වෙනත්'
  };

  const resultNames={
    pregnant:'ගැබ්ගෙන ඇත (P)',
    not_pregnant:'ගැබ්ගෙන නැත (NP)',
    not_checked:'තවම පරීක්ෂා කර නැත'
  };

  const externalFarmer = records.find(r => r.externalFarmer)?.externalFarmer;

  box.innerHTML =
    (externalFarmer
      ? '<h3>📋 '+aiSafeText(externalFarmer.name)+'</h3>'+
        '<p>ගම / ප්‍රදේශය: '+aiSafeText(externalFarmer.village || '-')+'</p>'+
        '<p>දුරකථනය: '+aiSafeText(externalFarmer.phone || '-')+'</p>'
      : '')+
    '<h3>📋 AI වාර්තා ඉතිහාසය</h3>'+
    records.slice().reverse().map(r=>`
      <div class="card">
        <p><b>සත්ව වර්ගය:</b> ${aiSafeText(speciesNames[r.species]||r.species)}</p>
        <p><b>සත්ව අංකය:</b> ${aiSafeText(r.animalTag||'-')}</p>
        <p><b>සිංචන දිනය:</b> ${aiSafeText(r.inseminationDate||'-')}</p>
        <p><b>වීර්ය මාත්‍රා අංකය:</b> ${aiSafeText(r.semenStrawNo||'-')}</p>
        <p><b>කෘතීම සිංචන වවුචර් අංකය:</b> ${aiSafeText(r.voucherNo||'-')}</p>
        <p><b>නිලධාරියා:</b> ${aiSafeText(r.officer||'-')}</p>
        <p><b>ගැබ් පරීක්ෂණ දිනය:</b> ${aiSafeText(r.pregnancyCheckDate||'-')}</p>
        <p><b>ප්‍රතිඵලය:</b> ${resultNames[r.result]||aiSafeText(r.result)}</p>
        <p><b>පැටවාගේ තත්ත්වය:</b> ${
          r.calvingStatus==='born'
            ? 'පැටවා ලැබුණා ('+aiSafeText(r.calfGender)+')'
            : r.calvingStatus==='pending' && r.calvingDate
              ? 'තවම පැටවා ලැබී නැහැ'
              : '-'
        }</p>

        <button type="button"
          onclick="openAiPdCheck('${aiSafeText(r.id)}')">
          🧪 PD Check / ප්‍රතිඵලය වෙනස් කරන්න
        </button>

        <div id="aiPdForm_${aiSafeText(r.id)}"
             style="display:none;margin-top:10px;">
          <label>PD පරීක්ෂණය කළ දිනය</label>
          <input type="date"
            id="aiPdDate_${aiSafeText(r.id)}"
            min="${aiSafeText(r.inseminationDate || '')}"
            max="${aiToday()}"
            value="${aiSafeText(r.pregnancyCheckDate || aiToday())}">
          <button type="button"
            onclick="saveAiPdCheck('${aiSafeText(r.id)}','pregnant')">
            P - ගැබ්ගෙන ඇත
          </button>
          <button type="button" class="secondary"
            onclick="saveAiPdCheck('${aiSafeText(r.id)}','not_pregnant')">
            NP - ගැබ්ගෙන නැත
          </button>
          <button type="button" class="secondary"
            onclick="closeAiPdCheck('${aiSafeText(r.id)}')">
            අවලංගු කරන්න
          </button>
        </div>

        <button type="button" class="secondary"
          onclick="deleteAiRecord('${aiSafeText(r.id)}')">
          🗑️ මෙම AI වාර්තාව ඉවත් කරන්න
        </button>
      </div>
    `).join('');
}

function openAiPdCheck(recordId) {
  const form = document.getElementById('aiPdForm_' + recordId);
  if (form) form.style.display = 'block';
}

function closeAiPdCheck(recordId) {
  const form = document.getElementById('aiPdForm_' + recordId);
  if (form) form.style.display = 'none';
}

function saveAiPdCheck(recordId, result) {
  const r = inseminations.find(x => String(x.id) === String(recordId));
  if (!r || !['pregnant', 'not_pregnant'].includes(result)) return;

  const dateInput = document.getElementById('aiPdDate_' + recordId);
  const checkDate = dateInput ? dateInput.value : '';

  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(checkDate);
  if (!dateMatch) {
    alert('PD පරීක්ෂණ දිනය නිවැරදිව තෝරන්න.');
    return;
  }

  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  const day = Number(dateMatch[3]);
  const parsedDate = new Date(Date.UTC(year, month - 1, day));

  if (parsedDate.getUTCFullYear() !== year ||
      parsedDate.getUTCMonth() !== month - 1 ||
      parsedDate.getUTCDate() !== day ||
      checkDate < r.inseminationDate ||
      checkDate > aiToday()) {
    alert('PD පරීක්ෂණ දිනය නිවැරදිව ඇතුළත් කරන්න.');
    return;
  }

  const previousResult = r.result;
  r.pregnancyCheckDate = checkDate;
  r.result = result;

  // පැරණි AI Follow-up ප්‍රශ්න අවසන් කිරීම.
  r.historicalFollowupPending = false;
  r.historicalFollowupStep = '';

  if (result === 'pregnant') {
    if (previousResult !== 'pregnant') {
      r.calvingStatus = 'pending';
      r.calfGender = '';
      r.calvingDate = '';
      r.nextCalvingCheckDate = '';
    } else if (!r.calvingStatus) {
      r.calvingStatus = 'pending';
    }
  } else {
    r.calvingStatus = 'not_applicable';
    r.calfGender = '';
    r.calvingDate = '';
    r.nextCalvingCheckDate = '';
  }

  saveInseminations();

  const historicalBox = document.getElementById('historicalAiQuestions');
  if (historicalBox) historicalBox.style.display = 'none';

  renderAiFollowups();
  renderAiDashboard();

  if (selectedExternalFarmer &&
      String(selectedExternalFarmer.id) === String(r.farmerId)) {
    renderAiRecords(selectedExternalFarmer.id);
  } else {
    const select = document.getElementById('aiFarmerSelect');
    if (select && String(select.value) === String(r.farmerId)) {
      renderAiRecords(r.farmerId);
    }
  }

  if (typeof resumeHistoricalAiFollowup === 'function') {
    resumeHistoricalAiFollowup();
  }

  alert(result === 'pregnant'
    ? 'P ප්‍රතිඵලය සහ PD දිනය සටහන් කළා. පැටවා ලැබෙන දිනය AI දිනයෙන් දින 285ක් ලෙස ගණනය කළා.'
    : 'NP ප්‍රතිඵලය සහ PD දිනය සටහන් කළා. පැටවා ලැබීමේ Reminder එක ඉවත් කළා.');
}

function deleteAiRecord(recordId) {
  const record = inseminations.find(r => String(r.id) === String(recordId));
  if (!record) return;

  if (!confirm(
    'මෙම AI වාර්තාව ස්ථිරවම ඉවත් කරන්නද?\n\n' +
    'මෙය Phone එකෙන් සහ Cloud එකෙන්ද ඉවත් වේ.'
  )) return;

  if (window.queueProfileCloudDelete) {
    window.queueProfileCloudDelete('inseminations', record.id);
  }

  inseminations = inseminations.filter(
    r => String(r.id) !== String(recordId)
  );

  saveInseminations();

  const historicalBox = document.getElementById('historicalAiQuestions');
  if (historicalBox) historicalBox.style.display = 'none';

  renderAiFollowups();
  renderAiDashboard();

  if (selectedExternalFarmer &&
      String(selectedExternalFarmer.id) === String(record.farmerId)) {
    renderAiRecords(selectedExternalFarmer.id);
  } else {
    const select = document.getElementById('aiFarmerSelect');
    if (select && String(select.value) === String(record.farmerId)) {
      renderAiRecords(record.farmerId);
    }
  }

  const externalSearch = document.getElementById('aiExternalFarmerSearchInput');
  if (externalSearch && typeof renderExternalAiFarmerSearch === 'function') {
    renderExternalAiFarmerSearch(externalSearch.value);
  }

  if (typeof resumeHistoricalAiFollowup === 'function') {
    resumeHistoricalAiFollowup();
  }

  alert('AI වාර්තාව ඉවත් කළා.');
}

window.openAiPdCheck = openAiPdCheck;
window.closeAiPdCheck = closeAiPdCheck;
window.saveAiPdCheck = saveAiPdCheck;
window.deleteAiRecord = deleteAiRecord;

// AI Records Farmer Search
const aiFarmerSearchInput = document.getElementById('aiFarmerSearchInput');
const aiFarmerSearchResults = document.getElementById('aiFarmerSearchResults');

if (aiFarmerSearchInput && aiFarmerSearchResults) {
  aiFarmerSearchInput.addEventListener('input', () => {
    const query = normalizeFarmerMatchValue(aiFarmerSearchInput.value);
    aiFarmerSearchResults.innerHTML = '';

    if (!query) return;

    const matches = farmers.filter(f => {
      const name = normalizeFarmerMatchValue(f.name);
      const reg = normalizeFarmerMatchValue(f.reg);
      const phone = normalizeFarmerMatchValue(f.phone);

      return name.includes(query) ||
             reg.includes(query) ||
             phone.includes(query);
    });

    if (!matches.length) {
      aiFarmerSearchResults.innerHTML = '<p>ගැළපෙන ගොවියෙකු හමු වුණේ නැහැ.</p>';
      return;
    }

    matches.forEach(farmer => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'secondary';
      button.style.display = 'block';
      button.style.width = '100%';
      button.style.margin = '6px 0';
      button.textContent =
        farmer.name + ' | ලියාපදිංචි අංකය: ' +
        (farmer.reg || 'නැත') + ' | දුරකථනය: ' +
        (farmer.phone || 'නැත');

      button.addEventListener('click', () => {
        const select = document.getElementById('aiFarmerSelect');
        select.value = String(farmer.id);
        select.dispatchEvent(new Event('change'));
        aiFarmerSearchResults.innerHTML = '';
        aiFarmerSearchInput.value = '';
      });

      aiFarmerSearchResults.appendChild(button);
    });
  });
}

// වෙනත් ප්‍රදේශවල AI වාර්තා ඇති ගොවීන්
let selectedExternalFarmer = null;

function finishHistoricalAi(record) {
  record.historicalFollowupPending = false;
  record.historicalFollowupStep = '';
  saveInseminations();

  const box = document.getElementById('historicalAiQuestions');
  if (box) box.style.display = 'none';

  renderAiFollowups();
  renderAiDashboard();

  const selectedFarmerId =
    document.getElementById('aiFarmerSelect')?.value || '';

  if (selectedFarmerId === record.farmerId) {
    renderAiRecords(record.farmerId);
  }

  alert('පැරණි AI වාර්තාවේ පසු විපරම සාර්ථකව සටහන් කළා.');
}

function renderHistoricalAiQuestion(recordId, step) {
  const record = inseminations.find(r => r.id === recordId);
  const box = document.getElementById('historicalAiQuestions');
  const content = document.getElementById('historicalAiQuestionContent');
  if (!record || !box || !content) return;

  const section = document.getElementById('historicalAiSection');
  if (section) section.style.display = 'block';
  box.style.display = 'block';

  const questions = {
    heat: ['දින 21කින් ගවයා නැවත පට්ටියට ආවද?', 'heat_yes', 'heat_no'],
    pd: ['PD පරීක්ෂාව කළාද?', 'pd_yes', 'pd_no'],
    result: ['PD පරීක්ෂණයේ ප්‍රතිඵලය කුමක්ද?', 'result_p', 'result_np']
  };

  const q = questions[step];
  if (!q) return;

  content.innerHTML = `
    <p><b>${q[0]}</b></p>
    <button type="button" onclick="answerHistoricalAi('${recordId}','${q[1]}')">${step === 'result' ? 'P - ගැබ්ගෙන ඇත' : 'ඔව්'}</button>
    <button type="button" class="secondary" onclick="answerHistoricalAi('${recordId}','${q[2]}')">${step === 'result' ? 'NP - ගැබ්ගෙන නැත' : 'නෑ'}</button>
  `;
}

function answerHistoricalAi(recordId, answer) {
  const record = inseminations.find(r => r.id === recordId);
  if (!record || !record.historicalFollowupPending) return;

  if (answer === 'heat_yes') {
    record.heatReturnStatus = 'yes';
    record.result = 'not_pregnant';
    finishHistoricalAi(record);
  } else if (answer === 'heat_no') {
    record.heatReturnStatus = 'no';
    record.historicalFollowupStep = 'pd';
    saveInseminations();
    renderHistoricalAiQuestion(recordId, 'pd');
  } else if (answer === 'pd_no') {
    record.result = 'not_checked';
    finishHistoricalAi(record);
  } else if (answer === 'pd_yes') {
    record.historicalFollowupStep = 'result';
    saveInseminations();
    renderHistoricalAiQuestion(recordId, 'result');
  } else if (answer === 'result_p') {
    record.result = 'pregnant';
    record.calvingStatus = 'pending';
    finishHistoricalAi(record);
  } else if (answer === 'result_np') {
    record.result = 'not_pregnant';
    finishHistoricalAi(record);
  }
}


function resumeHistoricalAiFollowup() {
  const record = inseminations.find(r =>
    r.isHistorical && r.historicalFollowupPending
  );

  if (!record) return;

  setHistoricalAiSectionVisible(true);

  renderHistoricalAiQuestion(
    record.id,
    record.historicalFollowupStep || 'heat'
  );
}

window.answerHistoricalAi = answerHistoricalAi;



function getExternalAiFarmers() {
  const unique = new Map();

  inseminations.forEach(record => {
    if (record.externalFarmer && record.farmerId) {
      unique.set(record.farmerId, {
        id: record.farmerId,
        ...record.externalFarmer
      });
    }
  });

  return [...unique.values()];
}

function renderExternalAiFarmerSearch(query = '') {
  const box = document.getElementById('aiExternalFarmerSearchResults');
  if (!box) return;

  box.innerHTML = '';
  const normalized = normalizeFarmerMatchValue(query);

  if (!normalized) return;

  const matches = getExternalAiFarmers().filter(f => {
    return [f.name, f.phone, f.village, f.reg]
      .some(value => normalizeFarmerMatchValue(value).includes(normalized));
  });

  if (!matches.length) {
    box.innerHTML = '<p>ගැළපෙන වෙනත් ප්‍රදේශයක ගොවියෙකු හමු වුණේ නැහැ.</p>';
    return;
  }

  matches.forEach(farmer => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'secondary';
    button.style.display = 'block';
    button.style.width = '100%';
    button.style.margin = '6px 0';
    button.textContent =
      farmer.name + ' | ' + (farmer.village || '-') +
      ' | ' + (farmer.phone || 'දුරකථනය නැත');

    button.addEventListener('click', () => {
      selectExternalAiFarmer(farmer);
    });

    box.appendChild(button);
  });
}

function selectExternalAiFarmer(farmer) {
  const select = document.getElementById('aiFarmerSelect');
  select.value = '';
  select.dispatchEvent(new Event('change'));

  selectedExternalFarmer = farmer;
  document.getElementById('aiRecordForm').style.display = 'block';
  document.getElementById('aiRecordsList').innerHTML = '';

  const search = document.getElementById('aiExternalFarmerSearchInput');
  const results = document.getElementById('aiExternalFarmerSearchResults');

  if (search) search.value = '';
  if (results) results.innerHTML = '';

  renderAiRecords(farmer.id);
}

const externalSearchInput =
  document.getElementById('aiExternalFarmerSearchInput');

if (externalSearchInput) {
  externalSearchInput.addEventListener('input', () => {
    renderExternalAiFarmerSearch(externalSearchInput.value);
  });
}

document.getElementById('aiAddExternalFarmerBtn')
  .addEventListener('click', () => {
    selectedExternalFarmer = null;

    const select = document.getElementById('aiFarmerSelect');
    select.value = '';
    select.dispatchEvent(new Event('change'));

    document.getElementById('aiExternalFarmerForm').style.display = 'block';

    ['aiExternalFarmerName', 'aiExternalFarmerPhone',
     'aiExternalFarmerVillage', 'aiExternalFarmerReg']
      .forEach(id => document.getElementById(id).value = '');
  });

document.getElementById('aiSelectExternalFarmerBtn')
  .addEventListener('click', () => {
    const name = document.getElementById('aiExternalFarmerName').value.trim();
    const phone = document.getElementById('aiExternalFarmerPhone').value.trim();
    const village = document.getElementById('aiExternalFarmerVillage').value.trim();
    const reg = document.getElementById('aiExternalFarmerReg').value.trim();

    if (!name || !village) {
      alert('ගොවියාගේ නම සහ ගම / ප්‍රදේශය ඇතුළත් කරන්න.');
      return;
    }

    const id = 'external_' + createRecordId();

    document.getElementById('aiExternalFarmerForm').style.display = 'none';

    selectExternalAiFarmer({ id, name, phone, village, reg });
  });


// Separate Historical AI farmer selection and entry
let selectedHistoricalFarmer = null;

function setHistoricalAiSectionVisible(visible) {
  const section = document.getElementById('historicalAiSection');
  const button = document.getElementById('openHistoricalAiSectionBtn');

  if (section) section.style.display = visible ? 'block' : 'none';
  if (button) {
    button.textContent = visible
      ? '📚 පැරණි AI කොටස වසන්න'
      : '📚 පැරණි AI වාර්තා ඇතුළත් කරන්න';
  }
}

const openHistoricalAiSectionBtn =
  document.getElementById('openHistoricalAiSectionBtn');

if (openHistoricalAiSectionBtn) {
  openHistoricalAiSectionBtn.addEventListener('click', () => {
    const section = document.getElementById('historicalAiSection');
    setHistoricalAiSectionVisible(
      !section || section.style.display === 'none'
    );
  });
}

function selectHistoricalAiFarmer(farmer, externalFarmer = null) {
  selectedHistoricalFarmer = {
    id: farmer.id,
    externalFarmer: externalFarmer ? {
      name: externalFarmer.name || '',
      phone: externalFarmer.phone || '',
      village: externalFarmer.village || '',
      reg: externalFarmer.reg || ''
    } : null,
    name: farmer.name || '',
    village: farmer.village || ''
  };

  const selectedBox =
    document.getElementById('historicalAiSelectedFarmer');
  const entryForm =
    document.getElementById('historicalAiEntryForm');

  if (selectedBox) {
    selectedBox.textContent =
      'තෝරාගත් ගොවියා: ' + selectedHistoricalFarmer.name +
      (selectedHistoricalFarmer.village
        ? ' | ' + selectedHistoricalFarmer.village : '');
    selectedBox.style.display = 'block';
  }

  if (entryForm) entryForm.style.display = 'block';

  [
    'historicalAiFarmerSearchInput',
    'historicalAiExternalFarmerSearchInput'
  ].forEach(id => {
    const input = document.getElementById(id);
    if (input) input.value = '';
  });

  [
    'historicalAiFarmerSearchResults',
    'historicalAiExternalFarmerSearchResults'
  ].forEach(id => {
    const box = document.getElementById(id);
    if (box) box.innerHTML = '';
  });

  const externalForm =
    document.getElementById('historicalAiExternalFarmerForm');
  if (externalForm) externalForm.style.display = 'none';
}

const historicalFarmerSearch =
  document.getElementById('historicalAiFarmerSearchInput');

if (historicalFarmerSearch) {
  historicalFarmerSearch.addEventListener('input', () => {
    const query = normalizeFarmerMatchValue(historicalFarmerSearch.value);
    const box =
      document.getElementById('historicalAiFarmerSearchResults');

    box.innerHTML = '';
    if (!query) return;

    const matches = farmers.filter(f => {
      return [f.name, f.reg, f.phone]
        .some(value =>
          normalizeFarmerMatchValue(value).includes(query)
        );
    });

    if (!matches.length) {
      box.innerHTML = '<p>ගැළපෙන ලියාපදිංචි ගොවියෙකු හමු වුණේ නැහැ.</p>';
      return;
    }

    matches.forEach(farmer => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'secondary';
      button.style.display = 'block';
      button.style.width = '100%';
      button.style.margin = '6px 0';
      button.textContent =
        farmer.name + ' | ' + (farmer.reg || 'අංකයක් නැත') +
        ' | ' + (farmer.phone || 'දුරකථනය නැත');

      button.addEventListener('click', () => {
        selectHistoricalAiFarmer(farmer);
      });

      box.appendChild(button);
    });
  });
}

const historicalExternalSearch =
  document.getElementById('historicalAiExternalFarmerSearchInput');

if (historicalExternalSearch) {
  historicalExternalSearch.addEventListener('input', () => {
    const query = normalizeFarmerMatchValue(historicalExternalSearch.value);
    const box =
      document.getElementById('historicalAiExternalFarmerSearchResults');

    box.innerHTML = '';
    if (!query) return;

    const matches = getExternalAiFarmers().filter(f => {
      return [f.name, f.phone, f.village, f.reg]
        .some(value =>
          normalizeFarmerMatchValue(value).includes(query)
        );
    });

    if (!matches.length) {
      box.innerHTML = '<p>ගැළපෙන වෙනත් ප්‍රදේශයක ගොවියෙකු හමු වුණේ නැහැ.</p>';
      return;
    }

    matches.forEach(farmer => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'secondary';
      button.style.display = 'block';
      button.style.width = '100%';
      button.style.margin = '6px 0';
      button.textContent =
        farmer.name + ' | ' + (farmer.village || '-') +
        ' | ' + (farmer.phone || 'දුරකථනය නැත');

      button.addEventListener('click', () => {
        selectHistoricalAiFarmer(farmer, farmer);
      });

      box.appendChild(button);
    });
  });
}

const historicalAddExternalBtn =
  document.getElementById('historicalAiAddExternalFarmerBtn');

if (historicalAddExternalBtn) {
  historicalAddExternalBtn.addEventListener('click', () => {
    selectedHistoricalFarmer = null;

    const entryForm =
      document.getElementById('historicalAiEntryForm');
    const selectedBox =
      document.getElementById('historicalAiSelectedFarmer');
    const form =
      document.getElementById('historicalAiExternalFarmerForm');

    if (entryForm) entryForm.style.display = 'none';
    if (selectedBox) selectedBox.style.display = 'none';

    [
      'historicalAiExternalFarmerName',
      'historicalAiExternalFarmerPhone',
      'historicalAiExternalFarmerVillage',
      'historicalAiExternalFarmerReg'
    ].forEach(id => {
      document.getElementById(id).value = '';
    });

    if (form) form.style.display = 'block';
  });
}

const historicalSelectExternalBtn =
  document.getElementById('historicalAiSelectExternalFarmerBtn');

if (historicalSelectExternalBtn) {
  historicalSelectExternalBtn.addEventListener('click', () => {
    const name =
      document.getElementById('historicalAiExternalFarmerName').value.trim();
    const phone =
      document.getElementById('historicalAiExternalFarmerPhone').value.trim();
    const village =
      document.getElementById('historicalAiExternalFarmerVillage').value.trim();
    const reg =
      document.getElementById('historicalAiExternalFarmerReg').value.trim();

    if (!name || !village) {
      alert('ගොවියාගේ නම සහ ගම / ප්‍රදේශය ඇතුළත් කරන්න.');
      return;
    }

    const farmer = {
      id: 'external_' + createRecordId(),
      name,
      phone,
      village,
      reg
    };

    selectHistoricalAiFarmer(farmer, farmer);
  });
}

const saveHistoricalAiButton =
  document.getElementById('saveHistoricalAiRecordBtn');

if (saveHistoricalAiButton) {
  saveHistoricalAiButton.addEventListener('click', () => {
    if (!selectedHistoricalFarmer) {
      alert('පළමුව පැරණි AI වාර්තාවට අදාළ ගොවියා තෝරන්න.');
      return;
    }

    const inseminationDate =
      document.getElementById('historicalAiDate').value;

    if (!inseminationDate) {
      alert('පැරණි කෘත්‍රිම සිංචන දිනය ඇතුළත් කරන්න.');
      return;
    }

    const farmer = selectedHistoricalFarmer;

    const record = addInseminationRecord({
      farmerId: farmer.id,
      externalFarmer: farmer.externalFarmer,
      species: document.getElementById('historicalAiSpecies').value,
      animalTag:
        document.getElementById('historicalAiAnimalTag').value.trim(),
      inseminationDate,
      semenStrawNo:
        document.getElementById('historicalAiStrawNo').value.trim(),
      officer:
        document.getElementById('historicalAiOfficer').value.trim(),
      isHistorical: true
    });

    [
      'historicalAiAnimalTag',
      'historicalAiDate',
      'historicalAiStrawNo',
      'historicalAiOfficer'
    ].forEach(id => {
      document.getElementById(id).value = '';
    });

    renderAiFollowups();
    renderAiDashboard();

    setHistoricalAiSectionVisible(true);
    renderHistoricalAiQuestion(record.id, 'heat');

    alert('පැරණි AI වාර්තාව සාර්ථකව Save කළා.');
  });
}

document.getElementById('aiFarmerSelect').addEventListener('change',e=>{
  selectedExternalFarmer = null;
  const farmerId=e.target.value;
  document.getElementById('aiRecordForm').style.display=farmerId?'block':'none';
  document.getElementById('aiRecordsList').innerHTML='';
  if(farmerId) renderAiRecords(farmerId);
});

document.getElementById('saveAiRecordBtn').addEventListener('click',()=>{
  const farmerId = selectedExternalFarmer
    ? selectedExternalFarmer.id
    : document.getElementById('aiFarmerSelect').value;
  const inseminationDate = document.getElementById('aiDate').value;

  if (!farmerId) {
    alert('පළමුව ගොවියෙක් තෝරන්න.');
    return;
  }

  if (!inseminationDate) {
    alert('කෘත්‍රිම සිංචන දිනය ඇතුළත් කරන්න.');
    return;
  }

  const isHistorical = false;

  const record = addInseminationRecord({
    farmerId,
    externalFarmer: selectedExternalFarmer
      ? {
          name: selectedExternalFarmer.name,
          phone: selectedExternalFarmer.phone,
          village: selectedExternalFarmer.village,
          reg: selectedExternalFarmer.reg
        }
      : null,
    species: document.getElementById('aiSpecies').value,
    animalTag: document.getElementById('aiAnimalTag').value.trim(),
    inseminationDate,
    semenStrawNo: document.getElementById('aiStrawNo').value.trim(),
    voucherNo: document.getElementById('aiVoucherNo').value.trim(),
    officer: document.getElementById('aiOfficer').value.trim(),
    isHistorical
  });

  ['aiAnimalTag', 'aiDate', 'aiStrawNo', 'aiVoucherNo', 'aiOfficer']
    .forEach(id => document.getElementById(id).value = '');


  renderAiRecords(farmerId);
  renderAiFollowups();
  renderAiDashboard();
  renderExternalAiFarmerSearch('');

  alert('AI වාර්තාව සාර්ථකව Save කළා.');
});

renderLivestockInputs();
initializeVillageManagement();
migrateCaseInsensitiveDuplicates();
initializeVisitVillageManagement();
initializeAreaStatisticsDashboard();
refreshFarmerSelect();
refreshAiFarmerSelect();
renderAiFollowups();
resumeHistoricalAiFollowup();


// ======================================
// SAFE ONE-TIME-AT-A-TIME DATA NORMALIZATION
// ======================================

function farmerIdentityValuesCompatible(a, b) {
  const aReg = normalizeFarmerMatchValue(a.reg);
  const bReg = normalizeFarmerMatchValue(b.reg);
  const aPhone = normalizeFarmerMatchValue(a.phone);
  const bPhone = normalizeFarmerMatchValue(b.phone);

  if (aReg && bReg && aReg !== bReg) return false;
  if (aPhone && bPhone && aPhone !== bPhone) return false;
  return true;
}

function mergeDuplicateFarmerProfiles() {
  const groups = [];

  farmers.forEach(farmer => {
    const nameKey = normalizeFarmerMatchValue(farmer.name);
    if (!nameKey) {
      groups.push([farmer]);
      return;
    }

    let group = groups.find(items =>
      normalizeFarmerMatchValue(items[0].name) === nameKey &&
      items.every(existing => farmerIdentityValuesCompatible(existing, farmer))
    );

    if (!group) {
      group = [];
      groups.push(group);
    }
    group.push(farmer);
  });

  let changed = false;
  const mergedFarmers = [];

  groups.forEach(group => {
    if (group.length === 1) {
      mergedFarmers.push(group[0]);
      return;
    }

    // Keep the oldest profile ID as the permanent primary ID.
    group.sort((a, b) => {
      const aTime = new Date(a.createdAt || 0).getTime() || 0;
      const bTime = new Date(b.createdAt || 0).getTime() || 0;
      return aTime - bTime;
    });

    const primary = group[0];
    const duplicates = group.slice(1);
    const snapshots = Array.isArray(primary.mergedProfileSnapshots)
      ? primary.mergedProfileSnapshots.slice()
      : [];

    duplicates.forEach(duplicate => {
      snapshots.push(JSON.parse(JSON.stringify(duplicate)));

      Object.keys(duplicate).forEach(key => {
        if (['id', 'name', 'livestock', 'livestockHistory',
             'mergedProfileSnapshots', 'createdAt', 'updatedAt'].includes(key)) return;
        const current = primary[key];
        const incoming = duplicate[key];
        const currentEmpty = current === undefined || current === null || current === '';
        const incomingEmpty = incoming === undefined || incoming === null || incoming === '';
        if (currentEmpty && !incomingEmpty) primary[key] = incoming;
      });

      if (Array.isArray(duplicate.livestockHistory)) {
        primary.livestockHistory = [
          ...(primary.livestockHistory || []),
          ...duplicate.livestockHistory
        ];
      }
      if (duplicate.livestock && Object.keys(duplicate.livestock).length) {
        primary.livestockHistory = primary.livestockHistory || [];
        primary.livestockHistory.push({
          updatedAt: duplicate.livestockUpdatedAt || duplicate.updatedAt || duplicate.createdAt || '',
          livestock: JSON.parse(JSON.stringify(duplicate.livestock)),
          preservedFromMergedProfile: duplicate.id
        });
      }

      if (window.queueProfileCloudDelete) {
        window.queueProfileCloudDelete('farmers', duplicate.id);
      }

      if (Array.isArray(visits)) {
        visits.forEach(visit => {
          if (String(visit.farmerId || '') === String(duplicate.id)) {
            visit.farmerId = primary.id;
            changed = true;
          }
        });
      }

      inseminations.forEach(record => {
        if (String(record.farmerId || '') === String(duplicate.id)) {
          record.farmerId = primary.id;
          changed = true;
        }
      });
    });

    // Use the most recently updated livestock snapshot as the active one.
    const livestockSources = group
      .filter(item => item.livestock && Object.keys(item.livestock).length)
      .sort((a, b) => {
        const aTime = new Date(a.livestockUpdatedAt || a.updatedAt || 0).getTime() || 0;
        const bTime = new Date(b.livestockUpdatedAt || b.updatedAt || 0).getTime() || 0;
        return bTime - aTime;
      });
    if (livestockSources.length) {
      primary.livestock = JSON.parse(JSON.stringify(livestockSources[0].livestock));
      primary.livestockUpdatedAt =
        livestockSources[0].livestockUpdatedAt || primary.livestockUpdatedAt || '';
    }

    primary.mergedProfileSnapshots = snapshots;
    primary.createdAt = group
      .map(item => item.createdAt)
      .filter(Boolean)
      .sort()[0] || primary.createdAt || '';
    primary.updatedAt = new Date().toISOString();
    mergedFarmers.push(primary);
    changed = true;
  });

  if (changed) farmers = mergedFarmers;

  // Link older visits that have no farmerId, without changing their saved details.
  if (Array.isArray(visits)) {
    visits.forEach(visit => {
      if (visit.farmerId) return;
      const match = farmers.find(farmer => isVisitForFarmer(visit, farmer));
      if (match) {
        visit.farmerId = match.id;
        changed = true;
      }
    });
  }

  return changed;
}

function normalizeExistingFarmAreaNames() {
  const allNames = [
    ...villages,
    ...visitVillages,
    ...farmers.map(f => f.village || ''),
    ...(Array.isArray(visits) ? visits.map(v => v.village || '') : [])
  ];

  const canonical = new Map();
  allNames.forEach(value => {
    const display = String(value || '').normalize('NFC').trim().replace(/\\s+/g, ' ');
    const key = normalizeFarmerMatchValue(display);
    if (key && !canonical.has(key)) canonical.set(key, display);
  });

  let changed = false;
  const canonicalName = value => {
    const key = normalizeFarmerMatchValue(value);
    return key ? (canonical.get(key) || String(value).trim()) : (value || '');
  };

  farmers.forEach(farmer => {
    const next = canonicalName(farmer.village);
    if (next !== (farmer.village || '')) {
      farmer.village = next;
      changed = true;
    }
  });

  if (Array.isArray(visits)) {
    visits.forEach(visit => {
      const next = canonicalName(visit.village);
      if (next !== (visit.village || '')) {
        visit.village = next;
        changed = true;
      }
    });
  }

  const nextVillages = uniqueCaseInsensitive(villages.map(canonicalName));
  const nextVisitVillages = uniqueCaseInsensitive(visitVillages.map(canonicalName))
    .filter(name => !nextVillages.some(v => normalizeFarmerMatchValue(v) === normalizeFarmerMatchValue(name)));

  if (JSON.stringify(nextVillages) !== JSON.stringify(villages)) {
    villages = nextVillages;
    localStorage.setItem(VILLAGE_KEY, JSON.stringify(villages));
    changed = true;
  }
  if (JSON.stringify(nextVisitVillages) !== JSON.stringify(visitVillages)) {
    visitVillages = nextVisitVillages;
    localStorage.setItem(VISIT_VILLAGE_KEY, JSON.stringify(visitVillages));
    changed = true;
  }

  return changed;
}

function migrateCaseInsensitiveDuplicates() {
  const beforeFarmers = JSON.stringify(farmers);
  const beforeAI = JSON.stringify(inseminations);
  const beforeVisits = JSON.stringify(visits);
  const beforeVillages = JSON.stringify(villages);
  const beforeVisitVillages = JSON.stringify(visitVillages);

  const farmerChanged = mergeDuplicateFarmerProfiles();
  // Cloud/local දත්ත එකතු වූ පසුවත් Profile Reg. අංක හිස් පැරණි Visits වලට පුරවයි.
  farmers.forEach(farmer => syncFarmerRegistrationToVisits(farmer));
  const areasChanged = normalizeExistingFarmAreaNames();
  const aiChanged = beforeAI !== JSON.stringify(inseminations);
  const visitsChanged = beforeVisits !== JSON.stringify(visits);
  const farmersChanged = farmerChanged || beforeFarmers !== JSON.stringify(farmers);

  if (farmersChanged || aiChanged || visitsChanged || areasChanged) {
    backupBeforeProfileChange();

    if (farmersChanged) {
      localStorage.setItem(FARMER_KEY, JSON.stringify(farmers));
      if (window.syncProfileData) window.syncProfileData();
    }
    if (aiChanged) {
      localStorage.setItem(AI_KEY, JSON.stringify(inseminations));
    }
    if (visitsChanged || areasChanged) {
      if (typeof save === 'function') save();
    }
    if (JSON.stringify(villages) !== beforeVillages) {
      localStorage.setItem(VILLAGE_KEY, JSON.stringify(villages));
    }
    if (JSON.stringify(visitVillages) !== beforeVisitVillages) {
      localStorage.setItem(VISIT_VILLAGE_KEY, JSON.stringify(visitVillages));
    }

    refreshFarmerSelect();
    refreshAiFarmerSelect();
    refreshVillageDropdown();
    refreshVisitVillageDropdown();
    refreshAreaStatisticsDashboard();
  }

  return farmersChanged || aiChanged || visitsChanged || areasChanged;
}

// Called after cloud data has been downloaded and combined with local data.
window.afterCloudDataSync = migrateCaseInsensitiveDuplicates;

// AREA STATISTICS DASHBOARD
function areaNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function getAreaStatsFarmers() {
  const filter = document.getElementById('areaVillageFilter');
  const village = filter ? filter.value : '__ALL__';

  if (village === '__ALL__') return farmers;

  return farmers.filter(f =>
    normalizeFarmerMatchValue(f.village) === normalizeFarmerMatchValue(village)
  );
}

function refreshAreaStatisticsDashboard() {
  const filter = document.getElementById('areaVillageFilter');
  if (!filter) return;

  const previous = filter.value || '__ALL__';
  const villages = uniqueCaseInsensitive(
    farmers.map(f => f.village)
  ).sort((a, b) => a.localeCompare(b, 'si'));

  filter.innerHTML = '';

  const allOption = document.createElement('option');
  allOption.value = '__ALL__';
  allOption.textContent = 'සියලු ප්‍රදේශ';
  filter.appendChild(allOption);

  villages.forEach(village => {
    const option = document.createElement('option');
    option.value = village;
    option.textContent = village;
    filter.appendChild(option);
  });

  const matchedVillage = villages.find(
    village => normalizeFarmerMatchValue(village) === normalizeFarmerMatchValue(previous)
  );
  filter.value = previous === '__ALL__' ? '__ALL__' : (matchedVillage || '__ALL__');

  renderAreaStatistics();
}

function renderAreaStatistics() {
  const farmerList = getAreaStatsFarmers();
  const farmerCount = document.getElementById('areaFarmerCount');
  if (!farmerCount) return;

  farmerCount.textContent = 'ගොවීන්: ' + farmerList.length;

  const speciesTotals = {};
  livestockTypes.forEach(type => {
    speciesTotals[type.id] = 0;
  });

  let totalAnimals = 0;
  let cowMilkDaily = 0;
  let buffaloMilkDaily = 0;
  let goatMilkDaily = 0;
  let cowMilkAnimals = 0;
  let buffaloMilkAnimals = 0;
  let goatMilkAnimals = 0;
  let dailyChickenEggs = 0;
  let dailyQuailEggs = 0;
  let layingHens = 0;
  let monthlyPork = 0;
  let monthlyGoatMeat = 0;
  let monthlyChickenMeat = 0;

  farmerList.forEach(farmer => {
    const livestock = farmer.livestock || {};

    livestockTypes.forEach(type => {
      const animal = livestock[type.id] || {};
      const count = calculateAnimalTotal(animal);
      speciesTotals[type.id] += count;
      totalAnimals += count;
    });

    cowMilkDaily += areaNumber(livestock.milkLitres);
    buffaloMilkDaily += areaNumber(livestock.buffaloMilkLitres);
    goatMilkDaily += areaNumber(livestock.goatMilkLitres);

    cowMilkAnimals += areaNumber(livestock.milkAnimals);
    buffaloMilkAnimals += areaNumber(livestock.buffaloMilkAnimals);
    goatMilkAnimals += areaNumber(livestock.goatMilkAnimals);

    const hasChickens=farmerHasSpecies(livestock,'chickens');
    dailyChickenEggs += Object.prototype.hasOwnProperty.call(livestock,'dailyChickenEggs')
      ? areaNumber(livestock.dailyChickenEggs)
      : (hasChickens ? areaNumber(livestock.dailyEggs) : 0);

    if(farmerHasSpecies(livestock,'quail')){
      dailyQuailEggs += areaNumber(livestock.dailyQuailEggs);
    }

    monthlyGoatMeat += areaNumber(livestock.monthlyGoatMeat);
    monthlyChickenMeat += areaNumber(livestock.monthlyChickenMeat);

    const chickenData=livestock.chickens||{};
    layingHens += Object.prototype.hasOwnProperty.call(chickenData,'eggLaying')
      ? areaNumber(chickenData.eggLaying)
      : areaNumber(livestock.layingHens);
    monthlyPork += areaNumber(livestock.monthlyPork);
  });

  const animalSummary = document.getElementById('areaAnimalSummary');
  const animalDetails = document.getElementById('areaAnimalDetails');

  const topSpecies = livestockTypes
    .map(type => ({ name: type.name, count: speciesTotals[type.id] }))
    .filter(item => item.count > 0)
    .sort((a, b) => b.count - a.count)[0];

  animalSummary.innerHTML = `
    <div class="stat"><strong>${totalAnimals}</strong>මුළු සතුන්</div>
    <div class="stat"><strong>${topSpecies ? topSpecies.name : 'දත්ත නැත'}</strong>වැඩිම සතුන් සිටින වර්ගය</div>
  `;

  animalDetails.innerHTML = livestockTypes.map(type => {
    const count = speciesTotals[type.id];
    return `<p>${type.name}: <b>${count}</b></p>`;
  }).join('');

  document.getElementById('areaMilkProduction').innerHTML = `
    <p>ගව කිරි: ${cowMilkDaily * 30} ලීටර් / මාසය
      <span class="small">(දිනකට ${cowMilkDaily} L · කිරි දෙන සතුන් ${cowMilkAnimals})</span></p>
    <p>මී ගව කිරි: ${buffaloMilkDaily * 30} ලීටර් / මාසය
      <span class="small">(දිනකට ${buffaloMilkDaily} L · කිරි දෙන සතුන් ${buffaloMilkAnimals})</span></p>
    <p>එළු කිරි: ${goatMilkDaily * 30} ලීටර් / මාසය
      <span class="small">(දිනකට ${goatMilkDaily} L · කිරි දෙන සතුන් ${goatMilkAnimals})</span></p>
    <p class="small">මාසික ඇස්තමේන්තුව (දින 30)</p>
  `;

  document.getElementById('areaEggProduction').innerHTML = `
    <p>කුකුළු බිත්තර / දිනකට: <b>${dailyChickenEggs}</b></p>
    <p>කුකුළු බිත්තර / මාසික ඇස්තමේන්තුව: <b>${dailyChickenEggs * 30}</b></p>
    <p>බිත්තර දමන කිකිළියන්: ${layingHens}</p>
    <hr>
    <p>වටු බිත්තර / දිනකට: <b>${dailyQuailEggs}</b></p>
    <p>වටු බිත්තර / මාසික ඇස්තමේන්තුව: <b>${dailyQuailEggs * 30}</b></p>
    <p class="small">මාසික ඇස්තමේන්තුව දින 30 අනුවයි.</p>
  `;

  document.getElementById('areaPorkProduction').innerHTML = `
    <p>එළු මස්: <b>${monthlyGoatMeat} kg / මාසය</b></p>
    <p>කුකුළු මස්: <b>${monthlyChickenMeat} kg / මාසය</b></p>
    <p>ඌරු මස්: <b>${monthlyPork} kg / මාසය</b></p>
    <p><b>මුළු මස්: ${monthlyGoatMeat + monthlyChickenMeat + monthlyPork} kg / මාසය</b></p>
  `;

  const milkTypes = [
    { name: 'ගව කිරි', litres: cowMilkDaily * 30 },
    { name: 'මී ගව කිරි', litres: buffaloMilkDaily * 30 },
    { name: 'එළු කිරි', litres: goatMilkDaily * 30 }
  ].sort((a, b) => b.litres - a.litres);

  const highestMilk = milkTypes[0];

  document.getElementById('areaHighlights').innerHTML = `
    <p>වැඩිම සත්ත්ව ගණන: <b>${topSpecies ? topSpecies.name : 'දත්ත නැත'}</b></p>
    <p>වැඩිම කිරි නිෂ්පාදනය: <b>${highestMilk.litres > 0
      ? highestMilk.name + ' (' + highestMilk.litres + ' L / මාසය)'
      : 'දත්ත නැත'}</b></p>
    <p>සටහන: කිරි, බිත්තර සහ මස් වෙනස් ඒකකවලින් වාර්තා කරන නිසා ඒවා එකම අගයකින් ශ්‍රේණිගත කර නැත.</p>
  `;
}

// REGISTERED FARMER DIRECTORY
const farmerDirectorySpecies = [
  {id:'cattle',name:'ගවයන්',icon:'🐄'},
  {id:'buffalo',name:'මී ගවයන්',icon:'🐃'},
  {id:'goats',name:'එළුවන්',icon:'🐐'},
  {id:'chickens',name:'කුකුළන්',icon:'🐓'},
  {id:'quail',name:'වටුවන්',icon:'🐦'},
  {id:'pigs',name:'ඌරන්',icon:'🐖'},
  {id:'other',name:'වෙනත් සතුන්',icon:'🐾'}
];
let activeFarmerDirectorySpecies = null;

function normalizeFarmerDirectoryText(value){
  return String(value||'').normalize('NFC').trim().toLocaleLowerCase().replace(/\\s+/g,' ');
}
function escapeFarmerDirectoryHtml(value){
  return String(value===undefined||value===null?'':value).replace(/[&<>"']/g,character=>({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[character]);
}
function getFarmerDirectoryTypes(farmer){
  const livestock=farmer.livestock||{};
  return farmerDirectorySpecies.filter(species=>farmerHasSpecies(livestock,species.id));
}
function renderFarmerDirectory(){
  const total=document.getElementById('farmerDirectoryTotal');
  const categories=document.getElementById('farmerDirectoryCategories');
  const results=document.getElementById('farmerDirectoryResults');
  const searchResults=document.getElementById('farmerDirectorySearchResults');
  const list=document.getElementById('farmerDirectoryFarmerList');
  const search=document.getElementById('farmerDirectorySearch');
  if(!total||!categories||!results||!searchResults||!list||!search)return;

  total.textContent=String(farmers.length);
  const query=normalizeFarmerDirectoryText(search.value);

  if(activeFarmerDirectorySpecies){
    const species=farmerDirectorySpecies.find(item=>item.id===activeFarmerDirectorySpecies);
    const matching=farmers.filter(farmer=>
      farmerHasSpecies(farmer.livestock||{},activeFarmerDirectorySpecies) &&
      (!query||normalizeFarmerDirectoryText([farmer.name,farmer.village,farmer.reg,farmer.phone].join(' ')).includes(query))
    );
    categories.style.display='none';
    searchResults.style.display='none';
    results.style.display='block';
    document.getElementById('farmerDirectorySelectedTitle').textContent=(species?.icon||'🐾')+' '+(species?.name||'ගොවීන්');
    document.getElementById('farmerDirectorySelectedCount').textContent='ගොවීන් ගණන: '+matching.length;
    list.innerHTML=matching.length?matching.map(farmer=>`
      <div class="farmer-directory-farmer">
        <strong>${escapeFarmerDirectoryHtml(farmer.name||'නම සඳහන් නැත')}</strong>
        <span class="fd-area">📍 ${escapeFarmerDirectoryHtml(farmer.village||'ප්‍රදේශය සඳහන් කර නැත')}</span>
      </div>
    `).join(''):'<div class="empty">මෙම සත්ව වර්ගයට අදාළ ගොවීන් හමු නොවීය.</div>';
    return;
  }

  results.style.display='none';
  if(query){
    const matching=farmers.filter(farmer=>
      normalizeFarmerDirectoryText([farmer.name,farmer.village,farmer.reg,farmer.phone].join(' ')).includes(query)
    );
    categories.style.display='none';
    searchResults.style.display='block';
    searchResults.innerHTML=`<div class="card"><h3>🔎 සෙවුම් ප්‍රතිඵල</h3><p class="small">හමු වූ ගොවීන්: ${matching.length}</p>${
      matching.length?matching.map(farmer=>{
        const types=getFarmerDirectoryTypes(farmer);
        return `<div class="farmer-directory-farmer">
          <strong>${escapeFarmerDirectoryHtml(farmer.name||'නම සඳහන් නැත')}</strong>
          <span class="fd-area">📍 ${escapeFarmerDirectoryHtml(farmer.village||'ප්‍රදේශය සඳහන් කර නැත')}</span>
          <div class="farmer-directory-tags">${types.map(type=>`<span>${type.icon} ${escapeFarmerDirectoryHtml(type.name)}</span>`).join('')}</div>
        </div>`;
      }).join(''):'<div class="empty">ගැළපෙන ගොවීන් හමු නොවීය.</div>'
    }</div>`;
    return;
  }

  searchResults.style.display='none';
  categories.style.display='grid';
  categories.className='farmer-directory-grid';
  categories.innerHTML=farmerDirectorySpecies.map(species=>{
    const count=farmers.filter(farmer=>farmerHasSpecies(farmer.livestock||{},species.id)).length;
    return `<button type="button" class="farmer-directory-category" data-farmer-species="${species.id}">
      <span class="fd-icon">${species.icon}</span>
      <span><b class="fd-name">${escapeFarmerDirectoryHtml(species.name)}</b><span class="fd-count">ගොවීන් ${count} දෙනෙක්</span></span>
    </button>`;
  }).join('');
  categories.querySelectorAll('[data-farmer-species]').forEach(button=>{
    button.addEventListener('click',()=>{
      activeFarmerDirectorySpecies=button.getAttribute('data-farmer-species');
      renderFarmerDirectory();
    });
  });
}
window.getRegisteredFarmerCount=()=>farmers.length;

function initializeAreaStatisticsDashboard() {
  const filter = document.getElementById('areaVillageFilter');
  const mainButton = document.getElementById('mainScreenBtn');
  const visitsButton = document.getElementById('farmerVisitsBtn');
  const dashboardButton = document.getElementById('areaDashboardBtn');
  const aiButton = document.getElementById('aiDashboardBtn');
  const profileButton = document.getElementById('userProfileBtn');
  const farmersCard = document.getElementById('farmersDirectoryCard');
  const farmerDirectoryBackButton = document.getElementById('farmerDirectoryBackBtn');
  const farmerDirectoryCategoryBack = document.getElementById('farmerDirectoryCategoryBack');
  const farmerDirectorySearch = document.getElementById('farmerDirectorySearch');

  const mainScreen = document.getElementById('mainAppScreen');
  const farmerDirectoryScreen = document.getElementById('farmerDirectoryScreen');
  const visitsScreen = document.getElementById('farmerVisitsScreen');
  const dashboardScreen = document.getElementById('areaDashboardScreen');
  const aiScreen = document.getElementById('aiDashboardScreen');
  const profileScreen = document.getElementById('userProfileScreen');

  if (!filter || !mainButton || !visitsButton ||
      !dashboardButton || !aiButton || !profileButton || !farmersCard ||
      !farmerDirectoryBackButton || !farmerDirectoryCategoryBack || !farmerDirectorySearch ||
      !mainScreen || !visitsScreen || !farmerDirectoryScreen ||
      !dashboardScreen || !aiScreen || !profileScreen) return;

  filter.addEventListener('change', renderAreaStatistics);
  farmersCard.addEventListener('click',()=>{
    activeFarmerDirectorySpecies=null;
    farmerDirectorySearch.value='';
    hideAllScreens();
    farmerDirectoryScreen.style.display='block';
    renderFarmerDirectory();
  });
  farmersCard.addEventListener('keydown',event=>{
    if(event.key==='Enter'||event.key===' '){
      event.preventDefault();
      farmersCard.click();
    }
  });
  farmerDirectoryBackButton.addEventListener('click',()=>mainButton.click());
  farmerDirectoryCategoryBack.addEventListener('click',()=>{
    activeFarmerDirectorySpecies=null;
    renderFarmerDirectory();
  });
  farmerDirectorySearch.addEventListener('input',renderFarmerDirectory);

  function hideAllScreens() {
    mainScreen.style.display = 'none';
    visitsScreen.style.display = 'none';
    farmerDirectoryScreen.style.display = 'none';
    dashboardScreen.style.display = 'none';
    aiScreen.style.display = 'none';
    profileScreen.style.display = 'none';
  }

  mainButton.addEventListener('click', () => {
    hideAllScreens();
    mainScreen.style.display = 'block';
  });

  visitsButton.addEventListener('click', () => {
    hideAllScreens();
    visitsScreen.style.display = 'block';
  });

  dashboardButton.addEventListener('click', () => {
    hideAllScreens();
    dashboardScreen.style.display = 'block';
    refreshAreaStatisticsDashboard();
  });

  aiButton.addEventListener('click', () => {
    hideAllScreens();
    aiScreen.style.display = 'block';
    renderAiDashboard();
  });

  profileButton.addEventListener('click', async () => {
    hideAllScreens();
    profileScreen.style.display = 'block';

    if (typeof window.loadUserProfile === 'function') {
      await window.loadUserProfile();
    }
  });

  refreshAreaStatisticsDashboard();
}

console.log('Farmer Profile System Loaded');

// ======================================
// AI STATISTICS DASHBOARD
// ======================================

const aiDashboardMonths = [
  'ජනවාරි','පෙබරවාරි','මාර්තු','අප්‍රේල්',
  'මැයි','ජූනි','ජූලි','අගෝස්තු',
  'සැප්තැම්බර්','ඔක්තෝබර්','නොවැම්බර්','දෙසැම්බර්'
];

function aiDashboardDateKey(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))
    ? value.slice(0, 7) : '';
}

function aiDashboardRender() {
  const monthSelect = document.getElementById('aiDashboardMonth');
  const yearSelect = document.getElementById('aiDashboardYear');
  const annualSelect = document.getElementById('aiAnnualYear');
  const statsBox = document.getElementById('aiMonthlyStats');
  const chartBox = document.getElementById('aiAnnualChart');

  if (!monthSelect || !yearSelect || !annualSelect ||
      !statsBox || !chartBox) return;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = String(now.getMonth()+1).padStart(2,'0');

  const years = new Set([currentYear]);

  inseminations.forEach(r => {
    [r.inseminationDate, r.pregnancyCheckDate,
     r.heatReturnCheckedAt, r.calvingDate].forEach(date => {
      const key = aiDashboardDateKey(date);
      if (key) years.add(Number(key.slice(0,4)));
    });
  });

  const sortedYears = [...years].sort((a,b)=>b-a);

  function fillSelect(select, selected) {
    const old = select.value;
    select.innerHTML = sortedYears.map(y =>
      `<option value="${y}">${y}</option>`
    ).join('');
    select.value = sortedYears.includes(Number(old))
      ? old : String(selected);
  }

  if (!monthSelect.options.length) {
    monthSelect.innerHTML = aiDashboardMonths.map((m,i) =>
      `<option value="${String(i+1).padStart(2,'0')}">${m}</option>`
    ).join('');
    monthSelect.value = currentMonth;
  }

  fillSelect(yearSelect, currentYear);
  fillSelect(annualSelect, currentYear);

  if (!monthSelect.dataset.ready) {
    monthSelect.addEventListener('change', aiDashboardRender);
    yearSelect.addEventListener('change', aiDashboardRender);
    annualSelect.addEventListener('change', aiDashboardRender);
    monthSelect.dataset.ready = '1';
  }

  const selectedKey = yearSelect.value+'-'+monthSelect.value;

  const monthlyAI = inseminations.filter(r =>
    aiDashboardDateKey(r.inseminationDate) === selectedKey
  );

  const pregnancyChecks = inseminations.filter(r =>
    aiDashboardDateKey(r.pregnancyCheckDate) === selectedKey
  );

  const successful = inseminations.filter(r =>
    r.result === 'pregnant' &&
    aiDashboardDateKey(r.pregnancyCheckDate) === selectedKey
  );

  const failed = inseminations.filter(r => {
    if (r.heatReturnStatus === 'yes') {
      return aiDashboardDateKey(r.heatReturnCheckedAt) === selectedKey;
    }
    return r.result === 'not_pregnant' &&
      aiDashboardDateKey(r.pregnancyCheckDate) === selectedKey;
  });

  const femaleCalves = inseminations.filter(r =>
    r.calvingStatus === 'born' &&
    r.calfGender === 'ගැහැනු' &&
    aiDashboardDateKey(r.calvingDate) === selectedKey
  );

  const maleCalves = inseminations.filter(r =>
    r.calvingStatus === 'born' &&
    r.calfGender === 'පිරිමි' &&
    aiDashboardDateKey(r.calvingDate) === selectedKey
  );

  const cards = [
    ['කළ AI සිංචන', monthlyAI.length],
    ['ගැබ් පරීක්ෂණ', pregnancyChecks.length],
    ['P - සාර්ථක', successful.length],
    ['NP - අසාර්ථක', failed.length],
    ['ගැහැනු පැටවුන්', femaleCalves.length],
    ['පිරිමි පැටවුන්', maleCalves.length]
  ];

  statsBox.innerHTML = cards.map(([label,value]) =>
    `<div class="stat">
      <strong>${value}</strong>
      <span>${label}</span>
    </div>`
  ).join('');

  const chartYear = annualSelect.value;
  const counts = Array.from({length:12}, (_,i) =>
    inseminations.filter(r => {
      const key = aiDashboardDateKey(r.inseminationDate);
      return key === chartYear+'-'+String(i+1).padStart(2,'0');
    }).length
  );

  const max = Math.max(1, ...counts);
  const width = 600;
  const height = 270;
  const chartTop = 25;
  const chartBottom = 215;
  const chartHeight = chartBottom-chartTop;
  const barWidth = 28;
  const gap = 19;

  const bars = counts.map((value,i) => {
    const x = 38+i*(barWidth+gap);
    const h = value/max*chartHeight;
    const y = chartBottom-h;

    return `
      <rect x="${x}" y="${y}" width="${barWidth}"
        height="${Math.max(h,1)}" rx="4" fill="#15803d"/>
      <text x="${x+barWidth/2}" y="${Math.max(y-7,15)}"
        text-anchor="middle" font-size="11">${value}</text>
      <text x="${x+barWidth/2}" y="238"
        text-anchor="middle" font-size="10">${i+1}</text>
    `;
  }).join('');

  chartBox.innerHTML = `
    <p class="small">මාසය අනුව සිදුකළ AI සිංචන ගණන</p>
    <svg viewBox="0 0 ${width} ${height}"
      role="img" aria-label="${chartYear} වාර්ෂික AI ප්‍රගතිය"
      style="width:100%;height:auto">
      <line x1="25" y1="${chartBottom}" x2="585"
        y2="${chartBottom}" stroke="#94a3b8"/>
      ${bars}
    </svg>
    <p class="small">තිරස් අක්ෂය: මාස අංකය | සිරස් අගයන්: AI සිංචන ගණන</p>
  `;
}

function renderAiDashboard() {
  aiDashboardRender();
}
