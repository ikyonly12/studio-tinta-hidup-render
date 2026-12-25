import React, { useLayoutEffect, useRef } from 'react';
import { Composition, registerRoot, delayRender, continueRender, cancelRender, useCurrentFrame, useVideoConfig } from 'remotion';
import { variants as styles } from '../../styles/index.js';
import { FPS } from '../core/waktu.js';
// Setiap scenes/<id>/stage.js menjadi komposisi ber-id <id>. scenes/<id>/varian.js dipakai bila ada; selain itu styles/index.js.
const stages = require.context('../../scenes', true, /^\.\/[^/]+\/stage\.js$/, 'lazy'), daftar = require.context('../../scenes', true, /^\.\/[^/]+\/varian\.js$/, 'lazy');
const Adegan = ({ scene, variant, samples, timpa, geser = 0 }) => {
  const f = useCurrentFrame(), { width, height, fps } = useVideoConfig(), ref = useRef(null), st = useRef(null);
  useLayoutEffect(() => {
    const h = delayRender(`${scene} f${f}`, { timeoutInMilliseconds: 1190000 });
    (async () => {
      if (!st.current) {
        const v = `./${scene}/varian.js`, V = daftar.keys().includes(v) ? (await daftar(v)).variants : styles, { createStage } = await stages(`./${scene}/stage.js`);
        if (!V[variant]) throw new Error(`varian "${variant}" tidak ada di adegan ${scene}. Yang ada: ${Object.keys(V).join(', ')}`);
        st.current = createStage(ref.current, { ...V[variant], ...timpa }, width, height); await st.current.prepare();
      }
      st.current.render((f + geser) / fps, { samples }); console.log('INFO ' + JSON.stringify({ variant, f, samples, ...st.current.info })); continueRender(h);
    })().catch(cancelRender);
  }, [f]);
  return <canvas ref={ref} width={width} height={height} style={{ width, height, display: 'block' }} />;
};
// Durasi dan ukuran bebas lewat inputProps; tanpa itu tetap 180 frame 720x1280.
const ukuran = ({ props }) => ({ durationInFrames: Math.max(props.total ?? 180, 1), fps: props.fps ?? FPS, width: props.lebar ?? 720, height: props.tinggi ?? 1280 });
const awal = {};
registerRoot(() => <>{stages.keys().map((k) => k.split('/')[1]).map((id) => <Composition key={id} id={id} component={Adegan} width={720} height={1280} fps={FPS} durationInFrames={180} calculateMetadata={ukuran} defaultProps={{ samples: 32, ...awal[id], scene: id }} />)}</>);
