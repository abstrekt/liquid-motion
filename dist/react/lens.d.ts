export type Lens = {
    filter: string;
    el: SVGSVGElement;
    image: SVGElement;
    maps: SVGElement[];
    soft: SVGElement;
    w: number;
    h: number;
};
/** A lens for a control of this size, that may reach `past` pixels over its edge. */
export declare function lens(width: number, height: number, past: number): Lens;
/** Puts the ring's outer edge `far` pixels from a point, at a strength of 0 to 1 (more with more liquid). */
export declare function pass({ image, maps, soft, w, h }: Lens, x: number, y: number, far: number, strength: number): void;
