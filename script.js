
// PLANT CARE TRACKER

const STORAGE_KEY = "plantCareTracker_v2";

let plants = loadPlants();


// GET TODAY'S DATE

function dateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// FORMAT DATE FOR DISPLAY

function formatDate(date) {
    if (!date) {
        return "Not watered yet";
    }

    const parts = date.split("-");
    const localDate = new Date(
        Number(parts[0]),
        Number(parts[1]) - 1,
        Number(parts[2])
    );

    return localDate.toLocaleDateString();
}


// LOAD SAVED PLANTS

function loadPlants() {
    try {
        const savedPlants = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        );

        if (!Array.isArray(savedPlants)) {
            return [];
        }

        // Give older plants a default watering frequency
        return savedPlants.map(function(plant) {
            return {
                ...plant,
                wateringFrequency:
                    Number(plant.wateringFrequency) || 7
            };
        });

    } catch (error) {
        return [];
    }
}


// SAVE PLANTS

function savePlants() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(plants)
        );

        return true;

    } catch (error) {
        alert("Your plants could not be saved. Try using a smaller photo.");
        return false;
    }
}


// CHECK IF A PLANT NEEDS WATER

function needsWatering(plant) {

    if (!plant.lastWatered) {
        return true;
    }

    const parts = plant.lastWatered.split("-");

    const lastWatered = new Date(
        Number(parts[0]),
        Number(parts[1]) - 1,
        Number(parts[2])
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    lastWatered.setHours(0, 0, 0, 0);

    const millisecondsBetween = today - lastWatered;

    const daysSinceWatering = Math.floor(
        millisecondsBetween / (1000 * 60 * 60 * 24)
    );

    return daysSinceWatering >= plant.wateringFrequency;
}


// GET STATUS TEXT

function statusText(plant) {
    if (needsWatering(plant)) {
        return "Needs watering!";
    }

    return "Watered recently";
}


// SAFELY DISPLAY USER-ENTERED TEXT

function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, function(character) {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return characters[character];
    });
}


// DISPLAY PLANT GALLERY

function renderPlantGallery() {

    const gallery = document.getElementById("plant-gallery");
    const emptyMessage = document.getElementById("empty-gallery");

    gallery.innerHTML = "";

    emptyMessage.style.display =
        plants.length === 0 ? "block" : "none";

    plants.forEach(function(plant) {

        const statusClass = needsWatering(plant)
            ? "needs-water"
            : "watered";

        const status = statusText(plant);

        const imageHTML = plant.photo
            ? `<img src="${plant.photo}" class="plant-photo" alt="${escapeHTML(plant.name)}">`
            : `<div class="photo-placeholder">No photo uploaded</div>`;

        const card = document.createElement("div");

        card.className = "plant-card";

        card.innerHTML = `
            <button
                class="delete-button"
                data-delete-id="${plant.id}"
                aria-label="Delete ${escapeHTML(plant.name)}"
                title="Delete plant"
            >×</button>

            <div class="photo-area">
                ${imageHTML}
            </div>

            <div class="plant-info">

                <h3 class="plant-name">
                    ${escapeHTML(plant.name)}
                </h3>

                <span class="category-tag">
                    ${escapeHTML(plant.category)}
                </span>

                <p class="watering-frequency">
                    Water every ${plant.wateringFrequency} days
                </p>

                <p class="watering-status ${statusClass}">
                    ${status}
                </p>

                <button
                    class="water-button"
                    data-water-id="${plant.id}"
                >
                    MARK WATERED
                </button>

            </div>
        `;

        gallery.appendChild(card);

    });
}


// DISPLAY TRACKER TABLE

function renderTracker() {

    const trackerBody = document.getElementById("tracker-body");
    const emptyMessage = document.getElementById("empty-tracker");

    trackerBody.innerHTML = "";

    emptyMessage.style.display =
        plants.length === 0 ? "block" : "none";

    plants.forEach(function(plant) {

        const needsWater = needsWatering(plant);

        const statusDot = needsWater
            ? "needs-dot"
            : "watered-dot";

        const row = document.createElement("tr");

        row.innerHTML = `

            <td>${escapeHTML(plant.name)}</td>

            <td>${formatDate(plant.lastWatered)}</td>

            <td>Every ${plant.wateringFrequency} days</td>

            <td class="status-cell">
                <span
                    class="status-dot ${statusDot}"
                    title="${statusText(plant)}"
                ></span>
                ${statusText(plant)}
            </td>

            <td>
                <button
                    class="table-delete-button"
                    data-delete-id="${plant.id}"
                >
                    DELETE
                </button>
            </td>

        `;

        trackerBody.appendChild(row);

    });
}


// UPDATE THE WHOLE WEBSITE

function renderApp() {
    renderPlantGallery();
    renderTracker();
}


// ADD A NEW PLANT

function addPlant(event) {

    event.preventDefault();

    const nameInput = document.getElementById("plant-name");
    const categoryInput = document.getElementById("plant-category");
    const frequencyInput = document.getElementById("watering-frequency");
    const photoInput = document.getElementById("plant-photo");
    const message = document.getElementById("form-message");

    const plantName = nameInput.value.trim();
    const plantCategory = categoryInput.value;
    const wateringFrequency = Number(frequencyInput.value);

    if (!plantName || !plantCategory || !wateringFrequency) {
        message.textContent = "Please complete all required fields.";
        return;
    }

    // FUNCTION TO CREATE AND SAVE THE PLANT

    function finishAddingPlant(photoData) {

        const newPlant = {
            id: Date.now().toString() + Math.random().toString(16).slice(2),
            name: plantName,
            category: plantCategory,
            photo: photoData,
            lastWatered: null,
            wateringFrequency: wateringFrequency
        };

        plants.push(newPlant);

        savePlants();

        renderApp();

        document.getElementById("plant-form").reset();

        message.textContent = "Plant added successfully!";

        setTimeout(function() {
            message.textContent = "";
        }, 3000);
    }


    // CHECK WHETHER A PHOTO WAS UPLOADED

    const photoFile = photoInput.files[0];

    if (photoFile) {

        if (!photoFile.type.startsWith("image/")) {
            message.textContent = "Please choose an image file.";
            return;
        }

        // Keep uploaded photos at a manageable size
        if (photoFile.size > 2 * 1024 * 1024) {
            message.textContent = "Please choose a photo smaller than 2 MB.";
            return;
        }

        const reader = new FileReader();

        reader.onload = function() {
            finishAddingPlant(reader.result);
        };

        reader.onerror = function() {
            message.textContent = "There was a problem reading your photo.";
        };

        reader.readAsDataURL(photoFile);

    } else {

        finishAddingPlant("");

    }

}


// MARK A PLANT AS WATERED

function markWatered(plantId) {

    const plant = plants.find(function(item) {
        return item.id === plantId;
    });

    if (!plant) {
        return;
    }

    plant.lastWatered = dateString();

    savePlants();

    renderApp();

}


// DELETE A PLANT

function deletePlant(plantId) {

    const plant = plants.find(function(item) {
        return item.id === plantId;
    });

    if (!plant) {
        return;
    }

    const confirmed = confirm(
        `Are you sure you want to delete ${plant.name}?`
    );

    if (!confirmed) {
        return;
    }

    plants = plants.filter(function(item) {
        return item.id !== plantId;
    });

    savePlants();

    renderApp();

}


// ADD PLANT FORM EVENT

document.getElementById("plant-form").addEventListener(
    "submit",
    addPlant
);


// HANDLE WATER AND DELETE BUTTONS

document.addEventListener("click", function(event) {

    const waterButton = event.target.closest("[data-water-id]");

    if (waterButton) {
        markWatered(waterButton.dataset.waterId);
        return;
    }

    const deleteButton = event.target.closest("[data-delete-id]");

    if (deleteButton) {
        deletePlant(deleteButton.dataset.deleteId);
    }

});


// NAVIGATION

document.querySelectorAll(".nav-link").forEach(function(link) {

    link.addEventListener("click", function() {

        document.querySelectorAll(".nav-link").forEach(function(item) {
            item.classList.remove("active");
        });

        link.classList.add("active");

    });

});


// INITIAL DISPLAY

renderApp();
