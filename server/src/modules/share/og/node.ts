/**
 * The element tree satori renders: the same `{ type, props }` shape React elements have, built
 * without React. Satori lays out with flexbox only, so every box with more than one child needs
 * `display: flex`, which `box` sets by default.
 */
export interface OgNode {
  type: string;
  props: {
    style?: Record<string, string | number>;
    children?: OgChild | OgChild[];
    src?: string;
    width?: number;
    height?: number;
  };
}

export type OgChild = OgNode | string | number | null | false;

export type Style = Record<string, string | number>;

// Satori sizes boxes as content-box by default; border-box keeps the fixed 1200×630 sums simple.
const BASE: Style = { display: "flex", boxSizing: "border-box" };

export function box(style: Style, ...children: OgChild[]): OgNode {
  return { type: "div", props: { style: { ...BASE, ...style }, children } };
}

export function text(style: Style, value: string | number): OgNode {
  return { type: "div", props: { style: { ...BASE, ...style }, children: String(value) } };
}

export function image(src: string, size: number, style: Style = {}): OgNode {
  return { type: "img", props: { src, width: size, height: size, style } };
}
