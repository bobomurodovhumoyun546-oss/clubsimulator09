import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {normalizePlayers} from '../src/games/core/players.js';
import {simulatorCards} from '../src/features/simulatorCards.js';
import {isWalkoutRetired} from '../src/features/walkoutStatus.js';
import {walkoutClubBadge} from '../src/features/walkoutClubBadge.js';

test('only explicitly marked heroes use the retired walkout',()=>{
 for(const player of [{isHero:true},{category:'hero'},{category:'heroes'},{cardEdition:'hero'},{isRetired:true},{deathDate:'2000-01-01'}])assert.equal(isWalkoutRetired(player),true);
 assert.equal(isWalkoutRetired({isLegend:true,cardEdition:'legendary'}),false);
 assert.equal(isWalkoutRetired({currentClub:'Inter Miami CF'}),false);
});
test('Uruguayan Luis Suarez Ballon d’Or card is 99 ST and shows Inter Miami',async()=>{
 const players=normalizePlayers(JSON.parse(await readFile(new URL('../public/game-data/players.json',import.meta.url),'utf8')));
 const player=simulatorCards(players).find(p=>p.cardEdition==='ballondor'&&p.birthDate==='1987-01-24'&&p.nationality==='Uruguay'&&p.fullName.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()==='luis suarez');
 assert.ok(player);assert.equal(player.cardOverall,99);assert.equal(player.positions[0],'ST');assert.equal(player.currentClub,'Inter Miami CF');assert.equal(isWalkoutRetired(player),false);assert.ok(walkoutClubBadge(player.currentClub));
});
