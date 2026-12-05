import React from 'react';
export function LampRoom({input,value,choose}) {
 const on=Boolean(value), active=mask=>Boolean(input&mask);
 function control(mask,title,place,pos,high='On',low='Off'){return <button type="button" className={'lamp-control '+pos} aria-pressed={active(mask)} onClick={()=>choose(input^mask)}><small>{place}</small><strong>{title}</strong><span>{active(mask)?'1 · '+high:'0 · '+low}</span></button>}
 return <div className="lamp-room" role="group" aria-label="Room with two wall switches and a lamp">
  <div className={'lamp-floor '+(on?'room-lit':'room-dark')} data-lamp-state={on?'on':'off'}>
   <div className="lamp-pool" aria-hidden="true"/>
   {control(4,'Switch A','Upper left wall','wall-a')}
   <div className={'lamp-bulb '+(on?'lit':'')} aria-label={'Lamp '+(on?'on':'off')}>
    <svg viewBox="0 0 130 140" width="108" height="115" aria-hidden="true"><path className="lamp-cord" d="M65 0v35"/><path className="lamp-base" d="M52 35h26v19H52z"/><path className="lamp-glass" d="M63 43L33 83q32 14 64 0L67 43z"/><ellipse className="lamp-opening" cx="65" cy="84" rx="32" ry="9"/><path className="lamp-filament" d="M54 80q11 12 22 0"/></svg>
    <b>{on?'Lamp ON':'Lamp OFF'}</b></div>
   {control(2,'Switch B','Lower right wall','wall-b')}
  </div>
  <div className="lamp-lock">{control(1,'Safety lock C','Overrides both switches','lock-c','Engaged','Released')}</div>
  <p aria-live="polite"><b>Input ABC = {input.toString(2).padStart(3,'0')}</b> · Output F = {Number(on)}.</p>
 </div>
}
