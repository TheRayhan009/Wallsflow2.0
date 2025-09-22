// Shortcut-urile implicite
const defaultShortcuts = [
    { name: "YouTube", url: "https://www.youtube.com/@wallsflow" },
    { name: "Google", url: "https://www.google.com" },  
    { name: "Pinterest", url: "https://www.pinterest.com" },  
    { name: "Steam", url: "https://store.steampowered.com/" },  
];


// Limita maximă de shortcut-uri
const MAX_SHORTCUTS = 7;

// Încarcă shortcut-urile din localStorage sau folosește cele implicite
const shortcuts = JSON.parse(localStorage.getItem("shortcuts")) || defaultShortcuts;

const shortcutsContainer = document.getElementById("shortcuts");
const shortcutFormContainer = document.getElementById("shortcut-form-container");
const shortcutForm = document.getElementById("shortcut-form");
const shortcutNameInput = document.getElementById("shortcut-name");
const shortcutUrlInput = document.getElementById("shortcut-url");
const closeShortcutButton = document.getElementById("close-shortcut"); // Butonul "X"
const deleteShortcutButton = document.getElementById("delete-shortcut"); // Butonul de ștergere
const formTitle = document.getElementById("form-title");

const addShortcutButton = document.getElementById("add-shortcut");

let editingIndex = null; // Shortcut-ul curent care este editat

// Funcție pentru validarea URL-ului (necesită schema)
function isValidUrl(inputUrl) {
    try {
        if (/^https?:\/\//i.test(inputUrl)) {
            new URL(inputUrl);
            return true;
        }
        return false;
    } catch (error) {
        return false;
    }
}

// Salvează shortcut-urile în localStorage
function saveShortcuts() {
    localStorage.setItem("shortcuts", JSON.stringify(shortcuts));
}

// Afișează shortcut-urile
function renderShortcuts() {
    const addShortcutElement = document.getElementById("add-shortcut");
    shortcutsContainer.innerHTML = ""; // Golim containerul pentru a re-randa shortcut-urile
    shortcutsContainer.appendChild(addShortcutElement); // Shortcut-ul „+” rămâne primul

    shortcuts.forEach((shortcut, index) => {
        const shortcutElement = document.createElement("a");
        shortcutElement.className = "shortcut";
        shortcutElement.href = shortcut.url;
        shortcutElement.target = "_blank";

        const shortcutIcon = document.createElement("img");
        shortcutIcon.src = getFavicon(shortcut.url);
        shortcutIcon.alt = shortcut.name;

        const shortcutName = document.createElement("span");
        shortcutName.textContent = shortcut.name;

        const menuButton = document.createElement("button");
        menuButton.className = "menu-button";
        menuButton.textContent = "⋮";

        menuButton.addEventListener("click", (event) => {
            event.preventDefault();
            editingIndex = index;
            shortcutNameInput.value = shortcut.name;
            shortcutUrlInput.value = shortcut.url;
            formTitle.textContent = "Edit Shortcut";
            shortcutFormContainer.classList.add("visible");
            deleteShortcutButton.style.display = "inline-block";
        });

        shortcutElement.appendChild(shortcutIcon);
        shortcutElement.appendChild(shortcutName);
        shortcutElement.appendChild(menuButton);

        shortcutsContainer.appendChild(shortcutElement);
    });

    // Ascunde butonul „Add Shortcut” dacă s-a atins limita
    if (shortcuts.length >= MAX_SHORTCUTS) {
        addShortcutButton.style.display = "none";
    } else {
        addShortcutButton.style.display = "flex";
    }
}

// Obține favicon-ul folosind Google API
function getFavicon(url) {
    try {
        const domain = new URL(url).origin;
        return `https://www.google.com/s2/favicons?sz=64&domain=${domain}`;
    } catch {
        return "https://via.placeholder.com/48?text=?";
    }
}

// Deschide formularul pentru shortcut nou
addShortcutButton.addEventListener("click", () => {
    editingIndex = null;
    shortcutNameInput.value = "";
    shortcutUrlInput.value = "";
    formTitle.textContent = "Add Shortcut";
    shortcutFormContainer.classList.add("visible");
    deleteShortcutButton.style.display = "none";
});

// Adaugă sau editează un shortcut
shortcutForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = shortcutNameInput.value.trim();
    const url = shortcutUrlInput.value.trim();

    if (!isValidUrl(url)) {
        shortcutUrlInput.classList.add("error");
        shortcutUrlInput.setAttribute(
            "placeholder",
            "Invalid URL! Make sure it starts with https://"
        );
        shortcutUrlInput.value = "";
        return;
    }

    shortcutUrlInput.classList.remove("error");

    if (editingIndex !== null) {
        shortcuts[editingIndex] = { name, url };
    } else {
        shortcuts.push({ name, url });
    }

    saveShortcuts();
    renderShortcuts();
    shortcutFormContainer.classList.remove("visible");
});

// Șterge shortcut-ul curent
deleteShortcutButton.addEventListener("click", () => {
    if (editingIndex !== null) {
        shortcuts.splice(editingIndex, 1);
        saveShortcuts();
        renderShortcuts();
        shortcutFormContainer.classList.remove("visible");
    }
});

// Închide formularul fără a salva
closeShortcutButton.addEventListener("click", () => {
    shortcutFormContainer.classList.remove("visible");
    shortcutForm.reset();
    editingIndex = null;
});

// Initializează shortcut-urile la încărcare
document.addEventListener("DOMContentLoaded", () => {
    renderShortcuts();
    
});
// Funcționalitate: Show/Hide Shortcuts
document.addEventListener('DOMContentLoaded', () => {
    const shortcutsWrapper = document.getElementById('shortcuts-container');
    const toggleBtn = document.getElementById('toggle-shortcuts');

    if (!toggleBtn || !shortcutsWrapper) return;

    const isHidden = localStorage.getItem('shortcutsHidden') === 'true';
    shortcutsWrapper.style.display = isHidden ? 'none' : 'block';
    toggleBtn.textContent = isHidden ? 'Show Shortcuts' : 'Hide Shortcuts';

    toggleBtn.addEventListener('click', () => {
        const currentlyHidden = shortcutsWrapper.style.display === 'none';
        shortcutsWrapper.style.display = currentlyHidden ? 'block' : 'none';
        toggleBtn.textContent = currentlyHidden ? 'Hide Shortcuts' : 'Show Shortcuts';
        localStorage.setItem('shortcutsHidden', !currentlyHidden);
    });
});

// PUSH

function showPush(message, link = null, type = "success") {
    const push = document.getElementById("push-container");
    const messageSpan = push.querySelector(".push-message");
    const closeBtn = push.querySelector(".push-close");

    push.className = "push";
    push.classList.add("show", `push-${type}`);

    messageSpan.innerHTML = link
        ? `<a href="${link}" target="_blank" style="color: inherit; text-decoration: none;">${message}</a>`
        : message;

    closeBtn.onclick = () => {
        push.classList.remove("show");
        push.classList.add("hide");
    };

    setTimeout(() => {
        push.classList.remove("show");
        push.classList.add("hide");
    }, 6000);
}


// PUSH FOR NEW LIVE Wallpapers
document.addEventListener("DOMContentLoaded", () => {
    fetch("https://wallsflow.com/latest-wallpaper.php")
      .then(res => res.json())
      .then(data => {
        const lastNotified = localStorage.getItem("lastNotifiedWallpaperID");
        if (lastNotified !== data.id) {
          showPush(`🎉 New live wallpaper uploaded on Wallsflow — click here to preview`, data.url, "success");
          localStorage.setItem("lastNotifiedWallpaperID", data.id);
        }
      })
      .catch(err => console.error("Fetch wallpaper failed:", err));
  });
  
  