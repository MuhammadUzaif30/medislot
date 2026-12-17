import { useState } from 'react';
import { AuthScene } from './AuthScene.jsx';

const isPassword = (target) => target.matches('input[autocomplete$="password"]');

/**
 * Form on one side, an animated scene that reacts to it on the other. The scene sits on top on
 * phones.
 *
 * @param {object} props
 * @param {boolean[]} props.done which form fields are filled in correctly, in order
 * @param {boolean} props.failed whether the last attempt was refused
 * @param {string} props.headline what the scene says right now; `*words*` are emphasised
 */
export function AuthLayout({ title, intro, children, footer, done, failed, headline }) {
  const [covered, setCovered] = useState(false);
  const ready = done.every(Boolean);

  return (
    <div className="grid md:min-h-svh md:grid-cols-2">
      <div className="h-84 px-3 pt-22 md:order-last md:h-auto md:pr-6 md:pb-6 md:pl-0">
        {/* Stays in view while a long form scrolls */}
        <div className="h-full md:sticky md:top-22 md:h-[calc(100svh-7rem)]">
          <AuthScene
            done={done}
            covered={covered}
            failed={failed}
            headline={covered && !ready ? 'No *peeking.*' : headline}
          />
        </div>
      </div>
      <div className="flex justify-center px-6 py-12 md:items-center md:pt-28 lg:px-12 lg:pb-16">
        <div
          className="auth-form w-full max-w-md"
          onFocus={({ target }) => setCovered(isPassword(target))}
          onBlur={() => setCovered(false)}
        >
          <h1 className="heading-lg -mb-[0.22em] overflow-y-clip pb-[0.22em] text-auth">
            <span className="block">{title}</span>
          </h1>
          <p className="mt-4 text-ink-600">{intro}</p>
          {children}
          <p className="mt-8 border-t border-sand-200 pt-6 text-ink-600">{footer}</p>
        </div>
      </div>
    </div>
  );
}
