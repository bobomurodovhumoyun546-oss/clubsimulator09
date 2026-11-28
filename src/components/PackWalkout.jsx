import {useEffect,useState} from 'react';
import {useLanguage} from '../i18n/context';
import FootballCard from './FootballCard';
import {playerPrice} from '../features/playerEconomy';

const words={
 uz:{country:'Davlat',position:'Pozitsiya',club:'Klub',retired:'Faoliyatini tugatgan',unknown:'Ma’lumot mavjud emas',skip:'O‘tkazib yuborish',done:'Futbolchi tarkibingizga qo‘shildi'},
 en:{country:'Country',position:'Position',club:'Club',retired:'Retired',unknown:'Information unavailable',skip:'Skip',done:'Player added to your squad'},
 ru:{country:'Страна',position:'Позиция',club:'Клуб',retired:'Завершил карьеру',unknown:'Нет данных',skip:'Пропустить',done:'Игрок добавлен в состав'},
};
export default function PackWalkout({player,card,onReveal}){
 const {language}=useLanguage(),w=words[language]||words.en;
 const [step,setStep]=useState(card.revealed?3:0);
 useEffect(()=>{if(card.revealed||step>=3)return;const timer=setTimeout(()=>setStep(current=>current+1),1450);return()=>clearTimeout(timer);},[step,card.revealed]);
 useEffect(()=>{if(step===3&&!card.revealed)onReveal();},[step,card.revealed,onReveal]);
 if(!player)return null;
 const retired=player.isRetired||player.deathDate;
 return <div className="walkout" role="region" aria-label="Walkout"><div className="walkout__lights"/><div className="walkout__stage" key={step} aria-live="polite">{step===0?<><small>{w.country}</small><strong>{player.nationality||w.unknown}</strong></>:step===1?<><small>{w.position}</small><strong>{player.positions?.[0]||w.unknown}</strong></>:step===2?<><small>{retired?w.retired:w.club}</small>{retired?<div className="walkout__boots" aria-label={w.retired}><span>⚽</span><span>👟</span><span>👟</span></div>:<strong>{player.currentClub||w.unknown}</strong>}</>:<><FootballCard player={player} price={playerPrice(player)} owned disabled/><p>{w.done}</p></>}</div>{step<3&&<button className="walkout__skip" type="button" onClick={()=>setStep(3)}>{w.skip}</button>}</div>;
}
