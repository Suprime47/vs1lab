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

let mapManager = null;
let currentPage = 1;
const PAGE_SIZE = 5;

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
        fetchDiscoveryTags();
    } else {
        LocationHelper.findLocation((helper) => {
            document.getElementById("taggingLatitude").value = helper.latitude;
            document.getElementById("discoveryLatitude").value = helper.latitude;

            document.getElementById("taggingLongitude").value = helper.longitude;
            document.getElementById("discoveryLongitude").value = helper.longitude;

            renderMap(helper.latitude, helper.longitude);
            fetchDiscoveryTags();
        });
    }
}

function renderMap(latitude, longitude, tags = []) {

    if (!mapManager) {
        mapManager = new MapManager();

        const map = document.getElementById("map");

        while (map.hasChildNodes()) {
            map.removeChild(map.firstChild);
        }
        mapManager.initMap(latitude, longitude);
    }
    mapManager.updateMarkers(latitude, longitude, tags);
}

function updateDiscoveryResults(tags) {
    const results = document.getElementById("discoveryResults");
    results.innerHTML = "";

    tags.forEach(function(tag) {
        const li = document.createElement("li");
        li.textContent = `${tag.name} (${tag.latitude}, ${tag.longitude}) ${tag.hashtag}`;
        results.appendChild(li);
    });

    const latitude = document.getElementById("discoveryLatitude").value;
    const longitude = document.getElementById("discoveryLongitude").value;
    renderMap(latitude, longitude, tags);
}

async function fetchDiscoveryTags(searchterm = "", page = 1) {
    const latitude = document.getElementById("discoveryLatitude").value;
    const longitude = document.getElementById("discoveryLongitude").value;

    const params = new URLSearchParams({ latitude, longitude, page: page, limit: PAGE_SIZE });
    if (searchterm) {
        params.append("searchterm", searchterm);
    }

    const response = await fetch(`/api/geotags?${params.toString()}`);
    const data = await response.json();
    updateDiscoveryResults(data.tags);
    updatePaginationWidget(data.page, data.totalPages);
}

function updatePaginationWidget(page, totalPages) {
    currentPage = page;
    document.getElementById("pageInfo").textContent = `Seite ${page} / ${totalPages}`;
    document.getElementById("prevPage").disabled = (page <= 1);
    document.getElementById("nextPage").disabled = (page >= totalPages);
}
// Wait for the page to fully load its DOM content, then call updateLocation
document.addEventListener("DOMContentLoaded", () => {
    updateLocation();

    document.getElementById("tag-form").addEventListener("submit", async (event) => {
        event.preventDefault();

        const newTag = {
            name: document.getElementById("taggingName").value,
            latitude: parseFloat(document.getElementById("taggingLatitude").value),
            longitude: parseFloat(document.getElementById("taggingLongitude").value),
            hashtag: document.getElementById("taggingHashtag").value
        };

        await fetch("/api/geotags", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newTag)
        });

        document.getElementById("taggingName").value = "";
        document.getElementById("taggingHashtag").value = "";

        const searchterm = document.getElementById("discoverySearchterm").value;

        await fetchDiscoveryTags(searchterm);
    });

    document.getElementById("discoveryFilterForm").addEventListener("submit", async (event) => {
        event.preventDefault();

        const searchterm = document.getElementById("discoverySearchterm").value;
        await fetchDiscoveryTags(searchterm);
        document.getElementById("discoverySearchterm").value = "";
    });

    document.getElementById("prevPage").addEventListener("click", async () => {
        if (currentPage > 1) {
            const searchterm = document.getElementById("discoverySearchterm").value;
            await fetchDiscoveryTags(searchterm, currentPage - 1);
        }
    });

    document.getElementById("nextPage").addEventListener("click", async () => {
        const searchterm = document.getElementById("discoverySearchterm").value;
        await fetchDiscoveryTags(searchterm, currentPage + 1);
    });
});    
