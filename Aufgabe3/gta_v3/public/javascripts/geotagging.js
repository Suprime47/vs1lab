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
//GEOLOCATION_API = navigator.geolocation;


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
    const mapManager = new MapManager();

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
// Wait for the page to fully load its DOM content, then call updateLocation
document.addEventListener("DOMContentLoaded", () => {
    updateLocation();
});