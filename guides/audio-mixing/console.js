(() => {
  'use strict';
  const g=window.guide;
  const {R,N,D,pi,db,gain,dec,level,fs,clamp,samples,empty,generate,combine,scale,delay,stats,series,ramp,trace,bars,timePlot}=g.signal;

  function stage([path,drive,fader],{mix}){
    const pre=scale(mix,gain(drive)),trim=gain(fader);
    const out=generate(i=>{
      const v=pre[i];
      if(path===1)return clamp(v,-1,1)*trim;
      if(path===2)return clamp(v*trim,-1,1);
      return v*trim;
    });
    const high=stats(pre),post=stats(out);
    const clipped=path===1?high.clips:path===2?stats(scale(pre,trim)).clips:0;
    return {source:mix,result:out,label:clipped?clipped.toLocaleString('en-US')+' clipped samples':'No samples clipped',
      plot:bars('Peak at each point in the path',[
        ['Source',db(stats(mix).peak),'grey'],['After drive',db(high.peak),'rust'],
        ['After insert',db(path===1?Math.min(high.peak,1):high.peak),'gold'],['After output',db(post.peak),'teal']
      ],-30,24),
      readout:['Output peak '+fs(post.peak),post.peak>1?dec(db(post.peak))+' dB over full scale':dec(-db(post.peak))+' dB headroom']};
  }
  g.study({
    name:'stage',group:'Gain staging',question:'Why does the mix still crackle when I lower the fader?',selector:'Where clipping can happen',
    choices:['Floating path','Before fader','At output'],controls:[
      ['Input drive/0 24/ dB/Boost the original mix before the insert.',15],
      ['Channel fader/-24 0/ dB/Attenuate after the insert.',-12]],
    links:'staging auMix clip',heading:'Find the first overloaded stage',
    evidence:'In this digital model 0 dBFS corresponds to sample magnitude one. Floating-point samples can exceed it. An explicit hard clip loses the excess. The two clipping examples put that boundary on opposite sides of the fader. Playback is attenuated separately so the monitor does not hide the modeled difference.',
    experiment:'Set drive to +12 dB and fader to −12 dB. Compare the insert and output boundaries. Now raise the fader to zero and watch the count.',
    rows:[
      ['floating-headroom','Floating-point headroom','A floating bus can carry peaks above full scale. A later trim can recover those peaks if every stage stays linear.','A processor that clamps internally or an untrimmed fixed-point export can still clip.','Follow the orange bar past zero, then check the final green peak.','Keep the bus floating point and leave the mix balance unchanged. Add an output trim before export.','Apply equal and opposite gain changes. Subtract the source from the trimmed result and check that only rounding error remains.'],
      ['input-overload','Input overload','A hard boundary before the fader flattens peaks. Turning down the flattened signal keeps its damaged shape.','A red input meter alone cannot tell you whether the next processor actually clips.','Lower the fader and listen to the rough kick while the count stays fixed.','Reduce gain before the first clipping insert. Preserve the final monitoring level and the downstream routing.','Replay the loudest hit. Meter the insert input and compare its output shape at matched level before and after the change.'],
      ['output-clipping','Output clipping','A final ceiling clips only the peaks that still exceed it after the fader. Trimming before this point can save them.','Sample headroom alone does not guarantee room for reconstructed peaks.','Move the fader until the clipped count goes to zero.','Protect the fixed-point output with a final trim. Preserve the relative track levels.','Check the full render for both clipped samples and reconstructed peaks, then repeat after delivery conversion.']
    ],model:stage,pair:['input-overload','output-clipping','Before or after the fader?','Keep the two gains fixed and compare the peak after the insert.']
  });

  // Orthogonalize this short synthesized pair once for the known +3.01 dB example.
  function independent(key,bell){
    const s=stats([key,bell]);
    const rest=combine(bell,key,1,-s.corr*s.right/s.left);
    return scale(rest,s.left/stats(rest).rms);
  }
  function sums([mode,trim,match],{key,bell}){
    const a=scale(key,gain(trim)),b=mode===1?independent(key,bell):key;
    const second=scale(b,gain(trim+match)*(mode===2?-1:1)),out=combine(a,second);
    const p=stats(a),q=stats(out);
    return {source:a,result:out,label:'Two tracks · one bus',
      plot:bars('RMS of the bus inputs and their sum',[
        ['Track A',db(p.rms),'grey'],['Track B',db(stats(second).rms),'gold'],['A + B',db(q.rms),'teal']
      ],-60,6),readout:['Sum '+fs(q.rms)+' RMS',q.rms?dec(db(q.rms/p.rms))+' dB vs track A':'Complete null']};
  }
  g.study({
    name:'sum',group:'Adding tracks',question:'Why do two copies add six decibels or disappear?',selector:'Second track',
    controls:[['Shared trim/-12 12/ dB/Change both gains equally.',0],['B relative to A/-18 6/ dB/Zero gives equal RMS.',0]],
    links:'sum auMix phase',heading:'Amplitudes add before the meter calculates power',
    evidence:'Two identical sample streams at equal gain double amplitude, a rise of about 6.02 dB. For statistically independent equal-power tracks the expected rise in mean square is 3.01 dB. Here a small shared component has been removed from the bell to produce zero correlation over the phrase. Exact subtraction requires matching waveforms.',
    experiment:'Leave B at 0 dB. Compare identical keys, a different bell and a sign-flipped copy. With the null selected, move B down one step.',
    rows:[
      ['coherent-sum','Coherent sum','Two synchronized copies reinforce every sample. Doubling a waveform adds roughly 6 dB.','Any change to timing, polarity or processing can change the sum.','Compare Track A and the combined RMS.','Trace duplicate sends and remove accidental coherent doubling. Keep the intended mix and timing.','Feed identical samples through both paths and measure the level difference from a single path.'],
      ['power-sum','Low-correlation sum','Two different parts can share average power without lining up sample by sample. Their combined RMS usually rises less than two copies.','Individual peaks can still coincide and overload the bus.','Compare the bell and keys at equal RMS. Watch the peak below the bars.','Set a bus margin for several weakly correlated parts. Preserve each part’s dynamics and relative balance.','Measure combined RMS and peak separately. Repeat with the loudest events aligned.'],
      ['null-test','Polarity null test','Adding a sign-flipped copy cancels an identical signal. What remains exposes a difference in the two paths.','A tiny gain or timing mismatch can dominate the residual. Silence here is intentional.','At equal gain the Result strip vanishes. Change the B trim.','Compare two renders by sample-aligning them, matching gains and inverting one polarity. Preserve source format.','Verify that a known identical copy cancels first. Measure the residual, then introduce one controlled mismatch.']
    ],model:sums
  });

  function fadeLaw(mode,u){
    if(mode===1)return [Math.cos(u*Math.PI/2),Math.sin(u*Math.PI/2)];
    const b=mode===2?u*u*(3-2*u):u;
    return [1-b,b];
  }
  function crossfade([mode,duration,shared],{key,bell}){
    const portion=shared/100;
    let b=combine(key,independent(key,bell),portion,1-portion);
    b=scale(b,stats(key).rms/stats(b).rms);
    const center=D/2,fade=t=>fadeLaw(mode,clamp((t-center)*1000/duration+.5));
    const out=generate((i,t)=>{const [a,z]=fade(t);return a*key[i]+z*b[i]});
    const corr=stats([key,b]).corr;
    const relative=t=>{const [a,z]=fade(t);return Math.sqrt(a*a+z*z+2*corr*a*z)};
    return {source:generate((i,t)=>t<center?key[i]:b[i]),result:out,label:'Track correlation '+dec(corr,2),
      plot:timePlot('Gain over the edit',[
        series('Track A',ramp(0,D,400,t=>fade(t)[0]),'grey',true),
        series('Track B',ramp(0,D,400,t=>fade(t)[1]),'teal'),
        series('RMS model',ramp(0,D,400,relative),'rust')
      ],[0,1.5],[0,.5,1,1.5]),readout:['Predicted midpoint '+dec(db(relative(center)))+' dB',duration+' ms overlap']};
  }
  g.study({
    name:'fade',group:'Crossfades',question:'How can I hide the dip when two loops crossfade?',selector:'Gain law',
    choices:['Linear','Equal power','Smoothstep'],
    controls:[['Overlap/80 3000 40/ ms/Center the transition halfway through.',1280],
      ['Shared part/0 100 5/%/Blend the first instrument into the second and match their RMS.',0]],
    links:'fadePair fade sum',heading:'Match the curve to the similarity of the sounds',
    evidence:'A constant-gain crossfade keeps the two amplitude weights adding to one. Equal-power weights keep their squared sum at one. The orange curve predicts RMS using correlation measured across the whole loop. A musical moment may differ from that estimate. Source makes an instant edit.',
    experiment:'Compare the midpoint first at 0% shared material and then at 100%. Change the overlap without changing the two sources.',
    rows:[
      ['linear-crossfade','Linear crossfade','One track falls as quickly as the other rises. Identical audio stays level through the edit.','Different parts of equal RMS can dip by about 3 dB at the midpoint.','Read the orange curve halfway across, then make both signals identical.','Crossfade aligned takes with complementary linear gains. Preserve the edit center and phase.','Check a duplicate take for unity gain through the join. Repeat with the actual takes and inspect the midpoint.'],
      ['equal-power-crossfade','Equal-power crossfade','Sine and cosine weights keep expected power steady for two unrelated parts with matching RMS.','Identical in-phase audio can rise about 3 dB in the middle.','Compare the orange line at zero and full shared material.','Crossfade two independent loops with complementary sine and cosine gains. Preserve the edit point and source levels.','Compare short-window power around the join and check for overs on correlated material.'],
      ['smooth-crossfade','Smoothstep crossfade','Curving the gain ramps to a flat slope at each end softens entry and exit. The two gains still sum to one.','This curve can still dip with unrelated sources and concentrates more change in the middle.','Lengthen the overlap and compare the slopes near both endpoints.','Soften the ends of the transition with a smoothstep gain and its complement. Keep the same duration.','Plot both gain envelopes and verify zero end slopes, unity sum and continuous output at the edit boundaries.']
    ],model:crossfade,code:fadeLaw
  });

  function routing([mode,fader,wet],{pluck}){
    const f=gain(fader),w=wet/100;
    const dry=mode===2?f*(1-w):f,tap=(mode===0?1:f)*w;
    const e=delay(pluck,samples(275),tap),out=combine(pluck,e,dry,1);
    return {source:pluck,result:out,label:'One echo · 275 ms',
      plot:timePlot('Path levels · dBFS',[
        series('Dry',trace(scale(pluck,dry),'db'),'grey',true),series('Return',trace(e,'db'),'rust')
      ],[-70,0],[-60,-40,-20,0]),readout:['Dry gain '+level(dry)+' dB','Echo gain '+level(tap)+' dB']};
  }
  g.study({
    name:'send',group:'Sends and inserts',question:'Why is the echo still audible when I pull down the track?',selector:'Signal route',
    controls:[['Track fader/-48 0/ dB/Change the level sent to the main bus.',-12],
      ['Effect amount/5 95 5/%/Set the send or the insert wet fraction.',60]],
    links:'mix duck fx',heading:'Decide which level feeds the effect',
    evidence:'A send splits a signal into another path. A return brings processed sound to a bus. Both sends here feed an echo that returns only its wet signal. The insert crossfades dry and delayed signals on the same path. Each example uses one 275 ms repeat so the routing stays audible.',
    experiment:'Set the fader to −36 dB and listen after the last strike. Switch between the two send points. Then raise Effect amount on the insert.',
    rows:[
      ['pre-fader-send','Pre-fader send','The effect takes a copy upstream of the fader. Turning down the direct part leaves the echo level intact.','Muting a dry path alone may leave a return audible. Console mute rules vary.','Follow the orange echoes as the dry path fades.','Feed an independent return from a pre-fader tap. Keep the main fader on the direct path.','Move the track fader by 12 dB and check that the return level stays fixed. Test mute behavior separately.'],
      ['post-fader-send','Post-fader send','The effect receives the fader-adjusted signal, so a change in track level scales both dry sound and echoes.','An effect with memory can keep ringing after the fader falls.','Compare how far the two traces move when the fader drops.','Move the effect send after the track fader. Preserve the wet-only return and effect timing.','With a fresh test hit at each fader position, verify the same wet-to-dry ratio and inspect the tail.'],
      ['insert-mix','Insert dry and wet mix','An insert can trade direct level for processed level on the same channel. A stronger mix here also lowers the original.','Different processors choose different crossfade laws. Correlated paths can color the sum.','Raise Effect amount and watch both gains below the plot.','Blend the processed and dry paths inside one insert. Keep the external routing and latency stable.','Check both endpoints and the midpoint. Verify that wet-only output contains no unintended direct copy.']
    ],model:routing
  });
})();
