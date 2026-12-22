import winterMore from '../data/winterGloryWeeks2to4.json' with {type:'json'};
import winterRoster from '../data/winterGloryWeek1.json' with {type:'json'};
import {withAlternatePositions} from './playerPositions.js';
import {ratingInfo} from './playerRatings.js';
import {normalizeAnswer} from '../lib/gameEngine.js';
import {legendaryRatings} from '../data/legendaryRatings.js';
import {rivalsEventByName} from '../data/rivalsEvent.js';
import {ballonEventByName} from '../data/ballonEvent.js';
import rivalsLegacy from '../data/rivalsLegacy.json' with {type:'json'};
import ballonPortraits from '../data/ballonPortraits.json' with {type:'json'};
const legacyByName=new Map(rivalsLegacy.map(p=>[normalizeAnswer(p.name),p]));
const custom=new Map(legendaryRatings.map(([name,ovr])=>[normalizeAnswer(name),ovr]));

export function simulatorCards(players){
 const existing=players.flatMap(original=>{
  // Older catalogue legend records often omit retirement despite having no current club.
  const retired=Boolean(original.isRetired||original.deathDate||(original.category==='legends'&&!original.currentClub));
  const player=withAlternatePositions(retired?{...original,isRetired:true}:original);
  const peak=ratingInfo(player).overall;
  const normal=normalizeAnswer(player.fullName)==='robert lewandowski'?88:peak;
  const base={...player,basePlayerId:player.id,cardEdition:'normal',cardOverall:normal};
  const legendary=custom.get(normalizeAnswer(player.fullName));
  const cards=peak>=85||legendary?[base,{...player,id:`${player.id}::legendary`,basePlayerId:player.id,cardEdition:'legendary',cardOverall:legendary??Math.min(100,Math.max(95,peak+5))}]:[base];
  const event=ballonEventByName.get(normalizeAnswer(player.fullName));
  const uruguaySuarez=normalizeAnswer(player.fullName)==='luis suarez'&&player.nationality==='Uruguay'&&player.birthDate==='1987-01-24';
  if(event)cards.push({...player,...ballonPortraits[player.fullName],...(uruguaySuarez?{currentClub:'Inter Miami CF',isRetired:false,isHero:false,deathDate:null,positions:['ST',...player.positions.filter(position=>position!=='ST')],primaryPosition:'ST'}:{}),id:`${player.id}::ballondor`,basePlayerId:player.id,cardEdition:'ballondor',cardOverall:event.overall,ballonWinner:event.winner});
  const rival=rivalsEventByName.get(normalizeAnswer(player.fullName));
  const rivalPositions=rival?.position?[rival.position,...player.positions.filter(position=>position!==rival.position)]:player.positions;
  if(rival)cards.push({...player,positions:rivalPositions,primaryPosition:rivalPositions[0],alternatePositions:rivalPositions.slice(1),attributePositions:player.attributePositions||player.positions,id:`${player.id}::rivals`,basePlayerId:player.id,cardEdition:'rivals',cardOverall:rival.overall,rivalsSide:rival.side,rivalsIndex:rival.index,rivalsPortraitCentered:Boolean(rival.portraitCentered),rivalsPortraitPosition:rival.portraitPosition,rivalsRegular:Boolean(rival.regular),replacesBallon:Boolean(rival.replacesBallon),rivalsOpponent:rival.rival,rivalsLegend:Boolean(player.isLegend||player.isRetired||player.deathDate),...(rival.image?{image:rival.image,imageSource:rival.imageSource,imageAuthor:rival.imageAuthor||'User-supplied event portrait',imageLicense:rival.imageLicense||'Rights retained by the original rights holder',portraitStyle:rival.portraitStyle||'photo',portraitZoom:1}:{})});
  const legacy=legacyByName.get(normalizeAnswer(player.fullName));
  if(legacy&&!rival)cards.push({...player,id:`${player.id}::rivals`,basePlayerId:player.id,cardEdition:'rivalsLegacy',cardOverall:legacy.overall,rivalsSide:legacy.side,archived:true});
  return cards;
 });
 const winter=[...winterRoster,...winterMore].map(entry=>{const found=players.find(p=>p.id===entry.imagePlayerId)||players.find(p=>normalizeAnswer(p.fullName)===normalizeAnswer(entry.name));const id=`winter-week${entry.week||1}-${normalizeAnswer(entry.name).replace(/[^a-z0-9]+/g,'-')}`;return {...(found||{}),id,basePlayerId:found?.id||id,fullName:entry.name,nationality:entry.nationality||found?.nationality||null,isRetired:entry.isRetired??found?.isRetired??false,currentClub:entry.isRetired?null:(entry.currentClub||found?.currentClub||null),positions:entry.positions,primaryPosition:entry.positions[0],alternatePositions:entry.positions.slice(1),cardEdition:'winterglory',winterWeek:entry.week||1,cardOverall:entry.overall,cardAttributes:entry.attributes,playStyles:entry.playStyles,marketPrice:entry.marketPrice,tokenPrice:entry.tokenPrice,image:entry.image||found?.image||null,portraitStyle:entry.portraitStyle||found?.portraitStyle||'photo',portraitZoom:1,careerClubs:found?.careerClubs||[]};});
 return [...existing,...winter];
}

export function formationRows(roles){
 const defenders=roles.map((r,i)=>({r,i})).filter(({r})=>['LB','RB','CB','LWB','RWB'].includes(r));
 const forwards=roles.map((r,i)=>({r,i})).filter(({r})=>['ST','LW','RW','CF'].includes(r));
 const midfield=roles.map((r,i)=>({r,i})).filter(({i})=>i>0&&!defenders.some(x=>x.i===i)&&!forwards.some(x=>x.i===i));
 const attacking=midfield.filter(x=>x.r==='CAM'),central=midfield.filter(x=>x.r!=='CAM');
 return [forwards,attacking,central,defenders,[{r:'GK',i:0}]].filter(row=>row.length);
}
