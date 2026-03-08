export const TANK_CONFIG = {
  width: 10,
  height: 8,
  depth: 4,
  waterColor: "#0d3d6e",
  ambientLight: 0.4,
};

export const PEBBLE_DATA = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  x: (Math.random() - 0.5) * 9,
  z: (Math.random() - 0.5) * 3,
  size: 0.12 + Math.random() * 0.22,
  hue: Math.random() * 0.1,
}));

export const BUBBLE_COUNT = 60;
export const PARTICLE_COUNT = 200;
