/** Only a stationary press toggles the overlays. Spotlight still owns drags and zoom. */
export function installAlbumViewerOverlay(viewer, showingPhoto) {
  const track = viewer.querySelector('.spl-track');
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let press = null;

  const clearPress = () => { press = null; };
  const moved = event => Math.hypot(event.clientX - press.x, event.clientY - press.y) > 4;

  track.addEventListener('pointerdown', event => {
    press = event.isPrimary && event.button === 0 && showingPhoto()
      ? { id: event.pointerId, x: event.clientX, y: event.clientY }
      : null;
  }, options);
  track.addEventListener('pointermove', event => {
    if (press?.id === event.pointerId && moved(event)) clearPress();
  }, options);
  track.addEventListener('pointerup', event => {
    if (press?.id === event.pointerId && event.button === 0 && !moved(event) && showingPhoto()) {
      if (viewer.hasAttribute('data-album-overlays-hidden')) {
        viewer.removeAttribute('data-album-overlays-hidden');
      } else {
        viewer.setAttribute('data-album-overlays-hidden', event.pointerType);
      }
    }
    clearPress();
  }, options);
  track.addEventListener('pointerleave', clearPress, options);
  track.addEventListener('pointercancel', clearPress, options);

  return () => {
    listeners.abort();
    viewer.removeAttribute('data-album-overlays-hidden');
  };
}
