import { useEffect, useRef } from 'react';
import styles from './S01.module.css';

// Coordinates in a 1440 × 960 artboard. Each path is read in units of arc length.
// Offset each wave so that letters stay separated without painted backdrops.
const tracks = Array.from({ length: 8 }, (_, i) => {
  const y = i * 147;
  const bend = 36 * Math.sin(i * 0.9);
  return `M-120 ${y + 55} C200 ${y - 245 + bend} 365 ${y + 225} 650 ${y}
    S1110 ${y + 230 - bend} 1560 ${y - 65}`;
});

function sample(d: string) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d);
  const length = path.getTotalLength();
  return Array.from({length: Math.ceil(length / 3) + 1}, (_, i) => path.getPointAtLength(i * 3));
}
const paths: ReturnType<typeof sample>[] = [];

export function TypeWaves({ paused, text }: { paused: boolean; text: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (!paths.length) paths.push(...tracks.map(sample));
    const css = getComputedStyle(canvas);
    const ink = css.getPropertyValue('--paper');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false, disposed = false, frame = 0, last = 0;
    let size = 0, scaleX = 0, scaleY = 0;
    let glyphs: {char: string; width: number}[] = [];
    let period = 0;
    function draw(c: CanvasRenderingContext2D) {
      c.clearRect(0,0,canvas.width,canvas.height);
      c.fillStyle = ink;
      paths.forEach((points, index) => {
        const direction = index % 2 ? -1 : 1;
        let distance = ((index * .37 + direction * elapsed.current / 21000) % 1 - 1) * period;
        let j = 0;
        for (let i=1;i<points.length;i++) {
          const a=points[i-1], b=points[i];
          const dx=(b.x-a.x)*scaleX, dy=(b.y-a.y)*scaleY;
          const len=Math.hypot(dx,dy);
          while (distance + glyphs[j].width/2 < len) {
            const {char,width}=glyphs[j];
            const mid=distance+width/2;
            if(mid>=0 && char!==' ' && len>0) {
              c.save();
              c.translate(a.x*scaleX+dx*mid/len,a.y*scaleY+dy*mid/len);
              // Interpolate tangents across a glyph-sized window, including on tight bends.
              const u = points[Math.max(0, i - 13)];
              const v = points[Math.min(points.length - 1, i + 11)];
              const w = points[Math.max(0, i - 12)];
              const z = points[Math.min(points.length - 1, i + 12)];
              const t = mid / len;
              const tx = (v.x - u.x) * (1 - t) + (z.x - w.x) * t;
              const ty = (v.y - u.y) * (1 - t) + (z.y - w.y) * t;
              c.rotate(Math.atan2(ty * scaleY, tx * scaleX));
              c.fillText(char,0,size*.36);
              c.restore();
            }
            distance+=width;
            j=(j+1)%glyphs.length;
          }
          distance-=len;
        }
      });
    }
    function resize() {
      if(disposed || !canvas.clientWidth || !canvas.clientHeight) return;
      const ratio=Math.min(2,devicePixelRatio);
      canvas.width=Math.round(canvas.clientWidth*ratio);
      canvas.height=Math.round(canvas.clientHeight*ratio);
      scaleX=canvas.width/1440;
      scaleY=canvas.height/960;
      size=Math.min(scaleX*139,scaleY*124,Math.sqrt(scaleX*scaleY)*105);
      ctx!.font='700 '+size+'px AlgaCondensed, sans-serif';
      ctx!.textAlign='center';
      glyphs=Array.from(text+' ',char=>({char,width:ctx!.measureText(char).width}));
      period=glyphs.reduce((sum,g)=>sum+g.width,0);
      draw(ctx!);
    }
    function animate(now:number) {
      if (last) elapsed.current += Math.min(34, now - last);
      last = now;
      if (period) draw(ctx!);
      frame=requestAnimationFrame(animate);
    }
    function sync(){
      cancelAnimationFrame(frame);
      last=0;
      if(visible && !paused && !reduced.matches && !document.hidden) frame=requestAnimationFrame(animate);
    }
    const observer=new IntersectionObserver(entries=>{visible=entries[entries.length-1].isIntersecting;sync()});
    const sizing=new ResizeObserver(resize);
    observer.observe(canvas);
    sizing.observe(canvas);
    document.fonts.load('700 100px AlgaCondensed').then(resize);
    document.addEventListener('visibilitychange',sync);
    reduced.addEventListener('change',sync);
    return ()=>{
      disposed=true;
      cancelAnimationFrame(frame);
      sizing.disconnect();
      observer.disconnect();
      document.removeEventListener('visibilitychange',sync);
      reduced.removeEventListener('change',sync);
    };
  },[paused,text]);
  return <canvas aria-hidden="true" className={styles.waves} ref={ref} />;
}
