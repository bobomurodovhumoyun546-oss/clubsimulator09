// Hero is a card designation for the walkout presentation, not a change to the player's real career.
export const isWalkoutRetired=player=>Boolean(player.isRetired||player.deathDate||player.isHero||player.category==='hero'||player.category==='heroes'||player.cardEdition==='hero');
