export const FIELD_COLOR = 0x87ceeb;
export const HERO_COLOR = 0xd74d4d;
export const ANIMAL_COLOR = 0xffffff;
export const ANIMAL_OUTLINE_COLOR = 0xcccccc;
export const YARD_COLOR = 0xe3d26f;
export const HERO_SPEED = 240;
export const FOLLOW_SPEED = 220;
export const FOLLOW_RADIUS = 90;
export const MAX_FOLLOWERS = 5;
export const HERO_RADIUS = 20;
export const ANIMAL_RADIUS = 14;
export const FIELD_PADDING = 32;
export const SAFE_ZONE_PADDING = 32;
export const INITIAL_ANIMAL_RANGE = { min: 3, max: 8 } as const;
export const SPAWN_INTERVAL_RANGE = { min: 5, max: 10 } as const;
export const MAX_ANIMALS_ON_FIELD = 12;
export const PATROL_SPEED = 70;
export const PATROL_TARGET_RADIUS = 160;
export const PATROL_RETARGET_RANGE = { min: 1.6, max: 3.2 } as const;
export const FOLLOW_SLOTS = [
  { distance: 60, lateral: 0 },
  { distance: 70, lateral: 30 },
  { distance: 70, lateral: -30 },
  { distance: 90, lateral: 20 },
  { distance: 90, lateral: -20 },
] as const;
