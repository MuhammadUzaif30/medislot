import { useEffect, useRef, useState } from 'react';
import { FLIGHT } from './hero-flight.js';

/**
 * Downloads the footage in full before showing it. Seeking inside a local copy is instant, where a
 * streamed video would stall on every jump. Waits for `enabled` so it never competes with the
 * first photo. If anything fails, the hero simply stays on its photos.
 */
export function useFlightVideo(enabled) {
  const videoRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!enabled) return undefined;
    const video = videoRef.current;
    const source = FLIGHT.sources.find(({ type }) => video.canPlayType(type));
    if (!source) return undefined;

    const controller = new AbortController();
    const { signal } = controller;
    let objectUrl;

    const load = async () => {
      try {
        const response = await fetch(source.src, { signal });
        if (!response.ok) return;
        objectUrl = URL.createObjectURL(await response.blob());
        if (signal.aborted) return URL.revokeObjectURL(objectUrl);
        video.addEventListener('loadeddata', () => setReady(true), { once: true, signal });
        video.src = objectUrl;
        video.load();
      } catch (error) {
        if (!signal.aborted) console.warn('The hero video could not load:', error.message);
      }
    };
    load();

    return () => {
      controller.abort();
      setReady(false);
      if (objectUrl) {
        video.removeAttribute('src');
        video.load();
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [enabled]);

  return { videoRef, ready };
}
