const STORAGE_KEY = "exerciseLottoLibrary";
const HISTORY_KEY = "exerciseLottoHistory";

const initialExercises = [
  [1, "KB au sol devant pied : remontée croisée et développé militaire"],
  [2, "KB au sol devant pied : remontée croisée sans développé militaire"],
  [3, "Rotation du KB dans le dos, changement de main et élévation horizontale"],
  [4, "Halo autour du bassin"],
  [5, "Halo autour du bassin puis power punch"],
  [6, "Halo cervical en position squat"],
  [7, "Halo cervical en squat puis développé militaire à deux mains"],
  [8, "Halo cervical en squat avec rotation de poignée"],
  [9, "Halo cervical puis élévation latérale à deux bras tendus"],
  [10, "Halo cervical, rotation du buste et élévation à 90 degrés"],
  [11, "Buste tourné, remontée du KB et échange de main en position haute"],
  [12, "Prise du KB au sol à deux mains, halo cervical et repose pied opposé"],
  [13, "Halo avec KB à deux mains, arrivée en position inverse"],
  [14, "Semi-squat avec KB à deux mains, balancier droite/gauche"],
  [15, "Chop en prenant le KB et non la poignée"],
  [16, "KB swings"],
  [17, "Full stop KB swing"],
  [18, "Full stop KB swing"],
  [19, "Side swing to rack"],
  [20, "Side swing to snatch"],
  [21, "Side swing to thruster"],
  [22, "Power punches"],
  [23, "Suitcase deadlift"],
  [24, "Figure 8s"],
  [25, "Tactical cleans"],
  [26, "Tactical clean and press"],
  [27, "Lawn mower starters"],
  [28, "Chop ups"],
  [29, "Punch out to press"],
  [30, "Push press"],
  [31, "Side to side"],
  [32, "Infinite uppercuts"],
  [33, "Figure 8 S"],
  [34, "Coiled step swing"],
  [35, "WTFS"],
  [36, "MFERS"],
  [37, "Punch outs"],
  [38, "Single hand squats"],
  [39, "Goblet squat"],
  [40, "Double hand thrusters"],
  [41, "Single hand thrusters"],
  [42, "KB rows"],
  [43, "Single hand KB swings"],
  [44, "Single hand KB swing avec changement de main en position haute"],
  [45, "Single hand side swings"],
  [46, "Lateral swings"],
  [47, "Lateral swing to halo"],
  [48, "Cross body cleans"],
  [49, "Devils halo"],
  [50, "Halo bas, bras tendus devant, changement de main en haut"],
  [51, "Squat avec un bras toujours tendu tenant un KB"],
  [52, "Squat avec rotation du buste et arc de cercle bras tendu"],
  [53, "Halo cervical puis élévation latérale du KB"],
  [54, "KB bras tendu : seiza, lunge, seiza"],
  [55, "KB bras tendu : alternance de lunges"],
  [56, "KB au sol : squat, prise une main, redressement et développé militaire"],
  [57, "Coiled swing latéral en alternance"],
  [58, "Squat façon Jefferson avec KB à deux mains puis redressement"],
  [59, "KB swing une main, finir bras tendu au-dessus de la tête"],
  [60, "KB bras tendu devant hanche, mouvement courbe vers l'autre hanche"],
  [61, "KB au sol, déplacement bras tendu vers l'autre pied"],
  [62, "KB au sol, halo cervical, changement de main et dépôt opposé"],
  [63, "Halo cervical puis lunge avec mouvement de pagaie"],
  [64, "Halo cervical puis lunge avec mouvement de marteau"],
  [65, "WTFS avec squat en position intermédiaire"],
  [66, "Position de pompe, projection du KB en avant puis retour"],
  [67, "Side swing to rack puis punch frontal"],
  [68, "Alternance row/DM"]
];

function getLibrary() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) return JSON.parse(saved);
  } catch (error) {
    console.error(error);
  }

  const library = initialExercises.map(([number, name]) => ({
    number,
    name,
    difficulty: null
  }));

  saveLibrary(library);
  return library;
}

function saveLibrary(library) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
}

function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || {};
  } catch {
    return {};
  }
}

function updateCount() {
  document.getElementById("libraryCount").textContent =
    getLibrary().length + " exercices dans ta bibliothèque";
}

function addExercise() {
  const name = document.getElementById("exerciseName").value.trim();
  const message = document.getElementById("addMessage");

  if (!name) {
    message.textContent = "Indique le nom de l'exercice.";
    return;
  }

  const library = getLibrary();

  const nextNumber = library.length
    ? Math.max(...library.map(e => e.number)) + 1
    : 1;

  library.push({
    number: nextNumber,
    name,
    difficulty: null
  });

  saveLibrary(library);

  document.getElementById("exerciseName").value = "";
  message.textContent = "Exercice n°" + nextNumber + " ajouté !";

  updateCount();
}

function weightedDraw(pool, history) {
  const now = Date.now();

  const weights = pool.map(exercise => {
    const last = history[exercise.number] || 0;
    const days = last
      ? Math.min((now - last) / 86400000, 30)
      : 30;

    return 1 + days;
  });

  const total = weights.reduce((a, b) => a + b, 0);
  let random = Math.random() * total;

  for (let i = 0; i < pool.length; i++) {
    random -= weights[i];
    if (random <= 0) return pool[i];
  }

  return pool[pool.length - 1];
}

function calculateRepetitions(selected) {
  // Répartition provisoire égale : 60 répétitions par exercice.
  // La pondération par difficulté sera ajoutée ultérieurement.
  return selected.map(() => 60);
}

function drawExercises() {
  const library = getLibrary();

  if (library.length < 5) {
    alert("Il faut au moins 5 exercices.");
    return;
  }

  const history = getHistory();
  const pool = [...library];
  const selected = [];

  for (let i = 0; i < 5; i++) {
    const exercise = weightedDraw(pool, history);
    selected.push(exercise);

    pool.splice(
      pool.findIndex(e => e.number === exercise.number),
      1
    );
  }

  const repetitions = calculateRepetitions(selected);
  const results = document.getElementById("results");

  results.innerHTML = "";

  selected.forEach((exercise, index) => {
    const card = document.createElement("div");
    card.className = "exercise";

    const title = document.createElement("h3");
    title.textContent =
      "N° " + exercise.number + " — " + exercise.name;

    const reps = document.createElement("p");
    reps.textContent =
      repetitions[index] + " répétitions";

    card.append(title, reps);
    results.appendChild(card);

    history[exercise.number] = Date.now();
  });

  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));

  document.getElementById("total").textContent =
    repetitions.reduce((a, b) => a + b, 0);
}

document.addEventListener("DOMContentLoaded", () => {
  getLibrary();

  const lotto = document.querySelector(".lotto");

  const management = document.createElement("section");

  management.innerHTML = `
    <hr>
    <h2>MA BIBLIOTHÈQUE</h2>
    <p id="libraryCount"></p>

    <h3>Ajouter un exercice</h3>

    <input id="exerciseName"
      type="text"
      placeholder="Nom du nouvel exercice">

    <button id="addExercise">
      AJOUTER UN EXERCICE
    </button>

    <p id="addMessage" aria-live="polite"></p>
  `;

  lotto.appendChild(management);

  document.getElementById("addExercise")
    .addEventListener("click", addExercise);

  document.getElementById("drawButton")
    .addEventListener("click", drawExercises);

  updateCount();
});
