'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { game } from '@/config/homeGame';
import s from './HomeGame.module.css';

type Stage = 'ready' | 'playing' | 'won' | 'lost';
const limit = (x: number) => Math.min(87, Math.max(13, x));
const nextX = () => 13 + Math.random() * 74;

export function PalletGame() {
  const [stage, setStage] = useState<Stage>('ready');
  const [score, setScore] = useState(0);
  const [x, setX] = useState(50);
  const [box, setBox] = useState({ x: 50, y: 0 });
  const scene = useRef<SVGSVGElement>(null);
  const position = useRef(50);

  function move(value: number) {
    position.current = limit(value);
    setX(position.current);
  }
  function begin() {
    setScore(0);
    move(50);
    setStage('playing');
    scene.current?.focus();
  }

  useEffect(() => {
    if (stage !== 'playing') return;
    let last = performance.now(), frame = 0, target = nextX(), y = 0, total = 0;
    function tick(time: number) {
      y += Math.min(50, time - last) * (.023 + total * .0015);
      last = time;
      if (y >= 74 - total * 7) {
        if (Math.abs(position.current - target) > 11) {
          setStage('lost');
          return;
        }
        total++;
        setScore(total);
        if (total === 6) {
          setStage('won');
          return;
        }
        target = nextX();
        y = 0;
      }
      setBox({ x: target, y });
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [stage]);

  return <section id="game" className={`section wrap ${s.game}`}>
    <div>
      <h2>{game.title}</h2><p>{game.instructions}</p>
      <p role="status">{stage === 'lost' ? game.miss : stage === 'won' ? game.win : game.progress + ': ' + score + '/6'}</p>
      {stage !== 'playing' && <button className="btn" onClick={begin}>{stage === 'ready' ? game.start : game.again}</button>}
      {stage === 'won' && <a className="btn" download={game.filename} href={'data:text/plain;charset=utf-8,' + encodeURIComponent(game.note.join('\n'))}>{game.reward}</a>}
    </div>
    <div>
      <svg ref={scene} tabIndex={0} role="group" aria-label={game.instructions} viewBox="0 0 100 100"
        onKeyDown={e => {
          if (stage === 'playing' && ['ArrowLeft','ArrowRight'].includes(e.key)) {
            e.preventDefault(); move(x + (e.key === 'ArrowLeft' ? -6 : 6));
          }
        }}
        onPointerMove={e => {
          if (stage !== 'playing') return;
          const area = e.currentTarget.getBoundingClientRect();
          move((e.clientX - area.left) * 100 / area.width);
        }}>
        <path d="M0 94H100" stroke="#333"/>
        {stage === 'playing' && <g transform={`translate(${box.x} ${box.y})`}><rect x="-5" width="10" height="7" fill="#9d5725"/><path d="M0 0v4" stroke="white"/></g>}
        <g transform={`translate(${x} 82)`}>
          {Array.from({ length:score }, (_,i) => <g key={i} transform={`translate(0 ${-7*(i+1)})`}><rect x="-5" width="10" height="6.8" fill="#9d5725"/><path d="M0 0v4" stroke="white"/></g>)}
          <path d="M-10 0H11V3H-10Z" fill="#99512b" />
          <path d="M10 5H-8L-11 -7" strokeWidth="1.7" fill="none" stroke="#333"/>
          <circle cx="7" cy="9" r="2.5"/><circle cx="-6" cy="9" r="2.5"/>
          <g transform={x<33 ? 'translate(26 0)' : undefined}>
            <circle cx="-19" cy="-14" r="3" fill="#353535"/>
            <path d="M-23 -14a4 4 0 0 1 8 0Z M-23 -10h8v12h-8Z" fill="var(--orange)"/>
            <path d="M-21 2l-1 9m5 -9l2 9m-3 -18l7 1" stroke="#333" strokeWidth="2"/>
          </g>
        </g>
      </svg>
      {stage === 'playing' && <div className={s.controls}>
        <button className="btn" aria-label={game.left} onClick={() => move(x-10)}><ArrowLeft/></button>
        <button className="btn" aria-label={game.right} onClick={() => move(x+10)}><ArrowRight/></button>
      </div>}
    </div>
  </section>;
}
