'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from 'react';
import { Button } from './Button.js';
import { Icon, showIcon } from './Icon.js';
import { cx } from './shared.js';
export function IconButton({ icon, label, kind = 'quiet', className, ...rest }) {
    return _jsx(Button, { "aria-label": label, title: label, ...rest, kind: kind, className: cx('ui-button-icon', className), children: showIcon(icon) });
}
/** Copies `text`, and says so for two seconds. */
export function CopyButton({ text, label = 'Copy', copiedLabel = 'Copied', kind = 'quiet', size = 'small', ...rest }) {
    const [copied, setCopied] = useState(false), timer = useRef(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);
    const copy = async () => {
        // Refused by the browser, or not a safe page: nothing was copied, so the label stays.
        try {
            await navigator.clipboard.writeText(text);
        }
        catch {
            return;
        }
        clearTimeout(timer.current);
        setCopied(true);
        timer.current = setTimeout(() => setCopied(false), 2000);
    };
    return (_jsxs(Button, { ...rest, kind: kind, size: size, onClick: copy, children: [_jsxs("span", { className: "ui-swap", children: [_jsxs("span", { "aria-hidden": copied, children: [_jsx(Icon, { name: "copy", size: "small" }), label] }), _jsxs("span", { "aria-hidden": !copied, children: [_jsx(Icon, { name: "check", size: "small" }), copiedLabel] })] }), _jsx("span", { className: "ui-hidden", role: "status", children: copied ? copiedLabel : '' })] }));
}
/** `external` opens a new tab, and says so. */
export function Link({ external, className, children, ...rest }) {
    return _jsxs("a", { ...(external && { target: '_blank', rel: 'noreferrer' }), ...rest, className: cx('ui-link', className), children: [children, external && _jsx(Icon, { name: "external-link", label: "(opens in a new tab)" })] });
}
