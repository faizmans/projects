/* Teacher's desk: drawers. The teacher's details are in config.js.
   The text inside the drawers changes with the batch (Classes 5-8 / 9-12). */

$("tname").textContent = teacher.name;

const todo = t => `<p class="todo">${t}</p>`;
const pick = v => (v && typeof v === "object" && !Array.isArray(v)) ? v[batch] : v;   // one text, or one per batch

const drawers = [
  ["Experience", () => {
    const t = pick(teacher.experience);
    return t ? `<p>${t}</p>` : todo("[Add Professor Faiz’s experience and qualification]");
  }],
  ["Why I teach this", () => {
    const t = pick(teacher.note);
    return t ? `<p>${t}</p><p><b>— ${teacher.name}</b></p>` : todo("[Add Professor Faiz’s own note to parents, two or three lines]");
  }],
  ["In my class", () => pick(teacher.inClass).map(line => `<p>${line}</p>`).join("")]
];

$("drawers").innerHTML = drawers.map((d, i) =>
  `<div class="drawer${i === 2 ? " open" : ""}"><div class="in" id="d${i}"><div><div class="paper"></div></div></div>` +
  `<button class="front" aria-expanded="${i === 2}" aria-controls="d${i}">${d[0]}</button></div>`).join("");

// Fill (or refill) the papers. Open/closed drawers stay as they are.
function fillDrawers() {
  document.querySelectorAll("#drawers .paper").forEach((el, i) => { el.innerHTML = drawers[i][1](); });
}
document.addEventListener("batchchange", fillDrawers);
fillDrawers();

$("drawers").onclick = e => {
  const k = e.target.closest(".front"); if (!k) return;
  k.setAttribute("aria-expanded", k.parentElement.classList.toggle("open"));
};
