document.addEventListener("DOMContentLoaded", init);
// Sélection des éléments du DOM
const titleInput = document.querySelector(".note-title");
const contentTextarea = document.querySelector(".note-content");
const notesList = document.querySelector(".notes-list");
const saveBtn = document.getElementById("saveBtn");
const clearBtn = document.getElementById("clearBtn");
const menuItems = document.querySelectorAll(".choix");
const searchInput = document.getElementById("searchInput");

// Initialisation des notes à partir du localStorage ou tableau vide
let notes = JSON.parse(localStorage.getItem("notes")) || [];
let currentCategory = "Note";
// Fonction d'initialisation principale
function init() {
  setupEventListeners();// Configure les écouteurs d'événements
  displayNotes();// Affiche les notes
  searchInput.addEventListener("input", displayNotes);
  // Filtre les notes lors de la recherche
}
// Configure tous les écouteurs d'événements
function setupEventListeners() {
  saveBtn.addEventListener("click", saveNote);// Sauvegarde une note
  clearBtn.addEventListener("click", clearNote);// Efface le formulaire
 // Gestion des clics sur les éléments du menu (Note, Archive, Corbeille)
  menuItems.forEach((item) => {
    item.addEventListener("click", () => {
      currentCategory = item.textContent.trim();// Met à jour la catégorie courante

      const editor = document.querySelector(".note-editor-container");
      // Cache l'éditeur pour Archive et Corbeille
      if (currentCategory === "Archive" || currentCategory === "Corbeille") {
        editor.classList.add("hidden");
      } else {
        editor.classList.remove("hidden");
      }

      displayNotes();// Rafraîchit l'affichage
    });
  });
}
// Sauvegarde une nouvelle note
function saveNote() {
  // Empêche la sauvegarde dans Archive, Corbeille ou Paramètres
  if (currentCategory === "Archive" ||  currentCategory === "Corbeille" || currentCategory === "⚙️") return;

  const title = titleInput.value.trim();
  const content = contentTextarea.value.trim();
// Validation - le contenu ne peut pas être vide
  if (!content) {
   alert("Le contenu ne peut pas être vide !");
   return;
  }

  // Créez une nouvelle note dans la catégorie "Note"
  const newNote = {
   title: title || "Sans titre",// Titre par défaut si vide
   content,
   category: "Note", // Toujours enregistrée dans "Note"
   created: new Date().toISOString(), // Date de création
  };

  notes.unshift(newNote);// Ajoute au début du tableau
  localStorage.setItem("notes", JSON.stringify(notes));// Sauvegarde
  resetForm();// Réinitialise le formulaire
  displayNotes();// Rafraîchit l'affichage
}

// Efface le formulaire et met le contenu dans la corbeille si non vide
function clearNote() {
  const title = titleInput.value.trim();
  const content = contentTextarea.value.trim();
 // Si le formulaire n'est pas vide, sauvegarde dans Corbeille
  if (title || content) {
    const deletedNote = {
      title: title || "Sans titre",
      content,
      category: "Corbeille",
      created: new Date().toISOString(),
    };

    notes.unshift(deletedNote);
    localStorage.setItem("notes", JSON.stringify(notes));
  }

  resetForm();// Réinitialise le formulaire
  displayNotes();// Rafraîchit l'affichage
}
// Rafraîchit l'affichage
function displayNotes() {
  notesList.innerHTML = "";// Vide la liste
 // Filtre les notes par catégorie courante
  let filteredNotes = notes.filter((note) => note.category === currentCategory);
  // Filtre supplémentaire par terme de recherche
  const searchTerm = searchInput.value.toLowerCase();
  if (searchTerm) {
    filteredNotes = filteredNotes.filter((note) =>
      note.title.toLowerCase().includes(searchTerm) ||
      note.content.toLowerCase().includes(searchTerm)
    );
  }
// Message si aucune note trouvée
  if (filteredNotes.length === 0) {
    notesList.innerHTML = `<p class="empty-message">Aucune note dans ${currentCategory}</p>`;
    return;
  }
   // Crée et affiche chaque note
  filteredNotes.forEach((note, index) => {
  const noteElement = document.createElement("div");
  noteElement.className = "note-item";
// Détermine les boutons d'action en fonction de la catégorie
  let actionsHTML = `
    <button class="edit-btn">Modifier</button>
    <button class="archive-btn">Archiver</button>
    <button class="delete-btn">Supprimer</button>
  `;

  if (currentCategory === "Corbeille") {
    actionsHTML = `
      <button class="restore-btn">Restaurer</button>
      <button class="permanent-delete-btn">Suppression définitive</button>
    `;
  } else if (currentCategory === "Archive") {
    actionsHTML = `
      <button class="unarchive-btn">Désarchiver</button>
      <button class="delete-btn">Supprimer</button>
    `;
  }
// Structure HTML d'une note
  noteElement.innerHTML = `
    <div class="note-item-title">${note.title}</div>
    <div class="note-item-content">${note.content}</div>
    <div class="note-item-actions">
      ${actionsHTML}
    </div>
  `;
// Gestion des actions spécifiques à chaque catégorie
  if (currentCategory === "Corbeille") {
    // Bouton Restaurer - remet dans Notes
    noteElement.querySelector(".restore-btn").addEventListener("click", () => {
      note.category = "Note";
      localStorage.setItem("notes", JSON.stringify(notes));
      displayNotes();
    });
// Bouton Suppression définitive - supprime complètement
    noteElement.querySelector(".permanent-delete-btn").addEventListener("click", () => {
      notes.splice(notes.indexOf(note), 1);
      localStorage.setItem("notes", JSON.stringify(notes));
      displayNotes();
    });
  } else if (currentCategory === "Archive") {
     // Bouton Désarchiver - remet dans Notes
    noteElement.querySelector(".unarchive-btn").addEventListener("click", () => {
      note.category = "Note"; // Remet dans Notes
      localStorage.setItem("notes", JSON.stringify(notes));
      displayNotes();
    });
 // Bouton Supprimer - met dans Corbeille
    noteElement.querySelector(".delete-btn").addEventListener("click", () => {
      note.category = "Corbeille"; // Met en corbeille
      localStorage.setItem("notes", JSON.stringify(notes));
      displayNotes();
    });
  } else {
    // Actions normales dans "Note"
    // Bouton Modifier - charge dans l'éditeur
    noteElement.querySelector(".edit-btn").addEventListener("click", () => {
      titleInput.value = note.title;
      contentTextarea.value = note.content;
      notes.splice(notes.indexOf(note), 1);
      localStorage.setItem("notes", JSON.stringify(notes));
      displayNotes();
    });
       // Bouton Archiver - met dans Archive
    noteElement.querySelector(".archive-btn").addEventListener("click", () => {
      note.category = "Archive";
      localStorage.setItem("notes", JSON.stringify(notes));
      displayNotes();
    });
        // Bouton Supprimer - met dans Corbeille
    noteElement.querySelector(".delete-btn").addEventListener("click", () => {
      note.category = "Corbeille";
      localStorage.setItem("notes", JSON.stringify(notes));
      displayNotes();
    });
  }

  notesList.appendChild(noteElement); // Ajoute la note à la liste
  });
}



// Réinitialise le formulaire
function resetForm() {
  titleInput.value = "";
  contentTextarea.value = "";
}

// Gestion du menu hamburger
const menuIcon = document.getElementById('menu-icon');
if (menuIcon) {
  menuIcon.addEventListener('click', function () {
   const menu = document.querySelector('.menu');

    if (menu) {
      menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
    }
  });
}
// Gestion de la modal des paramètres
document.getElementById("settingsBtn").addEventListener("click", () => {
  document.getElementById("settingsModal").classList.remove("hidden");
  menu.classList.remove('show'); // Pour cacher le menu après clic
});
// Fermeture de la modal
document.querySelector(".close-btn").addEventListener("click", () => {
  document.getElementById("settingsModal").classList.add("hidden");
});
// Gestion du changement de thème
document.getElementById('themeSelect').addEventListener('change', (event) => {
  document.body.className = ''; // Réinitialisez les classes
  switch (event.target.value) {
   case 'dark':
   document.body.classList.add('dark-theme'); // Assurez-vous d'avoir une classe pour le thème sombre dans votre CSS
   break;
   case 'light':
   document.body.classList.add('light-theme'); // Idem pour le thème clair
   break;
   case 'system':
   // Logique pour le thème système si nécessaire
   break;
  }
});
// Fermeture des modales/menus avec Escape
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    menu.classList.remove('show');
    document.getElementById("settingsModal").classList.add("hidden");
  }
});

// Basculer le menu hamburger
menuIcon.addEventListener('click', function () {
  menu.classList.toggle('show');
});



// Fermer la modal si on clique en dehors
document.addEventListener("click", function (event) {
  const modal = document.getElementById("settingsModal");
  const modalContent = modal.querySelector(".modal-content");
  const settingsBtn = document.getElementById("settingsBtn");

  // Si la modal est visible
  if (!modal.classList.contains("hidden")) {
    // Si le clic n'est pas dans la modal et pas sur le bouton qui l’ouvre
    if (!modalContent.contains(event.target) && !settingsBtn.contains(event.target)) {
      modal.classList.add("hidden");
    }
  }
});
