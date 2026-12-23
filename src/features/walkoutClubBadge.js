import {teamCatalogue} from './starterCards.js';

export const clubKey=value=>(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\./g,'').replace(/\b(fc|cf|afc|sc|sk|jk|fk)\b/g,'').replace(/[^a-z0-9]/g,'');
const aliases={
 'RC Deportivo':'Deportivo','Deportivo de A Coruña':'Deportivo','SSC Napoli':'Napoli','Inter Milan':'Internazionale','Como 1907':'Como','Mainz 05':'Mainz','1. FC Köln':'FC Cologne',
 'Olympique Marseille':'Marseille','LOSC Lille':'Lille','Olympique Lyonnais':'Lyon','Stade Brestois':'Brest','RC Lens':'Lens','OGC Nice':'Nice','Ajax':'Ajax Amsterdam','AFC Ajax':'Ajax Amsterdam',
 'Feyenoord':'Feyenoord Rotterdam','SL Benfica':'Benfica','Athletico Paranaense':'Athletico-PR','Al Ahli Saudi':'Al Ahli','Al Hilal SFC':'Al Hilal','US Sassuolo Calcio':'Sassuolo','N.E.C.':'NEC Nijmegen',
 'S.C. Corinthians Paulista':'Corinthians','Galatasaray S.K.':'Galatasaray','Beşiktaş J.K.':'Besiktas','Fenerbahçe Istanbul':'Fenerbahce','Real Betis Balompié':'Real Betis',
 'RC Strasbourg Alsace':'Strasbourg','İstanbul Başakşehir F.K.':'Istanbul Basaksehir','Bologna F.C. 1909':'Bologna','F.C. Bunyodkor':'Bunyodkor',
 'FC Aktobe':'Aktobe','Cagliari Calcio':'Cagliari','Club Atlético Rosario Central':'Rosario Central','Club Atlético River Plate':'River Plate','Botafogo F.R.':'Botafogo','Sociedade Esportiva Palmeiras':'Palmeiras','Levante UD':'Levante','Udinese Calcio':'Udinese',
};
const byName=new Map(teamCatalogue.teams.map(team=>[clubKey(team.name),team]));
const byAlias=new Map(Object.entries(aliases).map(([name,target])=>[clubKey(name),byName.get(clubKey(target))]));
// Team IDs from ESPN's league team listings, used where the local catalogue has no club entry.
const extraEspnIds=new Map(Object.entries({'West Ham United F.C.':'371','Burnley F.C.':'379','Sheffield United F.C.':'398','VfL Wolfsburg':'138','Girona FC':'9812','U.C. Sampdoria':'2734','Modena F.C.':'2573','FC Red Bull Salzburg':'191','Fenerbah?e':'436','Los Angeles FC':'18966'}).map(([name,id])=>[clubKey(name),id]));

export function walkoutClubBadge(name){
 const key=clubKey(name),team=byAlias.get(key)||byName.get(key);
 if(!team){const id=extraEspnIds.get(key);return id?`https://a.espncdn.com/i/teamlogos/soccer/500/${id}.png`:null;}
 if(team.badge)return team.badge;
 const espn=/^espn:(\d+)$/.exec(team.id);
 return espn?`https://a.espncdn.com/i/teamlogos/soccer/500/${espn[1]}.png`:null;
}
