// 1. DATA SIMULATION (The "Sensors" Database)
// Configurado para 10 puestos: A1-A5 y B1-B5
let parkingSpots = [
    // Row A (Lado Izquierdo)
    { id: "A1", status: "Occupied", occupiedSince: Date.now() - (15 * 60 * 1000) },
    { id: "A2", status: "Available", occupiedSince: Date.now() - (5 * 60 * 1000) },
    { id: "A3", status: "Available", occupiedSince: Date.now() - (2 * 60 * 1000) },
    { id: "A4", status: "Occupied", occupiedSince: Date.now() - (30 * 60 * 1000) },
    { id: "A5", status: "Available", occupiedSince: Date.now() - (10 * 60 * 1000) },
    
    // Row B (Lado Derecho)
    { id: "B1", status: "Available", occupiedSince: Date.now() - (1 * 60 * 1000) },
    { id: "B2", status: "Occupied", occupiedSince: Date.now() - (5 * 60 * 1000) },
    { id: "B3", status: "Available", occupiedSince: Date.now() - (20 * 60 * 1000) },
    { id: "B4", status: "Occupied", occupiedSince: Date.now() - (45 * 60 * 1000) },
    { id: "B5", status: "Available", occupiedSince: Date.now() - (15 * 60 * 1000) }
];

// Frecuencia de actualización: simular el chequeo de sensores cada 3 segundos
const SIMULATION_INTERVAL_MS = 3000;

// Helper function to format time (e.g. "5 min 30 sec")
function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const totalMinutes = Math.floor(totalSeconds / 60);
    const totalHours = Math.floor(totalMinutes / 60);

    const seconds = totalSeconds % 60;
    const minutes = totalMinutes % 60;
    const hours = totalHours;

    let parts = [];
    if (hours > 0) parts.push(`${hours} hr`);
    if (minutes > 0) parts.push(`${minutes} min`);
    if (totalMinutes === 0 && seconds > 0) parts.push(`${seconds} sec`);
    
    return parts.length > 0 ? parts.join(' ') : 'Just now';
}

// Function to simulate random traffic (IoT Simulation)
function simulateTraffic() {
    const now = Date.now();

    parkingSpots.forEach(spot => {
        if (spot.status === "Occupied") {
            // 1% chance to become available per cycle (Slow turnover)
            if (Math.random() < 0.01) { 
                spot.status = "Available";
                spot.occupiedSince = now;
            }
        } else { // Available
            // 3% chance to become occupied per cycle (Arrivals)
            if (Math.random() < 0.03) {
                spot.status = "Occupied";
                spot.occupiedSince = now;
            }
        }
    });
    renderParkingStatus();
}

// --- START AUTOMATIC SIMULATION ---
function startAutomaticSimulation() {
    setInterval(simulateTraffic, SIMULATION_INTERVAL_MS);
}

// --- GENERATE TEXT DIRECTIONS ---
function generateTextDirections(spotId) {
    const row = spotId.charAt(0); // "A" or "B"
    const number = spotId.slice(1); // "1", "2", etc.

    let text = "";

    if (row === 'A') {
        // Directions for Row A (Left)
        text = `Enter the main gate and keep to the <strong>LEFT</strong> lane. 
                Drive forward past the entrance. 
                <strong>Spot ${spotId}</strong> will be on your left-hand side, in position ${number}.`;
    } else {
        // Directions for Row B (Right)
        text = `Enter the main gate and keep to the <strong>RIGHT</strong> lane. 
                Drive forward past the entrance. 
                <strong>Spot ${spotId}</strong> will be on your right-hand side, in position ${number}.`;
    }
    
    return text;
}

// --- DISPLAY LOGIC (IMAGE + TEXT) ---
function showParkingDirections(spotId) {
    const instructionTitle = document.querySelector('#instructions-section h3');
    const initialInstruction = document.getElementById('initial-instruction');
    const parkingMapImage = document.getElementById('parking-map-image');
    const textContainer = document.getElementById('parking-text-directions');
    const textContent = document.getElementById('direction-text-content');

    // 1. Hide initial text
    initialInstruction.style.display = 'none';
    
    // 2. Update Title
    instructionTitle.textContent = `Directions to Spot ${spotId}`;

    // 3. Show and Set Image
    // *** NOTA: Busca archivos .png en la carpeta images ***
    const imagePath = `images/${spotId}.png`; 
    
    parkingMapImage.src = imagePath;
    parkingMapImage.alt = `Map Location for Spot ${spotId}`;
    parkingMapImage.style.display = 'block';

    // --- ERROR HANDLING ---
    // Esto mostrará una alerta si la imagen no existe o el nombre está mal
    parkingMapImage.onerror = function() {
        alert(`Error: Image not found.\nSystem looked for: ${imagePath}\nPlease ensure your file is named exactly "${spotId}.png" inside the "images" folder.`);
        this.style.display = 'none'; 
    };
    
    // 4. Show and Set Text Description
    textContent.innerHTML = generateTextDirections(spotId);
    textContainer.style.display = 'block';
    
    // Scroll smoothly to instructions
    document.getElementById('instructions-section').scrollIntoView({behavior: 'smooth'});
}

// Function to render the parking spots HTML
function renderParkingStatus() {
    const parkingListElement = document.getElementById('parking-list');
    const availableCountElement = document.getElementById('available-count');
    
    // Maintain the Title
    let listTitleElement = parkingListElement.querySelector('h2');
    if(!listTitleElement) {
        listTitleElement = document.createElement('h2');
        listTitleElement.textContent = "Parking Spots";
    }

    parkingListElement.innerHTML = '';
    parkingListElement.appendChild(listTitleElement);
    
    let availableCount = 0;

    parkingSpots.forEach(spot => {
        if (spot.status === "Available") {
            availableCount++;
        }

        const spotElement = document.createElement('div');
        spotElement.classList.add('spot', `status-${spot.status.toLowerCase()}`);
        
        const timeElapsed = Date.now() - spot.occupiedSince;
        const timeLabel = spot.status === "Occupied" ? "Occupied for" : "Available since";
        const timeValue = formatTime(timeElapsed); 

        spotElement.innerHTML = `
            <h4>${spot.id}</h4>
            <p>${spot.status}</p>
            <p class="time-status">${timeLabel}: ${timeValue}</p>
        `;

        // Add click listener only for available spots
        if (spot.status === "Available") {
            spotElement.addEventListener('click', () => {
                showParkingDirections(spot.id);
            });
        }
        
        parkingListElement.appendChild(spotElement);
    });

    availableCountElement.textContent = availableCount;
}

// INITIALIZE APP
document.addEventListener('DOMContentLoaded', () => {
    startAutomaticSimulation();
    renderParkingStatus();
});