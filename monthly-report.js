(function () {
  'use strict';

  const KEY = 'fieldOfficerTracker_monthlyReport_v1';
  const $ = id => document.getElementById(id);
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  const GROUPS = [
    { id:'breeding', title:'01 · Breeding activities' },
    { id:'extension', title:'02 · Extension works' },
    { id:'health', title:'03 · Animal health work' },
    { id:'development', title:'04 · Livestock Development programs' },
    { id:'otherGov', title:'05 · Livestock development programs conducted by other government institutes' },
    { id:'registration', title:'06 · Farm registration and data collection' }
  ];

  const METRICS = [
    {id:'ai_cattle',group:'breeding',section:'1. Artificial Insemination',label:'Cattle',mode:'auto',targetId:'ai_total'},
    {id:'ai_buffalo',group:'breeding',section:'1. Artificial Insemination',label:'Buffalo',mode:'auto',targetId:'ai_total'},
    {id:'ai_goat',group:'breeding',section:'1. Artificial Insemination',label:'Goat',mode:'auto',targetId:'ai_total'},
    {id:'pd_ai',group:'breeding',section:'2. Pregnancy diagnosis',label:'Pregnancy diagnosis – AI below 5 months'},
    {id:'pd_natural',group:'breeding',section:'2. Pregnancy diagnosis',label:'Pregnancy diagnosis – Natural studs'},
    {id:'calf_ai_cattle_f',group:'breeding',section:'3. Calf Registration (Cattle & Buffalo)',label:'AI calves – Cattle – Female'},
    {id:'calf_ai_cattle_m',group:'breeding',section:'3. Calf Registration (Cattle & Buffalo)',label:'AI calves – Cattle – Male'},
    {id:'calf_ai_buffalo_f',group:'breeding',section:'3. Calf Registration (Cattle & Buffalo)',label:'AI calves – Buffalo – Female'},
    {id:'calf_ai_buffalo_m',group:'breeding',section:'3. Calf Registration (Cattle & Buffalo)',label:'AI calves – Buffalo – Male'},
    {id:'calf_natural_f',group:'breeding',section:'3. Calf Registration (Cattle & Buffalo)',label:'Natural studs calves – Female'},
    {id:'calf_natural_m',group:'breeding',section:'3. Calf Registration (Cattle & Buffalo)',label:'Natural studs calves – Male'},
    {id:'calf_goat_ai',group:'breeding',section:'3. Calf Registration (Cattle & Buffalo)',label:'Goat calves born with AI'},
    {id:'sync_checked',group:'breeding',section:'4. Synchronization & Infertility treatments',label:'No. of animals checked'},
    {id:'sync_hormones',group:'breeding',section:'4. Synchronization & Infertility treatments',label:'Animals treated with hormones'},
    {id:'sync_ai',group:'breeding',section:'4. Synchronization & Infertility treatments',label:'No. of AI done'},
    {id:'sync_pregnant',group:'breeding',section:'4. Synchronization & Infertility treatments',label:'No. pregnant after treatment'},

    {id:'farmer_training',group:'extension',section:'1. Farmer Training classes',label:'Number of classes'},
    {id:'farmer_training_participants',group:'extension',section:'1. Farmer Training classes',label:'Number of participants'},
    {id:'field_days',group:'extension',section:'2. Field days / Field Workshops',label:'Number of field days / workshops'},
    {id:'field_days_participants',group:'extension',section:'2. Field days / Field Workshops',label:'Number of participants'},
    {id:'mobile_vet',group:'extension',section:'3. Mobile vet services',label:'Number of services'},
    {id:'mobile_vet_participants',group:'extension',section:'3. Mobile vet services',label:'Number of participants'},
    {id:'officer_school',group:'extension',section:'4. Officer trainings / school programs',label:'Number of programs'},
    {id:'officer_school_participants',group:'extension',section:'4. Officer trainings / school programs',label:'Number of participants'},
    {id:'meeting_dcc',group:'extension',section:'5. Meeting Attended',label:'DCC / DAC meetings'},
    {id:'meeting_reviews',group:'extension',section:'5. Meeting Attended',label:'Department progress reviews'},
    {id:'meeting_society',group:'extension',section:'5. Meeting Attended',label:'Farmer society meetings'},
    {id:'training_received',group:'extension',section:'6. Officer training programs received',label:'Number of trainings'},
    {id:'training_received_trips',group:'extension',section:'6. Officer training programs received',label:'Number of field days / field trips / workshops'},
    {id:'farmer_conference_participants',group:'extension',section:'7. Farmer conference / any other programs',label:'Number of participants'},
    {id:'pasture_farms',group:'extension',section:'8. Pasture cultivation',label:'Number of farms'},
    {id:'pasture_extent',group:'extension',section:'8. Pasture cultivation',label:'Extent of pasture cultivation (acres)'},

    {id:'vax_rabies',group:'health',section:'Vaccinations',label:'Anti Rabies'},
    {id:'vax_fmd',group:'health',section:'Vaccinations',label:'FMD'},
    {id:'vax_ranikette',group:'health',section:'Vaccinations',label:'Ranikette'},
    {id:'vax_other',group:'health',section:'Vaccinations',label:'Others'},

    {id:'prov_projects',group:'development',section:'1. Provincial Development programs',label:'Number of projects implemented'},
    {id:'prov_implement_farms',group:'development',section:'1. Provincial Development programs',label:'Farms visited on implementing'},
    {id:'prov_evaluation_farms',group:'development',section:'1. Provincial Development programs',label:'Farms visited on evaluation'},
    {id:'prov_valuation',group:'development',section:'1. Provincial Development programs',label:'Valuation reports issued'},
    {id:'prov_feed_animals',group:'development',section:'1. Provincial Development programs',label:'Animals provided with cattle feed'},
    {id:'line_projects',group:'development',section:'2. Line ministry programs',label:'Number of projects implemented'},
    {id:'line_implement_farms',group:'development',section:'2. Line ministry programs',label:'Farms visited on implementing'},
    {id:'line_evaluation_farms',group:'development',section:'2. Line ministry programs',label:'Farms visited on evaluation'},
    {id:'head_projects',group:'development',section:'3. Head office / other programs',label:'Number of projects implemented'},
    {id:'head_implement_farms',group:'development',section:'3. Head office / other programs',label:'Farms visited on implementing'},
    {id:'head_evaluation_farms',group:'development',section:'3. Head office / other programs',label:'Farms visited on evaluation'},
    {id:'previous_year_evaluation',group:'development',section:'4. Previous year development programs',label:'Farm visits on evaluation of development programs of previous year'},
    {id:'development_other',group:'development',section:'5. Other',label:'Other development activities'},

    {id:'other_programs',group:'otherGov',section:'Other government institutes',label:'Number of programs involved'},
    {id:'other_meetings',group:'otherGov',section:'Other government institutes',label:'Meetings participated'},
    {id:'other_farms',group:'otherGov',section:'Other government institutes',label:'Farms visited'},
    {id:'other_committees',group:'otherGov',section:'Other government institutes',label:'Technical committees attended'},
    {id:'other_valuation',group:'otherGov',section:'Other government institutes',label:'Valuation reports issued'},
    {id:'other_awareness',group:'otherGov',section:'Awareness / training programs organized',label:'Number of programs organized'},
    {id:'other_awareness_participants',group:'otherGov',section:'Awareness / training programs organized',label:'Number of participants'},

    {id:'new_farms',group:'registration',section:'Farm registration and data collection',label:'Number of new farms registered'},
    {id:'ear_tags',group:'registration',section:'Farm registration and data collection',label:'Number of ear tags applied'}
  ];

  const defaultState = () => ({
    id:'data', version:1, profile:{officerName:'',office:''},
    targets:{}, activityEntries:[], monthlyUpdates:[], sourceModes:{},
    leaves:[], backups:[], updatedAt:''
  });

  let state = defaultState();
  let hasSavedState = false;

  function readLocal() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
      const saved = Array.isArray(raw) ? raw.find(x => x && x.id === 'data') : raw;
      if (saved && typeof saved === 'object') {
        state = Object.assign(defaultState(), saved);
        hasSavedState = true;
      } else {
        state = defaultState();
        hasSavedState = false;
      }
    } catch (e) {
      state = defaultState();
      hasSavedState = false;
    }
  }

  function snapshot() {
    return {
      profile: JSON.parse(JSON.stringify(state.profile || {})),
      targets: JSON.parse(JSON.stringify(state.targets || {})),
      activityEntries: JSON.parse(JSON.stringify(state.activityEntries || [])),
      monthlyUpdates: JSON.parse(JSON.stringify(state.monthlyUpdates || [])),
      sourceModes: JSON.parse(JSON.stringify(state.sourceModes || {})),
      leaves: JSON.parse(JSON.stringify(state.leaves || []))
    };
  }

  function persist(makeBackup) {
    if (makeBackup && hasSavedState) {
      const previous = snapshot();
      state.backups = Array.isArray(state.backups) ? state.backups : [];
      state.backups.unshift({savedAt:new Date().toISOString(), snapshot:previous});
      state.backups = state.backups.slice(0,3);
    }
    state.id = 'data';
    state.version = 1;
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(KEY, JSON.stringify([state]));
      hasSavedState = true;
      const status = $('mrSaveStatus');
      if (status) status.textContent = 'දත්ත උපාංගයේ Save කළා.';
      if (typeof window.syncProfileData === 'function') window.syncProfileData();
    } catch (e) {
      alert('Monthly Report දත්ත Save කළ නොහැක. උපාංගයේ Storage පරීක්ෂා කරන්න.');
    }
    render();
  }

  function monthValue() {
    return $('mrMonth') ? $('mrMonth').value : '';
  }

  function yearValue() {
    const m = monthValue();
    return m ? m.slice(0,4) : String(new Date().getFullYear());
  }

  function sourceKey(month, metricId) {
    return month + '|' + metricId;
  }

  function modeFor(month, metricId) {
    const key = sourceKey(month, metricId);
    if (state.sourceModes && state.sourceModes[key]) return state.sourceModes[key];
    if ((state.monthlyUpdates || []).some(x => x.month === month && x.metricId === metricId)) return 'monthly';
    return 'activity';
  }

  function aiCount(species, month, cumulative) {
    const records = Array.isArray(inseminations) ? inseminations : [];
    const year = month.slice(0,4);
    const endMonth = Number(month.slice(5,7));
    return records.filter(r => {
      const date = String(r.inseminationDate || '');
      if (!date || date.length < 7 || r.species !== species) return false;
      if (cumulative) return date.slice(0,4) === year && Number(date.slice(5,7)) <= endMonth;
      return date.slice(0,7) === month;
    }).length;
  }

  function valueFor(metric, month, cumulative) {
    if (metric.mode === 'auto') {
      const species = {ai_cattle:'cattle',ai_buffalo:'buffalo',ai_goat:'goats'}[metric.id];
      return aiCount(species, month, cumulative);
    }
    const months = [];
    if (cumulative) {
      const y = Number(month.slice(0,4));
      const end = Number(month.slice(5,7));
      for (let m=1;m<=end;m++) months.push(y+'-'+String(m).padStart(2,'0'));
    } else {
      months.push(month);
    }
    return months.reduce((sum, m) => {
      if (modeFor(m, metric.id) === 'monthly') {
        const row = (state.monthlyUpdates || []).find(x => x.month === m && x.metricId === metric.id);
        return sum + (row ? Number(row.quantity || 0) : 0);
      }
      return sum + (state.activityEntries || [])
        .filter(x => x.metricId === metric.id && String(x.date || '').slice(0,7) === m)
        .reduce((n,x) => n + Number(x.quantity || 0), 0);
    }, 0);
  }

  function targetFor(metric, year) {
    const key = metric.targetId || metric.id;
    return Number((state.targets && state.targets[year] && state.targets[year][key]) || 0);
  }

  function fmt(n) {
    const value = Number(n || 0);
    return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0+$/,'').replace(/\.$/,'');
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  function metricName(id) {
    const m = METRICS.find(x => x.id === id);
    return m ? m.label : id;
  }

  function updateActivityMetricOptions() {
    const groupId = $('mrMetricGroup') ? $('mrMetricGroup').value : '';
    const sectionSelect = $('mrMetricSection');
    const inputBox = $('mrMetricInputs');
    if (!sectionSelect || !inputBox) return;
    // Only manually enterable sections are shown. All metrics in the
    // selected subsection get their own quantity field for one combined save.
    const previousSection = sectionSelect.value;
    const sections = Array.from(new Set(METRICS
      .filter(m => m.group === groupId && m.mode !== 'auto')
      .map(m => m.section)));
    sectionSelect.innerHTML = sections.map(section =>
      '<option value="' + esc(section) + '">' + esc(section) + '</option>'
    ).join('');
    if (sections.includes(previousSection)) sectionSelect.value = previousSection;
    const section = sectionSelect.value;
    const metrics = METRICS.filter(m => m.mode !== 'auto' && m.group === groupId && m.section === section);
    inputBox.innerHTML = metrics.map(m =>
      '<label>' + esc(m.label) + '</label><input type="number" min="0" step="0.01" inputmode="decimal" data-metric-id="' + m.id + '" placeholder="ගණන / ප්‍රමාණය">'
    ).join('');
  }

  function populateMetricSelects() {
    if ($('mrMetricGroup')) {
      $('mrMetricGroup').innerHTML = GROUPS.map(group =>
        '<option value="' + group.id + '">' + esc(group.title) + '</option>'
      ).join('');
      updateActivityMetricOptions();
    }
    if ($('mrTargetGroup')) {
      $('mrTargetGroup').innerHTML = GROUPS.map(group =>
        '<option value="' + group.id + '">' + esc(group.title) + '</option>'
      ).join('');
    }
    updateTargetMetricOptions();
  }

  function updateTargetMetricOptions() {
    const groupId = $('mrTargetGroup') ? $('mrTargetGroup').value : '';
    const sectionSelect = $('mrTargetSection');
    const inputBox = $('mrTargetInputs');
    if (!sectionSelect || !inputBox) return;
    const previousSection = sectionSelect.value;
    const sections = Array.from(new Set(METRICS
      .filter(m => m.group === groupId)
      .map(m => m.section)));
    sectionSelect.innerHTML = sections.map(section =>
      '<option value="' + esc(section) + '">' + esc(section) + '</option>'
    ).join('');
    if (sections.includes(previousSection)) sectionSelect.value = previousSection;
    const section = sectionSelect.value;
    const seen = new Set();
    const metrics = METRICS.filter(m => m.group === groupId && m.section === section);
    inputBox.innerHTML = metrics.filter(m => {
      const key = m.targetId || m.id;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).map(m => {
      const key = m.targetId || m.id;
      const label = key === 'ai_total'
        ? 'Annual Target – Total Artificial Insemination (Cattle + Buffalo + Goat)'
        : m.label;
      const value = targetFor(m, yearValue());
      return '<label>' + esc(label) + '</label><input type="number" min="0" step="0.01" inputmode="decimal" data-target-id="' + esc(key) + '" value="' + (value ? esc(value) : '') + '" placeholder="වාර්ෂික ඉලක්කය">';
    }).join('');
  }

  function syncTargetInputValues() {
    const year = yearValue();
    document.querySelectorAll('#mrTargetInputs [data-target-id]').forEach(input => {
      const key = input.getAttribute('data-target-id');
      const value = Number((state.targets && state.targets[year] && state.targets[year][key]) || 0);
      input.value = value ? String(value) : '';
    });
  }

  function renderSummary() {
    const month = monthValue();
    if (!month) return;
    const year = month.slice(0,4);
    const body = $('mrSummary');
    if (!body) return;
    let html = '';
    GROUPS.forEach(group => {
      const metrics = METRICS.filter(m => m.group === group.id);
      html += '<tr class="mr-group"><th colspan="6">' + esc(group.title) + '</th></tr>';
      let lastSection = '';
      metrics.forEach(metric => {
        if (metric.section !== lastSection) {
          html += '<tr class="mr-section"><td colspan="6">' + esc(metric.section) + '</td></tr>';
          lastSection = metric.section;
        }
        const monthly = valueFor(metric, month, false);
        const cumulative = valueFor(metric, month, true);
        const target = targetFor(metric, year);
        const balance = target - cumulative;
        const mode = metric.mode === 'auto' ? 'Automatic' : (modeFor(month, metric.id) === 'monthly' ? 'Monthly Update' : 'Activity Entry');
        html += '<tr><td>' + esc(metric.label) + '</td><td>' + (metric.mode === 'auto' ? 'Automatic' : esc(mode)) +
          '</td><td class="num">' + fmt(target) + '</td><td class="num">' + fmt(monthly) +
          '</td><td class="num">' + fmt(cumulative) + '</td><td class="num">' + fmt(balance) + '</td></tr>';
      });
    });
    body.innerHTML = html;
    const leaves = leaveTotals(month);
    $('mrCasualMonth').textContent = fmt(leaves.casualMonth);
    $('mrCasualYear').textContent = fmt(leaves.casualYear);
    $('mrMedicalMonth').textContent = fmt(leaves.medicalMonth);
    $('mrMedicalYear').textContent = fmt(leaves.medicalYear);
    const activeMetrics = METRICS.filter(m => valueFor(m,month,false) > 0).length;
    $('mrActivityCount').textContent = String(activeMetrics);
    $('mrEntryCount').textContent = String((state.activityEntries || []).filter(x => String(x.date||'').slice(0,7)===month).length);
  }

  function leaveTotals(month) {
    const year = month.slice(0,4);
    const endMonth = Number(month.slice(5,7));
    const rows = Array.isArray(state.leaves) ? state.leaves : [];
    const sum = (type, cumulative) => rows.filter(x => {
      const d = String(x.date || '');
      if (x.type !== type || d.slice(0,4) !== year) return false;
      return cumulative ? Number(d.slice(5,7)) <= endMonth : d.slice(0,7) === month;
    }).reduce((n,x) => n + Number(x.days || 0),0);
    return {
      casualMonth:sum('casual',false), casualYear:sum('casual',true),
      medicalMonth:sum('medical',false), medicalYear:sum('medical',true)
    };
  }

  function renderHistory() {
    const month = monthValue();
    const box = $('mrRecentEntries');
    if (!box) return;
    const entries = (state.activityEntries || []).filter(x => String(x.date||'').slice(0,7)===month)
      .slice().sort((a,b)=>String(b.date).localeCompare(String(a.date)));
    box.innerHTML = entries.length ? entries.map(x =>
      '<div class="mr-entry"><div><b>' + esc(metricName(x.metricId)) + '</b><div class="small">' +
      esc(x.date) + (x.notes ? ' · ' + esc(x.notes) : '') + '</div></div><div><b>' + fmt(x.quantity) +
      '</b><button type="button" class="secondary mr-delete" data-id="' + esc(x.id) + '">Delete</button></div></div>'
    ).join('') : '<p class="empty">මෙම මාසයට Activity Entries නැත.</p>';
    box.querySelectorAll('.mr-delete').forEach(btn => btn.addEventListener('click', () => {
      if (!confirm('මෙම Activity Entry එක මකන්නද?')) return;
      state.activityEntries = state.activityEntries.filter(x => String(x.id) !== btn.dataset.id);
      persist(true);
    }));
  }

  function renderLeaveHistory() {
    const month = monthValue();
    const box = $('mrLeaveHistory');
    if (!box) return;
    const rows = (state.leaves || []).filter(x => String(x.date || '').slice(0,7) === month)
      .slice().sort((a,b) => String(b.date).localeCompare(String(a.date)));
    box.innerHTML = rows.length ? '<h4>මෙම මාසයේ Leave Entries</h4>' + rows.map(x =>
      '<div class="mr-entry"><div><b>' + (x.type === 'casual' ? 'Casual Leave' : 'Medical Leave') +
      ' · ' + fmt(x.days) + ' days</b><div class="small">' + esc(x.date) +
      (x.notes ? ' · ' + esc(x.notes) : '') + '</div></div><button type="button" class="secondary mr-leave-delete" data-id="' +
      esc(x.id) + '">Delete</button></div>'
    ).join('') : '<p class="small">මෙම මාසයට Leave Entries නැත.</p>';
    box.querySelectorAll('.mr-leave-delete').forEach(btn => btn.addEventListener('click', () => {
      if (!confirm('මෙම Leave Entry එක මකන්නද?')) return;
      state.leaves = state.leaves.filter(x => String(x.id) !== btn.dataset.id);
      persist(true);
    }));
  }

  function render() {
    const month = monthValue();
    if (!month || !$('mrSummary')) return;
    renderSummary();
    renderHistory();
    renderLeaveHistory();
    const year = month.slice(0,4);
    if ($('mrTargetYear')) $('mrTargetYear').textContent = year;
    syncTargetInputValues();
    const leaveType = $('mrLeaveType');
    if (leaveType) $('mrLeaveType').value = 'casual';
  }

  function saveProfile() {
    state.profile = {
      officerName:$('mrOfficerName').value.trim(),
      office:$('mrOffice').value.trim()
    };
    persist(true);
  }

  function saveTarget() {
    const fields = Array.from(document.querySelectorAll('#mrTargetInputs [data-target-id]'));
    const values = fields.filter(input => input.value.trim() !== '').map(input => ({
      key: input.getAttribute('data-target-id'),
      amount: Number(input.value)
    }));
    if (!values.length || values.some(x => !Number.isFinite(x.amount) || x.amount < 0)) {
      alert('අවම වශයෙන් එක් වාර්තා අයිතමයකට හෝ නිවැරදි Annual Target අගයක් ඇතුළත් කරන්න.');
      return;
    }
    const year = yearValue();
    state.targets[year] = state.targets[year] || {};
    values.forEach(x => { state.targets[year][x.key] = x.amount; });
    persist(true);
  }

  function saveActivity() {
    const date = $('mrActivityDate').value;
    const notes = $('mrActivityNotes').value.trim();
    const mode = $('mrEntryMode').value;
    const fields = Array.from(document.querySelectorAll('#mrMetricInputs [data-metric-id]'));
    const values = fields.filter(input => input.value.trim() !== '').map(input => ({
      metricId: input.getAttribute('data-metric-id'),
      quantity: Number(input.value)
    }));
    if (!date || !values.length || values.some(x => !Number.isFinite(x.quantity) || x.quantity < 0)) {
      alert('දිනය සහ අවම වශයෙන් එක් වාර්තා අයිතමයක නිවැරදි ගණනක් ඇතුළත් කරන්න.');
      return;
    }
    const month = date.slice(0,7);
    const timestamp = new Date().toISOString();
    values.forEach(({metricId,quantity}) => {
      state.sourceModes[sourceKey(month,metricId)] = mode;
      if (mode === 'monthly') {
        const existing = state.monthlyUpdates.find(x => x.month === month && x.metricId === metricId);
        if (existing) {
          existing.quantity = quantity;
          existing.notes = notes;
          existing.updatedAt = timestamp;
        } else {
          state.monthlyUpdates.push({id:'mr_'+Date.now().toString(36)+'_'+metricId,month,metricId,quantity,notes,updatedAt:timestamp});
        }
      } else {
        state.activityEntries.push({
          id:'mre_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)+'_'+metricId,
          date,metricId,quantity,notes,createdAt:timestamp
        });
      }
    });
    fields.forEach(input => { input.value = ''; });
    persist(true);
  }

  function saveLeave() {
    const date = $('mrLeaveDate').value;
    const type = $('mrLeaveType').value;
    const days = Number($('mrLeaveDays').value);
    const notes = $('mrLeaveNotes').value.trim();
    if (!date || !['casual','medical'].includes(type) || !Number.isFinite(days) || days <= 0) {
      alert('නිවාඩු දිනය, වර්ගය සහ දින ගණන ඇතුළත් කරන්න.');
      return;
    }
    state.leaves.push({
      id:'mrl_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),
      date,type,days,notes,createdAt:new Date().toISOString()
    });
    $('mrLeaveDays').value = '';
    $('mrLeaveNotes').value = '';
    persist(true);
  }

  function printReport() {
    const month = monthValue();
    if (!month) { alert('වාර්තා මාසය තෝරන්න.'); return; }
    const year = month.slice(0,4);
    const monthName = MONTHS[Number(month.slice(5,7))-1];
    let rows = '';
    let aiTargetPrinted = false;
    GROUPS.forEach(group => {
      rows += '<tr class="group"><th colspan="4">' + esc(group.title) + '</th></tr>';
      let section = '';
      METRICS.filter(m => m.group === group.id).forEach(m => {
        if (m.section !== section) {
          rows += '<tr class="section"><td colspan="4"><b>' + esc(m.section) + '</b></td></tr>';
          section = m.section;
        }
        const annualTargetText = m.targetId === 'ai_total' ? (aiTargetPrinted ? '' : fmt(targetFor(m,year))) : fmt(targetFor(m,year));
        if (m.targetId === 'ai_total') aiTargetPrinted = true;
        rows += '<tr><td>' + esc(m.label) + '</td><td>' + annualTargetText + '</td><td>' + fmt(valueFor(m,month,false)) +
          '</td><td>' + fmt(valueFor(m,month,true)) + '</td></tr>';
      });
    });
    const leave = leaveTotals(month);
    const html = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Monthly Progress Report '+esc(month)+'</title><style>' +
      '@page{size:A4 portrait;margin:10mm}body{font-family:Arial,sans-serif;color:#111;font-size:9px}h2{text-align:center;font-size:15px;margin:0 0 12px}' +
      '.meta{display:flex;justify-content:space-between;margin:8px 0}.meta span{min-width:32%}table{width:100%;border-collapse:collapse}th,td{border:1px solid #555;padding:4px;vertical-align:top}' +
      'thead th{background:#e8edf2}.group th{background:#dce8df;text-align:left}.section td{background:#f3f5f3}.leave{margin-top:14px;border:1px solid #555;padding:8px}.leave table{margin-top:5px}' +
      '</style></head><body><h2>Monthly Progress Report for Livestock Development Instructors</h2>' +
      '<div class="meta"><span>LDI Name: '+esc(state.profile.officerName||'________________')+'</span><span>Office: '+esc(state.profile.office||'________________')+'</span></div>' +
      '<div class="meta"><span>Month &amp; Year: '+esc(monthName+' '+year)+'</span></div>' +
      '<table><thead><tr><th>S.N / Duties performed</th><th>Annual Target</th><th>Personal Progress<br>Monthly</th><th>Cumulative</th></tr></thead><tbody>'+rows+'</tbody></table>' +
      '<div class="leave"><b>Leave particulars for the month:</b><table><tr><th>Casual</th><td>'+fmt(leave.casualMonth)+' days</td><th>Medical</th><td>'+fmt(leave.medicalMonth)+' days</td></tr>' +
      '<tr><th>Total Casual Leave for the year</th><td>'+fmt(leave.casualYear)+' days</td><th>Total Medical Leave for the year</th><td>'+fmt(leave.medicalYear)+' days</td></tr></table></div>' +
      '</body></html>';
    if (window.AndroidBridge && window.AndroidBridge.printPdf) window.AndroidBridge.printPdf(html);
    else alert('PDF වාර්තාව Android App එක තුළ පමණක් සකස් කළ හැකියි.');
  }

  function initialize() {
    const screen = $('monthlyReportScreen');
    const nav = $('monthlyReportBtn');
    if (!screen || !nav) return;
    readLocal();
    populateMetricSelects();
    const now = new Date();
    $('mrMonth').value = now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
    $('mrActivityDate').value = now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
    $('mrLeaveDate').value = $('mrActivityDate').value;
    $('mrOfficerName').value = state.profile.officerName || '';
    $('mrOffice').value = state.profile.office || '';
    $('mrTargetYear').textContent = now.getFullYear();

    const screens = ['mainAppScreen','farmerVisitsScreen','areaDashboardScreen','aiDashboardScreen','userProfileScreen','farmerDirectoryScreen'];
    nav.addEventListener('click', () => {
      screens.forEach(id => { if ($(id)) $(id).style.display='none'; });
      screen.style.display='block';
      render();
    });
    ['mainScreenBtn','farmerVisitsBtn','areaDashboardBtn','aiDashboardBtn','userProfileBtn'].forEach(id => {
      if ($(id)) $(id).addEventListener('click', () => { screen.style.display='none'; });
    });

    $('mrMonth').addEventListener('change', () => {
      $('mrActivityDate').value = $('mrMonth').value+'-01';
      $('mrLeaveDate').value = $('mrMonth').value+'-01';
      render();
    });
    $('mrMetricGroup').addEventListener('change', () => updateActivityMetricOptions());
    $('mrMetricSection').addEventListener('change', () => updateActivityMetricOptions());
    $('mrTargetGroup').addEventListener('change', () => updateTargetMetricOptions());
    $('mrTargetSection').addEventListener('change', () => updateTargetMetricOptions());
    $('mrSaveProfileBtn').addEventListener('click',saveProfile);
    $('mrSaveTargetBtn').addEventListener('click',saveTarget);
    $('mrSaveActivityBtn').addEventListener('click',saveActivity);
    $('mrSaveLeaveBtn').addEventListener('click',saveLeave);
    $('mrPrintBtn').addEventListener('click',printReport);
    $('mrUndoBtn').addEventListener('click',() => {
      if (!state.backups || !state.backups.length) { alert('Restore කිරීමට පෙර Backup එකක් නැත.'); return; }
      if (!confirm('Monthly Report එකේ පෙර Backup එක Restore කරන්නද?')) return;
      const previous = state.backups.shift();
      const remaining = state.backups;
      state = Object.assign(defaultState(),previous.snapshot,{backups:remaining});
      persist(false);
      $('mrOfficerName').value = state.profile.officerName || '';
      $('mrOffice').value = state.profile.office || '';
      alert('පෙර Monthly Report Backup එක Restore කළා.');
    });
    render();
  }

  window.loadMonthlyReportLocalData = function () {
    readLocal();
    if ($('mrOfficerName')) $('mrOfficerName').value = state.profile.officerName || '';
    if ($('mrOffice')) $('mrOffice').value = state.profile.office || '';
    render();
  };
  window.getMonthlyReportCloudRecords = function () {
    if (!hasSavedState) return [];
    return [Object.assign({}, state, {backups:[]})];
  };
  window.setMonthlyReportCloudRecords = function (records) {
    if (Array.isArray(records) && records.length) {
      const localBackups = Array.isArray(state.backups) ? state.backups : [];
      state = Object.assign(defaultState(),records.find(x=>x && x.id==='data') || records[0],{backups:localBackups});
      hasSavedState = true;
      try { localStorage.setItem(KEY,JSON.stringify([state])); } catch (e) {}
    } else {
      readLocal();
    }
    if ($('mrOfficerName')) $('mrOfficerName').value = state.profile.officerName || '';
    if ($('mrOffice')) $('mrOffice').value = state.profile.office || '';
    render();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',initialize);
  else initialize();
})();