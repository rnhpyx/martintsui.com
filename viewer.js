// Opens photos in a pop-up viewer on top of the page.
// Every photo is shown in the same square frame, whatever its shape.
// Without JavaScript, the links still open the image file.
const links = () => [...document.querySelectorAll('main figure a[href^="images/"]')];
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const viewer = document.createElement("dialog");
viewer.className = "viewer";
viewer.setAttribute("aria-label", "Photo viewer");
viewer.innerHTML = `
  <figure>
    <div class="frame">
      <div class="blur"></div>
      <img alt="" draggable="false">
      <button class="close" aria-label="Close">${icon("M6 6l12 12M18 6L6 18")}</button>
      <button class="prev" aria-label="Previous photo">${icon("M15 5l-7 7 7 7")}</button>
      <button class="next" aria-label="Next photo">${icon("M9 5l7 7-7 7")}</button>
    </div>
    <figcaption></figcaption>
  </figure>`;
document.body.append(viewer);
const find = (s) => viewer.querySelector(s);
let current = 0;

function show(i) {
  const all = links();
  current = (i + all.length) % all.length;
  const link = all[current];
  find("img").src = link.href;
  find("img").alt = link.querySelector("img").alt;
  find(".blur").style.backgroundImage = `url("${link.href}")`;
  find("figcaption").innerHTML = link.closest("figure").querySelector("figcaption").innerHTML;
  find(".prev").hidden = find(".next").hidden = all.length < 2;
}
const move = (step) => { if (!find(".next").hidden) show(current + step); };

document.addEventListener("click", (e) => {
  const link = e.target.closest('main figure a[href^="images/"]');
  if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  show(links().indexOf(link));
  viewer.showModal();
});

// Swipe or drag: left/right changes the photo, down closes
let start = null;
let swiped = false;
viewer.addEventListener("pointerdown", (e) => {
  swiped = false;
  start = e.isPrimary && !e.target.closest("button, a") ? { x: e.clientX, y: e.clientY } : null;
});
viewer.addEventListener("pointerup", (e) => {
  if (!start || !e.isPrimary) return;
  const dx = e.clientX - start.x;
  const dy = e.clientY - start.y;
  start = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
    swiped = true;
    move(dx < 0 ? 1 : -1);
  } else if (dy > 80) {
    swiped = true;
    viewer.close();
  }
});
viewer.addEventListener("pointercancel", () => { start = null; });

viewer.addEventListener("click", (e) => {
  if (swiped) { swiped = false; return; }
  if (e.target.closest(".prev")) move(-1);
  else if (e.target.closest(".next")) move(1);
  else if (e.target.closest(".close") || !e.target.closest(".frame, figcaption")) viewer.close();
});
viewer.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") move(-1);
  if (e.key === "ArrowRight") move(1);
});
viewer.addEventListener("close", () => find("img").removeAttribute("src"));
