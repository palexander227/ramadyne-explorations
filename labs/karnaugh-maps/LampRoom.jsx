import React from 'react';
export function LampRoom({input,value,choose}) {
 const on=Boolean(value), active=mask=>Boolean(input&mask);
 function control(mask,title,place,high='On',low='Off'){return <button type="button" className="lamp-control" aria-pressed={active(mask)} onClick={()=>choose(input^mask)}><small>{place}</small><strong>{title}</strong><span>{active(mask)?'1 · '+high:'0 · '+low}</span></button>}
 return <div className="lamp-room" role="group" aria-label="Room with two wall switches and a lamp">
  <div className="lamp-floor">{control(4,'Switch A','Left wall')}
  <div className={'lamp-bulb '+(on?'lit':'')} aria-label={'Lamp '+(on?'on':'off')}>
   <svg viewBox="0 0 80 80" width="68" height="68" aria-hidden="true"><path className="lamp-rays" d="M40 3v8M14 12l6 7M4 35h9m53 0h10M61 19l6-7"/><path className="lamp-glass" d="M40 16c-12 0-20 8-20 20 0 9 5 14 10 20l3 8h14l3-8c5-6 10-11 10-20 0-12-8-20-20-20z"/><path className="lamp-base" d="M32 64h16m-15 6h14m-11 5h8"/></svg>
   <b>{on?'Lamp ON':'Lamp OFF'}</b></div>
  {control(2,'Switch B','Right wall')}</div>
  <div className="lamp-lock">{control(1,'Safety lock C','Overrides both switches','Engaged','Released')}</div>
  <p aria-live="polite"><b>Input ABC = {input.toString(2).padStart(3,'0')}</b> · Output F = {Number(on)}. The matching row is selected below.</p>
 </div>
}
