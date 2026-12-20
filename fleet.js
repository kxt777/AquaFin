(() => {
 const autoplay = !matchMedia('(prefers-reduced-motion: reduce)').matches;
 const films = [...document.querySelectorAll('.film')].map(el => ({
  video: el.querySelector('video'),
  button: el.querySelector('button'),
  title: el.closest('.trial, .survey').querySelector('h2, h3').textContent,
  visible: false,
  auto: autoplay
 }));

 function play(film) {
  film.video.play().catch(err => {
   // Leave the play button available if the browser blocks autoplay.
   if (err.name !== 'AbortError') film.auto = false;
  });
 }

 function sync() {
  for (const film of films) {
   if (!film.visible || document.hidden) film.video.pause();
  }
  if (document.hidden || films.some(f => !f.video.paused)) return;
  const next = films.find(f => f.visible && f.auto && !f.video.ended);
  if (next) play(next);
 }

 // Keep a single point of focus when multiple clips are on screen.
 const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
   const film = films.find(f => f.video === entry.target);
   film.visible = entry.intersectionRatio >= .55;
  }
  sync();
 }, {threshold: .55});

 for (const film of films) {
  const {video, button, title} = film;
  function updateButton() {
   const action = video.ended ? 'Replay' : video.paused ? 'Play' : 'Pause';
   button.classList.toggle('playing', !video.paused);
   button.classList.toggle('ended', video.ended);
   button.setAttribute('aria-label', action + ' ' + title);
  }
  video.addEventListener('play', updateButton);
  video.addEventListener('pause', updateButton);
  video.addEventListener('ended', () => {
   updateButton();
   sync();
  });
  button.addEventListener('click', () => {
   if (video.paused) {
    // Continue from the selected clip instead of jumping back to a skipped one.
    for (const other of films) {
     if (other !== film) other.video.pause();
     other.auto = autoplay && films.indexOf(other) >= films.indexOf(film);
    }
    play(film);
   } else {
    film.auto = false;
    video.pause();
   }
  });
  observer.observe(video);
 }
 document.addEventListener('visibilitychange', sync);
})();
