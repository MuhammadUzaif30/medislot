import { useState } from 'react';
import { clampOffset, coverSize, cropToBlob } from '../../lib/crop-image.js';
import { Button } from '../ui/Button.jsx';
import { Dialog } from '../ui/Dialog.jsx';

const FRAME = 256;
const MAX_ZOOM = 3;
const STEP = 8;
const ARROWS = {
  ArrowLeft: { x: -STEP, y: 0 },
  ArrowRight: { x: STEP, y: 0 },
  ArrowUp: { x: 0, y: -STEP },
  ArrowDown: { x: 0, y: STEP },
};
const CENTRE = { x: 0, y: 0 };

/** Round crop preview. Drag the photo, or use the arrow keys, and zoom with the slider. */
export function CropDialog({ photo, onClose, onCrop, onError }) {
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState(CENTRE);
  const [dragFrom, setDragFrom] = useState(null);
  const size = coverSize(photo, FRAME, zoom);

  const moveTo = (next) => setOffset(clampOffset(photo, FRAME, zoom, next));

  return (
    <Dialog
      open
      onClose={onClose}
      title="Position your photo"
      testId="crop-dialog"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} data-testid="crop-cancel">
            Cancel
          </Button>
          <Button
            onClick={() => cropToBlob(photo, FRAME, zoom, offset).then(onCrop, onError)}
            data-testid="crop-confirm"
          >
            Use photo
          </Button>
        </>
      }
    >
      <p className="mt-2 text-sm text-ink-600" id="crop-help">
        Drag the photo, or use the arrow keys.
      </p>
      <div
        role="application"
        tabIndex={0}
        aria-label="Photo position"
        aria-describedby="crop-help"
        data-testid="crop-frame"
        className="relative mx-auto mt-6 size-64 cursor-grab touch-none overflow-hidden rounded-full bg-sand-100 select-none active:cursor-grabbing"
        onKeyDown={(event) => {
          const step = ARROWS[event.key];
          if (!step) return;
          event.preventDefault();
          moveTo({ x: offset.x + step.x, y: offset.y + step.y });
        }}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          setDragFrom({ x: event.clientX - offset.x, y: event.clientY - offset.y });
        }}
        onPointerMove={(event) => {
          if (dragFrom) moveTo({ x: event.clientX - dragFrom.x, y: event.clientY - dragFrom.y });
        }}
        onPointerUp={() => setDragFrom(null)}
        onPointerCancel={() => setDragFrom(null)}
      >
        <img
          src={photo.url}
          alt=""
          draggable={false}
          className="absolute top-1/2 left-1/2 max-w-none"
          style={{
            width: size.width,
            height: size.height,
            transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
          }}
        />
      </div>
      <label htmlFor="crop-zoom" className="mt-6 block text-sm font-medium">
        Zoom
      </label>
      <input
        id="crop-zoom"
        type="range"
        min={1}
        max={MAX_ZOOM}
        step={0.05}
        value={zoom}
        data-testid="crop-zoom"
        onChange={(event) => {
          const next = Number(event.target.value);
          setZoom(next);
          setOffset(clampOffset(photo, FRAME, next, offset));
        }}
        className="mt-1 h-11 w-full accent-teal-800"
      />
    </Dialog>
  );
}
