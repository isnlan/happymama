import { getToday } from './pregnancy';

const STORAGE_KEY = 'happymama-local-v1';

const defaultState = {
  profile: null,
  viewerRole: 'mother',
  family: null,
  dailyTasks: {},
  familyTasks: {},
  reminders: {
    dailyEnabled: true,
    weeklyEnabled: true,
    dailyTime: '08:00',
  },
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalise(state) {
  return {
    ...clone(defaultState),
    ...(state || {}),
    reminders: { ...defaultState.reminders, ...((state || {}).reminders || {}) },
    dailyTasks: (state || {}).dailyTasks || {},
    familyTasks: (state || {}).familyTasks || {},
  };
}

export function getState() {
  return normalise(wx.getStorageSync(STORAGE_KEY));
}

function save(state) {
  const nextState = normalise(state);
  wx.setStorageSync(STORAGE_KEY, nextState);
  return nextState;
}

export function saveProfile(profile) {
  const state = getState();
  const nextProfile = { ...state.profile, ...profile, updatedAt: Date.now() };
  state.profile = nextProfile;

  if (state.family && state.family.members && state.family.members.length) {
    state.family.members[0].name = nextProfile.name || '准妈妈';
  }
  return save(state);
}

export function setViewerRole(viewerRole) {
  const state = getState();
  state.viewerRole = viewerRole;
  return save(state);
}

export function createFamily(name) {
  const state = getState();
  if (!state.family) {
    state.family = {
      id: `local-${Date.now()}`,
      name: name || '我们的小家',
      members: [{ id: 'mother', name: (state.profile && state.profile.name) || '准妈妈', relation: '孕妈' }],
      createdAt: Date.now(),
    };
  }
  return save(state);
}

export function addFamilyMember(name, relation) {
  const state = getState();
  if (!state.family) return state;
  const members = state.family.members || [];
  if (members.length >= 6) return state;
  state.family.members = members.concat({
    id: `member-${Date.now()}`,
    name: name || '家人',
    relation: relation || '家人',
  });
  return save(state);
}

export function removeFamilyMember(id) {
  const state = getState();
  if (!state.family || id === 'mother') return state;
  state.family.members = state.family.members.filter((member) => member.id !== id);
  return save(state);
}

export function toggleDailyTask(id, date = getToday()) {
  const state = getState();
  const dayTasks = { ...(state.dailyTasks[date] || {}) };
  dayTasks[id] = !dayTasks[id];
  state.dailyTasks[date] = dayTasks;
  return save(state);
}

export function toggleFamilyTask(id, date = getToday()) {
  const state = getState();
  const dayTasks = { ...(state.familyTasks[date] || {}) };
  dayTasks[id] = !dayTasks[id];
  state.familyTasks[date] = dayTasks;
  return save(state);
}

export function saveReminders(reminders) {
  const state = getState();
  state.reminders = { ...state.reminders, ...reminders };
  return save(state);
}
