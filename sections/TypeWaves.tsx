import { useEffect, useRef } from 'react';
import styles from './S01.module.css';

// Coordinates in a 1440 × 960 artboard. Each path is read in units of arc length.
const tracks = [
  'M-130 110 C180 -180 170 370 410 136 S760 80 820 250 S1130 -125 1570 130',
  'M-80 420 C200 274 430 660 608 391 S920 20 1230 164 S1410 465 1570 294',
  'M-100 685 C66 424 540 864 408 468 S-30 260 111 130 S418 119 660 -100',
  'M830 1060 C721 795 1000 603 1240 688 S1560 580 1360 380 S1005 577 1171 548 Q1270 530 1234 437',
  'M-100 866 C230 1030 420 815 350 630 S-10 541 114 733 Q170 802 217 704',
  'M1210 1050 C1490 784 1142 771 1308 590 S1550 150 1294 98 S939 355 1122 353 Q1220 353 1196 252',
  'M-100 292 C130 75 318 506 178 495 S-28 860 174 1030',
  'M-180 928 C254 615 588 910 814 650 S1200 890 1600 789',
];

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
    const orange = css.getPropertyValue('--stage');
    const ink = css.getPropertyValue('--paper');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false, disposed = false, frame = 0, last = 0;
    let size = 0, scaleX = 0, scaleY = 0;
    let glyphs: {char: string; width: number}[] = [];
    let period = 0;
    function draw(c: CanvasRenderingContext2D) {
      c.clearRect(0,0,canvas.width,canvas.height);
      c.fillStyle = ink;
      c.strokeStyle = orange;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      paths.forEach((points, index) => {
        // Feather the orange underlay before drawing each foreground strand.
        c.beginPath();
        points.forEach(({x,y}) => c.lineTo(x*scaleX,y*scaleY));
        for (const [width, alpha] of [[1.45,.16],[1.23,.32],[1.04,.55],[.86,.75]]) {
          c.lineWidth = size*width;
          c.globalAlpha = alpha;
          c.stroke();
        }
        c.globalAlpha = 1;
        const direction = index % 2 ? -1 : 1;
        let distance = ((index * .37 + direction * elapsed.current / 8500) % 1 - 1) * period;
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
              c.rotate(Math.atan2(dy,dx));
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
      if(!last || now-last>=32) {
        if(last) elapsed.current+=Math.min(80,now-last);
        last=now;
        if(period) draw(ctx!);
      }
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
