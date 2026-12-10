// Layout of the albums in the vinyl stand
export const ZOFFSET = 0.05; // offset from the back of the albums slot
export const SPACING = 0.04; // space between albums
export const RISE = 0.002; // y offset between each album
export const LEAN = -0.08; // tilt of the album sleeve
export const SLEEVE_H = 0.315; // height of the sleeve
export const CLEAR = 0.04; // extra clearance when lifting over the stack

// Browse animation timing
export const ARC_TIME = 1.1;
export const DROP_AT = 0.8;
export const SHUFFLE_DELAY = 0.35;
export const SHUFFLE_TIME = 0.4;

// Switch animation
export const SLIDE_OUT = 0.37; // how far the disc slides out of the sleeve
export const FLY_ARC = 0.09; // how high the disc arcs while flying
export const FLY_TIME = 1.2;

// How high a sleeve has to rise to go over all the ones in front
export const liftFor = (count: number) =>
    (SLEEVE_H + RISE * count + CLEAR) / Math.cos(LEAN);

// Rest position of the sleeve at a 'depth' in a stack of 'count'
export const stackPosition = (depth: number, count: number) => ({
    y: depth * RISE,
    z: (count - 1 - depth) * SPACING + ZOFFSET,
});

// Returns true when an album is moving from one end of the stack to the other
export const isWrap = (
    prev: number,
    depth: number,
    count: number,
    dir: 1 | -1,
) =>
    (dir === 1 && prev === 0 && depth === count - 1) ||
    (dir === -1 && prev === count - 1 && depth === 0);
