/** Keeps `el` inside the dialog on top, or in `spot` when none is open. Under an open dialog nothing can be pressed or
 *  reached by keyboard, so what must stay usable, such as a toast, has to live inside it. Returns `place`, which puts it right at
 *  once, and `stop`. */
export function onTop(el, spot) {
    // In the order they were opened: the last one lies on top, wherever it is in the page.
    let open = [...document.querySelectorAll('dialog:modal')];
    const place = () => {
        open = open.filter((d) => d.isConnected && d.matches(':modal'));
        const home = open.at(-1) ?? spot;
        if (el.parentElement === home)
            return;
        // Moved, its own focus would be lost.
        const had = el.contains(document.activeElement) ? document.activeElement : null;
        home.append(el);
        el.showPopover?.();
        had?.focus();
    };
    const watch = new MutationObserver((records) => {
        for (const { target } of records)
            if (target instanceof HTMLDialogElement) {
                open = open.filter((d) => d !== target);
                if (target.matches(':modal'))
                    open.push(target);
            }
        place();
    });
    watch.observe(document, { subtree: true, attributes: true, attributeFilter: ['open'] });
    place();
    return { place, stop: () => watch.disconnect() };
}
