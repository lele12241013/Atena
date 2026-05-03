const imageFiles = [
  "1.jpg",
  "2.jpg",
  "3.jpg",
  "4.jpg",
  "5.jpg",
  "6.jpg",
  "7.jpg",
  "8.jpg",
  "9.jpg"
];

const board = document.getElementById("board");
const celebration = document.getElementById("celebration");
const fireworksCanvas = document.getElementById("fireworks");

const fireworksCtx = fireworksCanvas.getContext("2d");

let order = imageFiles.map((_, i) => i);
let selectedTileIndex = null;
let draggedTileIndex = null;
let won = false;
let fireworkRafId = null;

function resizeFireworksCanvas() {
  fireworksCanvas.width = window.innerWidth;
  fireworksCanvas.height = window.innerHeight;
}

function stopCelebration() {
  if (fireworkRafId !== null) {
    cancelAnimationFrame(fireworkRafId);
    fireworkRafId = null;
  }

  fireworksCtx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
  celebration.classList.remove("show");
}

function triggerCelebration() {
  stopCelebration();
  resizeFireworksCanvas();
  celebration.classList.add("show");

  const particles = [];
  const gravity = 0.06;
  const friction = 0.99;

  function spawnBurst() {
    const cx = Math.random() * fireworksCanvas.width;
    const cy = fireworksCanvas.height * (0.18 + Math.random() * 0.38);
    const hue = Math.floor(Math.random() * 360);

    for (let i = 0; i < 40; i += 1) {
      const angle = (Math.PI * 2 * i) / 40;
      const speed = 1.5 + Math.random() * 4;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        size: 1.5 + Math.random() * 2.5,
        color: `hsl(${hue + Math.random() * 30}, 100%, 60%)`
      });
    }
  }

  for (let i = 0; i < 4; i += 1) {
    spawnBurst();
  }

  let frame = 0;

  // Animate particle bursts for a short, celebratory effect.
  function animate() {
    frame += 1;
    fireworksCtx.fillStyle = "rgba(0, 0, 0, 0.08)";
    fireworksCtx.fillRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);

    if (frame % 18 === 0 && frame < 140) {
      spawnBurst();
    }

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.vx *= friction;
      p.vy = p.vy * friction + gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= 0.012;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }

      fireworksCtx.globalAlpha = p.alpha;
      fireworksCtx.fillStyle = p.color;
      fireworksCtx.beginPath();
      fireworksCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      fireworksCtx.fill();
    }

    fireworksCtx.globalAlpha = 1;

    if (particles.length > 0 || frame < 170) {
      fireworkRafId = requestAnimationFrame(animate);
    }
  }

  animate();
}

function isSolved() {
  return order.every((piece, position) => piece === position);
}

function shuffleBoard() {
  do {
    for (let i = order.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  } while (isSolved());

  selectedTileIndex = null;
  draggedTileIndex = null;
  won = false;
  stopCelebration();
  render();
}

function swapTiles(indexA, indexB) {
  if (indexA === indexB || won) return;

  [order[indexA], order[indexB]] = [order[indexB], order[indexA]];
  selectedTileIndex = null;

  const solvedNow = isSolved();
  won = solvedNow;
  render();

  if (solvedNow) {
    triggerCelebration();
  }
}

function createTile(pieceIndex, tileIndex) {
  const tile = document.createElement("button");
  tile.type = "button";
  tile.className = "tile";
  tile.draggable = !won;
  tile.disabled = won;
  tile.dataset.tileIndex = String(tileIndex);

  if (selectedTileIndex === tileIndex) {
    tile.classList.add("selected");
  }

  const img = document.createElement("img");
  img.src = encodeURI(imageFiles[pieceIndex]);
  img.alt = `Peca ${pieceIndex + 1}`;
  tile.appendChild(img);

  tile.addEventListener("click", () => {
    if (won) return;

    if (selectedTileIndex === null) {
      selectedTileIndex = tileIndex;
      render();
      return;
    }

    if (selectedTileIndex === tileIndex) {
      selectedTileIndex = null;
      render();
      return;
    }

    swapTiles(selectedTileIndex, tileIndex);
  });

  tile.addEventListener("dragstart", () => {
    if (won) return;
    draggedTileIndex = tileIndex;
  });

  tile.addEventListener("dragover", (event) => {
    if (won) return;
    event.preventDefault();
    tile.classList.add("drag-over");
  });

  tile.addEventListener("dragleave", () => {
    tile.classList.remove("drag-over");
  });

  tile.addEventListener("drop", (event) => {
    if (won) return;
    event.preventDefault();
    tile.classList.remove("drag-over");

    if (draggedTileIndex !== null) {
      swapTiles(draggedTileIndex, tileIndex);
    }
    draggedTileIndex = null;
  });

  tile.addEventListener("dragend", () => {
    draggedTileIndex = null;
    document.querySelectorAll(".tile").forEach((el) => el.classList.remove("drag-over"));
  });

  return tile;
}

function render() {
  board.innerHTML = "";
  order.forEach((pieceIndex, tileIndex) => {
    board.appendChild(createTile(pieceIndex, tileIndex));
  });
}

render();
shuffleBoard();
window.addEventListener("resize", resizeFireworksCanvas);
