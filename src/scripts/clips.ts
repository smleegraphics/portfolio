// Plays every video[data-play]: 'view' while it is on screen, 'hover' while its card is pointed at.
// Nothing plays for people who asked their device for less motion.
const canHover = matchMedia('(hover: hover)').matches;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FADE_MS = 450; // matches the opacity transition above

const wanted = new WeakSet<HTMLVideoElement>();

function play(video: HTMLVideoElement) {
  wanted.add(video);
  video
    .play()
    .then(() => wanted.has(video) && video.classList.add('playing'))
    .catch(() => {}); // autoplay refused: the still picture stays
}

function pause(video: HTMLVideoElement) {
  wanted.delete(video);
  video.pause();
}

// Fade back to the still, then start from the beginning next time.
function reset(video: HTMLVideoElement) {
  pause(video);
  video.classList.remove('playing');
  setTimeout(() => {
    if (!wanted.has(video)) video.currentTime = 0;
  }, FADE_MS);
}

if (!reducedMotion) {
  const onScreen = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        const video = target as HTMLVideoElement;
        isIntersecting ? play(video) : pause(video);
      }
    },
    { threshold: 0.35 },
  );

  document.querySelectorAll<HTMLVideoElement>('video[data-play]').forEach((video) => {
    const link = video.closest('a');
    if (video.dataset.play === 'view' || !canHover || !link) {
      onScreen.observe(video);
      return;
    }
    link.addEventListener('pointerenter', () => play(video));
    link.addEventListener('pointerleave', () => reset(video));
    link.addEventListener('focus', () => play(video));
    link.addEventListener('blur', () => reset(video));
  });
}
