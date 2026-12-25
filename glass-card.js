const video = document.getElementById('bg-video');
const card = document.querySelector('[data-glass-card]');
const container = document.getElementById('dup-video-container');
const canvas = document.getElementById('dup-image');

if (video && card && container && canvas) {
  const ctx = canvas.getContext('2d');
  const DUP_PIXEL_RATIO = 1;

  const render = () => {
    const rect = card.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;

    if (!rect.width || !rect.height || !video.videoWidth || !video.videoHeight) {
      requestAnimationFrame(render);
      return;
    }

    /*
     * Sizing the duplicate to the viewport rather than to the card is deliberate.
     * The filter shifts each colour channel by a different amount, so the filtered
     * element's own leading edges show hard channel-separation bands. At viewport
     * size those bands fall outside the card and only clean refraction shows.
     */
    container.style.left = `${-rect.left}px`;
    container.style.top = `${-rect.top}px`;
    container.style.width = `${vw}px`;
    container.style.height = `${vh}px`;

    /*
     * The duplicate stays at 1x even on retina. The SVG filter's cost scales with
     * pixel count, and what shows through is a soft refraction where 4x the filter
     * work buys nothing.
     */
    const width = Math.round(vw * DUP_PIXEL_RATIO);
    const height = Math.round(vh * DUP_PIXEL_RATIO);

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    const cover = Math.max(vw / video.videoWidth, vh / video.videoHeight);
    const sw = vw / cover;
    const sh = vh / cover;
    const sx = (video.videoWidth - sw) / 2;
    const sy = (video.videoHeight - sh) / 2;

    try {
      ctx.drawImage(video, sx, sy, sw, sh, 0, 0, width, height);
    } catch {
      // The current frame may not be decodable yet; the next rAF retries.
    }

    requestAnimationFrame(render);
  };

  requestAnimationFrame(render);
}
