// Opens photos in a pop-up viewer on top of the page.
// Without JavaScript, the links still open the image file.
const links = () => [...document.querySelectorAll('main figure a[href^="images/"]')];
const viewer = document.createElement("dialog");
viewer.className = "viewer";
viewer.setAttribute("aria-label", "Photo viewer");
viewer.innerHTML = `
  <button class="close" aria-label="Close">&times;</button>
  <button class="prev" aria-label="Previous photo">&#8249;</button>
  <figure><img alt=""><figcaption></figcaption></figure>
  <button class="next" aria-label="Next photo">&#8250;</button>`;
document.body.append(viewer);
const find = (s) => viewer.querySelector(s);
let current = 0;

function show(i) {
  const all = links();
  current = (i + all.length) % all.length;
  const link = all[current];
  find("img").src = link.href;
  find("img").alt = link.querySelector("img").alt;
  find("figcaption").innerHTML = link.closest("figure").querySelector("figcaption").innerHTML;
  find(".prev").hidden = find(".next").hidden = all.length < 2;
}

document.addEventListener("click", (e) => {
  const link = e.target.closest('main figure a[href^="images/"]');
  if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  show(links().indexOf(link));
  viewer.showModal();
});
viewer.addEventListener("click", (e) => {
  if (e.target.closest(".prev")) show(current - 1);
  else if (e.target.closest(".next")) show(current + 1);
  else if (!e.target.closest("img, figcaption")) viewer.close();
});
viewer.addEventListener("keydown", (e) => {
  if (find(".next").hidden) return;
  if (e.key === "ArrowLeft") show(current - 1);
  if (e.key === "ArrowRight") show(current + 1);
});
viewer.addEventListener("close", () => find("img").removeAttribute("src"));
