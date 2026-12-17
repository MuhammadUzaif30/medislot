import { CircleAlert, ImageUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { loadImage } from '../../lib/crop-image.js';
import { IMAGE_ACCEPT, imageProblem } from '../../lib/validation.js';
import { Button } from '../ui/Button.jsx';
import { CropDialog } from './CropDialog.jsx';

const UNREADABLE = 'That file couldn’t be opened as an image. Choose another JPG, PNG or WebP.';

/** Photo picker with a crop step. Hands the cropped blob to `onChange`; nothing is uploaded yet. */
export function AvatarField({ currentUrl, error, onChange, onProblem }) {
  const input = useRef(null);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);

  // Object URLs hold the file in memory until they are released
  useEffect(() => () => URL.revokeObjectURL(photo?.url), [photo]);
  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  const pick = async (event) => {
    const [file] = event.target.files;
    event.target.value = ''; // lets the same file be chosen again
    if (!file) return;
    const problem = imageProblem(file);
    if (problem) {
      onProblem(problem);
      return;
    }
    try {
      setPhoto(await loadImage(file));
      onProblem(null);
    } catch {
      onProblem(UNREADABLE);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-6">
      <img
        src={preview ?? currentUrl}
        alt="Your profile photo"
        data-testid="profile-image-preview"
        className="size-28 rounded-full bg-teal-50 object-cover"
      />
      <div>
        <input
          ref={input}
          type="file"
          accept={IMAGE_ACCEPT}
          onChange={pick}
          tabIndex={-1}
          aria-label="Profile photo file"
          data-testid="profile-image"
          className="sr-only"
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={() => input.current.click()}
          aria-describedby="profile-image-message"
          data-testid="profile-image-choose"
        >
          <ImageUp aria-hidden="true" size={20} strokeWidth={1.5} />
          Change photo
        </Button>
        <p
          id="profile-image-message"
          role={error ? 'alert' : undefined}
          data-testid="profile-image-message"
          className={`mt-2 flex gap-1.5 text-sm ${error ? 'text-danger' : 'text-ink-600'}`}
        >
          {error && (
            <CircleAlert
              aria-hidden="true"
              size={16}
              strokeWidth={1.5}
              className="mt-0.5 shrink-0"
            />
          )}
          {error ?? 'JPG, PNG or WebP, up to 2 MB.'}
        </p>
      </div>

      {photo && (
        <CropDialog
          photo={photo}
          onClose={() => setPhoto(null)}
          onCrop={(blob) => {
            setPreview(URL.createObjectURL(blob));
            onChange(blob);
            setPhoto(null);
          }}
          onError={() => {
            onProblem(UNREADABLE);
            setPhoto(null);
          }}
        />
      )}
    </div>
  );
}
