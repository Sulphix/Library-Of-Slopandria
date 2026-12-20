(() => {
  'use strict';
  const g=window.guide;
  const {R,N,D,pi,tau,db,gain,dec,fs,level,clamp,samples,empty,generate,combine,scale,stats,biquad,filter,random,series,ramp,trace,bars,timePlot}=g.signal;

  // ITU-R BS.1770-5 Annex 2, four phases of the example 48-tap FIR.
  // The interpolation is floating point. Its group delay is 47/8 input samples.
  const phases=[
    [14,90,-161,272,-487,1125,7964,-838,390,-218,122,-68],
    [-239,240,-424,730,-1364,3810,6388,-1641,832,-477,271,-155],
    [-155,271,-477,832,-1641,6388,3810,-1364,730,-424,240,-239],
    [-68,122,-218,390,-838,7964,1125,-487,272,-161,90,14]
  ].map(row=>row.map(n=>n/8192));
  function oversample(x){
    const y=empty((x.length+11)*4),padded=empty(x.length+22);
    padded.set(x,11);
    for(let i=0;i<y.length/4;i++)for(let p=0;p<4;p++){
      let total=0;
      const kernel=phases[p];
      for(let j=0;j<12;j++)total+=kernel[j]*padded[i+11-j];
      y[4*i+p]=total;
    }
    return y;
  }
  function peaks([mode,drive,trim],{mix,hat}){
    const limited=generate(i=>clamp((mix[i]+hat[i]*.85)*gain(drive),-1,1)*gain(trim));
    const fine=oversample(limited),peak=stats(fine),margin=gain(-1);
    const adjustment=mode?Math.min(1,margin/peak.peak):1;
    const out=scale(limited,adjustment),max=stats(out).peak;
    const center=Math.round(peak.at/4-47/8),low=center-7,high=center+7;
    const dots=series('Samples',ramp(low,high,14,i=>out[i]||0),'grey',true);dots.dots=true;
    const dense=[];
    for(let n=(low+5)*4;n<=(high+7)*4;n++)dense.push([n/4-47/8,(fine[n]||0)*adjustment]);
    return {source:limited,result:out,meterOnly:!mode,label:'4× estimate · 192 kHz',
      plot:{title:'Around the highest peak',lines:[series('Estimate',dense),dots],
        xlim:[low,high],ylim:[-2.2,2.2],xTicks:[-6,-3,0,3,6].map(k=>[center+k,k===6?'+6 samples':String(k)]),yTicks:[-2,-1,0,1,2]},
      readout:['Sample '+fs(max),'Estimated '+level(peak.peak*adjustment)+' dBTP']};
  }
  g.study({
    name:'peaks',group:'Between samples',question:'How can the signal exceed zero when every stored sample fits?',selector:'Reconstruction check',
    controls:[['Clip drive/6 30/ dB/Push the synthetic mix into a hard clip before measurement.',18],
      ['Print trim/-9 0/ dB/Attenuate the clipped signal before the meter.',0]],
    links:'bs truePeak',heading:'Sample maxima can miss reconstructed peaks',
    evidence:'The example filter in Annex 2 of BS.1770 estimates the reconstructed peaks at four times the original rate. The chart compensates its filter delay. The estimate can miss the exact maximum. Here the source is deliberately clipped before the print trim. The second treatment uses one static trim toward an illustrative −1 dBTP ceiling.',
    experiment:'At zero print trim, compare the sample dots with the interpolated line. Switch to the margin treatment. Lower the print trim far enough that no extra reduction is needed.',
    rows:[
      ['intersample-peak','Intersample peak','A continuous waveform reconstructed between stored values can reach farther than any one sample.','Fourfold interpolation is an estimate. A different reconstruction filter or delivery codec can give a different result.','Find the highest absolute point of the teal line between the sample dots.','Add an oversampled true-peak check next to the sample maximum. Preserve the actual render.','Test with an offset high-frequency sine and a clipped transient. Compare both peaks with a trusted meter and record the oversampling factor.'],
      ['true-peak-margin','True-peak margin','If the estimated peak exceeds a ceiling, a common gain cut can restore margin while preserving the waveform proportions.','A gain cut cannot undo earlier clipping and it lowers programme loudness.','Compare the peak estimate to −1 dBTP. Lower Print trim until the source already fits.','Use a measured true-peak overage to calculate a common output trim. Keep channel balance fixed.','Check reconstructed peaks and programme loudness before and after the trim. Recheck the delivered format after conversion.']
    ],model:peaks
  });

  function quantize(x,mode,bits){
    const rng=random(537),k=2**(bits-1),out=empty(x.length);
    for(let i=0;i<x.length;i++){
      const d=mode===0?0:mode===1?rng()-.5:rng()-rng();
      out[i]=clamp(Math.round(x[i]*k+d),-k,k-1)/k;
    }
    return out;
  }
  function bitDepth([mode,bits,tail],{key,bell}){
    const x=generate((i,t)=>(key[i]*1.3+bell[i]*.7)*gain(t*tail/D));
    const out=quantize(x,mode,bits),error=combine(out,x,1,-1);
    const line=z=>trace(z,'rms',1200).map(([t,n])=>[t,db(n)]);
    return {source:x,result:out,label:bits+'-bit signed PCM',
      plot:timePlot('RMS · dBFS',[
        series('Source',line(x),'grey',true),series('Error',line(error),'rust')
      ],[-108,0],[-100,-75,-50,-25,0]),
      readout:['Error '+fs(stats(error).rms)+' RMS',2**bits+' codes']};
  }
  g.study({
    name:'bits',group:'Bit depth and dither',question:'Why does a quiet fade turn crunchy when I export it?',selector:'Before rounding',
    choices:['Round only','Rectangular noise','Triangular noise'],
    controls:[['Bit depth/4 16/ bits/Low word lengths exaggerate the error for listening.',6],
      ['Fade end/-72 -6 3/ dB/Change the level at the end of the phrase.',-33]],
    links:'dither fx',heading:'Trade correlated rounding error for a steady noise floor',
    evidence:'These synthetic exports round to signed, equally spaced PCM levels. One uniform draw covers one quantization step peak to peak. Subtracting two independent uniform draws creates triangular noise spanning two steps. The error trace includes that added noise. The low bit depths make the difference easier to hear.',
    experiment:'Use six bits and listen to the tail with each treatment. Then raise the depth to sixteen bits. Read the error rather than turning up the listening level.',
    rows:[
      ['quantization-error','Undithered quantization','When there are few available levels, nearby samples round to the same value. A quiet note can turn into a repeating error or vanish.','This is a low-bit demonstration. The audibility at a normal delivery depth depends on the material and playback chain.','Follow the source as it nears the error trace. Listen to the last notes.','Render an undithered low-bit comparison while preserving sample rate and source gain.','Subtract the high-resolution original and inspect the residual through a slow fade. Check for correlated steps and silence.'],
      ['rectangular-dither','Rectangular dither','A uniformly random offset makes rounding less tied to the instantaneous sample value. Very small signals can still alter the noise level.','A single uniform draw does not remove all signal-dependent variation in the error power.','Compare the uneven orange floor near the tail with two-draw dither.','Test one-step peak-to-peak uniform dither immediately before rounding. Keep the bit depth and gain fixed.','Measure residual mean and power for silence, a quiet constant level and a slow fade. Document the random seed for tests.'],
      ['triangular-dither','Triangular dither','Two independent draws make the rounding noise more stable as the signal gets quieter. A soft tail can survive below one step on average.','Dither adds noise and cannot restore samples already lost to an earlier export.','Look at the steady error floor as the source fades past it.','Use triangular dither at the final integer bit-depth reduction. Preserve sample rate and leave room for the added noise.','Check a quiet tone and silence for residual bias and noise modulation. Verify the final word length and avoid a second dither pass.']
    ],model:bitDepth,code:quantize
  });

  function resample([mode,index,bright],{key,bell,hat}){
    const stride=[2,3,4,6,8,12,16][index],rate=R/stride;
    const x=combine(key,combine(hat,bell),.95,gain(bright));
    const rolloff=biquad('low',rate*.39);
    const low=v=>filter(filter(filter(v,rolloff),rolloff),rolloff);
    const base=mode===0?x:low(x),held=generate(i=>base[i-i%stride]),out=mode===2?low(held):held;
    const origin=samples(201),points=z=>ramp(0,84,84,i=>z[origin+i]);
    return {source:x,result:out,label:rate.toLocaleString('en-US')+' updates per second',
      plot:{title:'Waveform · amplitude',lines:[series('Source',points(x),'grey',true),series('Result',points(out))],
        xlim:[0,84],ylim:[-.65,.65],xTicks:[0,21,42,63,[84,'84 samples']],yTicks:[-.6,-.3,0,.3,.6]},
      readout:['Hold for '+stride+' samples','New Nyquist '+rate/2+' Hz']};
  }
  g.study({
    name:'rate',group:'Sample-rate changes',question:'Why does lowering the sample rate add strange notes?',selector:'Filter placement',
    choices:['Hold only','Before hold','Before and after'],
    controls:[['Updates per second/24000,16000,12000,8000,6000,4000,3000//Refresh one value and hold it between updates.',4],
      ['Bright layer/-24 6/ dB/Change the chime and hat level together.',0]],
    links:'fx butter spec',heading:'Remove unwanted frequencies before discarding samples',
    evidence:'At half the new update rate lies the lower Nyquist limit. Content above it can fold back into the retained band. Holding each value creates additional spectral images. The filtered treatments use three cascaded two-pole sections on the 48 kHz grid. These are deliberately modest filters, not a production resampler.',
    experiment:'Use 4,000 updates per second with the bright layer at 0 dB. Compare the three signal paths and listen for changes in the hat. Raise the update rate.',
    rows:[
      ['sample-and-hold','Sample and hold','Reusing one sample for several ticks creates steps. High frequencies can fold into a lower band when the update rate falls.','The fixed 48 kHz playback stream also contains images of the reduced-rate signal.','Count the flat steps and listen for gritty extra tones.','Emulate sample-and-hold rate reduction on a copy. Preserve the engine output rate and source timing.','Use tones on both sides of the new Nyquist frequency. Verify the hold length and identify the folded component.'],
      ['anti-alias-filter','Anti-alias filter','Filtering the signal before keeping fewer values removes some of the material that would fold back.','A finite filter has a transition region. This one also removes some wanted treble and shifts timing.','Listen to the bell and inspect the shorter jumps between held values.','Low-pass the input before decimation. Preserve the required passband and update rate.','Measure attenuation above the new Nyquist frequency and passband loss below it. Compare against an unfiltered conversion.'],
      ['anti-imaging-filter','Reconstruction filtering','Filtering the held output smooths its steps and reduces high-frequency images. The input filter still handles the earlier folding risk.','Once an alias lands in the wanted band, an output filter cannot tell it from a real note.','Compare both filtered treatments and look for the smoothed staircase.','Apply an appropriate reconstruction filter after upsampling while preserving the input anti-alias stage.','Inspect the spectrum around the new update rate and its multiples. Confirm passband response and account for filter delay.']
    ],model:resample
  });

  Object.assign(g.meters,{oversample,quantize});
})();
