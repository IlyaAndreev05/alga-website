'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { contactPath } from '@/config/navigation';
import { homeGraph as t } from '@/config/content/S17';
import { logos } from '@/config/content/S17Logos';
import { mountLogisticsGraph } from './S17GraphMotion.mjs';
import s from './S17.module.css';
import graph from './S17Home.module.css';

const branches = [
  { id: 'ozon', x: 45, path: 'M130 225V239C130 269 45 259 45 294V304', logo: [50, 17] },
  { id: 'wb', x: 135, path: 'M160 225V239C160 266 135 266 135 294V304', logo: [72, 16] },
  { id: 'market', x: 225, path: 'M200 225V239C200 266 225 266 225 294V304', logo: [20, 20] },
  { id: 'other', x: 315, path: 'M230 225V239C230 269 315 259 315 294V304', logo: null },
] as const;

export default function S17Home() {
  const board = useRef<HTMLElement>(null);
  useEffect(() => {
    if (board.current) return mountLogisticsGraph(board.current, t);
  }, []);

  return (
    <section id="s17" className="section ym-hide-content" aria-labelledby="s17-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.intro}>
          <h2 id="s17-title">{t.title}</h2>
          <p>{t.copy}</p>
          <Link className={`btn hot ${graph.cta}`} href={contactPath}>
            <span>{t.cta}</span><ArrowRight aria-hidden="true" size={20} />
          </Link>
        </div>
        <figure ref={board} className={graph.board} data-s17-graph="" aria-label={t.graphLabel}>
          <svg className={graph.svg} id="s17-route-graph" viewBox="0 0 360 364" aria-hidden="true" focusable="false">
            <defs>
              <marker id="s17-arrow" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
                <path d="M0 0 8 4 0 8Z" fill="#ad4300" />
              </marker>
              <g id="s17-parcel">
                <rect x="-7" y="-6" width="14" height="12" rx="1.5" fill="#ffbf82" stroke="#38271d" strokeWidth="1.3" />
                <path d="M-5-1.6H5M0-5v3.4" fill="none" stroke="#795333" strokeWidth="1.1" />
              </g>
              <g id="s17-van-body">
                <path d="M-10-10v7m20-7v7M-10 9v8m20-8v8" stroke="#292929" strokeWidth="4" strokeLinecap="round" />
                <rect x="-10" y="-19" width="20" height="38" rx="5" fill="#ff6c09" stroke="#38271d" strokeWidth="1.3" />
                <rect x="-7" y="-16" width="14" height="21" rx="2" fill="#3c3028" />
                <path d="M-6 10h12l1 5H-7Z" fill="#29424a" stroke="#fae2cf" strokeWidth=".8" />
                <path d="M-7 17h3m8 0h3" stroke="#fff1d2" strokeWidth="1.5" strokeLinecap="round" />
              </g>
              <g id="s17-market-warehouse" strokeLinejoin="round">
                <path d="M-42 317-32 304H32L42 317V362H-42Z" fill="#e1e6e9" stroke="inherit" />
                <path d="M-42 317-32 304H32L42 317Z" fill="#a5b2bc" stroke="#66747f" />
                <path d="M-32 313H32M-36 355V324M36 355V324M-31 359H31" fill="none" stroke="#a1adb7" />
              </g>
            </defs>
            <svg width="360" height="364" overflow="hidden">
              <path className={graph.edge} data-incoming="" d="M180 63V111" markerEnd="url(#s17-arrow)" />
              {branches.map(({ id, path }) => (
                <path key={id} className={graph.edge} data-route={id} d={path} markerEnd="url(#s17-arrow)" />
              ))}
              <g textAnchor="middle">
                <rect className={graph.node} x="125" y="15" width="110" height="48" rx="8" />
                <text x="180" y="37">{t.client}</text>
                <text className={graph.note} x="180" y="53">{t.clientNote}</text>
                <rect className={graph.hub} x="101" y="111" width="158" height="114" rx="10" />
                <text x="180" y="132">{t.warehouse}</text>
                <g fill="none" stroke="#8c6a51" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M145 192V143H215V192M145 163H215M145 185H215" />
                  <path d="M168 144V185M192 144V185" strokeWidth="1" />
                  <path d="M128 225V207Q128 202 133 202H227Q232 202 232 207V225" />
                </g>
                <use href="#s17-parcel" transform="translate(156 179)" />
                <use href="#s17-parcel" transform="translate(204 179)" />
                {branches.map(({ id, x, logo }) => (
                  <g data-market={id} key={id}>
                    <use className={graph.card} href="#s17-market-warehouse" x={x} />
                    {logo && id !== 'market' && (
                      <>
                        <rect x={x - 37} y="315" width="74" height="19" rx="3" fill="#fff" />
                        <rect x={x - 15} y="339" width="30" height="23" rx="2" fill="#596670" />
                        <path d={`M${x - 12} 346h24m-24 5h24m-24 5h24`} stroke="#a5b2bc" fill="none" />
                      </>
                    )}
                    {id !== 'other' && (
                      <image data-brand={id} x={x - logo[0] / 2} y={id === 'market' ? 308 : 315} width={logo[0]} height={logo[1]} href={logos[id].image} />
                    )}
                    {(id === 'market' || id === 'other') && (
                      <text className={graph.marketLabel} x={x} y={id === 'other' ? 333 : 342}>
                        {t.markets[id][0]}{' '}<tspan x={x} dy="15">{t.markets[id][1]}</tspan>
                      </text>
                    )}
                  </g>
                ))}
              </g>
              <g data-still="">
                <use href="#s17-parcel" transform="translate(180 85)" />
                <use href="#s17-parcel" transform="translate(156 157)" />
                <use href="#s17-parcel" transform="translate(180 157)" />
                <use href="#s17-parcel" transform="translate(204 157)" />
              </g>
              <g data-scene="">
                <g data-van="" opacity="0">
                  <use href="#s17-van-body" />
                  {[0, 1, 2].map(i => <use key={i} href="#s17-parcel" data-cargo={i} transform={`translate(0 ${-12 + i * 6.5}) scale(.57)`} />)}
                </g>
                {[0, 1, 2].map(i => <use key={i} href="#s17-parcel" data-box={i} opacity="0" />)}
              </g>
            </svg>
          </svg>
          <div className={graph.controls} data-controls="" hidden>
            <button type="button" className={graph.play} data-play="" aria-controls="s17-route-graph" aria-label={t.pause}>
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                <path data-pause-icon="" d="M7 5v10m6-10v10" />
                <path data-resume-icon="" d="m7 5 8 5-8 5Z" />
              </svg>
            </button>
          </div>
        </figure>
      </div>
    </section>
  );
}
