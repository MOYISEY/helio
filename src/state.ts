import{places,calculateDay,today,plainDate,validZone,validatePlace,dayBounds,type Place}from'./solar.ts';
import{Temporal}from'@js-temporal/polyfill';
export type SavedPlan={version:1;place:Place;date:string;instant:number};
export const STORAGE_KEY='helio.saved-plan.v1';
export function parseSaved(raw:string):SavedPlan{
 if(raw.length>10000)throw Error('saved');const s=JSON.parse(raw);if(s?.version!==1||typeof s.date!=='string'||typeof s.instant!=='number'||!s.place||typeof s.place.id!=='string'||typeof s.place.ru!=='string'||typeof s.place.en!=='string'||s.place.ru.length>80||s.place.en.length>80)throw Error('saved');validatePlace(s.place);plainDate(s.date);const p=calculateDay(s.date,s.place);if(!Number.isFinite(s.instant)||s.instant<p.start||s.instant>=p.end)throw Error('saved');return s;
}
// Resolve a wall-clock minute without silently shifting a missing or repeated hour.
export function wallTimeChoices(date:string,zone:string,value:string):number[]{
 if(!/^\d{2}:\d{2}$/.test(value))return [];
 const hour=Number(value.slice(0,2)),minute=Number(value.slice(3));
 if(hour>23||minute>59)return [];
 const d=plainDate(date),bounds=dayBounds(date,zone),local=d.toPlainDateTime({hour,minute});
 const choices=new Set<number>();
 for(const disambiguation of ['earlier','later'] as const){
  const z=local.toZonedDateTime(zone,{disambiguation});
  if(z.toPlainDateTime().equals(local)&&z.epochMilliseconds>=bounds.start&&z.epochMilliseconds<bounds.end)choices.add(z.epochMilliseconds);
 }
 return [...choices].sort((a,b)=>a-b);
}
export function initialSettings(){const params=new URLSearchParams(location.search);let place=places[0],date=today(place.zone),error=false,lang:'ru'|'en'=params.get('lang')==='en'?'en':'ru';
 if(params.has('city')){const found=places.find(p=>p.id===params.get('city'));if(found)place=found;else error=true;}date=today(place.zone);
 if(params.has('zone')){const zone=params.get('zone')!;if(validZone(zone))place={...place,zone};else error=true;}
 date=today(place.zone);
 if(params.has('date'))try{plainDate(params.get('date')!);calculateDay(params.get('date')!,place);date=params.get('date')!;}catch{error=true;}
 if(params.has('lat')||params.has('lon'))error=true; // Manual coordinates are local form input; never generate coordinate URLs.
 let plan=calculateDay(date,place),instant=plan.events.find(e=>e.id==='goldenStart')?.at??plan.start+plan.minutes*.65*60000;
 if(params.has('time')){const choices=wallTimeChoices(date,place.zone,params.get('time')!);if(choices.length===1)instant=choices[0];else error=true;}
 instant=Math.max(plan.start,Math.min(plan.end-1,instant));return{place,date,instant,lang,error,view:params.get('view')==='2d'};
}
