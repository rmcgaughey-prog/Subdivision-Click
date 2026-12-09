const ShapeClick = (() => {
  const marker = 'Managed Shape click by com.rmcg.subdivision-click';
  const patternName = 'Shape Click Pattern';
  const shapeId = 'uaudio_shape';
  const flagNames = ['click_during_play', 'click_during_record'];
  const roles = ['Beat 1', 'Beat', '1/8', '1/16'];
  const modes = ['luna', 'hybrid', 'shape'];
  const defaultPalette = 'Studio Claves';
  const previewBars = 32;
  const factoryPrograms = {
    'Drums - 80s Kit': 150,
    'Drums - Disco Funk Kit': 151,
    'Drums - Analog DM 08': 182,
    'Drums - Analog DM 09': 183,
    'Percussion - Cowbell': 201,
    'Percussion - Claves': 204,
    'Percussion - Triangle': 205,
    'Percussion - Bongos': 210,
    'Percussion - Congas': 200,
  };

  // Each part stores a factory program, its initial level, and an auditioned MIDI note.
  const palettes = {
    'Studio Claves': [
      ['Percussion - Claves', -6, 62], ['Percussion - Claves', -10, 60],
      ['Drums - 80s Kit', -11, 59], ['Drums - 80s Kit', -10, 42],
    ],
    'Cowbell & Claves': [
      ['Percussion - Cowbell', -5, 62], ['Percussion - Claves', -11, 60],
      ['Drums - 80s Kit', -11, 59], ['Drums - 80s Kit', -12, 42],
    ],
    'Dry Sticks': [
      ['Drums - 80s Kit', -7, 37], ['Drums - 80s Kit', -12, 85],
      ['Drums - Disco Funk Kit', -16, 103], ['Drums - Disco Funk Kit', -23, 27],
    ],
    'Analog Rim': [
      ['Drums - Analog DM 08', -4, 66], ['Drums - Analog DM 08', -10, 61],
      ['Drums - Analog DM 08', -14, 44], ['Drums - Analog DM 08', -16, 42],
    ],
    'Drum Machine': [
      ['Drums - Analog DM 09', -8, 37], ['Drums - Analog DM 09', -13, 39],
      ['Drums - Analog DM 09', -14, 44], ['Drums - Analog DM 09', -17, 42],
    ],
    'Hand Percussion': [
      ['Percussion - Bongos', -8, 65], ['Percussion - Congas', -15, 67],
      ['Percussion - Bongos', -15, 64], ['Drums - Analog DM 08', -18, 58],
    ],
    'Bright Triangle': [
      ['Percussion - Triangle', 3, 66], ['Percussion - Claves', -12, 60],
      ['Drums - 80s Kit', -7, 30], ['Drums - 80s Kit', -10, 92],
    ],
    'Soft Ticks': [
      ['Percussion - Claves', -14, 62], ['Drums - Analog DM 09', -15, 61],
      ['Drums - 80s Kit', -9, 30], ['Drums - 80s Kit', -12, 92],
    ],
  };

  function soundId(sound, note) {
    return sound + ':' + note;
  }

  // Shape's key splits select one short sample on each rhythmic role's keys.
  // Different rows never share a key, so live sound changes need no MIDI edit.
  const voiceOptions = [
    [
      ['High Clave', 'Percussion - Claves', 62],
      ['Tight Cowbell', 'Percussion - Cowbell', 62],
      ['80s Side Stick', 'Drums - 80s Kit', 37],
      ['Analog 09 Rim', 'Drums - Analog DM 09', 37],
      ['Short Bongo', 'Percussion - Bongos', 65],
      ['Bright Triangle', 'Percussion - Triangle', 66],
      ['Funk Low Knock', 'Drums - Disco Funk Kit', 86],
      ['Analog 08 Bright Tick', 'Drums - Analog DM 08', 66],
    ],
    [
      ['Low Clave', 'Percussion - Claves', 60],
      ['Muted Bongo', 'Percussion - Bongos', 60],
      ['Dry Conga', 'Percussion - Congas', 67],
      ['80s Wood Tap', 'Drums - 80s Kit', 85],
      ['Analog 08 Block', 'Drums - Analog DM 08', 61],
      ['Analog 09 Knock', 'Drums - Analog DM 09', 61],
      ['Funk Low Tap', 'Drums - Disco Funk Kit', 40],
      ['Funk Stick', 'Drums - Disco Funk Kit', 85],
      ['Analog 09 Clap', 'Drums - Analog DM 09', 39],
    ],
    [
      ['80s Metal Tick', 'Drums - 80s Kit', 59],
      ['Analog 08 Pedal Hat', 'Drums - Analog DM 08', 44],
      ['Analog 09 Pedal Hat', 'Drums - Analog DM 09', 44],
      ['80s Thin Hat', 'Drums - 80s Kit', 30],
      ['High Bongo', 'Percussion - Bongos', 64],
      ['Light Conga', 'Percussion - Congas', 64],
      ['Funk Knock', 'Drums - Disco Funk Kit', 79],
      ['Funk Dry Tap', 'Drums - Disco Funk Kit', 103],
      ['Analog 08 Low Slap', 'Drums - Analog DM 08', 53],
    ],
    [
      ['80s Closed Hat', 'Drums - 80s Kit', 42],
      ['Analog 08 Closed Hat', 'Drums - Analog DM 08', 42],
      ['Analog 09 Closed Hat', 'Drums - Analog DM 09', 42],
      ['80s Bright Tick', 'Drums - 80s Kit', 92],
      ['Analog 08 Metal Tick', 'Drums - Analog DM 08', 58],
      ['Analog 08 Snap', 'Drums - Analog DM 08', 54],
      ['Analog 09 Low Tick', 'Drums - Analog DM 09', 54],
      ['Funk Stick Click', 'Drums - Disco Funk Kit', 27],
      ['Funk Bright Tick', 'Drums - Disco Funk Kit', 78],
    ],
  ].map(choices => choices.map(([label, sound, note]) => ({
    id: soundId(sound, note), sound, note, label: label + ' · ' + note,
  })));
  const triggerKeys = voiceOptions.map(choices => [...new Set(choices.map(choice => choice.note))]);

  const legacyPalettes = {
    'Studio Claves': [['Percussion - Egg Shaker', 64, 2]],
    'Cowbell & Claves': [['Percussion - Egg Shaker', 64, 2]],
    'Dry Sticks': [
      ['Drums - Jazz Kit', 37, 0], ['Drums - Jazz Kit', 32, 1],
      ['Drums - Jazz Kit', 44, 2], ['Drums - Jazz Kit', 42, 3],
    ],
    'Analog Rim': [['Drums - Analog DM 08', 37, 0], ['Drums - Analog DM 08', 28, 1]],
    'Drum Machine': [['Drums - Analog DM 09', 38, 0], ['Drums - Analog DM 09', 37, 1]],
    'Hand Percussion': [
      ['Percussion - Bongos', 64, 0], ['Percussion - Congas', 60, 1],
      ['Percussion - Egg Shaker', 62, 2], ['Percussion - Egg Shaker', 64, 2], ['Drums - 80s Kit', 42, 3],
    ],
    'Bright Triangle': [['Percussion - Egg Shaker', 64, 2], ['Drums - 80s Kit', 42, 3]],
    'Soft Ticks': [
      ['Percussion - Egg Shaker', 64, 0], ['Percussion - Egg Shaker', 60, 1],
      ['Percussion - Egg Shaker', 62, 2], ['Percussion - Egg Shaker', 64, 2], ['Drums - 80s Kit', 42, 3],
    ],
  };

  function matchesSound(part, { sound, note }) {
    return part.preset.display.value === sound &&
      part.low.real.value === note && part.high.real.value === note;
  }

  function selectedSound(part, index) {
    return voiceOptions[index].find(choice => matchesSound(part, choice));
  }

  function matchesPalette(parts, name, allowLegacy = false) {
    return palettes[name].every(([sound, , note], index) => {
      const part = parts[index];
      return matchesSound(part, { sound, note }) ||
        (allowLegacy && legacyPalettes[name]?.some(([legacySound, legacyNote, role]) =>
          role === index && matchesSound(part, { sound: legacySound, note: legacyNote })));
    });
  }

  function makePattern(timeline, signatures, range, pitches, quarter = Luna.QUARTER_NOTE) {
    const { start, stop } = range;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(stop) || stop <= start) {
      throw new Error('The click range needs a valid start and end.');
    }

    const notes = [];
    const meters = [...signatures].sort((a, b) => a.tick - b.tick);
    let meterIndex = 0;
    for (let bar = timeline.barBeat(start).bar; ; bar++) {
      const downbeat = timeline.tickAt({ bar });
      const nextBar = timeline.tickAt({ bar: bar + 1 });
      if (downbeat >= stop) break;
      if (!Number.isSafeInteger(downbeat) || !Number.isSafeInteger(nextBar) || nextBar <= downbeat) {
        throw new Error('LUNA did not return a usable bar grid.');
      }

      while (meters[meterIndex + 1]?.tick <= downbeat) meterIndex++;
      const denominator = meters[meterIndex]?.denominator || 4;
      const barStop = Math.min(nextBar, stop);
      const steps = [quarter * 4 / denominator, quarter / 2, quarter / 4];
      const hits = new Map();
      for (const [index, step] of steps.entries()) {
        for (let offset = 0; downbeat + offset < barStop; offset += step) {
          const tick = downbeat + Math.round(offset);
          if (tick >= start && tick < barStop && !hits.has(tick)) {
            hits.set(tick, offset === 0 ? 0 : index + 1);
          }
        }
      }
      for (const [startTick, role] of [...hits].sort(([a], [b]) => a - b)) {
        const stopTick = Math.min(barStop, startTick + Math.round(quarter / 24));
        for (const pitch of [].concat(pitches[role])) {
          notes.push({ pitch, velocity: 100, startTick, stopTick });
        }
      }
    }
    return notes;
  }

  async function arrangedRange(session) {
    await session.playlists.load();
    const lanes = session.tracks.items.filter(track =>
      track.comments.value !== marker && track.comments.value !== 'Managed by com.rmcg.subdivision-click' &&
      !['click', 'count_in'].includes(track.trackType.value))
      .map(track => session.playlistFor(track)).filter(Boolean);
    await Promise.all(lanes.map(lane => lane.clips.load()));
    const start = 0;
    let stop = start;
    for (const lane of lanes) {
      for (const clip of lane.clips.items) {
        if (Number.isSafeInteger(clip.stop.value)) stop = Math.max(stop, clip.stop.value);
      }
    }
    return { start, stop, lanes };
  }

  async function readParts(track) {
    await track.effects.load();
    const shape = track.effects.byId('instrument');
    if (shape?.pluginId.value !== shapeId || !shape.loaded.value) {
      throw new Error('Load Shape on the managed Shape Click track.');
    }
    if (track.effects.byId('midi_0')?.pluginId.value) {
      throw new Error('Clear MIDI FX from the Shape Click track so it can play the written pattern.');
    }
    await shape.controls.load();
    const controls = new Map(shape.params.map(control => [control.id, control]));
    const parts = roles.map((name, index) => {
      const prefix = `p${index + 1}_`;
      const get = key => {
        const control = controls.get(prefix + key);
        if (!control) throw new Error(`Shape does not expose ${prefix + key}.`);
        return control;
      };
      return { name, preset: get('preset'), volume: get('volume'), mute: get('mute'),
        low: get('low_key'), high: get('high_key'), semi: get('semi'), octave: get('octave'),
        fx1: get('fx_1'), fx2: get('fx_2') };
    });
    await Promise.all(parts.flatMap(part => Object.values(part).filter(value => value?.load)
      .map(control => control.load())));
    return parts;
  }

  function paletteSounds(parts, name) {
    return palettes[name].map(([sound, level, note], index) => ({ part: parts[index], sound, level, note }));
  }

  function withCurrentLevel(part, choice) {
    return { ...choice, part, level: part.volume.real.value };
  }

  async function applySounds(session, choices, title) {
    for (const { part, sound } of choices) {
      if (!part.preset.displayValues.value?.includes(sound)) throw new Error(`Shape sound is unavailable: ${sound}.`);
    }
    await session.transaction(title, async () => {
      for (const { part, sound, note, level } of choices) {
        if (part.preset.display.value !== sound) await part.preset.value.set(factoryPrograms[sound]);
        // Expand the split before moving the other endpoint across it.
        if (part.high.real.value < note) await part.high.value.set(note);
        await part.low.value.set(note);
        await part.high.value.set(note);
        await part.octave.value.set(0);
        await part.semi.value.set(0);
        if (Number.isFinite(level)) await part.volume.real.set(level);
        await part.fx1.normalized.set(0);
        await part.fx2.normalized.set(0);
      }
    });
    const pending = choices.filter(choice => !matchesSound(choice.part, choice));
    if (pending.length) {
      await Promise.all(pending.flatMap(({ part }) => [part.preset, part.low, part.high].map(control => control.reload())));
    }
    if (choices.some(choice => !matchesSound(choice.part, choice))) {
      throw new Error('Shape did not retain the selected sound and trigger note.');
    }
  }

  async function choosePalette(session, parts, name) {
    if (!Object.hasOwn(palettes, name)) throw new Error('Choose a Shape sound palette.');
    await applySounds(session, paletteSounds(parts, name), 'Set Shape click sounds');
  }

  async function prepareTrack(luna, session, palette) {
    const tracks = session.tracks.items.filter(item => item.comments.value === marker);
    if (tracks.length > 1) throw new Error('Keep one managed Shape Click track per session.');
    if (tracks.length) {
      const track = tracks[0];
      await track.loadStrip();
      return { track, parts: await readParts(track) };
    }
    const preset = (await luna.presets.query({ pluginId: shapeId, search: '80s Kit', limit: 15 }))
      .find(item => item.name === '80s Kit');
    if (!preset) throw new Error('Shape’s 80s Kit factory preset is unavailable.');
    const [track] = await session.newTrack({ name: 'Shape Click', trackType: 'instrument', stemFormat: 'stereo' });
    try {
      await track.loadStrip();
      await track.mute.real.set(true);
      await track.effects.load();
      await track.effects.byId('instrument').setPlugin(shapeId, { presetName: preset.name, presetUid: preset.uid });
      const parts = await readParts(track);
      await choosePalette(session, parts, palette);
      await track.color.set(0xffd3d3d3);
      await track.comments.set(marker);
      return { track, parts };
    } catch (error) {
      try { await track.delete(); }
      catch { throw new Error('Remove the incomplete Shape Click track.', { cause: error }); }
      throw error;
    }
  }

  async function appendPatternNotes(clip, notes, start, offset = 0) {
    for (let index = offset; index < notes.length; index += 2048) {
      await clip.addNotes(notes.slice(index, index + 2048).map(note => ({
        pitch: note.pitch, velocity: note.velocity,
        tick: note.startTick - start, lengthTicks: note.stopTick - note.startTick,
      })));
    }
  }

  async function writePattern(session, track, oldClip, range) {
    const { musical } = session;
    const signatures = musical.timeSignatures.items.map(item =>
      ({ tick: item.tick.value, denominator: item.denominator.value }));
    const notes = makePattern(musical.timeline, signatures, range, triggerKeys);
    if (!notes.length) return undefined;
    const lane = session.playlistFor(track);
    if (!lane) throw new Error('LUNA did not expose the Shape Click playlist.');
    await lane.clips.load();
    if (lane.clips.items.some(item => item.id !== oldClip?.id)) {
      throw new Error('The Shape Click track has another clip. Choose its generated track version first.');
    }

    let clip = oldClip;
    if (clip && clip.start.value !== range.start) {
      // A pre-0.3 clip could have started at the old manually selected bar.
      await clip.delete();
      clip = undefined;
    }

    let seedCount = 0;
    if (!clip) {
      seedCount = Math.min(notes.length, 4096);
      const result = await lane.createNotes(notes.slice(0, seedCount));
      clip = result.clip;
      try {
        if (result.notes.length !== seedCount) throw new Error('LUNA did not write the initial click notes.');
        await clip.name.set(patternName);
      } catch (error) {
        await clip.delete();
        throw error;
      }
    }
    try {
      await clip.midi.ready();
      if (!seedCount) await clip.midi.refresh();
      await session.transaction('Update Shape click pattern', async () => {
        if (!seedCount && clip.midi.notes.items.length) await clip.midi.deleteNotes(clip.midi.notes.items);
        if (clip.start.value !== range.start || clip.stop.value !== range.stop) {
          await clip.trim(range.start, range.stop);
        }
        await appendPatternNotes(clip, notes, range.start, seedCount);
      });
      await clip.reload();
      if (clip.start.value !== range.start || clip.stop.value !== range.stop) {
        throw new Error('LUNA did not trim the click to the mixdown range.');
      }
      return clip;
    } catch (error) {
      if (seedCount && !clip.disposed) await clip.delete();
      throw error;
    }
  }

  async function connect(luna, session, onChange, onError) {
    await session.ready();
    const click = session.tracks.items.find(item => item.trackType.value === 'click');
    if (!click) throw new Error('LUNA’s click switch is unavailable.');
    await click.loadStrip();
    const store = session.storage.context('com.rmcg.subdivision-click');
    await store.load();
    const saved = store.value('shape_click', 'stock');
    const signature = store.value('shape_click', 'pattern');
    const mixSettings = store.value('shape_click', 'mix_settings');
    const flags = flagNames.map(name => session.property(name));
    const transport = session.transport;
    let setup;
    let clip;
    let basePalette = defaultPalette;
    let mode = 'luna';
    let rate = '1/16';
    let mutedRoles = roles.map(() => false);
    let range;
    let patternRange;
    let closed = false;
    let queue = Promise.resolve();
    let unsubParts = [];
    let unsubClip;
    let playRefresh;
    let playbackDirty = false;
    let rangeTimer;
    let extendingPreview = false;
    const playlistPath = session.path + '/playlists/';
    const tracksPath = session.path + '/tracks/';

    function serialize(work) {
      const run = queue.then(work);
      queue = run.catch(() => {});
      return run;
    }

    function stopped() {
      if (transport.playing.value || transport.countingIn.value) {
        throw new Error('Stop playback once to prepare the Shape click track.');
      }
    }

    function signatureForRange(span = patternRange) {
      const meter = session.musical.timeSignatures.items.map(item =>
        [item.tick.value, item.denominator.value, item.numerator.value]);
      return JSON.stringify([
        'shared-keys-v2', triggerKeys, span.start, span.stop, session.musical.timeline.tickAt({ bar: 1 }), meter,
      ]);
    }

    function patternCurrent() {
      return patternRange && clip && !clip.disposed && clip.playlistUid === setup?.track.playlistUid.value &&
        clip.start.value === patternRange.start && clip.stop.value === patternRange.stop &&
        signature.value === signatureForRange();
    }

    const hasMusic = () => Boolean(range && range.stop > range.start);
    const usingShape = () => mode !== 'luna' && Boolean(patternCurrent());
    const playTick = () => transport.playing.value ? transport.tick : transport.playStart.value ?? 0;

    function previewRange() {
      const timeline = session.musical.timeline;
      const bar = timeline.barBeat(playTick()).bar;
      const startBar = Math.max(1, 1 + Math.floor((bar - 1) / previewBars) * previewBars);
      return { start: timeline.tickAt({ bar: startBar }), stop: timeline.tickAt({ bar: startBar + previewBars }) };
    }
    const nativePreferences = () => saved.value ?? flags.map(flag => flag.value);
    const record = () => transport.recordEnabled.value || transport.punchedIn.value;

    function state() {
      const shapeActive = usingShape();
      const parts = setup?.parts;
      const sounds = parts ? parts.map((part, index) => selectedSound(part, index)?.id) :
        palettes[basePalette].map(([sound, , note]) => soundId(sound, note));
      const palette = parts ? Object.keys(palettes).find(name => matchesPalette(parts, name)) ?? 'custom' : basePalette;
      return {
        mode, rate, palette, basePalette, sounds, parts, mutedRoles,
        nativeMuted: click.mute.real.value, playing: transport.playing.value,
        countingIn: transport.countingIn.value, record: record(),
        clickForTransport: nativePreferences()[record() ? 1 : 0] === true,
        usingShape: shapeActive, hasMusic: hasMusic(),
        shapeMuted: setup?.track.mute.real.value,
        pastArrangement: hasMusic() && shapeActive && playTick() >= range.stop,
      };
    }

    async function muteShape() {
      if (setup && !setup.track.disposed && setup.track.mute.real.value !== true) {
        await setup.track.mute.real.set(true);
      }
    }

    async function restoreStock() {
      const original = saved.value;
      if (!Array.isArray(original)) return;
      await session.transaction('Restore LUNA click sounds', async () => {
        for (const [index, flag] of flags.entries()) {
          if (flag.value === false && original[index] === true) await flag.set(true);
        }
        await saved.set(null);
      });
    }

    async function useShape() {
      if (Array.isArray(saved.value)) return;
      const original = flags.map(flag => flag.value);
      if (!original.every(flag => typeof flag === 'boolean')) throw new Error('LUNA’s click preferences are unavailable.');
      await store.add('shape_click', 'stock', null);
      await session.transaction('Use Shape click sounds', async () => {
        await saved.set(original);
        for (const flag of flags) if (flag.value) await flag.set(false);
      });
    }

    async function followClick() {
      if (!usingShape() || session.disposed) return;
      const muted = click.mute.real.value !== false || nativePreferences()[record() ? 1 : 0] !== true;
      if (setup.track.mute.real.value !== muted) await setup.track.mute.real.set(muted);
    }

    async function applyPartMutes() {
      if (!setup || setup.track.disposed) return;
      for (const [index, part] of setup.parts.entries()) {
        const muted = mutedRoles[index] || (mode === 'hybrid' && index < 2) ||
          (index === 3 && rate === '1/8');
        if (part.mute.real.value !== muted) await part.mute.real.set(muted);
      }
    }

    async function saveMixSettings() {
      if (mixSettings.value == null) await store.add('shape_click', 'mix_settings', null);
      await mixSettings.set({ rate, mutedRoles });
    }

    function refreshPlayback() {
      if (closed) return;
      playbackDirty = true;
      if (playRefresh) return;
      playRefresh = serialize(async () => {
        while (playbackDirty && !closed) {
          playbackDirty = false;
          await click.mute.reload({ children: false, commands: false });
          await followClick();
          onChange();
        }
      }).catch(onError).finally(() => {
        playRefresh = undefined;
        if (playbackDirty && !closed) refreshPlayback();
      });
    }

    function bindParts({ parts, track }) {
      unsubParts.forEach(unsubscribe => unsubscribe());
      unsubParts = parts.flatMap(part => [part.volume.display, part.mute.display, part.preset.display, part.low.real, part.high.real]
        .map(prop => prop.onChange(onChange)));
      unsubParts.push(track.mute.real.onChange(onChange));
      unsubParts.push(track.playlistUid.onChange(scheduleRange), track.onDispose(scheduleRange));
    }

    function bindClip(next) {
      if (clip === next) return;
      unsubClip?.();
      clip = next;
      unsubClip = next?.onDispose(scheduleRange);
    }

    async function loadActiveClip() {
      const lane = setup && session.playlistFor(setup.track);
      if (!lane) { bindClip(undefined); return; }
      await lane.clips.load();
      bindClip(lane.clips.items.find(item => item.name.value === patternName));
    }

    async function loadTrack() {
      const track = session.tracks.items.find(item => item.comments.value === marker);
      if (!track) return;
      await track.loadStrip();
      setup = { track, parts: await readParts(track) };
      bindParts(setup);
      basePalette = Object.keys(palettes).find(name => matchesPalette(setup.parts, name, true)) ?? defaultPalette;
      if (!Array.isArray(mixSettings.value?.mutedRoles)) {
        mutedRoles = setup.parts.map(part => part.mute.display.value === 'On');
      }
      await loadActiveClip();
    }

    async function shortenInactivePattern() {
      if (!range || !clip || clip.disposed || clip.stop.value <= range.stop) return;
      if (clip.start.value >= range.stop) {
        await clip.delete();
        bindClip(undefined);
      } else {
        await clip.trim(clip.start.value, range.stop);
        await clip.reload();
        if (clip.stop.value > range.stop) throw new Error('LUNA left the inactive click beyond the session end.');
      }
    }

    async function syncSource() {
      if (!usingShape()) {
        await muteShape();
        await restoreStock();
      } else {
        if (mode === 'shape') await useShape();
        else await restoreStock();
        await applyPartMutes();
        await followClick();
      }
      onChange();
    }

    async function updateRange() {
      if (closed || session.disposed || transport.playing.value || transport.countingIn.value) return;
      range = await arrangedRange(session);
      if (closed || session.disposed || transport.playing.value || transport.countingIn.value) return;
      if (setup?.track.disposed) {
        setup = undefined;
        bindClip(undefined);
      }
      if (!clip || clip.disposed || clip.playlistUid !== setup?.track.playlistUid.value) await loadActiveClip();
      if (mode === 'luna') {
        await syncSource();
        await shortenInactivePattern();
        return;
      }
      if (hasMusic()) patternRange = range;
      else if (!patternRange || !clip || playTick() < patternRange.start || playTick() >= patternRange.stop ||
          !patternRange.preview) patternRange = { ...previewRange(), preview: true };
      if (!setup) {
        setup = await prepareTrack(luna, session, basePalette);
        bindParts(setup);
      }
      const repairs = paletteSounds(setup.parts, basePalette)
        .filter(({ part }, index) => !selectedSound(part, index))
        .map(choice => withCurrentLevel(choice.part, choice));
      if (repairs.length) await applySounds(session, repairs, 'Restore Shape click key splits');
      if (!patternCurrent()) {
        await muteShape();
        bindClip(await writePattern(session, setup.track, clip, patternRange));
        if (signature.value == null) await store.add('shape_click', 'pattern', null);
        await signature.set(signatureForRange());
      }
      await syncSource();
    }

    async function recover(error) {
      mode = 'luna';
      if (!session.disposed) {
        try { await muteShape(); }
        finally { await restoreStock(); }
      }
      onChange();
      throw error;
    }

    function scheduleRange() {
      if (closed || session.disposed || transport.playing.value || transport.countingIn.value) return;
      clearTimeout(rangeTimer);
      rangeTimer = setTimeout(() => {
        void serialize(async () => {
          try { await updateRange(); }
          catch (error) { await recover(error); }
        }).catch(onError);
      }, 100);
    }

    function keepPreviewPlaying() {
      if (mode === 'luna' || hasMusic() || !patternRange || !clip || !transport.playing.value ||
          transport.countingIn.value || extendingPreview) return;
      const { timeline } = session.musical;
      const bar = timeline.barBeat(playTick()).bar;
      const endBar = timeline.barBeat(patternRange.stop).bar;
      if (bar < endBar - 4 || bar >= endBar + 1) return;
      extendingPreview = true;
      void serialize(async () => {
        if (closed || hasMusic() || !usingShape() || !transport.playing.value) return;
        const previousEnd = patternRange.stop;
        const stop = timeline.tickAt({ bar: endBar + previewBars });
        const signatures = session.musical.timeSignatures.items.map(item =>
          ({ tick: item.tick.value, denominator: item.denominator.value }));
        const notes = makePattern(timeline, signatures, { start: previousEnd, stop }, triggerKeys);
        await session.transaction('Extend practice click', async () => {
          await clip.trim(patternRange.start, stop);
          await appendPatternNotes(clip, notes, patternRange.start);
        });
        await clip.reload();
        if (clip.stop.value !== stop) throw new Error('LUNA did not extend the practice click.');
        patternRange = { ...patternRange, stop };
        await signature.set(signatureForRange());
        await followClick();
      }).catch(onError).finally(() => { extendingPreview = false; });
    }

    const ready = serialize(async () => {
      if (mixSettings.value?.rate === '1/8') rate = '1/8';
      if (Array.isArray(mixSettings.value?.mutedRoles) && mixSettings.value.mutedRoles.length === roles.length) {
        mutedRoles = mixSettings.value.mutedRoles.map(Boolean);
      }
      try { await loadTrack(); }
      finally {
        try { await muteShape(); }
        finally { await restoreStock(); }
      }
      await updateRange();
      onChange();
    });

    const playbackPaths = new Set([...flagNames, 'record_enabled', 'punched_in']
      .map(name => session.path + '/' + name));
    const subscriptions = [
      luna.raw.subscribe(session.path, event => {
        const path = event.path;
        if (path.startsWith(click.mute.path + '/') || path === click.mute.path || playbackPaths.has(path)) {
          refreshPlayback();
        }
        if (path.startsWith(playlistPath)) {
          const uid = path.slice(playlistPath.length).split('/')[0];
          if (range?.lanes.some(lane => lane.id === uid)) scheduleRange();
        } else if (path.startsWith(tracksPath) && path.endsWith('/playlist_uid')) {
          scheduleRange();
        }
      }, { recursive: true }),
      click.mute.real.onChange(refreshPlayback),
      transport.playStart.onChange(() => {
        if (!hasMusic() && mode !== 'luna' && (!patternRange ||
            playTick() < patternRange.start || playTick() >= patternRange.stop)) scheduleRange();
        onChange();
      }),
      transport.countingIn.onChange(onChange),
      transport.location.onChange(keepPreviewPlaying),
      transport.playing.onChange(() => { scheduleRange(); onChange(); }),
      session.tracks.onChange(scheduleRange),
      session.playlists.onChange(scheduleRange),
      session.musical.timeline.onChange(scheduleRange),
    ];

    return {
      ready, state, refreshPlayback,
      selectMixdownRange: () => serialize(async () => {
        stopped();
        const { start, stop } = await arrangedRange(session);
        if (stop <= start) throw new Error('Add a session clip to select a mixdown range.');
        await session.context.select({ startTick: start, stopTick: stop });
      }),
      setClick: active => serialize(async () => {
        if (closed) return;
        if (active && nativePreferences()[record() ? 1 : 0] === false) {
          if (Array.isArray(saved.value)) {
            const prefs = [...saved.value];
            prefs[record() ? 1 : 0] = true;
            await saved.set(prefs);
          } else await flags[record() ? 1 : 0].set(true);
        }
        await click.mute.real.set(!active);
        await followClick();
        onChange();
      }),
      setRate: next => serialize(async () => {
        if (closed || next === rate) return;
        if (next !== '1/8' && next !== '1/16') throw new Error('Choose 1/8 or 1/16.');
        rate = next;
        await applyPartMutes();
        await saveMixSettings();
        onChange();
      }),
      setRoleMuted: (index, muted) => serialize(async () => {
        if (closed || !roles[index]) return;
        mutedRoles = mutedRoles.map((old, part) => part === index ? muted : old);
        await applyPartMutes();
        await saveMixSettings();
        onChange();
      }),
      setPalette: name => serialize(async () => {
        if (closed) return;
        if (!Object.hasOwn(palettes, name)) throw new Error('Choose a Shape sound palette.');
        if (setup && !setup.track.disposed) {
          const fallback = paletteSounds(setup.parts, basePalette);
          const previous = setup.parts.map((part, index) =>
            withCurrentLevel(part, selectedSound(part, index) ?? fallback[index]));
          try {
            await choosePalette(session, setup.parts, name);
            await applyPartMutes();
          } catch (error) {
            try { await applySounds(session, previous, 'Restore Shape click sounds'); await applyPartMutes(); }
            catch { await recover(error); }
            throw error;
          }
        }
        basePalette = name;
        onChange();
      }),
      setVoiceSound: (index, id) => serialize(async () => {
        if (closed) return;
        const part = setup?.parts[index];
        const choice = voiceOptions[index]?.find(option => option.id === id);
        if (!part || setup.track.disposed || !choice) throw new Error('Choose a mapped sound for this click.');
        if (matchesSound(part, choice)) return;
        const previous = selectedSound(part, index) ?? paletteSounds(setup.parts, basePalette)[index];
        const before = withCurrentLevel(part, previous);
        try {
          await applySounds(session, [withCurrentLevel(part, choice)], `Set ${roles[index]} click sound`);
          await applyPartMutes();
        } catch (error) {
          try { await applySounds(session, [before], 'Restore Shape click sound'); await applyPartMutes(); }
          catch { await recover(error); }
          throw error;
        }
        onChange();
      }),
      setMode: next => serialize(async () => {
        if (closed || next === mode) return;
        if (!modes.includes(next)) throw new Error('Choose a click source.');
        const rolling = transport.playing.value || transport.countingIn.value;
        mode = next;
        try {
          if (rolling) await syncSource();
          else await updateRange();
        } catch (error) { await recover(error); }
      }),
      async close() {
        closed = true;
        clearTimeout(rangeTimer);
        subscriptions.forEach(unsubscribe => unsubscribe());
        unsubParts.forEach(unsubscribe => unsubscribe());
        unsubClip?.();
        if (!session.disposed) await serialize(async () => {
          try {
            await muteShape();
            if (!hasMusic()) await shortenInactivePattern();
          } finally { await restoreStock(); }
        });
      },
    };
  }

  return { connect, makePattern, arrangedRange, palettes, roles, voiceOptions, triggerKeys, choosePalette, readParts };
})();
globalThis.ShapeClick = ShapeClick;
