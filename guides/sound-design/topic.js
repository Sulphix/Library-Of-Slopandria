// Lessons share a two-second source and a measured display. The source keys
// below resolve to direct readings beside each group and in exported skills.
(() => {
  'use strict';
  const s=window.synth;
  window.atlas({
    title:'Sound design & synthesis',
    description:'Build a sound from scratch and see how it changes. Listen starts a two-second example. Move Inspect to see the wave and spectrum at the same instant.',
    scope:'All sounds are generated locally from equations and seeded events. These mono studies run at 24 kHz. Values demonstrate a mechanism and need adapting for a real project. No recordings or measurements of an actual environment are used. Playback starts only when requested.',
    chapters:[],paint:s.paint,setup:s.mount
  });
  const g=window.guide;
  const manual='https://www.ableton.com/en/live-manual/12/live-instrument-reference/';
  const digital='https://www.dsprelated.com/freebooks/';
  const body='https://www.phys.unsw.edu.au/jw/';
  const floss='https://flossmanual.csound.com/sound-synthesis/';
  const r={
    wave:['Georgia Tech · Fourier series and wave synthesis','https://dspfirst.gatech.edu/chapters/03spect/overview.html'],
    series:['Allen Downey · Which harmonics shape a wave?','https://www.dsprelated.com/showarticle/1419.php'],
    hearing:['UNSW · Pitch and the missing fundamental',body+'musFAQ.html'],
    overtones:['UNSW · Harmonics and resonances',body+'harmonics.html'],
    timbre:['UC Irvine · Timbre, partials and attack','https://music.arts.uci.edu/dobrian/digitalaudio.htm'],
    phase:['Lauer et al. · Schroeder phase and waveform discrimination','https://pmc.ncbi.nlm.nih.gov/articles/PMC2774415/'],
    crest:['Frontiers · Schroeder phase formula in section 2.2.3','https://www.frontiersin.org/journals/computational-neuroscience/articles/10.3389/fncom.2016.00057/full'],
    beats:['UC Irvine · Beating and oscillator interaction','https://music.arts.uci.edu/dobrian/w18/music215A/examples/'],
    pwm:['Ableton · Modulating pulse width','https://learningsynths.ableton.com/oscillators/modulating-pulse-width'],
    sync:['VCV · VCO hard and soft sync','https://vcvrack.com/Free'],
    reset:['Csound · Phase resets','https://csound.com/docs/manual/syncphasor.html'],
    tables:['McGill · Wavetable interpolation','https://caml.music.mcgill.ca/~gary/307/week3/node9.html'],
    linear:['Julius O. Smith · Linear interpolation',digital+'pasp/Linear_Interpolation_Resampling.html'],
    scan:['Ableton · Moving between oscillator tables',manual+'#wavetable'],
    power:['MathWorks · Noise color and power density','https://www.mathworks.com/help/dsp/ref/dsp.colorednoise-system-object.html'],
    pink:['Csound · Pink noise per octave','https://csound.com/docs/manual/pinker.html'],
    contours:['Ableton · Synth envelopes and glide',manual+'#analog'],
    curve:['Csound FLOSS · Envelope shapes','https://flossmanual.csound.com/sound-modification/envelopes'],
    pitch:['Csound FLOSS · Pitch and frequency','https://flossmanual.csound.com/basics/pitch-and-frequency'],
    modulation:['UC Irvine · Vibrato and tremolo','https://music.arts.uci.edu/dobrian/maxcookbook/node/110'],
    keys:['Apple · Key tracking and filter controls','https://support.apple.com/guide/logicpro/filter-parameters-lgsifad10646/mac'],
    poly:['Csound · Chebyshev shaping functions','https://csound.com/docs/manual/GEN13.html'],
    clock:['Electro-Harmonix · Pitch-tracked sample clock','https://www.ehx.com/products/mainframe/'],
    eq:['W3C · Biquad filter equations','https://www.w3.org/TR/audio-eq-cookbook/'],
    filter:['Csound FLOSS · Subtractive synthesis',floss+'subtractive-synthesis'],
    osc:['Ableton · Operator routing and modulation',manual+'#operator'],
    sidebands:['RingBuffer · AM and ring modulation spectra','https://www.ringbuffer.org/sound_synthesis_introduction/Modulation/am-ringmodulation-formula-spectrum/'],
    ring:['Csound FLOSS · Amplitude and ring modulation',floss+'amplitude-and-ring-modulation'],
    fm:['John Chowning · Sound spectra through FM (PDF)','https://web.uvic.ca/~aschloss/course_mat/MU307/MUS307_MATERIALS/Chowning_FM.pdf#page=2'],
    ratio:['Barry Truax · FM ratios and index','https://www.sfu.ca/~truax/fmtut.html'],
    shape:['Csound FLOSS · Waveshaping',floss+'waveshaping'],
    fold:['RingBuffer · Wavefolding','https://ringbuffer.org/sound_synthesis_introduction/Distortion/wavefolding/'],
    quant:['AES · Time-domain behavior of dithered quantizers','https://aes.org/publications/elibrary/elibrary-page/?id=6716'],
    noise:['All About Circuits · Dither distributions and quantization','https://www.allaboutcircuits.com/technical-articles/reducing-quantization-distortion-via-subtractive-and-non-subtractive-dithering/'],
    reduce:['Ableton · Sample rate and bit reduction','https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#redux'],
    sample:['Ableton · Sampler playback and loop crossfades',manual+'#sampler'],
    grains:['Csound FLOSS · Grain scheduling',floss+'granular-synthesis'],
    cloud:['McGill · Asynchronous grains','https://caml.music.mcgill.ca/~gary/307/week3/node15.html'],
    grainhead:['Csound FLOSS · Granular processing of samples','https://flossmanual.csound.com/sound-modification/granular-synthesis'],
    illusion:['Audio Engineering Society · Shepard tones and glissandi','https://aes.org/publications/elibrary-page/?id=22391'],
    risset:['CRI · Risset glissando in game audio','https://blog.criware.com/index.php/2023/06/12/shepard-risset-glissando/'],
    pluck:['Penn State · Plucking a fixed string','https://www.acs.psu.edu/drussell/Demos/Pluck-Fourier/Pluck-Fourier.html'],
    delay:['Julius O. Smith · Karplus–Strong synthesis',digital+'pasp/Karplus_Strong_Algorithm.html'],
    tuning:['Julius O. Smith · Damping and tuning loops',digital+'pasp/Electric_Guitars.html'],
    circles:['Penn State · Circular membrane modes','https://www.acs.psu.edu/drussell/Demos/MembraneCircle/Circle.html'],
    rectangles:['Penn State · Rectangular membranes','https://www.acs.psu.edu/drussell/Demos/rect-membrane/rect-mem.html'],
    ratios:['Csound · Modal frequency ratios','https://csound.com/docs/manual/MiscModalFreq.html'],
    modes:['Julius O. Smith · Modal synthesis',digital+'pasp/Modal_Expansion.html'],
    pipes:['UNSW · Tubes and odd resonances',body+'brassacoustics.html'],
    spectrum:['UNSW · Sound spectra',body+'sound.spectrum.html'],
    helmholtz:['UNSW · Helmholtz resonance',body+'Helmholtz.html'],
    vocal:['UNSW · Source and filter in the voice (PDF)',body+'reprints/Source-Filter.pdf'],
    formants:['Csound · Formant frequency tables','https://csound.com/docs/manual/MiscFormants.html'],
    layers:['A Sound Effect · Studio interview on event layers','https://www.asoundeffect.com/half-life-alyx-vr-sound/'],
    cue:['Epic · Sound cue nodes','https://dev.epicgames.com/documentation/unreal-engine/sound-cue-reference-for-unreal-engine?lang=en-US'],
    contact:['DAFx · Scraping and rolling contact (PDF)','https://dafx.de/paper-archive/2021/proceedings/papers/DAFx20in21_paper_33.pdf'],
    objects:['SMC · Modal textures and contact sounds (PDF)','https://vbn.aau.dk/ws/portalfiles/portal/329163905/smc_2019_073.pdf'],
    feet:['Andy Farnell · Procedural footsteps (PDF)','https://artengine.ca/~catalogue-pd/PDCON-2007-FARNELL.pdf#page=4'],
    feet2:['Turchet et al. · Synthesizing footsteps (PDF)','https://www.dafx.de/paper-archive/2010/DAFx10/TurchetSerafinDimitrovNordahl_DAFx10_P50.pdf#page=4'],
    nature:['DAFx · Models of fire, rain, water and wind (PDF)','https://www.dafx.de/paper-archive/2018/papers/DAFx2018_paper_34.pdf#page=2'],
    rain:['DAFx · Real-time rain simulation','https://www.dafx.de/paper-archive/details/eRUDT2B3rmJZ6w0yVL-fyw'],
    objects2:['Andy Farnell · Designing Sound','https://mitpress.mit.edu/9780262014410/designing-sound/'],
    rpm:['Applied Sciences · Ignition frequency and engine orders','https://www.mdpi.com/2076-3417/13/1/147'],
    drive:['Wreckfest · Engine loops and load (PDF)','https://www.audiokinetic.com/media/blog/LoopBasedCarEngineDesign/vehicle_audio_modding_guide_for_wreckfest-Wwise2019_2_9.pdf#page=12'],
    choose:['Unity · Random and shuffle playback','https://learn.unity.com/tutorial/the-basics-of-the-audio-random-container'],
    pool:['Unity · Avoiding repeated clips','https://docs.unity3d.com/6000.0/Documentation/Manual/AudioRandomContainer-UI.html'],
    voices:['Epic · Sound concurrency resolution rules','https://dev.epicgames.com/documentation/en-us/unreal-engine/sound-concurrency-reference-guide'],
    earcons:['University of Glasgow · Earcon design studies','https://www.dcs.gla.ac.uk/~stephen/earcon_guidelines.shtml'],
    cues:['Xbox · Additional channels for game cues','https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103'],
    control:['Audiokinetic · Game parameters and sound controls (PDF)','https://www.audiokinetic.com/download/documents/Wwise_Fundamental_Approach_en.pdf#page=42'],
    percussion:['McGill · Synthesizing bass drum, snare and claps','https://cim.mcgill.ca/~clark/nordmodularbook/nm_percussion.html'],
    hat:['Sound On Sound · Making metallic percussion with oscillators','https://www.soundonsound.com/techniques/synthesizing-bells'],
    choke:['Ableton · Drum Rack choke groups','https://www.ableton.com/en/manual/instrument-drum-and-effect-racks/#drum-racks'],
    chipnoise:['NESdev · Noise channel timing','https://www.nesdev.org/wiki/APU_Noise'],
    chip:['NESdev · Pulse and noise controls','https://www.nesdev.org/wiki/APU_basics'],
    macro:['Furnace · Tracker instrument macros (PDF)','https://tildearrow.org/furnace/doc/latest/manual.pdf#page=131'],
    priority:['Sequential · Prophet X key priority and retrigger modes (PDF)','https://sequential.com/wp-content/uploads/2021/02/Prophet-X-Users-Guide-1.3.pdf#page=45'],
    mono:['Apple · Mono and retrigger envelopes','https://support.apple.com/en-gb/guide/logicpro/lgsia125300/10.7/mac/11.0'],
    retrigger:['Nysthi tutorial · Restart level choices (PDF)','https://community.vcvrack.com/uploads/short-url/2SzfznZxWIMwlLFkArBROlxCaiq.pdf#page=4'],
    vocational:['Apple · How the analysis and synthesis banks work','https://support.apple.com/en-gu/guide/logicpro/lgsifc369f38/mac'],
    vocoder:['Ableton · Vocoder carriers and filtering','https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#vocoder'],
    event:['FMOD · Loops, sustain points and stopping behavior','https://www.fmod.com/docs/2.04/studio/authoring-events.html'],
    instruments:['FMOD · Instrument timing and release','https://www.fmod.com/docs/2.04/studio/working-with-instruments.html'],
    map:['The Sonification Handbook · Parameter mapping (PDF)','https://sonification.de/handbook/download/TheSonificationHandbook-chapter13.pdf']
  };
  s.chapter=(bank,group,question,selector,controls,defaults,refs,heading,evidence,experiment,rows,options={})=>{
    if(!s.sources.has(bank))throw Error('Missing synthesis model '+bank);
    const topics=g.series({group,question,selector,controls,defaults,heading,evidence,experiment,
      links:refs.split(' ').map(key=>r[key]),...options,
      rows:rows.map(([id,title,why,limit,watch,request,verify,aliases])=>[id,title,why,limit,watch,request,aliases])});
    topics.forEach((topic,i)=>{
      topic.bank=bank;
      // Let the master skill quote this experiment’s real model on a code request.
      topic.run=s.sources.get(bank);
      topic.verify=rows[i][6];
    });
  };
  g.inactive=(item,v)=>{
    const mode=v[0];
    if(item.bank==='pulse'&&mode===0)return {3:'A fixed duty cycle has no modulation rate.'};
    if(item.bank==='envelope'&&mode===1)return {3:'Decay goes all the way to silence.',4:'This one-shot envelope ignores key up.'};
    if(item.bank==='envelope'&&mode===2)return {2:'There is no decay stage.',3:'The peak holds until key up.'};
    if(item.bank==='loop'&&mode!==1)return {3:'Overlap is used only for a crossfaded loop.'};
    if(item.bank==='vocal'&&mode===1)return {2:'The breath source has no pitched oscillator.'};
    if(item.bank==='impact'&&mode===0)return {3:'A single layer has no relative offset.'};
    if(item.bank==='kick'&&mode===0)return {3:'A fixed-pitch body has no falling pitch contour.'};
    if(item.bank==='snare'&&mode===0)return {3:'The snare wires are off.'};
    if(item.bank==='clap'&&mode===0)return {1:'A single burst has no spacing between bursts.'};
    if(item.bank==='vocoder'&&mode===1)return {3:'A noise carrier has no oscillator pitch.'};
    return {};
  };
})();
