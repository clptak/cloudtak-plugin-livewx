/**
 * The part of MapLibre's Popup that LiveWX uses. A runtime plugin bundle cannot import
 * the host's maplibre-gl, so this positions an element against the map itself and
 * relies on the `maplibregl-popup` styles CloudTAK already loads.
 */
import type { LiveWxMap } from '../core/map-types.ts';

export type PopupAnchor =
    | 'center' | 'top' | 'bottom' | 'left' | 'right'
    | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

/** Per anchor: CSS translate of the element, then the direction of the pixel offset. */
const PLACEMENT: Record<PopupAnchor, [string, number, number]> = {
    center: ['-50%,-50%', 0, 0],
    top: ['-50%,0', 0, 1],
    bottom: ['-50%,-100%', 0, -1],
    left: ['0,-50%', 1, 0],
    right: ['-100%,-50%', -1, 0],
    'top-left': ['0,0', Math.SQRT1_2, Math.SQRT1_2],
    'top-right': ['-100%,0', -Math.SQRT1_2, Math.SQRT1_2],
    'bottom-left': ['0,-100%', Math.SQRT1_2, -Math.SQRT1_2],
    'bottom-right': ['-100%,-100%', -Math.SQRT1_2, -Math.SQRT1_2],
};

export interface PopupOptions {
    anchor: PopupAnchor;
    offset: number;
    maxWidth: string;
    className: string;
}

/** Show HTML pinned to a map location. A map click or the close button dismisses it. */
export function openPopup(
    map: LiveWxMap,
    lngLat: { lng: number; lat: number },
    html: string,
    opts: PopupOptions,
): { remove: () => void } {
    const root = document.createElement('div');
    root.className = `maplibregl-popup maplibregl-popup-anchor-${opts.anchor} ${opts.className}`;
    root.style.maxWidth = opts.maxWidth;

    const tip = document.createElement('div');
    tip.className = 'maplibregl-popup-tip';
    const content = document.createElement('div');
    content.className = 'maplibregl-popup-content';
    content.innerHTML = html;
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'maplibregl-popup-close-button';
    close.setAttribute('aria-label', 'Close popup');
    close.textContent = '×';
    content.appendChild(close);
    root.append(tip, content);

    const [translate, dx, dy] = PLACEMENT[opts.anchor];
    const place = (): void => {
        const point = map.project?.(lngLat);
        if (!point) return;
        const x = Math.round(point.x + dx * opts.offset);
        const y = Math.round(point.y + dy * opts.offset);
        root.style.transform = `translate(${x}px,${y}px) translate(${translate})`;
    };
    const remove = (): void => {
        map.off('move', place);
        map.off('click', remove);
        root.remove();
    };

    close.addEventListener('click', remove);
    map.on('move', place);
    map.on('click', remove);
    map.getContainer?.().appendChild(root);
    place();

    return { remove };
}
