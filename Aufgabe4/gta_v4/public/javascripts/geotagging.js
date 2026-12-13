// File origin: VS1LAB A2

/* eslint-disable no-unused-vars */

// This script is executed when the browser loads index.html.

// "console.log" writes to the browser's console. 
// The console window must be opened explicitly in the browser.
// Try to find this output in the browser...
console.log("The geoTagging script is going to start...");

// Here the API used for geolocations is selected
// The following declaration is a 'mockup' that always works and returns a fixed position.
var GEOLOCATION_API = {
    getCurrentPosition: function(onsuccess) {
        onsuccess({
            "coords": {
                "latitude": 49.013790,
                "longitude": 8.390071,
                "altitude": null,
                "accuracy": 39,
                "altitudeAccuracy": null,
                "heading": null,
                "speed": null
            },
            "timestamp": 1775140116396
        });
    }
};

// This is the real API.
// If there are problems with it, comment out the line.
GEOLOCATION_API = navigator.geolocation;

let mapManager;
//  --- Bonus   --- //
let currentPage = 1;
let totalPages = 1;
//  -------------- //

/**
 * TODO: 'updateLocation'
 * A function to retrieve the current location and update the page.
 * It is called once the page has been fully loaded.
 */
function updateLocation() {
    const latitudeInput = document.getElementById("taggingLatitude");
    const longitudeInput = document.getElementById("taggingLongitude");

    if (latitudeInput.value && longitudeInput.value) {
        renderMap(latitudeInput.value, longitudeInput.value);
    } else {
        LocationHelper.findLocation((helper) => {
            document.getElementById("taggingLatitude").value = helper.latitude;
            document.getElementById("discoveryLatitude").value = helper.latitude;

            document.getElementById("taggingLongitude").value = helper.longitude;
            document.getElementById("discoveryLongitude").value = helper.longitude;

            renderMap(helper.latitude, helper.longitude);
        });
    }
}

function renderMap(latitude, longitude) {
    mapManager = new MapManager();  //const weg, damit let mapManager nicht verdeckt wird durch lokale variable

    const map = document.getElementById("map");

    let tags = [];
    if (map.dataset.tags) {
        tags = JSON.parse(map.dataset.tags);
    }

    while (map.hasChildNodes()) {
        map.removeChild(map.firstChild);
    }

    mapManager.initMap(latitude, longitude);
    mapManager.updateMarkers(latitude, longitude, tags);
}

// Tagging-Formular: GeoTag per POST (JSON) an den Server senden, danach Discovery aktualisieren
async function addTag(event) {
    event.preventDefault();

    const tag = {
        name: document.getElementById("taggingName").value,
        latitude: parseFloat(document.getElementById("taggingLatitude").value),
        longitude: parseFloat(document.getElementById("taggingLongitude").value),
        hashtag: document.getElementById("taggingHashtag").value
    };

    await fetch("/api/geotags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tag)
    });

    await updateDiscovery();
}

// Discovery-Formular: neuen Filter anwenden
function filterTags(event) {
    event.preventDefault();
    updateDiscovery();
}

// Holt die Tags per GET (Query-Parameter) und aktualisiert Ergebnisliste und Karte
async function updateDiscovery(page = 1) {  // () für 4.2.1/4.2.2
    const latitude = document.getElementById("discoveryLatitude").value;
    const longitude = document.getElementById("discoveryLongitude").value;
    const query = new URLSearchParams({
        searchterm: document.getElementById("discoverySearchterm").value,
        latitude: latitude,
        longitude: longitude,
        page: page
    });

    const response = await fetch("/api/geotags?" + query);
    //  --- Bonus   --- //
    const result = await response.json();
    const tags = result.tags;   //await response.json(); 4.2.1/4.2.2
    currentPage = result.page;
    totalPages = result.totalPages;

    const list = document.getElementById("discoveryResults");
    list.innerHTML = "";
    for (const tag of tags) {
        const item = document.createElement("li");
        item.textContent = `${tag.name} ( ${tag.latitude},${tag.longitude}) ${tag.hashtag}`;
        list.appendChild(item);
    }

    //  --- Bonus   --- //
    document.getElementById("discoveryPageInfo").textContent = `${currentPage}/${totalPages}(${result.total})`;

    mapManager.updateMarkers(latitude, longitude, tags);
}

//  --- Bonus   --- //
function previousPage() {
    if (currentPage > 1)
        updateDiscovery(currentPage - 1);
}

function nextPage() {
    if (currentPage < totalPages)
        updateDiscovery(currentPage + 1);
}


// Wait for the page to fully load its DOM content, then call updateLocation
document.addEventListener("DOMContentLoaded", () => {
    updateLocation();
    document.getElementById("tag-form").addEventListener("submit", addTag);
    document.getElementById("discoveryFilterForm").addEventListener("submit", filterTags);
    //  --- Bonus   --- //
    document.getElementById("discoveryPrev").addEventListener("click", previousPage);
    document.getElementById("discoveryNext").addEventListener("click", nextPage);
});