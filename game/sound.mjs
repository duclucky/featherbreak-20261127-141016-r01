const cues = {
  start: [[261,.0,.12],[392,.08,.13],[523,.16,.18]],
  seal: [[590,0,.11],[783,.07,.13],[988,.14,.15]],
  dash: [[220,0,.09],[350,.05,.10]],
  farmer: [[135,0,.19],[90,.10,.17]],
  heat: [[140,0,.18],[96,.08,.14]],
  knife: [[190,0,.16],[99,.09,.16]],
  escape: [[392,0,.23],[523,.12,.20],[659,.24,.20],[784,.36,.33]],
  locked: [[165,0,.13]],
  bell: [[164,0,.54],[110,.19,.45]],
};

export function makeSound() {
  let ctx, muted=false, bus;
  const arm=()=>{
    if (muted || !window.AudioContext) return;
    if (!ctx) {
      ctx=new AudioContext();
      bus=ctx.createGain(); bus.connect(ctx.destination);
    }
    if (ctx.state==='suspended') ctx.resume().catch(()=>{});
  };
  const play=name=>{
    if (muted || !ctx || !cues[name]) return;
    const now=ctx.currentTime;
    for (const [note,delay,length] of cues[name]) {
      const tone=ctx.createOscillator(), gain=ctx.createGain();
      const start=now+delay, stop=start+length;
      tone.type=name==='farmer'||name==='knife'?'triangle':'sine';
      tone.frequency.value=note;
      gain.gain.setValueAtTime(.001,start);
      gain.gain.exponentialRampToValueAtTime(.12,start+.023);
      gain.gain.exponentialRampToValueAtTime(.001,stop);
      tone.connect(gain); gain.connect(bus);
      tone.start(start); tone.stop(stop+.01);
    }
  };
  return { arm, play, toggle() {
    muted=!muted;
    if (muted && bus) bus.gain.value=0;
    if (!muted) { arm(); if (bus) bus.gain.value=1; }
    return muted;
  } };
}
