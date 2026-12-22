(function () {
  function getYouTubeId(input) {
    if (!input) return "";
    const raw = String(input).trim();
    const urlMatch = raw.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
    if (urlMatch) return urlMatch[1];
    if (/^[A-Za-z0-9_-]{6,}$/.test(raw)) return raw;
    return "";
  }

  const player = document.getElementById("player");
  const playerMessage = document.getElementById("playerMessage");
  const wrap = document.querySelector(".player-wrap-full");
  if (!player) return;

  const params = new URLSearchParams(window.location.search);
  const id = getYouTubeId(params.get("id") || params.get("v") || "");

  if (!id) {
    player.style.display = "none";
    if (wrap) wrap.classList.add("is-empty");
    if (playerMessage) playerMessage.hidden = false;
    return;
  }

  player.src = `https://www.youtube.com/embed/${encodeURIComponent(id)}?rel=0&modestbranding=1&playsinline=1`;
})();
