const sessionLabel = document.getElementById('session');
const status = document.getElementById('status');
const enable = document.getElementById('enable');
const indicator = document.getElementById('indicator');
const shapePanel = document.getElementById('shape-panel');
const palette = document.getElementById('palette');
const mixdown = document.getElementById('mixdown');
const rates = [...document.querySelectorAll('[data-rate]')];
const modes = [...document.querySelectorAll('[data-mode]')];
const mixer = document.getElementById('mixer');
const bindings = new Luna.Bindings();
const paletteNames = Object.keys(ShapeClick.palettes);

for (const name of paletteNames) palette.add(new Option(name, name));
const customPalette = new Option('Custom', 'custom');
customPalette.disabled = true;
palette.add(customPalette);
const rows = ShapeClick.roles.map((name, index) => {
  const row = document.createElement('div');
  row.className = 'voice';
  const label = document.createElement('span');
  label.textContent = name;
  const sound = document.createElement('select');
  sound.className = 'sound';
  sound.setAttribute('aria-label', name + ' sound');
  const unset = new Option('Choose a sound', '');
  unset.disabled = true;
  sound.add(unset);
  for (const option of ShapeClick.voiceOptions[index]) {
    const entry = new Option(option.label, option.id);
    entry.title = `${option.sound}, MIDI note ${option.note}`;
    sound.add(entry);
  }
  sound.addEventListener('change', () => {
    const id = sound.value;
    void edit(model => model.setVoiceSound(index, id));
  });
  const fader = document.createElement('input');
  fader.type = 'range';
  fader.min = '0';
  fader.max = '1';
  fader.step = '0.001';
  fader.setAttribute('aria-label', name + ' level');
  const level = document.createElement('output');
  const mute = document.createElement('button');
  mute.textContent = 'M';
  mute.title = 'Mute ' + name;
  mute.setAttribute('aria-label', 'Mute ' + name);
  mute.addEventListener('click', () => edit(model => model.setRoleMuted(index, !model.state().mutedRoles[index])));
  row.append(label, sound, fader, level, mute);
  mixer.append(row);
  return { row, sound, fader, level, mute };
});

let luna;
let session;
let click;
let generation = 0;
let busy = false;
let pageClosed = false;
let error = '';
let connectedOnce = false;
let boundParts;
let releaseName;

function bindMixer(parts) {
  if (boundParts === parts) return;
  boundParts = parts;
  bindings.clear();
  rows.forEach((row, index) => {
    const part = parts?.[index];
    if (part) Luna.bindRange(row.fader, part.volume, { bindings });
  });
}

function statusText(connected, state, active) {
  if (error) return error;
  if (!connected) return 'Waiting for LUNA.';
  if (!session) return 'Open a session to use the click.';
  if (!state || busy) return 'Updating…';
  if (!active) return 'Click is off.';
  if (state.countingIn) return 'LUNA count-in.';
  if (state.pastArrangement) return 'Click ends with the arrangement. Move the playhead back to hear Shape.';
  if (state.usingShape && state.shapeMuted) return 'The Shape Click track is muted.';
  if (state.mode !== 'luna' && !state.usingShape) return 'Stop playback once to prepare the Shape click.';
  if (state.mode !== 'luna' && !state.hasMusic) return 'Practice click. The pattern follows your clips once you add them.';
  if (!state.playing) return 'Start playback to hear the click.';
  return '';
}

function render() {
  const connected = luna?.status.value === 'connected';
  const state = click?.state();
  const canEdit = Boolean(connected && state && !busy);
  const active = state?.nativeMuted === false && state.clickForTransport;
  const source = state?.mode ?? 'luna';
  const shapeSelected = source !== 'luna';
  enable.disabled = !canEdit;
  enable.textContent = active ? 'Click on' : 'Click off';
  enable.setAttribute('aria-pressed', String(Boolean(active)));
  for (const button of modes) {
    button.disabled = !canEdit;
    button.setAttribute('aria-pressed', String(button.dataset.mode === source));
  }
  shapePanel.hidden = !shapeSelected;
  for (const button of rates) {
    button.disabled = !canEdit;
    button.setAttribute('aria-pressed', String(state?.rate === button.dataset.rate));
  }

  if (shapeSelected) {
    palette.value = state.palette;
    customPalette.hidden = state.palette !== 'custom';
    palette.disabled = !canEdit;
    mixdown.disabled = !canEdit || !state.hasMusic || state.playing;
    bindMixer(state.parts);
    rows.forEach((row, index) => {
      const part = state.parts?.[index];
      const defaultLevel = ShapeClick.palettes[state.basePalette][index][1];
      row.row.hidden = (source === 'hybrid' && index < 2) || (index === 3 && state.rate === '1/8');
      row.sound.value = state.sounds[index] ?? '';
      row.sound.title = row.sound.selectedOptions[0]?.title ?? '';
      row.sound.disabled = row.fader.disabled = row.mute.disabled = !canEdit || !part;
      row.level.textContent = part?.volume.display.value ?? defaultLevel.toFixed(1);
      row.mute.setAttribute('aria-pressed', String(state.mutedRoles[index]));
    });
  }
  indicator.classList.toggle('on', Boolean(connected && active && (state.playing || state.countingIn) &&
    (!shapeSelected || state.countingIn || (state.usingShape && !state.shapeMuted && !state.pastArrangement))));
  sessionLabel.textContent = connected ? (session?.name.value ?? 'No session open') :
    (connectedOnce ? 'Reconnecting to LUNA…' : 'Connecting to LUNA…');
  status.classList.toggle('error', Boolean(error));
  status.textContent = statusText(connected, state, active);
}

function report(problem) {
  error = problem.message ?? String(problem);
  render();
}

async function bindSession() {
  const next = luna.sessions.current();
  if (next === session && (click || busy)) return;
  const token = ++generation;
  releaseName?.();
  const previous = click;
  click = undefined;
  session = next;
  error = '';
  busy = true;
  bindMixer(undefined);
  render();

  try {
    await previous?.close();
    if (!next || token !== generation || pageClosed) return;
    releaseName = next.name.onChange(render);
    const model = await ShapeClick.connect(luna, next, render, problem => {
      if (token === generation) report(problem);
    });
    if (token !== generation || pageClosed) {
      await model.close();
      return;
    }
    await model.ready;
    if (token === generation && !pageClosed) click = model;
    else await model.close();
  } catch (problem) {
    if (token === generation) report(problem);
  } finally {
    if (token === generation) {
      busy = false;
      render();
    }
  }
}

async function edit(operation) {
  if (!click || busy) return;
  const token = generation;
  busy = true;
  error = '';
  render();
  try { await operation(click); }
  catch (problem) { if (token === generation) report(problem); }
  finally {
    if (token === generation) {
      busy = false;
      render();
    }
  }
}

enable.addEventListener('click', () => edit(model => {
  const state = model.state();
  return model.setClick(state.nativeMuted !== false || !state.clickForTransport);
}));
for (const button of modes) button.addEventListener('click', () => edit(model => model.setMode(button.dataset.mode)));
for (const button of rates) button.addEventListener('click', () => edit(model => model.setRate(button.dataset.rate)));
palette.addEventListener('change', () => {
  const selection = palette.value;
  void edit(model => model.setPalette(selection));
});
mixdown.addEventListener('click', () => edit(model => model.selectMixdownRange()));

window.addEventListener('pagehide', () => {
  pageClosed = true;
  generation++;
  releaseName?.();
  const previous = click;
  click = undefined;
  busy = false;
  if (previous) void previous.close().catch(report);
});
window.addEventListener('pageshow', () => {
  pageClosed = false;
  if (luna) void bindSession();
});
window.addEventListener('focus', () => click?.refreshPlayback());
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) click?.refreshPlayback();
});

async function connect() {
  for (;;) {
    try {
      luna = await Luna.connect();
      break;
    } catch (problem) {
      if (!(problem instanceof Luna.NotRunning)) throw problem;
      await new Promise(resolve => setTimeout(resolve, 1500));
    }
  }
  connectedOnce = true;
  Luna.bindShortcuts(luna);
  await luna.sessions.ready();
  luna.sessions.focused.onChange(bindSession);
  luna.sessions.items.onChange(bindSession);
  luna.status.onChange(() => {
    if (luna.status.value === 'connected') click?.refreshPlayback();
    render();
  });
  await bindSession();
}

connect().catch(report);
