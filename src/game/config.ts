export const ARENA_CENTER_Z = -10;
export const ARENA_MAX_RADIUS = 72;
export const ARENA_PERIMETER_RADIUS = 78;

export const GAME_CONFIG = {
  challengeDuration: 120, // 2 minutes in seconds
  camera: {
    panMin: -180,
    panMax: 180,
    tiltMin: -80,
    tiltMax: 80,
    zoomMin: 1,
    zoomMax: 10,
    panSpeed: 60, // degrees per second at full stick
    tiltSpeed: 45,
    zoomSpeed: 5,
  },
  gamepad: {
    deadzone: 0.15,
  },
  projectile: {
    speed: 185, // units per second
    damage: 1,
    lifetime: 3, // seconds
    radius: 0.35, // collision radius
  }
};
