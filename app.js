const gallery = document.querySelector("#gallery");
const count = document.querySelector("#count");
const message = document.querySelector("#message");
const search = document.querySelector("#search");
const viewer = document.querySelector("#viewer");
let games = [];

function field(item, upper, lower) {
  return item?.[lower] ?? item?.[upper];
}

function render() {
  const query = search.value.trim().toLowerCase();
  const shown = games.filter(game =>
    `${game.title} ${game.consoleName}`.toLowerCase().includes(query)
  );
  gallery.replaceChildren();
  count.textContent = `${shown.length} mastered ${shown.length === 1 ? "game" : "games"}`;
  message.textContent = shown.length ? "" : "No matching games found.";

  for (const game of shown) {
    const button = document.createElement("button");
    button.className = "tile";
    button.type = "button";
    button.title = `${game.title} — ${game.consoleName}`;

    const img = document.createElement("img");
    img.src = game.image;
    img.alt = `${game.title} icon`;
    img.loading = "lazy";
    img.onerror = () => { img.style.visibility = "hidden"; };

    const label = document.createElement("span");
    label.textContent = game.title;
    button.append(img, label);
    button.addEventListener("click", () => openViewer(game));
    gallery.append(button);
  }
}

function openViewer(game) {
  document.querySelector("#viewer-image").src = game.image;
  document.querySelector("#viewer-image").alt = game.title;
  document.querySelector("#viewer-title").textContent = game.title;
  document.querySelector("#viewer-console").textContent = game.consoleName;
  document.querySelector("#viewer-link").href = `https://retroachievements.org/game/${game.gameId}`;
  viewer.showModal();
}

document.querySelector("#close").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", event => {
  if (event.target === viewer) viewer.close();
});
search.addEventListener("input", render);

fetch("./data/mastered-games.json")
  .then(response => {
    if (!response.ok) throw new Error("Gallery data is not available yet.");
    return response.json();
  })
  .then(data => {
    games = data.games || [];
    games.sort((a, b) => a.title.localeCompare(b.title));
    render();
    if (!games.length) message.textContent = "No mastered games were returned for this account yet.";
  })
  .catch(error => {
    count.textContent = "Gallery unavailable";
    message.textContent = `${error.message} Check the GitHub Actions workflow and API secret.`;
  });
