const STORAGE_KEY = "exerciseLottoLibrary";
const HISTORY_KEY = "exerciseLottoHistory";

const DIFFICULTIES = {
  facile: 1.4,
  intermediaire: 1,
  difficile: 0.6
};

function getLibrary() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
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

function saveHistory(history) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

// Création de l'interface de gestion
function createInterface() {
  const lotto = document.querySelector(".lotto");

  const management = document.createElement("section");
  management.innerHTML = `
    <hr>
    <h2>MA BIBLIOTHÈQUE</h2>
    <p id="libraryCount">0 exercices enregistrés</p>

    <h3>Ajouter un exercice</h3>

    <input id="exerciseName"
      type="text"
      placeholder="Nom de l'exercice">

    <input id="exerciseCategory"
      type="text"
      placeholder="Catégorie">

    <label for="exerciseDifficulty">
      Difficulté
    </label>

    <select id="exerciseDifficulty">
      <option value="facile">Facile</option>
      <option value="intermediaire">Intermédiaire</option>
      <option value="difficile">Difficile</option>
    </select>

    <button id="addExercise">
      AJOUTER À MA BIBLIOTHÈQUE
    </button>

    <p id="addMessage" aria-live="polite"></p>
  `;

  lotto.appendChild(management);

  document.getElementById("addExercise")
    .addEventListener("click", addExercise);

  updateLibraryCount();
}

// Ajouter un exercice sans limite de quantité
function addExercise() {
  const name = document.getElementById("exerciseName")
    .value.trim();

  const category = document.getElementById("exerciseCategory")
    .value.trim();

  const difficulty = document.getElementById("exerciseDifficulty")
    .value;

  const message = document.getElementById("addMessage");

  if (!name || !category) {
    message.textContent =
      "Merci de renseigner le nom et la catégorie.";
    return;
  }

  const library = getLibrary();

  if (library.some(exercise =>
    exercise.name.toLowerCase() === name.toLowerCase()
  )) {
    message.textContent = "Cet exercice existe déjà.";
    return;
  }

  library.push({
    id: crypto.randomUUID(),
    name,
    category,
    difficulty
  });

  saveLibrary(library);

  document.getElementById("exerciseName").value = "";
  document.getElementById("exerciseCategory").value = "";

  message.textContent = "Exercice ajouté avec succès !";

  updateLibraryCount();
}

// Afficher le nombre d'exercices
function updateLibraryCount() {
  const count = document.getElementById("libraryCount");

  if (count) {
    const total = getLibrary().length;
    count.textContent = total + " exercices enregistrés";
  }
}

// Tirage aléatoire pondéré par la date du dernier tirage
function weightedDraw(pool, history) {
  const now = Date.now();

  const weights = pool.map(exercise => {
    const lastDate = history[exercise.id] || 0;

    const daysSince = lastDate
      ? Math.min((now - lastDate) / 86400000, 30)
      : 30;

    return 1 + daysSince;
  });

  const total = weights.reduce((a, b) => a + b, 0);

  let random = Math.random() * total;

  for (let i = 0; i < pool.length; i++) {
    random -= weights[i];

    if (random <= 0) return pool[i];
  }

  return pool[pool.length - 1];
}

// Tirer cinq exercices différents en équilibrant les catégories
function drawFive(library, history) {
  const categories = [...new Set(
    library.map(exercise => exercise.category)
  )];

  const selected = [];

  while (selected.length < 5) {
    const remaining = library.filter(exercise =>
      !selected.some(item => item.id === exercise.id)
    );

    if (!remaining.length) break;

    const usedCategories = new Set(
      selected.map(exercise => exercise.category)
    );

    const unusedCategoryPool = remaining.filter(
      exercise => !usedCategories.has(exercise.category)
    );

    const pool = unusedCategoryPool.length
      ? unusedCategoryPool
      : remaining;

    selected.push(weightedDraw(pool, history));
  }

  return selected;
}

// Répartir exactement 300 répétitions selon la difficulté
function calculateRepetitions(selected) {
  const weights = selected.map(
    exercise => DIFFICULTIES[exercise.difficulty]
  );

  const totalWeight = weights.reduce((a, b) => a + b, 0);

  const exact = weights.map(
    weight => 300 * weight / totalWeight
  );

  const repetitions = exact.map(
    value => Math.floor(value)
  );

  let remaining = 300 - repetitions.reduce((a, b) => a + b, 0);

  const order = exact
    .map((value, index) => ({
      index,
      remainder: value - Math.floor(value)
    }))
    .sort((a, b) => b.remainder - a.remainder);

  for (let i = 0; i < remaining; i++) {
    repetitions[order[i].index]++;
  }

  return repetitions;
}

// Générer la séance
function drawExercises() {
  const library = getLibrary();

  if (library.length < 5) {
    alert("Ajoute au moins 5 exercices à ta bibliothèque.");
    return;
  }

  const history = getHistory();
  const selected = drawFive(library, history);

  const repetitions = calculateRepetitions(selected);

  const results = document.getElementById("results");
  results.innerHTML = "";

  selected.forEach((exercise, index) => {
    const card = document.createElement("div");
    card.className = "exercise";

    const title = document.createElement("h3");
    title.textContent = exercise.name;

    const category = document.createElement("p");
    category.textContent = "Catégorie : " + exercise.category;

    const difficulty = document.createElement("p");
    difficulty.textContent = "Difficulté : " + exercise.difficulty;

    const reps = document.createElement("p");
    reps.textContent = "Répétitions : " + repetitions[index];

    card.append(title, category, difficulty, reps);
    results.appendChild(card);

    history[exercise.id] = Date.now();
  });

  saveHistory(history);

  document.getElementById("total").textContent =
    repetitions.reduce((a, b) => a + b, 0);
}

// Initialisation
document.addEventListener("DOMContentLoaded", () => {
  createInterface();

  document.getElementById("drawButton")
    .addEventListener("click", drawExercises);
});
