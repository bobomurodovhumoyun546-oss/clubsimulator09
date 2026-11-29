import {useEffect,useRef,useState} from 'react';
import {useLanguage} from '../i18n/context';
import FootballCard from './FootballCard';
import {countryCodes} from '../data/countries';
import {flagOf,nationName} from '../games/core/localize';
import {walkoutClubBadge} from '../features/walkoutClubBadge';
import {isWalkoutRetired} from '../features/walkoutStatus';
import {createWalkoutSound} from '../features/walkoutSound';

const regions={England:'gb-eng',Scotland:'gb-sct',Wales:'gb-wls','Northern Ireland':'gb-nir'};
function WalkoutFlag({nation,language}){
 const code=regions[nation]||countryCodes[nation]?.toLowerCase(),[failed,setFailed]=useState(false),label=nationName(nation,language);
 return code&&!failed?<img className="walkout__flag" src={`https://flagcdn.com/w320/${code}.png`} alt={label} onError={()=>setFailed(true)}/>:<strong aria-label={label}>{flagOf(nation)}</strong>;
}
function WalkoutClub({club,unknown}){
 const badge=walkoutClubBadge(club),[failed,setFailed]=useState(false);
 return <>{badge&&!failed&&<div className="walkout__crest"><img src={badge} alt={club} onError={()=>setFailed(true)}/></div>}<span className="walkout__club-name">{club||unknown}</span></>;
}

const words={
 uz:{country:'Davlat',position:'Pozitsiya',club:'Klub',retired:'Faoliyatini tugatgan',unknown:'Ma’lumot mavjud emas',skip:'O‘tkazib yuborish',done:'Futbolchi tarkibingizga qo‘shildi'},
 en:{country:'Country',position:'Position',club:'Club',retired:'Retired',unknown:'Information unavailable',skip:'Skip',done:'Player added to your squad'},
 ru:{country:'Страна',position:'Позиция',club:'Клуб',retired:'Завершил карьеру',unknown:'Нет данных',skip:'Пропустить',done:'Игрок добавлен в состав'},
};
export default function PackWalkout({player,card,onReveal,onContinue,packArt}){
 const {language}=useLanguage(),w=words[language]||words.en;
 const [step,setStep]=useState(card.revealed?3:-1);
 const [muted,setMuted]=useState(false),sound=useRef(null);
 useEffect(()=>{if(step<0||step>=3)return;const timer=setTimeout(()=>setStep(current=>current+1),2200);return()=>clearTimeout(timer);},[step,card.revealed]);
 useEffect(()=>{if(step===3&&!card.revealed)onReveal();},[step,card.revealed,onReveal]);
 useEffect(()=>{if(step>=0)sound.current?.play(step);},[step]);
 useEffect(()=>()=>{sound.current?.close();sound.current=null;},[]);
 function start(){sound.current ||= createWalkoutSound();sound.current?.setMuted(muted);sound.current?.unlock();setStep(0);}
 function toggleSound(){const next=!muted;sound.current?.setMuted(next);setMuted(next);}
 if(!player)return null;
 const retired=isWalkoutRetired(player);
 const theme=player.cardEdition==='rivals'?'rivals':player.cardEdition==='ballondor'?'ballondor':player.cardEdition==='legendary'?'legendary':retired?'retired':'base';
 return <div className="walkout" data-theme={step<0?'ballondor':theme} data-step={step} role="region" aria-label="Walkout"><div className="walkout__lights"/><div className="walkout__spotlight" aria-hidden="true"/>{step>=0&&theme==='ballondor'&&<div className="walkout__trophy" aria-hidden="true"><img src="/images/walkout-trophy.svg" alt=""/><span>70 YEAR<br/><b>ANNIVERSARY</b></span></div>}{step>=0&&theme==='rivals'&&<div className="walkout__rivals-art" aria-hidden="true"><i/><span className="walkout__ball walkout__ball--red"/><span className="walkout__ball walkout__ball--blue"/><em/></div>}<div className="walkout__stage" key={step} aria-live="polite">{step<0?<>{packArt}<button className="arcade-button walkout__open" type="button" onClick={start}>{language==='uz'?'Packni ochish':language==='ru'?'Открыть пак':'Open pack'}</button></>:step===0?<><small>{w.country}</small><WalkoutFlag nation={player.nationality} language={language}/></>:step===1?<><small>{w.position}</small><strong>{player.positions?.[0]||w.unknown}</strong></>:step===2?<><small>{retired?w.retired:w.club}</small>{retired?<div className="walkout__boots" aria-label={w.retired}><span>⚽</span><span>👟</span><span>👟</span></div>:<WalkoutClub club={player.currentClub} unknown={w.unknown}/>}</>:<><FootballCard player={player} owned disabled showPurchase={false}/><p>{w.done}</p></>}</div><button type="button" className="walkout__sound" aria-pressed={!muted} aria-label={language==='uz'?(muted?'Ovozni yoqish':'Ovozni o‘chirish'):language==='ru'?(muted?'Включить звук':'Выключить звук'):(muted?'Enable sound':'Mute sound')} onClick={toggleSound}>{muted?'🔇':'🔊'}</button>{step===3&&<button type="button" className="walkout__replay" onClick={()=>setStep(-1)}>{language==='uz'?'Qayta ko?rish':language==='ru'?'?????????? ?????':'Replay'}</button>}{step===3&&<button type="button" className="arcade-button walkout__continue" disabled={!card.revealed} onClick={onContinue}>{language==='uz'?'Davom etish':language==='ru'?'Продолжить':'Continue'} →</button>}{step>=0&&step<3&&<button className="walkout__skip" type="button" onClick={()=>setStep(3)}>{w.skip}</button>}</div>;
}
