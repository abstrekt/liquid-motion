import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { icons } from './icons.generated.js';
import { cx } from './shared.js';
const inside = (svg) => svg.slice(svg.indexOf('>', svg.indexOf('<svg')) + 1, svg.lastIndexOf('</svg>'));
/**
 * Hidden from screen readers unless it has a `label`. For an icon the package doesn't draw, give the whole `<svg>…</svg>`
 * as `svg` (a 24 by 24 line drawing) and any `name`: it then looks and moves like the others. Only give drawings you trust.
 */
export function Icon({ name, svg, size, label, className, ...rest }) {
    return (_jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", role: label ? 'img' : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, ...rest, "data-icon": name, className: cx('ui-icon', size && `ui-icon-${size}`, className), children: _jsx("g", { dangerouslySetInnerHTML: { __html: svg === undefined ? icons[name] : inside(svg) } }) }));
}
export const showIcon = (icon, size) => (typeof icon === 'string' ? _jsx(Icon, { name: icon, size: size }) : icon);
/** A word that turns bold when picked, with room kept for it. */
export const Steady = ({ text }) => _jsxs("span", { className: "ui-steady", children: [text, _jsx("span", { "aria-hidden": true, children: text })] });
