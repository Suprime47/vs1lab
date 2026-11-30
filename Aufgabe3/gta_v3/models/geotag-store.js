// File origin: VS1LAB A3

/**
 * This script is a template for exercise VS1lab/Aufgabe3
 * Complete all TODOs in the code documentation.
 */

/**
 * A class for in-memory-storage of geotags
 * 
 * Use an array to store a multiset of geotags.
 * - The array must not be accessible from outside the store.
 * 
 * Provide a method 'addGeoTag' to add a geotag to the store.
 * 
 * Provide a method 'removeGeoTag' to delete geo-tags from the store by name.
 * 
 * Provide a method 'getNearbyGeoTags' that returns all geotags in the proximity of a location.
 * - The location is given as a parameter.
 * - The proximity is computed by means of a radius around the location.
 * 
 * Provide a method 'searchNearbyGeoTags' that returns all geotags in the proximity of a location that match a keyword.
 * - The proximity constrained is the same as for 'getNearbyGeoTags'.
 * - Keyword matching should include partial matches from name or hashtag fields. 
 */
class InMemoryGeoTagStore {
    #geoTags = []; // Das Array ist privat und darf mehrere Tags mit demselben Namen enthalten.

    addGeoTag(geoTag) {
        this.#geoTags.push(geoTag); // Fügt den neuen Tag am Ende ein.
    }

    removeGeoTag(name) {
        this.#geoTags = this.#geoTags.filter((geoTag) => geoTag.name !== name); // Entfernt alle Tags mit diesem Namen.
    }

    getNearbyGeoTags(location, radiusKm) {
        return this.#geoTags.filter((geoTag) => {
            return this.#distanceKm(location, geoTag) <= radiusKm; // Behält Tags innerhalb des Radius.
        });
    }

    searchNearbyGeoTags(location, keyword, radiusKm) {
        const searchTerm = keyword.trim().toLowerCase(); // Bereitet den Suchbegriff für den Vergleich vor.

        return this.getNearbyGeoTags(location, radiusKm).filter((geoTag) => {
            return geoTag.name.toLowerCase().includes(searchTerm) ||
                geoTag.hashtag.toLowerCase().includes(searchTerm); // Sucht auch nach Teilen von Name oder Hashtag.
        });
    }

    #distanceKm(from, to) {
        const earthRadiusKm = 6371;
        const radiansPerDegree = Math.PI / 180;

        const fromLatitude = from.latitude * radiansPerDegree;
        const toLatitude = to.latitude * radiansPerDegree;
        const latitudeDifference = (to.latitude - from.latitude) * radiansPerDegree;
        const longitudeDifference = (to.longitude - from.longitude) * radiansPerDegree;

        // Die Haversine-Formel berechnet die Luftlinie auf der Erdoberfläche.
        const a = Math.sin(latitudeDifference / 2) ** 2 +
            Math.cos(fromLatitude) * Math.cos(toLatitude) *
            Math.sin(longitudeDifference / 2) ** 2;

        return 2 * earthRadiusKm * Math.asin(Math.sqrt(Math.min(1, a)));
    }
}

module.exports = InMemoryGeoTagStore;