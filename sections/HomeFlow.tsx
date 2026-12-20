'use client';
import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import s from './Home.module.css';

type Props = {title:string; brand:string; destinations:readonly string[]; pause:string; play:string};

export function Flow({ title, brand, destinations, pause, play }: Props) {
  const [paused, setPaused] = useState(false);
  return <div className={s.flow} data-paused={paused}>
    <svg role="img" aria-label={title} viewBox="0 0 540 380">
      <path d="M0 245H196M0 285H196" stroke="#656565" strokeWidth="2"/>
      <path d="M0 265H196" stroke="#999" strokeDasharray="10 10" />
      {destinations.map((label, index) => {
        const y = 55 + index*86;
        return <g key={label}>
          <path d={`M281 190H320L368 ${y}H388`} fill="none" stroke="#aaa" strokeWidth="2" strokeDasharray="5 5" className={s.rail} />
          <rect x="380" y={y-25} width="148" height="50" rx="12" fill="#222" />
          <text x="454" y={y+6} fontSize="16" fontWeight="500" fill="white" textAnchor="middle">{label}</text>
        </g>;
      })}
      <path d="M117 292V123L210 70L303 123V292Z" fill="#EEE"/>
      <path d="M104 126L210 64L316 126" stroke="var(--orange)" strokeWidth="12" fill="none"/>
      <text x="210" y="143" fontSize="31" fontWeight="700" fill="#292929" textAnchor="middle">{brand}</text>
      <rect x="134" y="159" width="152" height="132" fill="#252525"/>
      {[0,1,2].map(row=><g key={row} transform={`translate(0 ${175+row*41})`}>
        {[0,1,2,3,4].map(i=><path key={i} d={`M${144+i*27} 0h22v18h-22Z`} fill="#cfaa7f"/>)}
        <path d="M140 20H280" stroke="#fff" strokeWidth="3"/>
        <g className={s.worker} style={{animationDelay:`${row * -1.7}s`}}>
          <circle cx="158" cy="1" r="10" fill="#252525" stroke="white" strokeWidth="2"/>
          <path d="M145 0a13 13 0 0 1 26 0Z M141 28v-6a17 12 0 0 1 34 0v6Z" fill="var(--orange)"/>
        </g>
      </g>)}
      <g className={s.truck}>
        <path d="M5 231h80v43H5Z" fill="var(--orange)"/>
        <path d="M89 242h21l14 17v15H89Z" fill="white"/>
        <path d="M94 247h13l9 12H94Z" fill="#333"/>
        {[21,70,108].map(x=><circle key={x} cx={x} cy="276" r="8" stroke="#eee" strokeWidth="3" fill="#222"/>)}
      </g>
    </svg>
    <button aria-label={paused ? play : pause} onClick={() => setPaused(!paused)}>
      {paused ? <Play aria-hidden size={18}/> : <Pause aria-hidden size={18}/>}
    </button>
  </div>;
}
