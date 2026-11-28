import {test} from 'node:test';
import assert from 'node:assert/strict';
import {walkoutClubBadge} from '../src/features/walkoutClubBadge.js';
import {teamCatalogue} from '../src/features/starterCards.js';

test('walkout uses the correct real club badges for aliases and punctuation',()=>{
 for(const [alias,name] of [['SSC Napoli','Napoli'],['Inter Milan','Internazionale'],['Olympique Marseille','Marseille'],['Manchester City F.C.','Manchester City'],['Ajax','Ajax Amsterdam'],['Real Betis Balompié','Real Betis']]){
  const team=teamCatalogue.teams.find(entry=>entry.name===name);
  assert.ok(team?.badge,`Missing catalogue badge for ${name}`);
  assert.equal(walkoutClubBadge(alias),team.badge);
 }
 assert.equal(walkoutClubBadge('Al Nassr'),'https://a.espncdn.com/i/teamlogos/soccer/500/817.png');
 assert.equal(walkoutClubBadge('Al Ittihad'),'https://a.espncdn.com/i/teamlogos/soccer/500/2276.png');
 assert.equal(walkoutClubBadge('West Ham United F.C.'),'https://a.espncdn.com/i/teamlogos/soccer/500/371.png');
 assert.equal(walkoutClubBadge('VfL Wolfsburg'),'https://a.espncdn.com/i/teamlogos/soccer/500/138.png');
 assert.equal(walkoutClubBadge('Unknown Imaginary FC'),null);
});
