import {useEffect,useState} from 'react';
import {useLanguage} from '../i18n/context';
import FootballCard from './FootballCard';
import {countryCodes} from '../data/countries';
import {flagOf,nationName} from '../games/core/localize';
import {teamCatalogue} from '../features/starterCards';

const clubKey=value=>(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\b(fc|cf|afc|sc)\b/g,'').replace(/[^a-z0-9]/g,'');
const clubBadges=new Map(teamCatalogue.teams.filter(team=>team.badge).map(team=>[clubKey(team.name),team.badge]));
const regions={England:'gb-eng',Scotland:'gb-sct',Wales:'gb-wls','Northern Ireland':'gb-nir'};
function WalkoutFlag({nation,language}){
 const code=regions[nation]||countryCodes[nation]?.toLowerCase(),[failed,setFailed]=useState(false),label=nationName(nation,language);
 return code&&!failed?<img className="walkout__flag" src={`https://flagcdn.com/w320/${code}.png`} alt={label} onError={()=>setFailed(true)}/>:<strong aria-label={label}>{flagOf(nation)}</strong>;
}
function WalkoutClub({club,unknown}){
 const badge=clubBadges.get(clubKey(club)),[failed,setFailed]=useState(false);
 return <><div className="walkout__crest">{badge&&!failed?<img src={badge} alt={club} onError={()=>setFailed(true)}/>:<svg viewBox="0 0 120 150" role="img" aria-label={club||unknown}><path d="M10 8h100v72c0 28-18 48-50 61C28 128 10 108 10 80Z" fill="#edf2ff" stroke="#8caddb" strokeWidth="5"/><path d="M16 15h88v61H16z" fill="#b8d2fb"/><path d="M26 70c18-18 50-18 68 0-4 26-17 44-34 50-18-7-29-24-34-50Z" fill="#345788"/><circle cx="60" cy="75" r="14" fill="#fff"/><path d="m60 65 8 6-3 9H55l-3-9Z" fill="#253b5b"/></svg>}</div><span className="walkout__club-name">{club||unknown}</span></>;
}

const words={
 uz:{country:'Davlat',position:'Pozitsiya',club:'Klub',retired:'Faoliyatini tugatgan',unknown:'Ma’lumot mavjud emas',skip:'O‘tkazib yuborish',done:'Futbolchi tarkibingizga qo‘shildi'},
 en:{country:'Country',position:'Position',club:'Club',retired:'Retired',unknown:'Information unavailable',skip:'Skip',done:'Player added to your squad'},
 ru:{country:'Страна',position:'Позиция',club:'Клуб',retired:'Завершил карьеру',unknown:'Нет данных',skip:'Пропустить',done:'Игрок добавлен в состав'},
};
export default function PackWalkout({player,card,onReveal}){
 const {language}=useLanguage(),w=words[language]||words.en;
 const [step,setStep]=useState(card.revealed?3:0);
 useEffect(()=>{if(card.revealed||step>=3)return;const timer=setTimeout(()=>setStep(current=>current+1),step<2?1000:1450);return()=>clearTimeout(timer);},[step,card.revealed]);
 useEffect(()=>{if(step===3&&!card.revealed)onReveal();},[step,card.revealed,onReveal]);
 if(!player)return null;
 const retired=player.isRetired||player.deathDate;
 const theme=player.cardEdition==='rivals'?'rivals':player.cardEdition==='ballondor'?'ballondor':player.cardEdition==='legendary'?'legendary':retired?'retired':'base';
 return <div className="walkout" data-theme={theme} role="region" aria-label="Walkout"><div className="walkout__lights"/><div className="walkout__stage" key={step} aria-live="polite">{step===0?<><small>{w.country}</small><WalkoutFlag nation={player.nationality} language={language}/></>:step===1?<><small>{w.position}</small><strong>{player.positions?.[0]||w.unknown}</strong></>:step===2?<><small>{retired?w.retired:w.club}</small>{retired?<div className="walkout__boots" aria-label={w.retired}><span>⚽</span><span>👟</span><span>👟</span></div>:<WalkoutClub club={player.currentClub} unknown={w.unknown}/>}</>:<><FootballCard player={player} owned disabled showPurchase={false}/><p>{w.done}</p></>}</div>{step<3&&<button className="walkout__skip" type="button" onClick={()=>setStep(3)}>{w.skip}</button>}</div>;
}
