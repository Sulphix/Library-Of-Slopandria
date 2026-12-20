(() => {
  'use strict';
  const g=window.guide;
  const {R,N,D,db,gain,dec,level,fs,clamp,samples,empty,generate,combine,scale,stereo,stats,filter,series,bars,timePlot}=g.signal;

  function windows([mode,ms,accent],{music,kit}){
    const source=combine(music,kit,.72,gain(accent)),width=samples(ms);
    const readings=[];
    let largest=0;
    for(let i=0;i<source.length;i+=width){
      const x=source.subarray(i,Math.min(i+width,source.length)),s=stats(x);
      const n=mode===0?s.peak:mode===1?s.rms:s.peak/Math.max(1e-8,s.rms);
      largest=Math.max(largest,n);
      readings.push([i/R,db(n)],[(i+x.length)/R,db(n)]);
    }
    const s=stats(source),crest=mode===2;
    const values=[s.peak,s.rms,s.peak/s.rms];
    const label=['Sample peak','RMS','Crest factor'][mode];
    const unit=crest?' dB':' dBFS';
    return {source,result:source,meterOnly:true,label:ms+' ms blocks',
      plot:timePlot(label+' ·'+unit,[series('Reading',readings),series('Whole phrase',[[0,db(values[mode])],[D,db(values[mode])]],'rust',true)],
        crest?[0,30]:[-60,6],crest?[0,10,20,30]:[-60,-40,-20,0]),
      readout:['Whole phrase '+level(values[mode])+unit,'Highest block '+level(largest)+unit]};
  }
  g.study({
    name:'windows',group:'Reading meters',question:'Why does a short drum hit look so loud on one meter?',selector:'Measurement',
    controls:[['Block length/10 400 10/ ms/Measure adjacent blocks without smoothing.',100],
      ['Drum trim/-24 6/ dB/Change the percussion against the same keys.',0]],
    links:'rms crest bs',heading:'A peak is an instant, an average takes time',
    evidence:'Each block is measured independently. RMS means square the samples, average the squares and take the square root. Here full-scale sample magnitude one is also the RMS reference, so a full-scale sine reads about −3.01 dBFS RMS. The two listening buttons play the same material in these meter studies.',
    experiment:'Lower the drums by 18 dB. Compare the three readings. Increase the block length and see which whole-phrase values stay put.',
    rows:[
      ['sample-peak','Sample peak meter','The meter retains the largest absolute sample in each block. A very short hit can determine the peak.','The reconstructed waveform can pass above the sampled points. This reading also says little about perceived loudness.','Find the highest step and compare it with the drum peaks in the lower strip.','Add a sample-peak readout with a labeled measurement interval. Keep the audio untouched.','Feed a single known peak followed by silence. Confirm which block catches it and that polarity makes no difference.'],
      ['rms-meter','RMS level','Sustained material contributes more samples to the average. A brief peak can leave the RMS nearly unchanged.','Equal RMS does not imply equal perceived loudness at different frequencies.','Extend the window and see short excursions blend into the other notes.','Show the RMS level alongside peaks and label its reference and window. Preserve playback gain.','Test a full-scale sine, a constant value and silence. Verify the RMS reference and how the final partial block is handled.'],
      ['crest-factor','Crest factor','Subtracting RMS in decibels from peak in decibels shows how far the largest excursion stands above the average.','Long quiet gaps raise the phrase crest factor even if individual hits are unchanged.','Compare the largest local gap with the orange whole-phrase value.','Show the peak-to-RMS ratio in dB over a common interval. Keep the source dynamic range intact.','Apply a common gain change below clipping and confirm that the ratio stays fixed. Define a policy for silence.']
    ],model:windows
  });

  // ITU-R BS.1770-5, Annex 1, tables 1 and 2. These constants are for 48 kHz.
  const kWeight=x=>filter(filter(x,[1.53512485958697,-2.69169618940638,1.19839281085285,-1.69065929318241,.73248077421585]),[1,-2,1,-1.99004745483398,.99007225036621]);
  const lufs=power=>power>0?-.691+10*Math.log10(power):-160;
  function gatePower(blocks){
    const passes=blocks.filter(z=>lufs(z)>-70);
    const mean=list=>list.reduce((a,b)=>a+b,0)/Math.max(1,list.length);
    const gate=Math.max(-70,lufs(mean(passes))-10);
    const kept=passes.filter(z=>lufs(z)>gate);
    return {value:lufs(mean(kept)),gate,kept:kept.length,total:blocks.length};
  }
  function loudness(x){
    const [l,r]=stereo(x),left=kWeight(l),right=l===r?left:kWeight(r);
    const hop=R/10,short=[],moment=[],integrated=[],ungated=[],units=[],blocks=[];
    let sum=0;
    for(let start=0;start+hop<=l.length;start+=hop){
      let z=0;
      for(let i=start;i<start+hop;i++)z+=left[i]*left[i]+right[i]*right[i];
      units.push(z/hop);
      const at=(start+hop)/R;
      if(units.length>=30)short.push([at,lufs(units.slice(-30).reduce((a,b)=>a+b,0)/30)]);
      if(units.length>=4){
        const power=units.slice(-4).reduce((a,b)=>a+b,0)/4;
        blocks.push(power);sum+=power;
        moment.push([at,lufs(power)]);
        integrated.push([at,gatePower(blocks).value]);
        ungated.push([at,lufs(sum/blocks.length)]);
      }
    }
    return {moment,short,integrated,ungated,...gatePower(blocks)};
  }
  function programme([mode,quiet,main],{mix}){
    const loud=gain(main),soft=gain(quiet);
    const x=generate((i,t)=>mix[i%N]*loud*(1+(soft-1)*clamp(Math.min(t-1.6,4.8-t)*50)),2*N);
    const m=loudness(x);
    const readings=[m.moment,m.short,m.integrated,m.ungated][mode];
    const names=['Momentary','Short-term','Integrated','Ungated'];
    const reference=mode<2?series('Integrated',m.integrated,'grey',true):series(mode===2?'Ungated':'Gated',mode===2?m.ungated:m.integrated,'rust',true);
    return {source:x,result:x,meterOnly:true,label:'Stereo · 48 kHz · 6.4 s',
      plot:timePlot('Loudness · LUFS',[reference,series(names[mode],readings)],[-88,0],[-80,-60,-40,-20,0],D*2),
      readout:[names[mode]+' ends at '+dec(readings.at(-1)[1])+' LUFS','Gate keeps '+m.kept+' of '+m.total+' blocks']};
  }
  g.study({
    name:'loud',group:'Programme loudness',question:'Why does a loudness meter ignore some quiet passages?',selector:'Loudness view',
    choices:['Momentary','Short-term','Integrated','Ungated reference'],
    controls:[['Middle section/-54 0/ dB/Attenuate the central 3.2 seconds.',-24],['Overall trim/-30 0/ dB/Move the entire programme up or down.',-3]],
    links:'bs meter ebu',heading:'Watch the measuring window move',
    evidence:'The EBU specifies 400 ms for momentary and 3 s for short-term loudness. This stereo teaching meter measures both channels of a duplicated mono signal after the two ITU K-weighting stages. It updates in 100 ms steps. The first point appears when a whole window fits. Integrated loudness uses overlapping 400 ms blocks and two gates. This is an illustration, not a compliance meter.',
    experiment:'Lower the middle section. Compare the curves at 4.8 seconds and at the end. Restore the middle to 0 dB and compare the gated and ungated results.',
    rows:[
      ['momentary-loudness','Momentary loudness','A 400 ms window follows a sudden loudness change within part of a second.','Faster level changes are blended together. Short peaks still need a separate peak check.','Trace the fall just after 1.6 seconds.','Display momentary loudness on a 400 ms sliding window. Preserve the programme and its channel layout.','Use a steady passage followed by a level step. Check that the old level leaves the window after 400 ms.'],
      ['short-term-loudness','Short-term loudness','A rolling three-second measurement follows a phrase and smooths changes inside it.','A short interruption can disappear inside a louder three-second neighborhood.','Look at how much later the curve reaches the quiet part.','Add a three-second short-term loudness trace alongside the momentary meter. Leave playback unaffected.','Verify the first complete window, then confirm that a three-second quiet passage replaces the preceding loud samples.'],
      ['integrated-loudness','Integrated loudness gating','An absolute gate discards extremely quiet blocks. A relative gate then excludes blocks far below the remaining programme average.','Adding silence may change very little. Gating cannot tell you whether an important quiet line is intelligible.','Watch the accepted block count as the middle section gets quieter.','Measure integrated loudness over a defined stereo programme using the BS.1770 gates. Keep source levels fixed.','Check the −70 LUFS absolute gate and the gate 10 LU below the first gated result against trusted test material.'],
      ['ungated-loudness','Ungated loudness reference','Averaging every block lets quiet passages pull the result down. The difference from gated loudness reveals which blocks the gates excluded.','This teaching reference averages overlapping blocks. It is not the standard integrated value.','Compare the end of the teal curve with the gated line when the middle is nearly silent.','Add an explicitly labeled ungated diagnostic alongside the integrated reading. Use identical weighted blocks.','With all blocks admitted the two readings should agree. Add a long quiet section and compare them again.']
    ],model:programme,code:gatePower
  });

  function normal([mode,target,ratio],{music,kit}){
    const dry=combine(music,kit,.8,gain(ratio));
    const a=stats(dry),u=loudness(dry).value;
    const initial=[db(a.peak),db(a.rms),u][mode];
    const amount=target-initial,out=scale(dry,gain(amount)),p=stats(out);
    return {source:dry,result:out,label:'Gain '+dec(amount)+' dB',
      plot:bars('One gain, three different results',[
        ['Sample peak',db(p.peak),'rust'],['RMS',db(p.rms),'gold'],['Integrated',loudness(out).value,'teal','LUFS']
      ],-54,18),readout:['After trim · '+fs(p.peak)+' peak',p.clips?p.clips+' samples above full scale':'Within sample range']};
  }
  g.study({
    name:'normalize',group:'Normalizing a render',question:'Why are two tracks with the same peak still different in loudness?',selector:'Match by',
    choices:['Peak','RMS','Integrated loudness'],
    controls:[['Target/-30 -6//Use dBFS for sample peak or RMS and LUFS for integrated loudness.',-18],['Drum balance/-24 6/ dB/Change short hits before measuring.',0]],
    links:'auNorm loud bs',heading:'Name the number that has to match',
    evidence:'These treatments calculate a single gain for the whole clip. They measure peak magnitude, unweighted RMS or gated K-weighted programme loudness. The same number has different meanings in those systems. The target range is for comparison only. An over-range result is retained in floating point for inspection.',
    experiment:'Choose −12 for all three and compare the peak. Pull the drums down, measure again and see which treatment asks for the most gain.',
    rows:[
      ['peak-normalization','Peak normalization','One gain moves the tallest sample to a chosen level. The rest of the waveform follows in proportion.','One isolated spike can keep the entire programme quiet.','Read the sample bar after changing the drum balance.','Normalize the whole file to a specified sample peak. Preserve stereo balance and internal dynamics.','Measure both channels, apply one common gain and check the new sample peak and unchanged crest factor.'],
      ['rms-normalization','RMS normalization','One gain aligns average electrical power across two clips. The strongest peak need not match.','Frequency balance and silence can change the perceived result. The target can push peaks over full scale.','Watch the RMS bar stay at target while the peak moves.','Match the RMS of two selected passages with a constant gain. Use the same time range and weighting.','Recompute RMS over the selection and report peak margin before delivering the file.'],
      ['loudness-normalization','Loudness normalization','One gain moves a measured programme toward a loudness target after weighting and gating.','A loudness target says nothing about the remaining peak margin. A gate can also admit different blocks after a large gain change.','Follow the integrated bar and check the over-range count.','Normalize to the agreed programme loudness. Preserve the musical dynamics and channel relationships.','Measure integrated loudness and true peak again after processing and conversion. Report any conflict between the targets.']
    ],model:normal
  });
  g.meters={loudness,kWeight,gatePower};
})();
