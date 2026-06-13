let originalItems = [];
let items = [];
let currentChoice = null;
let currentRotation = 0;
let isSpinning = false;

const canvas = document.getElementById("wheelCanvas");
const ctx = canvas.getContext("2d");

const nameInput = document.getElementById("nameInput");
const imageInput = document.getElementById("imageInput");

const openAddPopupButton = document.getElementById("openAddPopupButton");
const addPopupOverlay = document.getElementById("addPopupOverlay");
const closeAddPopupButton = document.getElementById("closeAddPopupButton");
const addButton = document.getElementById("addButton");

const itemList = document.getElementById("itemList");
const countText = document.getElementById("countText");

const spinAgainButton = document.getElementById("spinAgainButton");
const removeButton = document.getElementById("removeButton");
const resetButton = document.getElementById("resetButton");

const popupOverlay = document.getElementById("popupOverlay");
const closePopupButton = document.getElementById("closePopupButton");
const popupResultText = document.getElementById("popupResultText");
const popupResultImage = document.getElementById("popupResultImage");
const popupNoImageBox = document.getElementById("popupNoImageBox");

const imageZoomOverlay = document.getElementById("imageZoomOverlay");
const closeImageZoomButton = document.getElementById("closeImageZoomButton");
const zoomedImage = document.getElementById("zoomedImage");

const colors = [
    "#ef4444",
    "#3b82f6",
    "#22c55e",
    "#eab308",
    "#a855f7",
    "#f97316",
    "#14b8a6",
    "#ec4899",
    "#6366f1",
    "#84cc16"
];

async function loadItems() {
    try {
        const response = await fetch("/api/items");

        if (!response.ok) {
            throw new Error("Could not load items");
        }

        originalItems = await response.json();
        items = [...originalItems];

        drawWheel();
        renderList();
        updateCount();
    } catch (error) {
        console.error(error);
        countText.textContent = "Could not load items.json";
    }
}

function updateCount() {
    countText.textContent = `Items: ${items.length}`;
}

function drawWheel() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 270;

    if (items.length === 0) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.fillStyle = "#d1d5db";
        ctx.fill();

        ctx.fillStyle = "#111827";
        ctx.font = "bold 30px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Wheel is empty", centerX, centerY);
        return;
    }

    const sliceAngle = (Math.PI * 2) / items.length;

    for (let i = 0; i < items.length; i++) {
        const startAngle = i * sliceAngle;
        const endAngle = startAngle + sliceAngle;

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();

        ctx.fillStyle = colors[i % colors.length];
        ctx.fill();

        ctx.strokeStyle = "rgba(255,255,255,0.7)";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + sliceAngle / 2);

        ctx.fillStyle = "white";
        ctx.font = "bold 16px Arial";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.shadowColor = "rgba(0,0,0,0.4)";
        ctx.shadowBlur = 4;

        const text = shortenText(items[i].name, 24);
        ctx.fillText(text, radius - 18, 0);

        ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(centerX, centerY, 64, 0, Math.PI * 2);
    ctx.fillStyle = "#111827";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(centerX, centerY, 48, 0, Math.PI * 2);
    ctx.fillStyle = "#f9fafb";
    ctx.fill();

    ctx.fillStyle = "#111827";
    ctx.font = "bold 18px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SPIN", centerX, centerY);
}

function shortenText(text, maxLength) {
    if (text.length <= maxLength) {
        return text;
    }

    return text.substring(0, maxLength) + "...";
}

function renderList() {
    itemList.innerHTML = "";

    items.forEach((item, index) => {
        const li = document.createElement("li");

        const span = document.createElement("span");
        span.textContent = item.name;

        const button = document.createElement("button");
        button.textContent = "X";
        button.className = "small-remove";

        button.onclick = () => {
            if (isSpinning) {
                return;
            }

            items.splice(index, 1);
            currentChoice = null;

            drawWheel();
            renderList();
            updateCount();
            closeResultPopup();
        };

        li.appendChild(span);
        li.appendChild(button);

        itemList.appendChild(li);
    });
}

function openAddPopup() {
    if (isSpinning) {
        return;
    }

    nameInput.value = "";
    imageInput.value = "";
    addPopupOverlay.classList.remove("hidden");

    setTimeout(() => {
        nameInput.focus();
    }, 100);
}

function closeAddPopup() {
    addPopupOverlay.classList.add("hidden");
}

function addItem() {
    const name = nameInput.value.trim();
    const image = imageInput.value.trim();

    if (name === "") {
        alert("You need to enter a name.");
        return;
    }

    items.push({
        name: name,
        image: image
    });

    drawWheel();
    renderList();
    updateCount();
    closeAddPopup();
}

function spinWheel() {
    if (isSpinning || items.length === 0) {
        return;
    }

    isSpinning = true;

    closeResultPopup();
    closeAddPopup();
    closeImageZoom();

    canvas.classList.add("disabled-wheel");
    spinAgainButton.disabled = true;
    removeButton.disabled = true;

    const randomIndex = Math.floor(Math.random() * items.length);
    currentChoice = items[randomIndex];

    const sliceDegrees = 360 / items.length;

    // Midten av feltet som skal lande på pilen
    const targetAngle = randomIndex * sliceDegrees + sliceDegrees / 2;

    // Hvor hjulet står akkurat nå
    const currentMod = ((currentRotation % 360) + 360) % 360;

    // Pilen er på høyre side, altså 0 grader
    // Vi må rotere valgt felt til 0 grader
    const desiredMod = (360 - targetAngle) % 360;

    // Ekstra runder for fin spin-effekt
    const extraSpins = 360 * 7;

    // Korrigerer for hvor hjulet allerede står
    const rotationChange = extraSpins + desiredMod - currentMod;

    currentRotation += rotationChange;

    canvas.style.transform = `rotate(${currentRotation}deg)`;

    setTimeout(() => {
        showResultPopup(currentChoice);

        isSpinning = false;

        canvas.classList.remove("disabled-wheel");
        spinAgainButton.disabled = false;
        removeButton.disabled = false;
    }, 4700);
}

function showResultPopup(item) {
    popupResultText.textContent = item.name;

    if (item.image && item.image.trim() !== "") {
        popupResultImage.src = `/static/images/${item.image}`;
        popupResultImage.classList.remove("hidden");
        popupNoImageBox.classList.add("hidden");
    } else {
        popupResultImage.src = "";
        popupResultImage.classList.add("hidden");
        popupNoImageBox.classList.remove("hidden");
    }

    popupOverlay.classList.remove("hidden");
}

function closeResultPopup() {
    popupOverlay.classList.add("hidden");
}

function openImageZoom() {
    if (!popupResultImage.src || popupResultImage.classList.contains("hidden")) {
        return;
    }

    zoomedImage.src = popupResultImage.src;
    imageZoomOverlay.classList.remove("hidden");
}

function closeImageZoom() {
    imageZoomOverlay.classList.add("hidden");
    zoomedImage.src = "";
}

function removeCurrentFromWheel() {
    if (!currentChoice || isSpinning) {
        return;
    }

    items = items.filter(item => item.name !== currentChoice.name);

    currentChoice = null;

    drawWheel();
    renderList();
    updateCount();
    closeResultPopup();
    closeImageZoom();
}

function resetWheel() {
    if (isSpinning) {
        return;
    }

    items = [...originalItems];
    currentChoice = null;
    currentRotation = 0;

    canvas.style.transform = "rotate(0deg)";

    drawWheel();
    renderList();
    updateCount();
    closeResultPopup();
    closeAddPopup();
    closeImageZoom();
}

canvas.addEventListener("click", spinWheel);
spinAgainButton.addEventListener("click", spinWheel);
removeButton.addEventListener("click", removeCurrentFromWheel);
resetButton.addEventListener("click", resetWheel);

openAddPopupButton.addEventListener("click", openAddPopup);
closeAddPopupButton.addEventListener("click", closeAddPopup);
addButton.addEventListener("click", addItem);
closePopupButton.addEventListener("click", closeResultPopup);

popupResultImage.addEventListener("click", openImageZoom);
closeImageZoomButton.addEventListener("click", closeImageZoom);

addPopupOverlay.addEventListener("click", function(event) {
    if (event.target === addPopupOverlay) {
        closeAddPopup();
    }
});

popupOverlay.addEventListener("click", function(event) {
    if (event.target === popupOverlay) {
        closeResultPopup();
    }
});

imageZoomOverlay.addEventListener("click", function(event) {
    if (event.target === imageZoomOverlay) {
        closeImageZoom();
    }
});

nameInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addItem();
    }
});

imageInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addItem();
    }
});

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        closeImageZoom();
        closeResultPopup();
        closeAddPopup();
    }
});

loadItems();