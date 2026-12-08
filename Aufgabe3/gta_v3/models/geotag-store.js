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
class InMemoryGeoTagStore{

    // TODO: ... your code here ...
    #geoTags = [];

    //  Fügt neuen Tag am Ende vom geoTags-Array ein
    addGeoTag(geoTag) {
        this.#geoTags.push(geoTag);
    }

    //  Entfernt alle Tags mit diesem Namen
    removeGeoTag(name) {
        this.#geoTags = this.#geoTags.filter((geoTag) => geoTag.name !== name);
    }

    //  Holt sich die am nähsten GeoTags
    getNearbyGeoTags(location, radiusInKm) {
        return this.#geoTags.filter((geoTag) => {
            return this.#distanceInKm(location, geoTag) <= radiusInKm;
        })
    }

    //  Sucht GeoTags nach Name oder Hashtags
    searchNearbyGeoTags(location, keyword, radiusInKm) {
        const searchTerm = keyword.trim().toLowerCase();

        return this.getNearbyGeoTags(location, radiusInKm).filter((geoTag) => {
            return geoTag.name.toLowerCase().includes(searchTerm) ||
                    geoTag.hashTag.toLowerCase().includes(searchTerm);
        });
    }

    //  Luftlinie durch Haversine-Formel berechnen
    #distanceInKm(from, to) {
        const earthRadiusInKm = 6371;
        const radiusPerDegree = Math.PI / 180;

        const fromLatitude = from.latitude * radiusPerDegree;
        const toLatitude = to.latitude * radiusPerDegree;
        const latitudeDifference = (to.latitude - from.latitude) * radiusPerDegree;
        const longitudeDifference = (to.longitude - from.longitude) * radiusPerDegree;

        const v = Math.sin(latitudeDifference / 2) * 2 + 
                    (Math.cos(fromLatitude) * Math.cos(toLatitude) * Math.sin(longitudeDifference / 2) * 2);

        return 2 * earthRadiusInKm * Math.asin(Math.sqrt(Math.min(1,v)));
    }
}

module.exports = InMemoryGeoTagStore
