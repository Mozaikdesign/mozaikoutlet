/* global React */
/* New Year music: "Jingle Bells" (public-domain melody) played as soft bells
   with the Web Audio API, so no music file is needed. Browsers don't allow
   sound before the visitor interacts, so it starts on the first click/tap
   and the round button turns it on/off (the choice is remembered). */
(function () {
  const { useState, useEffect, useRef } = React;
  const N = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, C5: 523.25 };
  // [note, beats]
  const TUNE = [
    ['E4',1],['E4',1],['E4',2], ['E4',1],['E4',1],['E4',2], ['E4',1],['G4',1],['C4',1.5],['D4',0.5], ['E4',4],
    ['F4',1],['F4',1],['F4',1.5],['F4',0.5], ['F4',1],['E4',1],['E4',1],['E4',0.5],['E4',0.5], ['E4',1],['D4',1],['D4',1],['E4',1], ['D4',2],['G4',2],
    ['E4',1],['E4',1],['E4',2], ['E4',1],['E4',1],['E4',2], ['E4',1],['G4',1],['C4',1.5],['D4',0.5], ['E4',4],
    ['F4',1],['F4',1],['F4',1.5],['F4',0.5], ['F4',1],['E4',1],['E4',1],['E4',0.5],['E4',0.5], ['G4',1],['G4',1],['F4',1],['D4',1], ['C4',4],
  ];
  const BEAT = 0.3;

  function bell(ctx, out, freq, t, len, vol) {
    [[1, 1], [2, 0.35], [3.01, 0.12]].forEach(([mult, amp]) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = freq * 2 * mult;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol * amp, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.5, len * 1.6));
      o.connect(g); g.connect(out); o.start(t); o.stop(t + Math.max(0.6, len * 1.7));
    });
  }

  function MusicButton() {
    const [on, setOn] = useState(false);
    const ctxRef = useRef(null); const timer = useRef(null); const gain = useRef(null);
    const muted = () => { try { return localStorage.getItem('mozaik.xmasMusic') === 'off'; } catch (e) { return false; } };

    const schedule = () => {
      const ctx = ctxRef.current; let t = ctx.currentTime + 0.1;
      TUNE.forEach(([n, b]) => { bell(ctx, gain.current, N[n], t, b * BEAT, 0.16); t += b * BEAT; });
      return (t - ctx.currentTime + 1.2) * 1000;
    };
    const start = () => {
      if (!ctxRef.current) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        ctxRef.current = new AC(); gain.current = ctxRef.current.createGain();
        gain.current.gain.value = 0.5; gain.current.connect(ctxRef.current.destination);
      }
      ctxRef.current.resume();
      gain.current.gain.setValueAtTime(0.5, ctxRef.current.currentTime);
      const loop = () => { const ms = schedule(); timer.current = setTimeout(loop, ms); };
      clearTimeout(timer.current); loop(); setOn(true);
    };
    const stop = () => {
      clearTimeout(timer.current);
      if (ctxRef.current) gain.current.gain.setValueAtTime(0, ctxRef.current.currentTime);
      setOn(false);
    };
    useEffect(() => {
      const first = (e) => {
        window.removeEventListener('pointerdown', first, true);
        if (e.target && e.target.closest && e.target.closest('.xmas-music')) return;
        if (!muted()) start();
      };
      window.addEventListener('pointerdown', first, true);
      return () => { window.removeEventListener('pointerdown', first, true); clearTimeout(timer.current); };
    }, []);
    const toggle = () => {
      if (on) { stop(); try { localStorage.setItem('mozaik.xmasMusic', 'off'); } catch (e) {} }
      else { try { localStorage.removeItem('mozaik.xmasMusic'); } catch (e) {} start(); }
    };
    return (
      <button type="button" className={'xmas-music' + (on ? ' is-on' : '')} onClick={toggle}
        aria-label={on ? 'Müziği kapat' : 'Müziği aç'} title={on ? 'Müziği kapat' : 'Yılbaşı müziğini aç'}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>
          {!on && <path d="M3 3l18 18"/>}
        </svg>
      </button>
    );
  }
  window.XMAS = { MusicButton };
})();
