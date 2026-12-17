import { cx } from '@site/lib/cx.js';
import { IMAGE_ACCEPT } from '@site/lib/validation.js';
import { CircleAlert, ImageUp } from 'lucide-react';
import { useEffect, useState } from 'react';

/** Drop a photo or click to choose one. Previewed in the same 4:5 shape as the patient site. */
export function ImageDropzone({ file, error, onChange }) {
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState(null);

  // Object URLs hold the file in memory until they are released
  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  const pick = (next) => {
    if (!next) return;
    setPreview(URL.createObjectURL(next));
    onChange(next);
  };
  const showPreview = file && preview && !error;

  return (
    <div>
      <p id="doctor-image-label" className="mb-2 text-sm font-medium">
        Profile image
      </p>
      <label
        data-testid="add-doctor-dropzone"
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          pick(event.dataTransfer.files[0]);
        }}
        className={cx(
          'relative flex aspect-4/5 w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-card border border-dashed p-6 text-center transition has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-teal-600',
          error ? 'border-danger' : 'border-sand-500 hover:border-teal-800',
          dragging ? 'bg-teal-50' : 'bg-sand-100/50',
        )}
      >
        <input
          type="file"
          accept={IMAGE_ACCEPT}
          aria-labelledby="doctor-image-label"
          aria-describedby="add-doctor-image-message"
          aria-invalid={error ? true : undefined}
          data-testid="add-doctor-image"
          className="sr-only"
          onChange={(event) => {
            pick(event.target.files[0]);
            event.target.value = ''; // lets the same file be chosen again
          }}
        />
        {showPreview ? (
          <>
            <img
              src={preview}
              alt="Preview of the profile image"
              data-testid="add-doctor-image-preview"
              className="absolute inset-0 size-full object-cover"
            />
            <span className="absolute inset-x-3 bottom-3 rounded-control bg-sand-50 py-2.5 text-sm font-medium text-teal-800">
              Choose another
            </span>
          </>
        ) : (
          <>
            <ImageUp aria-hidden="true" size={24} strokeWidth={1.5} className="text-teal-600" />
            <span className="mt-3 font-medium">Drop a photo here</span>
            <span className="text-sm text-teal-800 underline underline-offset-4">
              or choose a file
            </span>
          </>
        )}
      </label>
      <p
        id="add-doctor-image-message"
        role={error ? 'alert' : undefined}
        className={cx('mt-2 flex gap-1.5 text-sm', error ? 'text-danger' : 'text-ink-600')}
      >
        {error && (
          <CircleAlert aria-hidden="true" size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" />
        )}
        {error ?? 'JPG, PNG or WebP, up to 2 MB. Upright photos fit best.'}
      </p>
    </div>
  );
}
