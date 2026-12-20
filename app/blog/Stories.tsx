'use client';
import { useState, useRef } from 'react';
import { X, ArrowLeft, ArrowRight } from 'lucide-react';
import { stories, storyUI as t } from '@/config/contentStories';
import { publicPath } from '@/lib/paths';
import s from './blog.module.css';

export default function Stories() {
  const panel = useRef<HTMLDialogElement>(null);
  const [story, choose] = useState(stories[0]);
  const [index, go] = useState(0);
  const [photo, title, caption] = story.steps[index];
  const last = index === story.steps.length-1;
  function next() {if (last) panel.current?.close(); else go(index+1)}
  return <section className={s.stories}>
    <h2 className="lead">{t.title}</h2>
    <div>{stories.map(item => <button key={item.title} onClick={()=>{
      choose(item); go(0); panel.current?.showModal();
    }}><img src={publicPath('/images/'+item.steps[0][0]+'.webp')} alt=""/>{item.title}</button>)}</div>
    <dialog ref={panel} aria-labelledby="story" onKeyDown={event=>{
      if(event.key==='ArrowRight') next();
      if(event.key==='ArrowLeft') go(Math.max(index-1,0));
    }}>
      <button className={s.close} aria-label={t.close} onClick={()=>panel.current?.close()}><X/></button>
      <img src={publicPath('/images/'+photo+'.webp')} alt=""/>
      <div aria-live="polite">
        <small>{story.title} · {t.progress} {index+1}/{story.steps.length}</small>
        <h3 id="story">{title}</h3>
        <p>{caption}</p>
      </div>
      <div className={s.pager}>
        <button disabled={!index} aria-label={t.back} className="btn" onClick={()=>go(index-1)}><ArrowLeft/></button>
        <button className="btn hot" onClick={next}>{last?t.finish:t.next}<ArrowRight/></button>
      </div>
    </dialog>
  </section>;
}
