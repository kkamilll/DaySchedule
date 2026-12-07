const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_GEN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAYS_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const CAT_EMOJI = { birthday: '🎂', nameday: '💐', anniversary: '❤️', event: '⭐' };
const REPEAT_LABELS = { none: '', daily: 'Daily', weekdays: 'Mon–Fri', weekly: 'Weekly', monthly: 'Monthly' };
const ROUTINE_ICONS = ['💧', '🏃', '📚', '🧘', '🥗', '💊', '🛏️', '💻', '🚶', '✍️'];

const HABIT_ACHIEVEMENTS = [
  { id: 'day1', reqDays: 1, icon: '🌱', label: '1 Day' },
  { id: 'day3', reqDays: 3, icon: '🔥', label: '3 Days' },
  { id: 'week1', reqDays: 7, icon: '🏆', label: '1 Week' },
  { id: 'week2', reqDays: 14, icon: '⚡', label: '2 Weeks' },
  { id: 'month1', reqDays: 30, icon: '💎', label: '1 Month' },
  { id: 'month2', reqDays: 60, icon: '🛡️', label: '2 Months' },
  { id: 'month3', reqDays: 90, icon: '🔮', label: '3 Months' },
  { id: 'days100', reqDays: 100, icon: '👑', label: '100 Days' },
  { id: 'month6', reqDays: 180, icon: '🌟', label: '6 Months' },
  { id: 'year1', reqDays: 365, icon: '⭐️', label: '1 Year' },
  { id: 'year2', reqDays: 730, icon: '🚀', label: '2 Years' },
  { id: 'year3', reqDays: 1095, icon: '🏛️', label: '3 Years' },
  { id: 'year5', reqDays: 1825, icon: '🐉', label: '5 Years' },
  { id: 'year10', reqDays: 3650, icon: '🌌', label: '10 Years' }
];

const SPACE_TYPES = {
  personal: { icon: '🏠', label: 'Personal', color: '#4f46e5', hint: 'Optional (e.g. Me)' },
  couple: { icon: '❤️', label: 'Couple', color: '#f43f5e', hint: 'Names separated by commas (e.g. Alex, Emma)' },
  family: { icon: '👨‍👩‍👧‍👦', label: 'Family', color: '#10b981', hint: 'Names separated by commas (e.g. Mom, Dad, Kate)' },
  team: { icon: '💼', label: 'Team / Work', color: '#0ea5e9', hint: 'Team members separated by commas (e.g. John, Sara, Mark)' }
};

const HABIT_PRESETS = [
  { name: 'No Sugary Drinks', icon: '💧', color: '#0ea5e9', label: '💧 Healthy Hydration' },
  { name: 'No Sweets', icon: '🍬', color: '#f43f5e', label: '🍬 Sugar-Free' },
  { name: 'Less Screen Time', icon: '📱', color: '#4f46e5', label: '📱 Less Screen' },
  { name: 'Daily Exercise', icon: '🏃', color: '#10b981', label: '🏃 Exercise' },
  { name: 'Read Before Bed', icon: '📚', color: '#8b5cf6', label: '📚 Reading' },
  { name: 'No Fast Food', icon: '🍔', color: '#f59e0b', label: '🍔 No Fast Food' },
  { name: 'Alcohol-Free', icon: '🍺', color: '#10b981', label: '🍺 Alcohol-Free' },
  { name: 'Personal Goal', icon: '🔒', color: '#64748b', label: '🔒 Private Goal' }
];

const ICON_CATEGORIES = {
  drinks: ['🍺', '🍷', '🍸', '🍹', '🍾', '🥂', '🍻', '☕', '🥤', '🧋', '🧃', '🍵'],
  habits: ['🚬', '💨', '📱', '💻', '🎮', '📺', '🎰', '🎲', '🛍️', '💸', '🔞', '💊'],
  food: ['🍔', '🍕', '🍟', '🍩', '🍬', '🍰', '🍿', '🌭', '🌮', '🍦', '🍫', '🥓'],
  sport: ['🏃', '🏋️', '🧘', '🚴', '🏊', '🚶', '🤸', '⚽', '🥊', '💧', '🥗'],
  mindset: ['⚡', '🔥', '🏆', '👑', '💎', '🌟', '🚀', '🎯', '🧠', '🌙', '📚', '💰', '🌱'],
  discreet: ['🔒', '🔑', '🛡️', '🕶️', '🤫', '🧱', '💼', '🕵️']
};

const ALL_ICONS = Array.from(new Set(Object.values(ICON_CATEGORIES).flat()));
const QUICK_ICONS = ['🍺', '🚬', '🍔', '🍬', '🎮', '📱', '🏃', '🏋️', '☕', '🧘', '💧', '🔒', '⚡'];

const EMOJI_KEYWORDS = {
  '🍺': ['beer', 'alcohol', 'drinks', 'sobriety'],
  '🍷': ['wine', 'alcohol'],
  '☕': ['coffee', 'caffeine'],
  '🚬': ['smoking', 'cigarette', 'smoke', 'nicotine'],
  '💨': ['vape', 'ecig', 'smoke'],
  '🍔': ['fastfood', 'burger', 'food', 'junk'],
  '🍕': ['pizza', 'food'],
  '🍬': ['candy', 'sweets', 'sugar'],
  '🍫': ['chocolate', 'sweets', 'sugar'],
  '🎮': ['games', 'gaming', 'console'],
  '📱': ['phone', 'social', 'media', 'screen', 'tiktok'],
  '🛍️': ['shopping', 'spending'],
  '💸': ['money', 'spending', 'finance'],
  '🏃': ['running', 'run', 'sport', 'workout'],
  '🏋️': ['gym', 'weights', 'workout', 'fitness'],
  '🧘': ['meditation', 'yoga', 'stress', 'relax', 'sleep'],
  '💧': ['water', 'hydration', 'health'],
  '⚡': ['energy', 'motivation', 'goal'],
  '🔥': ['fire', 'streak'],
  '🔒': ['lock', 'discreet', 'secret', 'private'],
  '🕶️': ['glasses', 'discreet', 'private']
};

const VALID_VIEWS = new Set(['today', 'week', 'month', 'dates', 'habits', 'summary']);
const savedView = localStorage.getItem('dp_view');
const nowInit = new Date();

const state = {
  view: VALID_VIEWS.has(savedView) ? savedView : 'today',
  cursor: new Date(),
  selectedDate: toIso(nowInit),
  summaryYear: nowInit.getFullYear(),
  summaryMonth: nowInit.getMonth() + 1,
  summaryData: null,
  spaceId: localStorage.getItem('dp_space') || 'default',
  spaces: loadSavedSpaces(),
  currentSpace: { id: 'default', name: 'My Calendar', color: '#4f46e5', type: 'personal', members: [] },
  items: [],
  dates: [],
  habits: [],
  routines: [],
  memberFilter: 'all',
  activeHabitId: localStorage.getItem('dp_habit') || null,
  dateFilter: 'all',
  itemColor: 'default',
  dateCat: 'birthday',
  habitColor: '#10b981',
  routineColor: '#4f46e5',
  newSpaceType: 'family',
  editSpaceType: 'personal',
  newSpaceColor: '#10b981',
  editSpaceColor: '#4f46e5'
};

let sse = null;
let toastTimer = null;

function loadSavedSpaces() {
  try {
    const list = JSON.parse(localStorage.getItem('dp_spaces') || '[]');
    if (Array.isArray(list) && list.length > 0) return list;
  } catch {}
  return [{ id: 'default', name: 'My Calendar', color: '#4f46e5' }];
}

function saveSpaces() {
  localStorage.setItem('dp_spaces', JSON.stringify(state.spaces));
  localStorage.setItem('dp_space', state.spaceId);
}

function upsertSpace(space) {
  const idx = state.spaces.findIndex((s) => s.id === space.id);
  const entry = {
    id: space.id,
    name: space.name,
    color: space.color,
    type: space.type || 'personal',
    members: Array.isArray(space.members) ? space.members : []
  };
  if (idx >= 0) state.spaces[idx] = entry;
  else state.spaces.push(entry);
  saveSpaces();
  renderSpaceSelect();
}

function showToast(msg, type = 'success') {
  const el = document.getElementById('toast');
  const textEl = document.getElementById('toastText');
  if (textEl) textEl.textContent = msg;
  else el.textContent = msg;
  el.classList.remove('toast-error', 'toast-info');
  if (type === 'error') el.classList.add('toast-error');
  else if (type === 'info') el.classList.add('toast-info');
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function showConfirm({ title = 'Confirm action', message = '', confirmText = 'Confirm', cancelText = 'Cancel', danger = true, icon = '⚠️' } = {}) {
  return new Promise((resolve) => {
    const backdrop = document.getElementById('confirmModal');
    const modal = backdrop.querySelector('.confirm-modal');
    const titleEl = document.getElementById('confirmTitle');
    const msgEl = document.getElementById('confirmMessage');
    const iconEl = document.getElementById('confirmIcon');
    const okBtn = document.getElementById('confirmOkBtn');
    const cancelBtn = document.getElementById('confirmCancelBtn');

    titleEl.textContent = title;
    msgEl.textContent = message;
    iconEl.textContent = icon;
    okBtn.textContent = confirmText;
    cancelBtn.textContent = cancelText;
    okBtn.className = danger ? 'btn-danger' : 'btn-primary';
    modal.classList.toggle('is-neutral', !danger);

    const cleanup = (result) => {
      backdrop.classList.remove('open');
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      backdrop.removeEventListener('click', onBackdrop);
      document.removeEventListener('keydown', onKey);
      resolve(result);
    };
    const onOk = () => cleanup(true);
    const onCancel = () => cleanup(false);
    const onBackdrop = (e) => { if (e.target === backdrop) cleanup(false); };
    const onKey = (e) => {
      if (e.key === 'Escape') cleanup(false);
    };

    okBtn.addEventListener('click', onOk);
    cancelBtn.addEventListener('click', onCancel);
    backdrop.addEventListener('click', onBackdrop);
    document.addEventListener('keydown', onKey);
    backdrop.classList.add('open');
    cancelBtn.focus();
  });
}

function toIso(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function fromIso(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function formatDateTime(isoStr) {
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '--.--.----';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}.${mm}.${yyyy} ${hh}:${min}`;
}

function toLocalDateTimeInput(dateObj) {
  const d = new Date(dateObj);
  if (Number.isNaN(d.getTime())) return '';
  const tzOffset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tzOffset).toISOString().slice(0, 16);
}

function getWeekDays(date) {
  const mon = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (mon.getDay() + 6) % 7;
  mon.setDate(mon.getDate() - offset);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(mon);
    d.setDate(mon.getDate() + i);
    return d;
  });
}

function getMonthGridDays(date) {
  const y = date.getFullYear();
  const m = date.getMonth();
  const first = new Date(y, m, 1);
  const last = new Date(y, m + 1, 0);
  const startOffset = (first.getDay() + 6) % 7;
  const total = Math.ceil((startOffset + last.getDate()) / 7) * 7;
  return Array.from({ length: total }, (_, i) => new Date(y, m, 1 - startOffset + i));
}

function getLast7DaysIso() {
  const out = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    out.push(toIso(d));
  }
  return out;
}

function datesForDay(dateObj) {
  const m = dateObj.getMonth() + 1;
  const d = dateObj.getDate();
  const y = dateObj.getFullYear();
  return state.dates
    .filter((ev) => ev.month === m && ev.day === d && (ev.recurring || ev.year === y))
    .map((ev) => ({
      ...ev,
      age: ev.year && ev.recurring && y >= ev.year ? y - ev.year : null
    }));
}

function computeUpcoming() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const out = [];

  for (const ev of state.dates) {
    let target;
    if (ev.recurring) {
      target = new Date(today.getFullYear(), ev.month - 1, ev.day);
      if (target < today) target = new Date(today.getFullYear() + 1, ev.month - 1, ev.day);
    } else {
      target = new Date(ev.year || today.getFullYear(), ev.month - 1, ev.day);
      if (target < today) continue;
    }
    const diff = Math.round((target - today) / 86400000);
    const y = target.getFullYear();
    out.push({
      ...ev,
      daysUntil: diff,
      nextIso: toIso(target),
      age: ev.year && ev.recurring && y >= ev.year ? y - ev.year : null
    });
  }

  return out.sort((a, b) => a.daysUntil - b.daysUntil || a.title.localeCompare(b.title, 'pl'));
}

function countdownText(days) {
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `in ${days} days`;
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseQuickInput(raw) {
  const s = raw.trim();
  const m = s.match(/^([01]?\d|2[0-3]):([0-5]\d)\s+(.+)$/);
  if (m) {
    return { time: `${m[1].padStart(2, '0')}:${m[2]}`, title: m[3].trim() };
  }
  return { time: '', title: s };
}

function autoMatchIcon(nameText) {
  if (!nameText) return '⚡';
  const text = nameText.toLowerCase().trim();
  if (/alko|piw|wódk|win|drink|trzeźw|beer|wine|sobriety/i.test(text)) return '🍺';
  if (/palen|papieros|fajk|epapier|vape|smok/i.test(text)) return '🚬';
  if (/fast|burger|pizz|frytk|jedzen|food|junk/i.test(text)) return '🍔';
  if (/słod|cukier|czekolad|sweet|candy|sugar/i.test(text)) return '🍬';
  if (/kaw|kofein|coffe|caffeine/i.test(text)) return '☕';
  if (/gier|gry|game|gami|playstation|xbox/i.test(text)) return '🎮';
  if (/social|media|tik|insta|fb|telefo|phone/i.test(text)) return '📱';
  if (/zakup|shop|buy|pieni|wydatk/i.test(text)) return '🛍️';
  if (/cel|dyskret|privat|prywat|osobist|secret/i.test(text)) return '🔒';
  if (/spor|trening|siłown|gym|bieg|run/i.test(text)) return '🏃';
  if (/medyt|sen|stres|mind|relaks|calm/i.test(text)) return '🧘';
  if (/woda|zdrow|water|clean/i.test(text)) return '💧';
  return '⚡';
}

// API
async function api(url, opts = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...opts
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && !url.startsWith('/api/auth/')) {
    showAuthGate();
    throw new Error('Session expired — please sign in again');
  }
  if (!res.ok) throw new Error(data.error || 'Server error');
  return data;
}

let registrationDisabled = false;

function applyRegistrationMode() {
  const regBtn = document.querySelector('#authTabs .mtab[data-auth-tab="register"]');
  const tabsEl = document.getElementById('authTabs');
  if (regBtn) regBtn.hidden = registrationDisabled;
  if (tabsEl) tabsEl.hidden = registrationDisabled;
  if (registrationDisabled) {
    document.getElementById('registerForm').hidden = true;
    document.getElementById('loginForm').hidden = false;
  }
}

function setAuthTab(tab) {
  if (registrationDisabled && tab === 'register') tab = 'login';
  document.querySelectorAll('#authTabs .mtab').forEach((b) => {
    b.classList.toggle('active', b.dataset.authTab === tab);
  });
  document.getElementById('loginForm').hidden = tab !== 'login';
  document.getElementById('registerForm').hidden = tab !== 'register';
  document.getElementById('loginError').hidden = true;
  document.getElementById('registerError').hidden = true;
  setTimeout(() => {
    (tab === 'login' ? document.getElementById('loginEmail') : document.getElementById('regName')).focus();
  }, 30);
}

function showAuthGate(defaultTab = 'login') {
  if (sse) {
    sse.close();
    sse = null;
  }
  state.authUser = null;
  state.space = null;
  state.spaceId = null;
  state.activeHabitId = null;
  state.items = [];
  state.dates = [];
  state.habits = [];
  state.routines = [];
  state.spaces = [];
  state.summaryData = null;
  try {
    localStorage.removeItem('dp_spaces');
    localStorage.removeItem('dp_space');
    localStorage.removeItem('dp_habit');
  } catch { /* ignore storage errors */ }
  document.getElementById('appShell').hidden = true;
  document.getElementById('authGate').hidden = false;
  document.getElementById('loginPassword').value = '';
  document.getElementById('regPassword').value = '';
  const pendingJoin = sessionStorage.getItem('ds_pending_join');
  document.getElementById('authInviteNote').hidden = !pendingJoin;
  applyRegistrationMode();
  setAuthTab(defaultTab);
}

function hideAuthGate() {
  document.getElementById('authGate').hidden = true;
  document.getElementById('appShell').hidden = false;
}

function spaceBase() {
  return `/api/spaces/${encodeURIComponent(state.spaceId)}`;
}

function connectSSE() {
  if (sse) {
    sse.close();
    sse = null;
  }
  const dot = document.getElementById('liveDot');
  dot.classList.remove('on');

  sse = new EventSource(`${spaceBase()}/stream`);
  sse.addEventListener('connected', () => dot.classList.add('on'));
  sse.addEventListener('update', () => loadData(true));
  sse.onerror = () => dot.classList.remove('on');
}

async function switchSpace(code) {
  try {
    const space = await api(`/api/spaces/${encodeURIComponent(code)}`);
    state.spaceId = space.id;
    state.currentSpace = space;
    upsertSpace(space);
    connectSSE();
    await loadData();
    return true;
  } catch (err) {
    if (code !== 'default') {
      showToast(err.message, 'error');
      return false;
    }
    return false;
  }
}

async function loadData(silent = false) {
  const todayIso = toIso(new Date());
  let from, to;
  if (state.view === 'today') {
    from = todayIso;
    to = todayIso;
  } else if (state.view === 'week') {
    const days = getWeekDays(state.cursor);
    from = toIso(days[0]);
    to = toIso(days[6]);
  } else {
    const days = getMonthGridDays(state.cursor);
    from = toIso(days[0]);
    to = toIso(days[days.length - 1]);
  }

  try {
    const requests = [
      api(spaceBase()),
      api(`${spaceBase()}/items?from=${from}&to=${to}`),
      api(`${spaceBase()}/dates`),
      api(`${spaceBase()}/habits`),
      api(`${spaceBase()}/routines?today=${todayIso}`)
    ];
    if (state.view === 'summary') {
      requests.push(api(`${spaceBase()}/summary?year=${state.summaryYear}&today=${todayIso}`));
    }

    const [space, items, dates, habits, routines, summary] = await Promise.all(requests);
    state.currentSpace = space;
    upsertSpace(space);
    state.items = items;
    state.dates = dates;
    state.habits = habits;
    state.routines = routines;
    if (summary) state.summaryData = summary;

    if (!state.habits.some((h) => h.id === state.activeHabitId)) {
      state.activeHabitId = state.habits[0]?.id || null;
      if (state.activeHabitId) localStorage.setItem('dp_habit', state.activeHabitId);
    }

    render();
  } catch (err) {
    if (!silent) showToast(err.message, 'error');
  }
}

// RENDER
function renderSpaceSelect() {
  const sel = document.getElementById('spaceSelect');
  sel.innerHTML = state.spaces
    .map((s) => {
      const ico = (SPACE_TYPES[s.type] || SPACE_TYPES.personal).icon;
      return `<option value="${esc(s.id)}" ${s.id === state.spaceId ? 'selected' : ''}>${ico} ${esc(s.name)}</option>`;
    })
    .join('');
  document.getElementById('spaceDot').style.background = state.currentSpace.color || '#4f46e5';
}

function getFilteredItems() {
  if (state.memberFilter === 'all') return state.items;
  return state.items.filter((i) => !i.assignee || i.assignee === state.memberFilter);
}

function renderMemberFilter() {
  const bar = document.getElementById('memberFilterBar');
  if (!bar) return;
  const members = Array.isArray(state.currentSpace.members) ? state.currentSpace.members : [];
  if (!members.length || !['today', 'week', 'month'].includes(state.view)) {
    bar.hidden = true;
    bar.innerHTML = '';
    return;
  }
  if (state.memberFilter !== 'all' && !members.includes(state.memberFilter)) {
    state.memberFilter = 'all';
  }
  bar.hidden = false;
  bar.innerHTML = `
    <span class="member-filter-lbl">Osoby:</span>
    <button type="button" class="member-pill ${state.memberFilter === 'all' ? 'active' : ''}" data-mfilter="all">All</button>
    ${members
      .map(
        (m) => `<button type="button" class="member-pill ${state.memberFilter === m ? 'active' : ''}" data-mfilter="${esc(m)}">${esc(m)}</button>`
      )
      .join('')}
  `;
  bar.querySelectorAll('[data-mfilter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.memberFilter = btn.dataset.mfilter;
      render();
    });
  });
}

function render() {
  renderSpaceSelect();
  renderHeader();
  renderMemberFilter();

  const habitsBadge = document.getElementById('habitsTabCount');
  if (habitsBadge) {
    habitsBadge.textContent = state.habits.length;
    habitsBadge.hidden = state.habits.length === 0;
  }

  const datesBadge = document.getElementById('datesTabCount');
  const soonDates = computeUpcoming().filter((ev) => ev.daysUntil <= 14).length;
  if (datesBadge) {
    datesBadge.textContent = soonDates;
    datesBadge.hidden = soonDates === 0;
  }

  const addBtn = document.getElementById('addBtn');
  if (addBtn) {
    if (state.view === 'summary') {
      addBtn.hidden = true;
    } else {
      addBtn.hidden = false;
      const labels = {
        today: '+ Task',
        week: '+ Task',
        month: '+ Task',
        dates: '+ Date',
        habits: '+ Challenge'
      };
      addBtn.textContent = labels[state.view] || '+ Add';
    }
  }

  const isCalView = ['today', 'week', 'month'].includes(state.view);
  const activeSection = isCalView ? 'calendar' : state.view;

  document.querySelectorAll('.tab[data-section]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.section === activeSection);
  });

  const modeSwitch = document.getElementById('calModeSwitch');
  if (modeSwitch) {
    modeSwitch.hidden = !isCalView;
    modeSwitch.querySelectorAll('[data-cal-mode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.calMode === state.view);
    });
  }

  document.querySelectorAll('.view').forEach((sec) => {
    sec.classList.toggle('active', sec.id === `view-${state.view}`);
  });

  if (state.view === 'today') renderToday();
  else if (state.view === 'week') renderWeek();
  else if (state.view === 'month') renderMonth();
  else if (state.view === 'dates') renderDates();
  else if (state.view === 'habits') renderHabits();
  else renderSummary();
}

function renderHeader() {
  const pageTitle = document.getElementById('pageTitle');
  const pageSub = document.getElementById('pageSubtitle');
  const periodTitle = document.getElementById('periodTitle');
  const subbar = document.getElementById('calSubbar');
  const todayBtn = document.getElementById('todayBtn');

  const now = new Date();
  const fullToday = `${DAYS_FULL[now.getDay()]}, ${now.getDate()} ${MONTHS_GEN[now.getMonth()]} ${now.getFullYear()}`;

  if (state.view === 'today') {
    const h = now.getHours();
    pageTitle.textContent = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    pageSub.textContent = fullToday;
    subbar.hidden = true;
    return;
  }

  if (state.view === 'dates') {
    pageTitle.textContent = 'Important Dates';
    pageSub.textContent = 'Birthdays, name days, anniversaries & events';
    subbar.hidden = true;
    return;
  }

  if (state.view === 'habits') {
    pageTitle.textContent = 'Habits & Streaks';
    pageSub.textContent = 'Streak counters and milestone badges';
    subbar.hidden = true;
    return;
  }

  subbar.hidden = false;

  if (state.view === 'summary') {
    pageTitle.textContent = 'Summary';
    pageSub.textContent = 'Monthly and yearly statistics';
    periodTitle.textContent = `Year ${state.summaryYear}`;
    todayBtn.textContent = 'This year';
    return;
  }

  todayBtn.textContent = 'Today';

  if (state.view === 'week') {
    pageTitle.textContent = 'Weekly Plan';
    pageSub.textContent = '';
    const days = getWeekDays(state.cursor);
    const a = days[0];
    const b = days[6];
    if (a.getMonth() === b.getMonth()) {
      periodTitle.textContent = `${a.getDate()}–${b.getDate()} ${MONTHS_SHORT[a.getMonth()]} ${a.getFullYear()}`;
    } else if (a.getFullYear() === b.getFullYear()) {
      periodTitle.textContent = `${a.getDate()} ${MONTHS_SHORT[a.getMonth()]} – ${b.getDate()} ${MONTHS_SHORT[b.getMonth()]} ${a.getFullYear()}`;
    } else {
      periodTitle.textContent = `${a.getDate()} ${MONTHS_SHORT[a.getMonth()]} ${a.getFullYear()} – ${b.getDate()} ${MONTHS_SHORT[b.getMonth()]} ${b.getFullYear()}`;
    }
  } else if (state.view === 'month') {
    pageTitle.textContent = 'Month View';
    pageSub.textContent = '';
    periodTitle.textContent = `${MONTHS[state.cursor.getMonth()]} ${state.cursor.getFullYear()}`;
  }
}

function renderUpcoming() {
  const bar = document.getElementById('upcomingBar');
  if (!bar) return;
  if (state.view !== 'week') {
    bar.hidden = true;
    bar.innerHTML = '';
    return;
  }
  const soon = computeUpcoming().filter((ev) => ev.daysUntil <= 14).slice(0, 6);
  if (soon.length === 0) {
    bar.hidden = true;
    bar.innerHTML = '';
    return;
  }
  bar.hidden = false;
  bar.innerHTML = soon
    .map(
      (ev) => `
      <button class="up-pill ${ev.daysUntil === 0 ? 'today' : ''}" data-jump="${ev.nextIso}">
        <span>${CAT_EMOJI[ev.category] || '⭐'}</span>
        <span>${esc(ev.title)}${ev.age ? ` (${ev.age})` : ''}</span>
        <span class="up-days">${countdownText(ev.daysUntil)}</span>
      </button>
    `
    )
    .join('');

  bar.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedDate = btn.dataset.jump;
      state.cursor = fromIso(btn.dataset.jump);
      loadData();
    });
  });
}

// ROUTINE LIST HELPER (reused in Today & Habits views)
function renderRoutinesInto(containerEl, todayIso) {
  if (!containerEl) return;
  const last7 = getLast7DaysIso();

  if (!state.routines.length) {
    containerEl.innerHTML =
      '<div class="empty-line" style="padding:18px 8px">Add a daily routine to check off (e.g. Drink 2L Water, Workout, Reading).</div>';
    return;
  }

  containerEl.innerHTML = state.routines
    .map((r) => {
      const logSet = new Set(r.logs || []);
      const dots = last7
        .map((iso) => `<span class="routine-dot ${logSet.has(iso) ? 'on' : ''}" title="${iso}"></span>`)
        .join('');
      return `
        <div class="routine-row ${r.doneToday ? 'done' : ''}" style="--rc:${esc(r.color || '#4f46e5')}">
          <button type="button" class="routine-check" data-toggle-routine="${r.id}" aria-label="Odhacz">
            ${r.doneToday ? '✓' : ''}
          </button>
          <div class="routine-main" data-edit-routine="${r.id}">
            <div class="routine-top">
              <span>${esc(r.icon || '💧')}</span>
              <span class="routine-title">${esc(r.title)}</span>
            </div>
            <div class="routine-dots">${dots}</div>
          </div>
          <span class="routine-streak ${r.streak >= 3 ? 'hot' : ''}">🔥 ${r.streak}d</span>
        </div>
      `;
    })
    .join('');

  containerEl.querySelectorAll('[data-toggle-routine]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        const id = Number(btn.dataset.toggleRoutine);
        await api(`${spaceBase()}/routines/${id}/toggle`, {
          method: 'POST',
          body: JSON.stringify({ date: todayIso, today: todayIso })
        });
        loadData(true);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  containerEl.querySelectorAll('[data-edit-routine]').forEach((el) => {
    el.addEventListener('click', () => {
      const r = state.routines.find((x) => x.id === Number(el.dataset.editRoutine));
      if (r) openRoutineModal(r);
    });
  });
}

// TODAY DASHBOARD
function renderDemoBanner() {
  const el = document.getElementById('demoBanner');
  if (!el) return;
  const isOwner = state.currentSpace && state.currentSpace.role === 'owner';
  if (!isOwner) {
    el.hidden = true;
    return;
  }
  const hasDemo = Boolean(state.currentSpace.hasDemoData);
  const isEmpty =
    state.items.length === 0 &&
    state.routines.length === 0 &&
    state.dates.length === 0 &&
    state.habits.length === 0;

  if (hasDemo) {
    el.hidden = false;
    el.innerHTML = `
      <span class="demo-banner-text">✨ <span>Sample data is loaded — explore the app, or remove all sample items in one click.</span></span>
      <button type="button" class="btn-danger btn-sm" id="bannerClearDemoBtn">Delete all sample data</button>
    `;
    document.getElementById('bannerClearDemoBtn')?.addEventListener('click', clearDemoDataUI);
  } else if (isEmpty) {
    el.hidden = false;
    el.innerHTML = `
      <span class="demo-banner-text">✨ <span>Your calendar is empty. Load sample tasks, routines, dates &amp; streaks to preview?</span></span>
      <button type="button" class="btn-secondary btn-sm" id="bannerSeedDemoBtn">Load sample data</button>
    `;
    document.getElementById('bannerSeedDemoBtn')?.addEventListener('click', seedDemoDataUI);
  } else {
    el.hidden = true;
  }
}

async function seedDemoDataUI() {
  try {
    await api(`${spaceBase()}/demo`, { method: 'POST' });
    await loadData();
    showToast('Sample data loaded');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function clearDemoDataUI() {
  const ok = await showConfirm({
    title: 'Delete sample data?',
    message: 'All sample tasks, routines, important dates, and streak counters will be removed. Your own items will stay untouched.',
    confirmText: 'Delete all',
    icon: '🗑️'
  });
  if (!ok) return;
  try {
    await api(`${spaceBase()}/demo`, { method: 'DELETE' });
    await loadData();
    showToast('All sample data deleted');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function renderToday() {
  renderDemoBanner();
  const now = new Date();
  const todayIso = toIso(now);

  const todayItems = getFilteredItems().filter((i) => i.date === todayIso);
  const doneItems = todayItems.filter((i) => i.done).length;
  const doneRoutines = state.routines.filter((r) => r.doneToday).length;
  const itemsPct = todayItems.length ? Math.round((doneItems / todayItems.length) * 100) : 0;
  const routinesPct = state.routines.length ? Math.round((doneRoutines / state.routines.length) * 100) : 0;

  const streakChips = state.habits
    .slice(0, 4)
    .map((h) => {
      const days = Math.floor(Math.max(0, Date.now() - new Date(h.startDate).getTime()) / 86400000);
      return `
        <button type="button" class="streak-chip" style="--hc:${esc(h.color || '#10b981')}" data-dash-habit="${esc(h.id)}" title="${esc(h.name)}">
          <span>${esc(h.icon || '⚡')}</span>
          <span>${esc(h.name)}</span>
          <strong>${days}d</strong>
        </button>
      `;
    })
    .join('');

  const overviewEl = document.getElementById('todayStats');
  overviewEl.innerHTML = `
    <div class="overview-metrics">
      <div class="overview-metric">
        <div class="overview-metric-text">
          <div class="overview-metric-top">
            <strong>${doneItems} / ${todayItems.length}</strong>
            <span>Tasks today</span>
          </div>
          <div class="overview-bar-mini"><div class="stat-pill-fill" style="width:${itemsPct}%"></div></div>
        </div>
      </div>
      <div class="overview-metric">
        <div class="overview-metric-text">
          <div class="overview-metric-top">
            <strong>${doneRoutines} / ${state.routines.length}</strong>
            <span>Routines today</span>
          </div>
          <div class="overview-bar-mini"><div class="stat-pill-fill emerald" style="width:${routinesPct}%"></div></div>
        </div>
      </div>
    </div>
    ${streakChips ? `<div class="overview-streaks">${streakChips}</div>` : ''}
  `;

  overviewEl.querySelectorAll('[data-dash-habit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeHabitId = btn.dataset.dashHabit;
      localStorage.setItem('dp_habit', state.activeHabitId);
      state.view = 'habits';
      localStorage.setItem('dp_view', 'habits');
      render();
    });
  });

  const todayDates = datesForDay(now);
  document.getElementById('todayDatesList').innerHTML = todayDates
    .map(
      (ev) => `
      <div class="date-pill" data-date-id="${ev.id}">
        <span>${CAT_EMOJI[ev.category] || '⭐'}</span>
        <span class="date-pill-title">${esc(ev.title)}</span>
        ${ev.age ? `<span class="date-pill-age">${ev.age}</span>` : ''}
      </div>
    `
    )
    .join('');

  const itemsEl = document.getElementById('todayItemsList');
  itemsEl.innerHTML = todayItems.length
    ? todayItems.map(renderItemRow).join('')
    : '<div class="empty-line" style="padding:18px 8px">No tasks for today — add one below.</div>';
  bindItemEvents(document.getElementById('view-today'));

  renderRoutinesInto(document.getElementById('routinesList'), todayIso);

  const soon = computeUpcoming().filter((ev) => ev.daysUntil <= 14).slice(0, 4);
  const upCard = document.getElementById('todayUpcomingCard');
  const upEl = document.getElementById('todayUpcomingList');
  if (!soon.length) {
    upCard.hidden = true;
    upEl.innerHTML = '';
  } else {
    upCard.hidden = false;
    upEl.innerHTML = soon
      .map((ev) => {
        const cls = ev.daysUntil === 0 ? 'today' : ev.daysUntil <= 7 ? 'soon' : '';
        return `
          <div class="today-up-row" data-up-date-id="${ev.id}">
            <span>${CAT_EMOJI[ev.category] || '⭐'}</span>
            <div class="today-up-main">
              <div class="today-up-title">${esc(ev.title)}${ev.age ? ` (${ev.age})` : ''}</div>
              <div class="today-up-date">${ev.day} ${MONTHS_GEN[ev.month - 1]}</div>
            </div>
            <span class="countdown ${cls}">${countdownText(ev.daysUntil)}</span>
          </div>
        `;
      })
      .join('');

    upEl.querySelectorAll('[data-up-date-id]').forEach((row) => {
      row.addEventListener('click', () => {
        const ev = state.dates.find((d) => d.id === Number(row.dataset.upDateId));
        if (ev) openDateModal(ev);
      });
    });
  }
}

function renderItemRow(item) {
  const repeatBadge =
    item.repeat && item.repeat !== 'none'
      ? `<span class="item-repeat-badge" title="${REPEAT_LABELS[item.repeat] || ''}">↻</span>`
      : '';
  const assigneeBadge = item.assignee
    ? `<span class="item-assignee-pill">${esc(item.assignee)}</span>`
    : '';
  const metaLine =
    item.time || item.assignee
      ? `<div class="item-meta-line">${item.time ? `<span class="item-time">${esc(item.time)}</span>` : ''}${assigneeBadge}</div>`
      : '';
  return `
    <div class="item-row ${item.done ? 'done' : ''}" draggable="${item.repeat && item.repeat !== 'none' ? 'false' : 'true'}" data-item-id="${item.id}" data-item-date="${item.date}" data-color="${esc(item.color || 'default')}">
      <button type="button" class="item-check ${item.done ? 'checked' : ''}" data-toggle="${item.id}" data-occ-date="${item.date}" aria-label="Gotowe">
        ${item.done ? '✓' : ''}
      </button>
      <div class="item-content">
        ${metaLine}
        <span class="item-title">${esc(item.title)}${repeatBadge}</span>
        ${item.notes ? `<span class="item-note">${esc(item.notes)}</span>` : ''}
      </div>
    </div>
  `;
}

function bindItemEvents(container) {
  container.querySelectorAll('[data-toggle]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = Number(btn.dataset.toggle);
      const occDate = btn.dataset.occDate;
      const item = state.items.find((i) => i.id === id && i.date === occDate);
      if (!item) return;
      item.done = !item.done;
      render();
      try {
        await api(`${spaceBase()}/items/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            done: item.done,
            occurrenceDate: item.repeat && item.repeat !== 'none' ? occDate : undefined
          })
        });
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  container.querySelectorAll('[data-item-id]').forEach((row) => {
    row.addEventListener('click', () => {
      const id = Number(row.dataset.itemId);
      const occDate = row.dataset.itemDate;
      const item = state.items.find((i) => i.id === id && i.date === occDate) || state.items.find((i) => i.id === id);
      if (item) openItemModal(item);
    });
    row.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', row.dataset.itemId);
    });
  });

  container.querySelectorAll('[data-date-id]').forEach((pill) => {
    pill.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = Number(pill.dataset.dateId);
      const ev = state.dates.find((d) => d.id === id);
      if (ev) openDateModal(ev);
    });
  });
}

function renderWeek() {
  const days = getWeekDays(state.cursor);
  const todayIso = toIso(new Date());

  const weekIsos = days.map(toIso);
  if (!weekIsos.includes(state.selectedDate)) {
    state.selectedDate = weekIsos.includes(todayIso) ? todayIso : weekIsos[0];
  }

  const strip = document.getElementById('mobileDayStrip');
  strip.innerHTML = days
    .map((d) => {
      const iso = toIso(d);
      return `
        <button class="strip-day ${iso === state.selectedDate ? 'active' : ''} ${iso === todayIso ? 'today' : ''}" data-select-day="${iso}">
          <span>${DAYS_SHORT[d.getDay()]}</span>
          <strong>${d.getDate()}</strong>
        </button>
      `;
    })
    .join('');

  strip.querySelectorAll('[data-select-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedDate = btn.dataset.selectDay;
      renderWeek();
    });
  });

  const grid = document.getElementById('weekGrid');
  grid.innerHTML = days
    .map((d) => {
      const iso = toIso(d);
      const isToday = iso === todayIso;
      const isWeekend = d.getDay() === 0 || d.getDay() === 6;
      const dayItems = getFilteredItems().filter((i) => i.date === iso);
      const dayDates = datesForDay(d);

      return `
        <div class="day-col ${isToday ? 'today' : ''} ${isWeekend ? 'weekend' : ''} ${iso !== state.selectedDate ? 'mobile-hidden' : ''}" data-col-date="${iso}">
          <div class="day-col-head">
            <div class="day-col-label">
              <span class="day-name">${DAYS_SHORT[d.getDay()]}</span>
              <span class="day-num">${d.getDate()}</span>
            </div>
            <button class="col-add-btn" data-add-for="${iso}" aria-label="Dodaj">+</button>
          </div>
          <div class="day-col-body">
            ${dayDates
              .map(
                (ev) => `
                <div class="date-pill" data-date-id="${ev.id}">
                  <span>${CAT_EMOJI[ev.category] || '⭐'}</span>
                  <span class="date-pill-title">${esc(ev.title)}</span>
                  ${ev.age ? `<span class="date-pill-age">${ev.age}</span>` : ''}
                </div>
              `
              )
              .join('')}
            ${dayItems.map(renderItemRow).join('')}
          </div>
          <form class="quick-add-form" data-quick-date="${iso}">
            <input class="quick-add-input" placeholder="+ Dodaj" autocomplete="off">
          </form>
        </div>
      `;
    })
    .join('');

  bindItemEvents(grid);

  grid.querySelectorAll('[data-add-for]').forEach((btn) => {
    btn.addEventListener('click', () => openItemModal(null, btn.dataset.addFor));
  });

  grid.querySelectorAll('.quick-add-form').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      const parsed = parseQuickInput(input.value);
      if (!parsed.title) return;
      input.value = '';
      try {
        const created = await api(`${spaceBase()}/items`, {
          method: 'POST',
          body: JSON.stringify({
            date: form.dataset.quickDate,
            title: parsed.title,
            time: parsed.time,
            color: 'default'
          })
        });
        state.items.push(created);
        sortItems();
        renderWeek();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  grid.querySelectorAll('.day-col').forEach((col) => {
    col.addEventListener('dragover', (e) => {
      e.preventDefault();
      col.classList.add('drag-over');
    });
    col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
    col.addEventListener('drop', async (e) => {
      e.preventDefault();
      col.classList.remove('drag-over');
      const id = Number(e.dataTransfer.getData('text/plain'));
      const targetDate = col.dataset.colDate;
      const item = state.items.find((i) => i.id === id);
      if (!item || item.date === targetDate || (item.repeat && item.repeat !== 'none')) return;
      item.date = targetDate;
      sortItems();
      renderWeek();
      try {
        await api(`${spaceBase()}/items/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ date: targetDate })
        });
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

function renderMonth() {
  const days = getMonthGridDays(state.cursor);
  const todayIso = toIso(new Date());
  const curMonth = state.cursor.getMonth();

  const grid = document.getElementById('monthGrid');
  grid.innerHTML = days
    .map((d) => {
      const iso = toIso(d);
      const dayItems = getFilteredItems().filter((i) => i.date === iso);
      const dayDates = datesForDay(d);

      return `
        <div class="month-cell ${d.getMonth() !== curMonth ? 'other-month' : ''} ${iso === todayIso ? 'today' : ''} ${iso === state.selectedDate ? 'selected' : ''}" data-month-day="${iso}">
          <div class="month-cell-top">
            <span class="month-day-num">${d.getDate()}</span>
            <span class="month-cell-dates">${dayDates.map((ev) => CAT_EMOJI[ev.category] || '⭐').join('')}</span>
          </div>
          ${dayItems
            .slice(0, 3)
            .map(
              (i) => `<div class="month-mini-item ${i.done ? 'done' : ''}">${i.time ? `${i.time} ` : ''}${esc(i.title)}</div>`
            )
            .join('')}
          ${dayItems.length > 3 ? `<div class="month-more">+${dayItems.length - 3}</div>` : ''}
        </div>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-month-day]').forEach((cell) => {
    cell.addEventListener('click', () => {
      state.selectedDate = cell.dataset.monthDay;
      renderMonth();
    });
  });

  renderDayPanel();
}

function renderDayPanel() {
  const panel = document.getElementById('dayPanel');
  const d = fromIso(state.selectedDate);
  const dayItems = getFilteredItems().filter((i) => i.date === state.selectedDate);
  const dayDates = datesForDay(d);
  const label = `${DAYS_SHORT[d.getDay()]}, ${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`;

  panel.innerHTML = `
    <div class="day-panel-head">
      <h2>${label}</h2>
      <button class="btn-secondary btn-sm" id="panelAddDate">+ Data</button>
    </div>
    ${
      dayDates.length
        ? `<div class="panel-list">${dayDates
            .map(
              (ev) => `
            <div class="date-pill" data-date-id="${ev.id}">
              <span>${CAT_EMOJI[ev.category] || '⭐'}</span>
              <span class="date-pill-title">${esc(ev.title)}</span>
              ${ev.age ? `<span class="date-pill-age">${ev.age}</span>` : ''}
            </div>
          `
            )
            .join('')}</div>`
        : ''
    }
    <div class="panel-list">
      ${dayItems.length ? dayItems.map(renderItemRow).join('') : '<div class="empty-line" style="padding:14px 4px">No tasks for this day</div>'}
    </div>
    <form class="quick-add-form" id="panelQuickAdd" style="padding:0">
      <input class="input" placeholder="+ Quick add (e.g. 18:00 Gym)" maxlength="200" autocomplete="off">
    </form>
  `;

  bindItemEvents(panel);

  document.getElementById('panelAddDate').addEventListener('click', () => {
    openDateModal(null, d);
  });

  document.getElementById('panelQuickAdd').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = e.target.querySelector('input');
    const parsed = parseQuickInput(input.value);
    if (!parsed.title) return;
    input.value = '';
    try {
      const created = await api(`${spaceBase()}/items`, {
        method: 'POST',
        body: JSON.stringify({
          date: state.selectedDate,
          title: parsed.title,
          time: parsed.time,
          color: 'default'
        })
      });
      state.items.push(created);
      sortItems();
      renderMonth();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

function renderDates() {
  const list = document.getElementById('datesList');
  let upcoming = computeUpcoming();
  if (state.dateFilter !== 'all') {
    upcoming = upcoming.filter((ev) => ev.category === state.dateFilter);
  }

  document.querySelectorAll('#dateFilters .filter-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.cat === state.dateFilter);
  });

  if (upcoming.length === 0) {
    list.innerHTML = `<div class="empty-line">No saved dates in this category</div>`;
    return;
  }

  list.innerHTML = upcoming
    .map((ev) => {
      const cls = ev.daysUntil === 0 ? 'today' : ev.daysUntil <= 14 ? 'soon' : '';
      return `
        <div class="date-row" data-edit-date="${ev.id}">
          <span class="date-row-ico">${CAT_EMOJI[ev.category] || '⭐'}</span>
          <div class="date-row-main">
            <div class="date-row-title">
              <span>${esc(ev.title)}</span>
              ${ev.age ? `<span class="date-row-age">${ev.age} yrs</span>` : ''}
            </div>
            <div class="date-row-sub">${ev.day} ${MONTHS_GEN[ev.month - 1]}${ev.year ? ` ${ev.year}` : ''}${ev.notes ? ` · ${esc(ev.notes)}` : ''}</div>
          </div>
          <span class="countdown ${cls}">${countdownText(ev.daysUntil)}</span>
        </div>
      `;
    })
    .join('');

  list.querySelectorAll('[data-edit-date]').forEach((row) => {
    row.addEventListener('click', () => {
      const ev = state.dates.find((d) => d.id === Number(row.dataset.editDate));
      if (ev) openDateModal(ev);
    });
  });
}

// HABITS & ROUTINES VIEW
function getActiveHabit() {
  if (!state.habits.length) return null;
  return state.habits.find((h) => h.id === state.activeHabitId) || state.habits[0];
}

function renderHabits() {
  const nav = document.getElementById('habitsNav');
  const empty = document.getElementById('habitsEmpty');
  const board = document.getElementById('habitsBoard');

  const active = getActiveHabit();
  if (active) {
    state.activeHabitId = active.id;
    document.documentElement.style.setProperty('--habit-accent', active.color || '#10b981');
  }

  nav.innerHTML = state.habits
    .map(
      (h) => `
      <button type="button" class="habit-chip ${h.id === state.activeHabitId ? 'active' : ''}" data-habit-id="${esc(h.id)}">
        <span>${esc(h.icon || '⚡')}</span>
        <span>${esc(h.name)}</span>
      </button>
    `
    )
    .join('');

  nav.querySelectorAll('[data-habit-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeHabitId = btn.dataset.habitId;
      localStorage.setItem('dp_habit', state.activeHabitId);
      renderHabits();
    });
  });

  if (!active) {
    empty.hidden = false;
    board.hidden = true;
    return;
  }

  empty.hidden = true;
  board.hidden = false;

  const badgesEl = document.getElementById('badgesContainer');
  if (!badgesEl.children.length) {
    badgesEl.innerHTML = HABIT_ACHIEVEMENTS.map(
      (b) => `
      <div class="badge-item" id="badge-${b.id}" title="Required: ${b.reqDays} days">
        <span class="badge-icon">${b.icon}</span>
        <span class="badge-label">${b.label}</span>
      </div>
    `
    ).join('');
  }

  updateHabitCounter();
}

function updateHabitCounter() {
  const active = getActiveHabit();
  if (!active) return;

  document.getElementById('habitIcon').textContent = active.icon || '⚡';
  document.getElementById('habitTitle').textContent = active.name;
  document.getElementById('habitStartDisplay').textContent = formatDateTime(active.startDate);
  document.getElementById('habitResetsCount').textContent = Array.isArray(active.resetHistory)
    ? active.resetHistory.length
    : 0;

  const diffMs = Math.max(0, Date.now() - new Date(active.startDate).getTime());
  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  document.getElementById('habitDays').textContent = days;
  document.getElementById('habitDaysLabel').textContent = days === 1 ? 'DAY STREAK' : 'DAYS STREAK';
  document.getElementById('habitTimeStr').textContent =
    `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;

  let unlocked = 0;
  let nextBadge = null;
  for (const b of HABIT_ACHIEVEMENTS) {
    const el = document.getElementById(`badge-${b.id}`);
    if (days >= b.reqDays) {
      unlocked++;
      if (el) el.classList.add('unlocked');
    } else {
      if (el) el.classList.remove('unlocked');
      if (!nextBadge) nextBadge = b;
    }
  }

  document.getElementById('achievementsProgress').textContent = `${unlocked} / ${HABIT_ACHIEVEMENTS.length}`;

  let pct = 100;
  if (nextBadge) {
    const reqMs = nextBadge.reqDays * 86400000;
    pct = Math.min(100, Math.floor((diffMs / reqMs) * 100));
    document.getElementById('nextBadgeLabel').textContent = `${nextBadge.label} (${nextBadge.icon})`;
  } else {
    document.getElementById('nextBadgeLabel').textContent = 'All badges unlocked! 🏆';
  }

  document.getElementById('milestonePercent').textContent = `${pct}%`;
  document.getElementById('milestoneProgressBar').style.width = `${pct}%`;

  const circumference = 603.19;
  document.getElementById('ringProgress').style.strokeDashoffset = circumference - (pct / 100) * circumference;

  const isMilestoneDay = days > 0 && HABIT_ACHIEVEMENTS.some((b) => b.reqDays === days);
  document.getElementById('milestoneBanner').hidden = !isMilestoneDay;
}

// SUMMARY VIEW (MONTHS & YEAR)
function renderSummary() {
  const data = state.summaryData;
  if (!data) {
    document.getElementById('summaryYearKpis').innerHTML = '<div class="empty-line">Loading summary...</div>';
    return;
  }

  const { year, totals, months, routines, dayActivity } = data;
  const yearPct = totals.tasksTotal ? Math.round((totals.tasksDone / totals.tasksTotal) * 100) : 0;
  const now = new Date();
  const isCurrentYear = year === now.getFullYear();

  document.getElementById('summaryYearKpis').innerHTML = `
    <div class="kpi-card">
      <span class="kpi-label">Tasks in ${year}</span>
      <div class="kpi-val-row">
        <span class="kpi-val">${totals.tasksDone} / ${totals.tasksTotal}</span>
        <span class="kpi-badge">${yearPct}%</span>
      </div>
      <div class="stat-pill-bar"><div class="stat-pill-fill" style="width:${yearPct}%"></div></div>
    </div>
    <div class="kpi-card">
      <span class="kpi-label">Routines completed</span>
      <div class="kpi-val-row">
        <span class="kpi-val">${totals.routineCheckins}</span>
      </div>
      <span class="kpi-sub">${routines.length ? `${routines.length} tracked routines` : 'No routines yet'}</span>
    </div>
    <div class="kpi-card">
      <span class="kpi-label">Active days this year</span>
      <div class="kpi-val-row">
        <span class="kpi-val">${totals.activeDays}</span>
      </div>
      <span class="kpi-sub">Days with a completed task or routine</span>
    </div>
    <div class="kpi-card">
      <span class="kpi-label">Important dates &amp; plans</span>
      <div class="kpi-val-row">
        <span class="kpi-val">${totals.datesCount}</span>
      </div>
      <span class="kpi-sub">${totals.tasksPlanned ? `+ ${totals.tasksPlanned} upcoming tasks` : 'Birthdays, anniversaries & events'}</span>
    </div>
  `;

  // 12-Month Bar Chart
  const maxVal = Math.max(
    4,
    ...months.map((m) => Math.max(m.tasksDone, m.routineCheckins))
  );

  const chartEl = document.getElementById('summaryYearChart');
  chartEl.innerHTML = months
    .map((m) => {
      const tH = Math.max(4, Math.round((m.tasksDone / maxVal) * 108));
      const rH = Math.max(4, Math.round((m.routineCheckins / maxVal) * 108));
      return `
        <button type="button" class="chart-col ${m.month === state.summaryMonth ? 'selected' : ''}" data-pick-month="${m.month}" title="${MONTHS[m.month - 1]}: ${m.tasksDone} tasks, ${m.routineCheckins} routines">
          <div class="chart-bars">
            <span class="chart-bar tasks" style="height:${m.tasksDone ? tH : 4}px;opacity:${m.tasksDone ? 1 : 0.2}"></span>
            <span class="chart-bar routines" style="height:${m.routineCheckins ? rH : 4}px;opacity:${m.routineCheckins ? 1 : 0.2}"></span>
          </div>
          <span class="chart-lbl">${MONTHS_SHORT[m.month - 1]}</span>
        </button>
      `;
    })
    .join('');

  chartEl.querySelectorAll('[data-pick-month]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.summaryMonth = Number(btn.dataset.pickMonth);
      renderSummary();
    });
  });

  // 12 Month Cards Grid
  const monthsGrid = document.getElementById('summaryMonthsGrid');
  monthsGrid.innerHTML = months
    .map((m) => {
      const pct = m.tasksTotal ? Math.round((m.tasksDone / m.tasksTotal) * 100) : 0;
      const isCur = isCurrentYear && m.month === now.getMonth() + 1;
      return `
        <button type="button" class="month-sum-card ${m.month === state.summaryMonth ? 'selected' : ''} ${isCur ? 'current' : ''}" data-card-month="${m.month}">
          <div class="month-sum-top">
            <span class="month-sum-name">${MONTHS[m.month - 1]}</span>
            <span class="month-sum-pct">${m.tasksTotal ? `${pct}%` : '—'}</span>
          </div>
          <div class="stat-pill-bar"><div class="stat-pill-fill" style="width:${pct}%"></div></div>
          <div class="month-sum-stats">
            <span>Tasks: <strong>${m.tasksDone} / ${m.tasksTotal}</strong>${m.tasksPlanned ? ` (+${m.tasksPlanned})` : ''}</span>
            <span>Routines: <strong>${m.routineCheckins}</strong> · Active days: <strong>${m.activeDays}</strong></span>
            <span>Important dates: <strong>${m.datesCount}</strong></span>
          </div>
        </button>
      `;
    })
    .join('');

  monthsGrid.querySelectorAll('[data-card-month]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.summaryMonth = Number(btn.dataset.cardMonth);
      renderSummary();
    });
  });

  renderSummaryMonthDetail(data);
}

function renderSummaryMonthDetail(data) {
  const { year, months, routines, dayActivity } = data;
  const m = state.summaryMonth;
  const mStats = months[m - 1];
  const daysInMonth = new Date(year, m, 0).getDate();
  const firstDowOffset = (new Date(year, m - 1, 1).getDay() + 6) % 7;

  const cells = [];
  for (let i = 0; i < firstDowOffset; i++) {
    cells.push('<div class="heat-cell empty"></div>');
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const act = dayActivity[iso] || { tasksDone: 0, routinesDone: 0 };
    const score = act.tasksDone + act.routinesDone;
    const lvl = score === 0 ? '' : score === 1 ? 'lvl-1' : score <= 3 ? 'lvl-2' : 'lvl-3';
    cells.push(
      `<div class="heat-cell ${lvl}" title="${iso}: ${act.tasksDone} tasks, ${act.routinesDone} routines">${d}</div>`
    );
  }

  const now = new Date();
  const elapsedDays =
    year < now.getFullYear() || (year === now.getFullYear() && m < now.getMonth() + 1)
      ? daysInMonth
      : year === now.getFullYear() && m === now.getMonth() + 1
      ? now.getDate()
      : daysInMonth;

  const routineHtml = routines.length
    ? routines
        .map((r) => {
          const count = r.byMonth[m - 1] || 0;
          const pct = Math.min(100, Math.round((count / Math.max(1, elapsedDays)) * 100));
          return `
            <div class="detail-routine-item">
              <div class="detail-routine-top">
                <span>${esc(r.icon)} ${esc(r.title)}</span>
                <span>${count} / ${elapsedDays} days (${pct}%)</span>
              </div>
              <div class="stat-pill-bar">
                <div class="stat-pill-fill" style="width:${pct}%;background:${esc(r.color || '#4f46e5')}"></div>
              </div>
            </div>
          `;
        })
        .join('')
    : '<div class="card-sub">No routines defined yet.</div>';

  const monthDates = state.dates
    .filter((ev) => ev.month === m && (ev.recurring || ev.year === year))
    .sort((a, b) => a.day - b.day);

  const datesHtml = monthDates.length
    ? monthDates
        .map(
          (ev) => `
          <div class="today-up-row" data-detail-date="${ev.id}">
            <span>${CAT_EMOJI[ev.category] || '⭐'}</span>
            <div class="today-up-main">
              <div class="today-up-title">${esc(ev.title)}</div>
              <div class="today-up-date">${ev.day} ${MONTHS_GEN[m - 1]}</div>
            </div>
          </div>
        `
        )
        .join('')
    : '<div class="card-sub">No important dates this month.</div>';

  const detailEl = document.getElementById('summaryMonthDetail');
  detailEl.innerHTML = `
    <div class="detail-head">
      <h3>${MONTHS[m - 1]} ${year}</h3>
      <button type="button" class="btn-secondary btn-sm" id="openInMonthViewBtn">Kalendarz →</button>
    </div>

    <div class="detail-mini-kpis">
      <div class="detail-mini-kpi">
        <strong>${mStats.tasksDone}/${mStats.tasksTotal}</strong>
        <span>Tasks</span>
      </div>
      <div class="detail-mini-kpi">
        <strong>${mStats.routineCheckins}</strong>
        <span>Routines</span>
      </div>
      <div class="detail-mini-kpi">
        <strong>${mStats.activeDays}</strong>
        <span>Active days</span>
      </div>
    </div>

    <div>
      <div class="detail-section-title">Daily activity heatmap</div>
      <div class="month-heatmap-weekdays">
        <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
      </div>
      <div class="month-heatmap-grid">${cells.join('')}</div>
    </div>

    <div>
      <div class="detail-section-title">Routine consistency</div>
      <div class="detail-routine-list">${routineHtml}</div>
    </div>

    <div>
      <div class="detail-section-title">Important dates (${monthDates.length})</div>
      <div class="today-upcoming-list">${datesHtml}</div>
    </div>
  `;

  document.getElementById('openInMonthViewBtn').addEventListener('click', () => {
    state.cursor = new Date(year, m - 1, 1);
    state.selectedDate = `${year}-${String(m).padStart(2, '0')}-01`;
    state.view = 'month';
    localStorage.setItem('dp_view', 'month');
    loadData();
  });

  detailEl.querySelectorAll('[data-detail-date]').forEach((row) => {
    row.addEventListener('click', () => {
      const ev = state.dates.find((d) => d.id === Number(row.dataset.detailDate));
      if (ev) openDateModal(ev);
    });
  });
}

async function downloadDiplomaPNG() {
  const active = getActiveHabit();
  if (!active) return;

  const diffMs = Math.max(0, Date.now() - new Date(active.startDate).getTime());
  const days = Math.floor(diffMs / 86400000);

  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 760;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 1200, 760);

  const habitColor = active.color || '#10b981';
  const glowGrad = ctx.createRadialGradient(600, 380, 40, 600, 380, 500);
  glowGrad.addColorStop(0, habitColor + '22');
  glowGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, 1200, 760);

  ctx.strokeStyle = habitColor;
  ctx.lineWidth = 6;
  ctx.strokeRect(32, 32, 1136, 696);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, 1104, 664);

  ctx.textAlign = 'center';
  ctx.font = '64px sans-serif';
  ctx.fillText(active.icon || '🏆', 600, 134);

  ctx.font = 'bold 38px Inter, Segoe UI, sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.fillText('CERTIFICATE OF ACHIEVEMENT', 600, 198);

  ctx.font = '500 20px Inter, Segoe UI, sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.fillText('Congratulations! Your daily consistency is paying off.', 600, 238);

  ctx.strokeStyle = habitColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(460, 268);
  ctx.lineTo(740, 268);
  ctx.stroke();

  ctx.font = 'bold 42px Inter, Segoe UI, sans-serif';
  ctx.fillStyle = habitColor;
  ctx.fillText(active.name.toUpperCase(), 600, 340);

  ctx.fillStyle = '#ffffff';
  if (ctx.roundRect) {
    ctx.beginPath();
    ctx.roundRect(350, 380, 500, 152, 20);
    ctx.fill();
  } else {
    ctx.fillRect(350, 380, 500, 152);
  }
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = 'bold 76px Inter, Segoe UI, sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.fillText(`${days}`, 600, 470);

  ctx.font = 'bold 17px Inter, Segoe UI, sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.fillText(days === 1 ? 'DAY STREAK' : 'DAYS STREAK', 600, 508);

  ctx.font = '18px Inter, Segoe UI, sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.fillText(`Since: ${formatDateTime(active.startDate)}`, 600, 588);

  ctx.font = '600 22px Inter, Segoe UI, sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('DaySchedule', 600, 676);

  const dataUrl = canvas.toDataURL('image/png', 1.0);
  const safeName = active.name.replace(/[^a-zA-Z0-9]/g, '_') || 'Challenge';
  const fileName = `Certificate_${safeName}_${days}Days.png`;

  try {
    const res = await fetch('/api/download-cert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64: dataUrl, filename: fileName })
    });
    if (res.ok) {
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
      showToast('Certificate PNG downloaded');
      return;
    }
  } catch {}

  const link = document.createElement('a');
  link.download = fileName;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast('Certificate PNG downloaded');
}

function sortItems() {
  state.items.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    if (a.done !== b.done) return a.done ? 1 : -1;
    if ((a.time === '') !== (b.time === '')) return a.time === '' ? 1 : -1;
    if (a.time !== b.time) return a.time.localeCompare(b.time);
    return a.id - b.id;
  });
}

// MODALS
function openItemModal(item = null, initialDate = null) {
  document.getElementById('itemModalTitle').textContent = item ? 'Edit Task' : 'New Task';
  document.getElementById('itemId').value = item ? item.id : '';
  document.getElementById('itemTitle').value = item ? item.title : '';
  document.getElementById('itemDate').value = item
    ? item.baseDate || item.date
    : initialDate || (state.view === 'today' ? toIso(new Date()) : state.selectedDate);
  document.getElementById('itemTime').value = item ? item.time : '';
  document.getElementById('itemRepeat').value = item ? item.repeat || 'none' : 'none';
  document.getElementById('itemNotes').value = item ? item.notes || '' : '';

  const assigneeEl = document.getElementById('itemAssignee');
  const members = Array.isArray(state.currentSpace.members) ? state.currentSpace.members : [];
  if (members.length > 0) {
    assigneeEl.hidden = false;
    const currentAssignee = item ? item.assignee || '' : (state.memberFilter !== 'all' ? state.memberFilter : '');
    assigneeEl.innerHTML =
      `<option value="">Everyone / unassigned</option>` +
      members
        .map((m) => `<option value="${esc(m)}" ${m === currentAssignee ? 'selected' : ''}>👤 ${esc(m)}</option>`)
        .join('');
  } else {
    assigneeEl.hidden = true;
    assigneeEl.innerHTML = '';
  }

  setItemColor(item ? item.color : 'default');
  document.getElementById('deleteItemBtn').hidden = !item;
  document.getElementById('itemModal').classList.add('open');
  document.getElementById('itemTitle').focus();
}

function setItemColor(color) {
  state.itemColor = color || 'default';
  document.querySelectorAll('#itemColorPicker .color-dot').forEach((dot) => {
    dot.classList.toggle('active', dot.dataset.color === state.itemColor);
  });
}

function openRoutineModal(routine = null) {
  document.getElementById('routineModalTitle').textContent = routine ? 'Edit Routine' : 'New Routine';
  document.getElementById('routineId').value = routine ? routine.id : '';
  document.getElementById('routineTitle').value = routine ? routine.title : '';
  document.getElementById('routineIcon').value = routine ? routine.icon || '💧' : '💧';
  setRoutineColor(routine ? routine.color || '#4f46e5' : '#4f46e5');
  document.getElementById('deleteRoutineBtn').hidden = !routine;

  const chips = document.getElementById('routineSuggestChips');
  if (!chips.children.length) {
    chips.innerHTML = ROUTINE_ICONS.map(
      (ic) => `<button type="button" class="suggest-chip-btn" data-r-icon="${ic}">${ic}</button>`
    ).join('');
    chips.querySelectorAll('[data-r-icon]').forEach((b) => {
      b.addEventListener('click', () => {
        document.getElementById('routineIcon').value = b.dataset.rIcon;
      });
    });
  }

  document.getElementById('routineModal').classList.add('open');
  document.getElementById('routineTitle').focus();
}

function setRoutineColor(hex) {
  state.routineColor = hex || '#4f46e5';
  document.querySelectorAll('#routineColorPicker .color-dot').forEach((d) => {
    d.classList.toggle('active', d.dataset.hex === state.routineColor);
  });
}

function openDateModal(ev = null, refDate = null) {
  const d = refDate || fromIso(state.selectedDate);
  document.getElementById('dateModalTitle').textContent = ev ? 'Edit Date' : 'New Date';
  document.getElementById('dateId').value = ev ? ev.id : '';
  document.getElementById('dateTitle').value = ev ? ev.title : '';
  document.getElementById('dateDay').value = ev ? ev.day : d.getDate();
  document.getElementById('dateMonth').value = ev ? ev.month : d.getMonth() + 1;
  document.getElementById('dateYear').value = ev && ev.year ? ev.year : '';
  document.getElementById('dateNotes').value = ev ? ev.notes || '' : '';
  document.getElementById('dateRecurring').checked = ev ? ev.recurring : true;
  setDateCat(ev ? ev.category : 'birthday');
  document.getElementById('deleteDateBtn').hidden = !ev;
  document.getElementById('dateModal').classList.add('open');
  document.getElementById('dateTitle').focus();
}

function setDateCat(cat) {
  state.dateCat = cat || 'birthday';
  document.querySelectorAll('#dateCatPicker .cat-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.cat === state.dateCat);
  });
}

function updateHabitPreview() {
  const icon = document.getElementById('habitIconInput').value.trim() || '⚡';
  const name = document.getElementById('habitName').value.trim() || 'Challenge';
  document.getElementById('habitIconDisplay').textContent = icon;
  document.getElementById('habitPreviewIcon').textContent = icon;
  document.getElementById('habitPreviewName').textContent = name;
  document.getElementById('habitPreviewChip').style.setProperty('--preview-color', state.habitColor);
}

function setHabitColor(hex) {
  state.habitColor = hex || '#10b981';
  document.querySelectorAll('#habitColorPicker .color-dot').forEach((d) => {
    d.classList.toggle('active', d.dataset.hex === state.habitColor);
  });
  updateHabitPreview();
}

function renderHabitIconGrid(category = 'all', query = '') {
  const grid = document.getElementById('habitIconGrid');
  const q = query.toLowerCase().trim();
  let list = ALL_ICONS;
  if (q) {
    list = ALL_ICONS.filter((ic) => ic.includes(q) || (EMOJI_KEYWORDS[ic] || []).some((k) => k.includes(q)));
  } else if (category !== 'all' && ICON_CATEGORIES[category]) {
    list = ICON_CATEGORIES[category];
  }
  const current = document.getElementById('habitIconInput').value.trim();
  grid.innerHTML = list.length
    ? list
        .map(
          (ic) =>
            `<button type="button" class="icon-option ${ic === current ? 'selected' : ''}" data-pick-icon="${ic}">${ic}</button>`
        )
        .join('')
    : '<div class="empty-line" style="grid-column:1/-1;padding:12px">No matches</div>';

  grid.querySelectorAll('[data-pick-icon]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById('habitIconInput');
      input.value = btn.dataset.pickIcon;
      input.dataset.userEdited = 'true';
      document.getElementById('habitIconPopover').hidden = true;
      updateHabitPreview();
    });
  });
}

function openHabitModal(habit = null) {
  document.getElementById('habitModalTitle').textContent = habit ? 'Edit Challenge' : 'New Challenge';
  document.getElementById('habitId').value = habit ? habit.id : '';
  document.getElementById('habitName').value = habit ? habit.name : '';
  const iconInput = document.getElementById('habitIconInput');
  iconInput.value = habit ? habit.icon || '⚡' : '⚡';
  if (habit) iconInput.dataset.userEdited = 'true';
  else delete iconInput.dataset.userEdited;

  setHabitColor(habit ? habit.color || '#10b981' : '#10b981');
  document.getElementById('habitStartDate').value = toLocalDateTimeInput(habit ? habit.startDate : new Date());
  document.getElementById('deleteHabitBtn').hidden = !habit;
  document.getElementById('habitIconPopover').hidden = true;

  const suggestEl = document.getElementById('habitSuggestChips');
  if (!suggestEl.children.length) {
    suggestEl.innerHTML = QUICK_ICONS.map(
      (ic) => `<button type="button" class="suggest-chip-btn" data-suggest-icon="${ic}">${ic}</button>`
    ).join('');
    suggestEl.querySelectorAll('[data-suggest-icon]').forEach((b) => {
      b.addEventListener('click', () => {
        iconInput.value = b.dataset.suggestIcon;
        iconInput.dataset.userEdited = 'true';
        updateHabitPreview();
      });
    });
  }

  const presetsEl = document.getElementById('habitPresetsGrid');
  if (!presetsEl.children.length) {
    presetsEl.innerHTML = HABIT_PRESETS.map(
      (p, idx) => `<button type="button" class="preset-btn" data-preset-idx="${idx}">${p.label}</button>`
    ).join('');
    presetsEl.querySelectorAll('[data-preset-idx]').forEach((b) => {
      b.addEventListener('click', () => {
        const p = HABIT_PRESETS[Number(b.dataset.presetIdx)];
        document.getElementById('habitName').value = p.name;
        iconInput.value = p.icon;
        iconInput.dataset.userEdited = 'true';
        setHabitColor(p.color);
      });
    });
  }

  updateHabitPreview();
  document.getElementById('habitModal').classList.add('open');
  document.getElementById('habitName').focus();
}

function setNewSpaceType(type) {
  state.newSpaceType = SPACE_TYPES[type] ? type : 'personal';
  document.querySelectorAll('#newSpaceTypePicker .space-type-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.type === state.newSpaceType);
  });
  const cfg = SPACE_TYPES[state.newSpaceType];
  const isPersonal = state.newSpaceType === 'personal';
  const wrap = document.getElementById('newSpaceMembersWrap');
  if (wrap) wrap.hidden = isPersonal;
  document.getElementById('newSpaceMembers').placeholder = cfg.hint;
  setNewSpaceColor(cfg.color);
}

function setEditSpaceType(type) {
  state.editSpaceType = SPACE_TYPES[type] ? type : 'personal';
  document.querySelectorAll('#editSpaceTypePicker .space-type-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.type === state.editSpaceType);
  });
  const isPersonal = state.editSpaceType === 'personal';
  const wrap = document.getElementById('editSpaceMembersWrap');
  if (wrap) wrap.hidden = isPersonal;
}

function openSpaceModal(tab = 'create') {
  document.getElementById('newSpaceName').value = '';
  document.getElementById('newSpaceMembers').value = '';
  document.getElementById('joinCode').value = '';
  setNewSpaceType('personal');
  setSpaceTab(tab);
  document.getElementById('spaceModal').classList.add('open');
  (tab === 'create' ? document.getElementById('newSpaceName') : document.getElementById('joinCode')).focus();
}

function setSpaceTab(tab) {
  document.querySelectorAll('#spaceModalTabs .mtab').forEach((b) => {
    b.classList.toggle('active', b.dataset.st === tab);
  });
  document.getElementById('createSpaceForm').hidden = tab !== 'create';
  document.getElementById('joinSpaceForm').hidden = tab !== 'join';
}

function openShareModal() {
  const isOwner = state.currentSpace.role === 'owner';
  const subEl = document.getElementById('shareModalSub');
  if (subEl) {
    subEl.textContent = `Current calendar: ${state.currentSpace.name}`;
  }
  document.getElementById('shareCodeSection').hidden = !isOwner;
  document.getElementById('shareCodeValue').textContent = state.currentSpace.inviteCode || '—';
  document.getElementById('editSpaceForm').hidden = !isOwner;
  document.getElementById('editSpaceDivider').hidden = !isOwner;
  document.getElementById('memberLeaveSection').hidden = isOwner;
  const demoSec = document.getElementById('demoDataSection');
  const demoDiv = document.getElementById('demoDataDivider');
  if (demoSec) demoSec.hidden = !isOwner;
  if (demoDiv) demoDiv.hidden = !isOwner;
  const clearBtn = document.getElementById('clearDemoBtn');
  if (clearBtn) clearBtn.disabled = !state.currentSpace.hasDemoData;
  const delSpaceBtn = document.getElementById('deleteSpaceBtn');
  if (delSpaceBtn) delSpaceBtn.hidden = !(isOwner && state.spaces.length > 1);
  const impBtn = document.getElementById('importSpaceBtn');
  if (impBtn) impBtn.hidden = !isOwner;

  document.getElementById('editSpaceName').value = state.currentSpace.name;
  document.getElementById('editSpaceMembers').value = (state.currentSpace.members || []).join(', ');
  setEditSpaceType(state.currentSpace.type || 'personal');
  setEditSpaceColor(state.currentSpace.color || '#4f46e5');

  const usersEl = document.getElementById('joinedUsersList');
  const joined = Array.isArray(state.currentSpace.joinedUsers) ? state.currentSpace.joinedUsers : [];
  const shareDetails = document.getElementById('shareDetails');
  if (shareDetails) {
    shareDetails.open = joined.length > 1 || (state.currentSpace.type && state.currentSpace.type !== 'personal');
  }
  usersEl.innerHTML = joined
    .map((u) => {
      const canKick = isOwner && u.role !== 'owner';
      return `
        <div class="joined-user-row">
          <span>${esc(u.name)} <span class="joined-role-tag">(${u.role === 'owner' ? 'Owner' : 'Member'})</span></span>
          ${canKick ? `<button type="button" class="kick-btn" data-kick-uid="${u.id}">Remove</button>` : ''}
        </div>
      `;
    })
    .join('');

  usersEl.querySelectorAll('[data-kick-uid]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const ok = await showConfirm({
        title: 'Revoke access?',
        message: 'This user will immediately lose access to this shared calendar.',
        confirmText: 'Revoke',
        icon: '🔒'
      });
      if (!ok) return;
      try {
        await api(`${spaceBase()}/users/${btn.dataset.kickUid}`, { method: 'DELETE' });
        await loadData();
        openShareModal();
        showToast('Access revoked');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  document.getElementById('shareModal').classList.add('open');
}

function setNewSpaceColor(hex) {
  state.newSpaceColor = hex;
  document.querySelectorAll('#newSpaceColors .color-dot').forEach((d) => {
    d.classList.toggle('active', d.dataset.hex === hex);
  });
}

function setEditSpaceColor(hex) {
  state.editSpaceColor = hex;
  document.querySelectorAll('#editSpaceColors .color-dot').forEach((d) => {
    d.classList.toggle('active', d.dataset.hex === hex);
  });
}

function closeModals() {
  document.querySelectorAll('.modal-backdrop').forEach((m) => m.classList.remove('open'));
}

async function copyText(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(label);
  } catch {
    showToast(text);
  }
}

// THEME (Light by default)
function initTheme() {
  const saved = localStorage.getItem('dp_theme_v2') || 'light';
  document.documentElement.dataset.theme = saved;
  document.getElementById('themeBtn').textContent = saved === 'dark' ? '☀' : '☾';
}

function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('dp_theme_v2', next);
  document.getElementById('themeBtn').textContent = next === 'dark' ? '☀' : '☾';
}

function triggerContextualAdd() {
  if (state.view === 'dates') openDateModal();
  else if (state.view === 'habits') openHabitModal();
  else openItemModal();
}

// EVENTS
document.getElementById('spaceSelect').addEventListener('change', (e) => {
  switchSpace(e.target.value);
});

document.getElementById('spaceModalBtn').addEventListener('click', () => openSpaceModal('create'));
document.getElementById('shareBtn').addEventListener('click', openShareModal);

document.getElementById('copyCodeBtn').addEventListener('click', () => {
  if (state.currentSpace.inviteCode) copyText(state.currentSpace.inviteCode, 'Invite code copied');
});

document.getElementById('copyLinkBtn').addEventListener('click', () => {
  if (!state.currentSpace.inviteCode) return;
  const url = `${location.origin}/?join=${encodeURIComponent(state.currentSpace.inviteCode)}`;
  copyText(url, 'Invite link copied');
});

document.getElementById('rotateInviteBtn').addEventListener('click', async () => {
  const ok = await showConfirm({
    title: 'Generate new invite code?',
    message: 'The previous invite link and code will stop working immediately.',
    confirmText: 'Generate',
    danger: false,
    icon: '↻'
  });
  if (!ok) return;
  try {
    const res = await api(`${spaceBase()}/rotate-invite`, { method: 'POST' });
    state.currentSpace.inviteCode = res.inviteCode;
    document.getElementById('shareCodeValue').textContent = res.inviteCode;
    showToast('New invite code generated');
  } catch (err) {
    showToast(err.message, 'error');
  }
});

document.querySelectorAll('#spaceModalTabs .mtab').forEach((btn) => {
  btn.addEventListener('click', () => setSpaceTab(btn.dataset.st));
});

document.querySelectorAll('#newSpaceColors .color-dot').forEach((d) => {
  d.addEventListener('click', () => setNewSpaceColor(d.dataset.hex));
});

document.querySelectorAll('#editSpaceColors .color-dot').forEach((d) => {
  d.addEventListener('click', () => setEditSpaceColor(d.dataset.hex));
});

document.querySelectorAll('#newSpaceTypePicker .space-type-btn').forEach((b) => {
  b.addEventListener('click', () => setNewSpaceType(b.dataset.type));
});

document.querySelectorAll('#editSpaceTypePicker .space-type-btn').forEach((b) => {
  b.addEventListener('click', () => setEditSpaceType(b.dataset.type));
});

document.getElementById('createSpaceForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const name = document.getElementById('newSpaceName').value.trim();
  const members = state.newSpaceType === 'personal' ? [] : document.getElementById('newSpaceMembers').value;
  if (!name) return;
  await runWithFormLock(form, async () => {
    try {
      const space = await api('/api/spaces', {
        method: 'POST',
        body: JSON.stringify({ name, color: state.newSpaceColor, type: state.newSpaceType, members })
      });
      closeModals();
      state.memberFilter = 'all';
      await switchSpace(space.id);
      if (state.newSpaceType !== 'personal') {
        openShareModal();
      } else {
        showToast('Calendar created');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
});

document.getElementById('joinSpaceForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const code = document.getElementById('joinCode').value.trim().toUpperCase();
  if (!code) return;
  try {
    const space = await api('/api/spaces/join', {
      method: 'POST',
      body: JSON.stringify({ code })
    });
    closeModals();
    upsertSpace(space);
    await switchSpace(space.id);
    showToast(`Joined: ${space.name}`);
  } catch (err) {
    showToast(err.message, 'error');
  }
});

document.getElementById('editSpaceForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const name = document.getElementById('editSpaceName').value.trim();
  const members = state.editSpaceType === 'personal' ? [] : document.getElementById('editSpaceMembers').value;
  if (!name) return;
  await runWithFormLock(form, async () => {
    try {
      const updated = await api(spaceBase(), {
        method: 'PATCH',
        body: JSON.stringify({ name, color: state.editSpaceColor, type: state.editSpaceType, members })
      });
      state.currentSpace = updated;
      upsertSpace(updated);
      render();
      closeModals();
      showToast('Saved');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
});

document.getElementById('leaveSpaceBtn').addEventListener('click', async () => {
  const ok = await showConfirm({
    title: 'Leave this calendar?',
    message: 'You will need a new invite code to rejoin later.',
    confirmText: 'Leave',
    icon: '🚪'
  });
  if (!ok) return;
  try {
    await api(`${spaceBase()}/leave`, { method: 'POST' });
    closeModals();
    await bootWorkspace();
    showToast('Left calendar');
  } catch (err) {
    showToast(err.message, 'error');
  }
});

document.getElementById('prevBtn').addEventListener('click', () => {
  if (state.view === 'summary') state.summaryYear--;
  else if (state.view === 'week') state.cursor.setDate(state.cursor.getDate() - 7);
  else state.cursor.setMonth(state.cursor.getMonth() - 1);
  loadData();
});

document.getElementById('nextBtn').addEventListener('click', () => {
  if (state.view === 'summary') state.summaryYear++;
  else if (state.view === 'week') state.cursor.setDate(state.cursor.getDate() + 7);
  else state.cursor.setMonth(state.cursor.getMonth() + 1);
  loadData();
});

document.getElementById('todayBtn').addEventListener('click', () => {
  const now = new Date();
  if (state.view === 'summary') {
    state.summaryYear = now.getFullYear();
    state.summaryMonth = now.getMonth() + 1;
  } else {
    state.cursor = now;
    state.selectedDate = toIso(now);
  }
  loadData();
});

let lastCalendarMode = ['today', 'week', 'month'].includes(state.view) ? state.view : 'today';

document.querySelectorAll('.tab[data-section]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const sec = btn.dataset.section;
    state.view = sec === 'calendar' ? lastCalendarMode : sec;
    localStorage.setItem('dp_view', state.view);
    loadData();
  });
});

document.querySelectorAll('#calModeSwitch [data-cal-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.view = btn.dataset.calMode;
    lastCalendarMode = state.view;
    localStorage.setItem('dp_view', state.view);
    loadData();
  });
});

document.getElementById('addBtn').addEventListener('click', triggerContextualAdd);
document.getElementById('addRoutineBtn').addEventListener('click', () => openRoutineModal());

document.getElementById('goToAllDatesBtn').addEventListener('click', () => {
  state.view = 'dates';
  localStorage.setItem('dp_view', 'dates');
  render();
});

async function runWithFormLock(form, fn) {
  if (form.dataset.busy === '1') return;
  form.dataset.busy = '1';
  const btn = form.querySelector('button[type="submit"]');
  if (btn) btn.disabled = true;
  try {
    await fn();
  } finally {
    delete form.dataset.busy;
    if (btn) btn.disabled = false;
  }
}

document.getElementById('todayQuickAdd').addEventListener('submit', (e) => {
  e.preventDefault();
  runWithFormLock(e.target, async () => {
    const input = e.target.querySelector('input');
    const parsed = parseQuickInput(input.value);
    if (!parsed.title) return;
    try {
      await api(`${spaceBase()}/items`, {
        method: 'POST',
        body: JSON.stringify({
          date: toIso(new Date()),
          title: parsed.title,
          time: parsed.time,
          assignee: state.memberFilter !== 'all' ? state.memberFilter : '',
          color: 'default'
        })
      });
      input.value = '';
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
});

document.getElementById('addFirstHabitBtn').addEventListener('click', () => openHabitModal());
document.getElementById('editHabitBtn').addEventListener('click', () => {
  const active = getActiveHabit();
  if (active) openHabitModal(active);
});
document.getElementById('certHabitBtn').addEventListener('click', downloadDiplomaPNG);
document.getElementById('milestoneCertBtn').addEventListener('click', downloadDiplomaPNG);

document.getElementById('resetHabitBtn').addEventListener('click', async () => {
  const active = getActiveHabit();
  if (!active) return;
  const ok = await showConfirm({
    title: 'Reset streak counter?',
    message: `Are you sure you want to reset "${active.name}" back to 0 days starting now?`,
    confirmText: 'Reset',
    icon: '↺'
  });
  if (!ok) return;
  try {
    await api(`${spaceBase()}/habits/${encodeURIComponent(active.id)}/reset`, { method: 'POST' });
    showToast('Counter reset');
    await loadData();
  } catch (err) {
    showToast(err.message, 'error');
  }
});

document.getElementById('themeBtn').addEventListener('click', toggleTheme);

document.querySelectorAll('#dateFilters .filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.dateFilter = btn.dataset.cat;
    renderDates();
  });
});

document.querySelectorAll('#itemColorPicker .color-dot').forEach((dot) => {
  dot.addEventListener('click', () => setItemColor(dot.dataset.color));
});

document.querySelectorAll('#routineColorPicker .color-dot').forEach((dot) => {
  dot.addEventListener('click', () => setRoutineColor(dot.dataset.hex));
});

document.querySelectorAll('#dateCatPicker .cat-btn').forEach((btn) => {
  btn.addEventListener('click', () => setDateCat(btn.dataset.cat));
});

document.querySelectorAll('#habitColorPicker .color-dot').forEach((dot) => {
  dot.addEventListener('click', () => setHabitColor(dot.dataset.hex));
});

document.getElementById('habitName').addEventListener('input', (e) => {
  const iconInput = document.getElementById('habitIconInput');
  if (iconInput.dataset.userEdited !== 'true') {
    iconInput.value = autoMatchIcon(e.target.value);
  }
  updateHabitPreview();
});

document.getElementById('habitIconInput').addEventListener('input', (e) => {
  e.target.dataset.userEdited = 'true';
  updateHabitPreview();
});

document.getElementById('habitIconBtn').addEventListener('click', () => {
  const pop = document.getElementById('habitIconPopover');
  pop.hidden = !pop.hidden;
  if (!pop.hidden) {
    document.getElementById('habitIconSearch').value = '';
    renderHabitIconGrid('all', '');
    document.getElementById('habitIconSearch').focus();
  }
});

document.getElementById('habitIconSearch').addEventListener('input', (e) => {
  const activeTab = document.querySelector('#habitIconTabs .icon-tab.active');
  renderHabitIconGrid(activeTab ? activeTab.dataset.cat : 'all', e.target.value);
});

document.getElementById('habitIconTabs').addEventListener('click', (e) => {
  const tab = e.target.closest('.icon-tab');
  if (!tab) return;
  document.querySelectorAll('#habitIconTabs .icon-tab').forEach((t) => t.classList.remove('active'));
  tab.classList.add('active');
  renderHabitIconGrid(tab.dataset.cat, document.getElementById('habitIconSearch').value);
});

document.querySelectorAll('[data-close]').forEach((btn) => {
  btn.addEventListener('click', closeModals);
});

document.querySelectorAll('.modal-backdrop').forEach((bg) => {
  bg.addEventListener('click', (e) => {
    if (e.target === bg) closeModals();
  });
});

document.getElementById('itemForm').addEventListener('submit', (e) => {
  e.preventDefault();
  runWithFormLock(e.target, async () => {
    const id = document.getElementById('itemId').value;
    const assigneeEl = document.getElementById('itemAssignee');
    const payload = {
      title: document.getElementById('itemTitle').value.trim(),
      date: document.getElementById('itemDate').value,
      time: document.getElementById('itemTime').value,
      repeat: document.getElementById('itemRepeat').value,
      assignee: assigneeEl && !assigneeEl.hidden ? assigneeEl.value : '',
      notes: document.getElementById('itemNotes').value.trim(),
      color: state.itemColor
    };
    if (!payload.title) return;

    try {
      if (id) {
        await api(`${spaceBase()}/items/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
      } else {
        await api(`${spaceBase()}/items`, { method: 'POST', body: JSON.stringify(payload) });
      }
      closeModals();
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
});

document.getElementById('deleteItemBtn').addEventListener('click', async () => {
  const id = document.getElementById('itemId').value;
  if (!id) return;
  try {
    await api(`${spaceBase()}/items/${id}`, { method: 'DELETE' });
    closeModals();
    loadData();
  } catch (err) {
    showToast(err.message, 'error');
  }
});

document.getElementById('routineForm').addEventListener('submit', (e) => {
  e.preventDefault();
  runWithFormLock(e.target, async () => {
    const id = document.getElementById('routineId').value;
    const payload = {
      title: document.getElementById('routineTitle').value.trim(),
      icon: document.getElementById('routineIcon').value.trim() || '💧',
      color: state.routineColor
    };
    if (!payload.title) return;

    try {
      if (id) {
        await api(`${spaceBase()}/routines/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
        showToast('Routine saved');
      } else {
        await api(`${spaceBase()}/routines`, { method: 'POST', body: JSON.stringify(payload) });
        showToast('Routine added');
      }
      closeModals();
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
});

document.getElementById('deleteRoutineBtn').addEventListener('click', async () => {
  const id = document.getElementById('routineId').value;
  if (!id) return;
  const ok = await showConfirm({
    title: 'Delete routine?',
    message: 'This routine and its check-in history will be permanently deleted.',
    confirmText: 'Delete',
    icon: '🗑️'
  });
  if (!ok) return;
  try {
    await api(`${spaceBase()}/routines/${id}`, { method: 'DELETE' });
    closeModals();
    showToast('Routine deleted');
    loadData();
  } catch (err) {
    showToast(err.message, 'error');
  }
});

document.getElementById('dateForm').addEventListener('submit', (e) => {
  e.preventDefault();
  runWithFormLock(e.target, async () => {
    const id = document.getElementById('dateId').value;
    const yearRaw = document.getElementById('dateYear').value.trim();
    const payload = {
      title: document.getElementById('dateTitle').value.trim(),
      category: state.dateCat,
      day: Number(document.getElementById('dateDay').value),
      month: Number(document.getElementById('dateMonth').value),
      year: yearRaw ? Number(yearRaw) : null,
      notes: document.getElementById('dateNotes').value.trim(),
      recurring: document.getElementById('dateRecurring').checked
    };
    if (!payload.title) return;

    try {
      if (id) {
        await api(`${spaceBase()}/dates/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
      } else {
        await api(`${spaceBase()}/dates`, { method: 'POST', body: JSON.stringify(payload) });
      }
      closeModals();
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
});

document.getElementById('deleteDateBtn').addEventListener('click', async () => {
  const id = document.getElementById('dateId').value;
  if (!id) return;
  try {
    await api(`${spaceBase()}/dates/${id}`, { method: 'DELETE' });
    closeModals();
    loadData();
  } catch (err) {
    showToast(err.message, 'error');
  }
});

document.getElementById('habitForm').addEventListener('submit', (e) => {
  e.preventDefault();
  runWithFormLock(e.target, async () => {
    const id = document.getElementById('habitId').value;
    const startRaw = document.getElementById('habitStartDate').value;
    const payload = {
      name: document.getElementById('habitName').value.trim(),
      icon: document.getElementById('habitIconInput').value.trim() || '⚡',
      color: state.habitColor,
      startDate: startRaw ? new Date(startRaw).toISOString() : new Date().toISOString()
    };
    if (!payload.name) return;

    try {
      if (id) {
        await api(`${spaceBase()}/habits/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify(payload)
        });
        showToast('Challenge saved');
      } else {
        const created = await api(`${spaceBase()}/habits`, {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        state.activeHabitId = created.id;
        localStorage.setItem('dp_habit', created.id);
        showToast('Challenge added');
      }
      closeModals();
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
});

document.getElementById('deleteHabitBtn').addEventListener('click', async () => {
  const id = document.getElementById('habitId').value;
  if (!id) return;
  const ok = await showConfirm({
    title: 'Delete challenge?',
    message: 'This streak counter and its progress will be permanently deleted.',
    confirmText: 'Delete',
    icon: '🗑️'
  });
  if (!ok) return;
  try {
    await api(`${spaceBase()}/habits/${encodeURIComponent(id)}`, { method: 'DELETE' });
    closeModals();
    showToast('Challenge deleted');
    loadData();
  } catch (err) {
    showToast(err.message, 'error');
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModals();
    return;
  }
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
  if (e.key === 'n' || e.key === 'N') {
    e.preventDefault();
    triggerContextualAdd();
  } else if (e.key === 'ArrowLeft' && (state.view === 'week' || state.view === 'month' || state.view === 'summary')) {
    document.getElementById('prevBtn').click();
  } else if (e.key === 'ArrowRight' && (state.view === 'week' || state.view === 'month' || state.view === 'summary')) {
    document.getElementById('nextBtn').click();
  }
});

// Clean up any previously registered Service Worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((regs) => {
    regs.forEach((r) => r.unregister());
  }).catch(() => {});
}

// Live tick for habit counter
setInterval(() => {
  if (state.view === 'habits' && state.habits.length) {
    updateHabitCounter();
  }
}, 1000);

// Auth & Export handlers
document.querySelectorAll('#authTabs .mtab').forEach((btn) => {
  btn.addEventListener('click', () => setAuthTab(btn.dataset.authTab));
});

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const errEl = document.getElementById('loginError');
  errEl.hidden = true;
  await runWithFormLock(form, async () => {
    try {
      const res = await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      document.getElementById('currentUserName').textContent = res.user.name;
      hideAuthGate();
      await bootWorkspace();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
  });
});

document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  const errEl = document.getElementById('registerError');
  errEl.hidden = true;
  await runWithFormLock(form, async () => {
    try {
      const res = await api('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password })
      });
      document.getElementById('currentUserName').textContent = res.user.name;
      hideAuthGate();
      await bootWorkspace();
      showToast('Account created!');
    } catch (err) {
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
  });
});

document.getElementById('changePasswordForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const currentPassword = document.getElementById('curPasswordInput').value;
  const newPassword = document.getElementById('newPasswordInput').value;
  const errEl = document.getElementById('passwordError');
  errEl.hidden = true;
  await runWithFormLock(form, async () => {
    try {
      await api('/api/auth/password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword })
      });
      form.reset();
      const details = document.getElementById('passwordChangeDetails');
      if (details) details.open = false;
      showToast('Password updated (other sessions signed out)');
    } catch (err) {
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
  });
});

async function handleLogout() {
  try {
    await api('/api/auth/logout', { method: 'POST' });
  } catch {}
  closeModals();
  showAuthGate('login');
}

document.getElementById('logoutBtn').addEventListener('click', handleLogout);
document.getElementById('modalLogoutBtn')?.addEventListener('click', handleLogout);

document.getElementById('exportSpaceBtn').addEventListener('click', () => {
  window.location.href = `${spaceBase()}/export`;
});

document.getElementById('importSpaceBtn')?.addEventListener('click', () => {
  document.getElementById('importFileInput')?.click();
});

document.getElementById('importFileInput')?.addEventListener('change', async (e) => {
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;
  if (file.size > 1024 * 1024) {
    showToast('File is too large (max 1 MB)', 'error');
    return;
  }
  let parsed;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    showToast('Invalid JSON backup file', 'error');
    return;
  }
  const ok = await showConfirm({
    title: 'Import JSON backup?',
    message: `Items from "${file.name}" will be merged into "${state.currentSpace.name}" (duplicates are skipped).`,
    confirmText: 'Import',
    danger: false,
    icon: '📥'
  });
  if (!ok) return;
  try {
    const res = await api(`${spaceBase()}/import`, {
      method: 'POST',
      body: JSON.stringify(parsed)
    });
    const c = res.imported || {};
    const total = (c.items || 0) + (c.dates || 0) + (c.habits || 0) + (c.routines || 0);
    closeModals();
    await loadData();
    showToast(total ? `Imported ${total} records` : 'Nothing new to import');
  } catch (err) {
    showToast(err.message, 'error');
  }
});

document.getElementById('deleteSpaceBtn')?.addEventListener('click', async () => {
  const ok = await showConfirm({
    title: `Delete "${state.currentSpace.name}"?`,
    message: 'All tasks, routines, important dates, and streak counters in this calendar will be permanently deleted.',
    confirmText: 'Delete calendar',
    icon: '🗑️'
  });
  if (!ok) return;
  try {
    await api(spaceBase(), { method: 'DELETE' });
    closeModals();
    state.spaceId = null;
    await bootWorkspace();
    showToast('Calendar deleted');
  } catch (err) {
    showToast(err.message, 'error');
  }
});

// QUICK SEARCH (Ctrl+K)
function openSearchModal() {
  const modal = document.getElementById('searchModal');
  const input = document.getElementById('searchInput');
  if (!modal || !input) return;
  input.value = '';
  renderSearchResults('');
  modal.classList.add('open');
  setTimeout(() => input.focus(), 20);
}

function renderSearchResults(rawQuery) {
  const box = document.getElementById('searchResults');
  if (!box) return;
  const q = String(rawQuery || '').trim().toLowerCase();
  const hits = [];

  for (const it of state.items) {
    if (!q || it.title.toLowerCase().includes(q) || (it.notes || '').toLowerCase().includes(q)) {
      hits.push({ kind: 'item', id: it.id, icon: it.done ? '✅' : '📌', title: it.title, meta: `${it.date}${it.time ? ' · ' + it.time : ''}` });
    }
  }
  for (const ev of state.dates) {
    if (!q || ev.title.toLowerCase().includes(q) || (ev.notes || '').toLowerCase().includes(q)) {
      hits.push({ kind: 'date', id: ev.id, icon: CAT_EMOJI[ev.category] || '⭐', title: ev.title, meta: `${ev.day} ${MONTHS_SHORT[ev.month - 1]}` });
    }
  }
  for (const r of state.routines) {
    if (!q || r.title.toLowerCase().includes(q)) {
      hits.push({ kind: 'routine', id: r.id, icon: r.icon || '💧', title: r.title, meta: 'Routine' });
    }
  }
  for (const h of state.habits) {
    if (!q || h.name.toLowerCase().includes(q)) {
      hits.push({ kind: 'habit', id: h.id, icon: h.icon || '⚡', title: h.name, meta: 'Streak' });
    }
  }

  const limited = hits.slice(0, 20);
  if (!limited.length) {
    box.innerHTML = `<div class="empty-line" style="padding:18px 8px">${q ? 'No matching items found' : 'Start typing to search your calendar'}</div>`;
    return;
  }

  box.innerHTML = limited
    .map(
      (h, idx) => `
      <button type="button" class="search-row" data-hit-idx="${idx}">
        <span class="search-row-main">
          <span>${esc(h.icon)}</span>
          <span class="search-row-title">${esc(h.title)}</span>
        </span>
        <span class="search-row-meta">${esc(h.meta)}</span>
      </button>
    `
    )
    .join('');

  box.querySelectorAll('[data-hit-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hit = limited[Number(btn.dataset.hitIdx)];
      closeModals();
      if (!hit) return;
      if (hit.kind === 'item') {
        const it = state.items.find((x) => x.id === hit.id);
        if (it) openItemModal(it);
      } else if (hit.kind === 'date') {
        const ev = state.dates.find((x) => x.id === hit.id);
        if (ev) openDateModal(ev);
      } else if (hit.kind === 'routine') {
        const r = state.routines.find((x) => x.id === hit.id);
        if (r) openRoutineModal(r);
      } else if (hit.kind === 'habit') {
        state.activeHabitId = hit.id;
        localStorage.setItem('dp_habit', hit.id);
        state.view = 'habits';
        localStorage.setItem('dp_view', 'habits');
        render();
      }
    });
  });
}

document.getElementById('searchBtn')?.addEventListener('click', openSearchModal);
document.getElementById('searchInput')?.addEventListener('input', (e) => renderSearchResults(e.target.value));
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    if (document.getElementById('appShell').hidden) return;
    e.preventDefault();
    openSearchModal();
  }
});

document.getElementById('seedDemoBtn')?.addEventListener('click', async () => {
  await seedDemoDataUI();
  closeModals();
});

document.getElementById('clearDemoBtn')?.addEventListener('click', async () => {
  await clearDemoDataUI();
  closeModals();
});

async function bootWorkspace() {
  const pendingJoin = sessionStorage.getItem('ds_pending_join');
  if (pendingJoin) {
    sessionStorage.removeItem('ds_pending_join');
    try {
      const joined = await api('/api/spaces/join', {
        method: 'POST',
        body: JSON.stringify({ code: pendingJoin })
      });
      state.spaceId = joined.id;
      showToast(`Joined: ${joined.name}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  const list = await api('/api/spaces');
  state.spaces = list;
  saveSpaces();

  const target = list.find((s) => s.id === state.spaceId) || list[0];
  if (target) {
    await switchSpace(target.id);
  }
}

// INIT
async function init() {
  initTheme();
  const params = new URLSearchParams(location.search);
  const joinCode = params.get('join') || params.get('c');
  if (joinCode) {
    sessionStorage.setItem('ds_pending_join', joinCode.trim().toUpperCase());
    history.replaceState({}, '', location.pathname);
  }

  try {
    const me = await api('/api/auth/me');
    registrationDisabled = Boolean(me.registrationDisabled);
    applyRegistrationMode();
    if (!me.authenticated || !me.user) {
      showAuthGate('login');
      return;
    }
    document.getElementById('currentUserName').textContent = me.user.name;
    hideAuthGate();
    await bootWorkspace();
  } catch {
    showAuthGate('login');
  }
}

init();
