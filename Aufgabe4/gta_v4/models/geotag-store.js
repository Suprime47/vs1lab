// File origin: VS1LAB A3
const GeoTag = require('./geotag');
const GeoTagExamples = require('./geotag-examples');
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
    #geoTags = [];
    #nextId = 1;
    // TODO: ... your code here ...

    constructor() {
        for (const tagData of GeoTagExamples.tagList) {
            const [name, latitude, longitude, hashtag] = tagData;
            this.addGeoTag(new GeoTag(name, latitude, longitude, hashtag))
        }
    }

    addGeoTag(geoTag) {
        geoTag.id = this.#nextId++;
        this.#geoTags.push(geoTag);
        return geoTag;
    }

    getGeoTagById(id) {
        return this.#geoTags.find(tag => tag.id === id);
    }

    updateGeoTag(id, updatedData) {
        const tag = this.getGeoTagById(id);
        if (!tag) return null;

        if (updatedData.name !== undefined) tag.name = updatedData.name;
        if (updatedData.latitude !== undefined) tag.latitude = parseFloat(updatedData.latitude);
        if (updatedData.longitude !== undefined) tag.longitude = parseFloat(updatedData.longitude);
        if (updatedData.hashtag !== undefined) tag.hashtag = updatedData.hashtag;

        return tag;
    }

    removeGeoTagById(id) {
        const index = this.#geoTags.findIndex(tag => tag.id === id);
        if (index === -1) return null;

        return this.#geoTags.splice(index, 1); 
    }

    removeGeoTag(name) {
        this.#geoTags = this.#geoTags.filter(tag => tag.name !== name);
    }

    getAllGeoTags() {
        return [...this.#geoTags];
    }

    getNearbyGeoTags(location, radius) {
        return this.#geoTags.filter(tag => this.#isNearby(tag, location, radius));
    }

    searchNearbyGeoTags(location, radius, keyword) {
        return this.#geoTags.filter(tag => this.#isNearby(tag, location, radius) 
            && this.#matchesKeyword(tag, keyword));
    }

    #isNearby(tag, location, radius) {
        const deltaLatitude = tag.latitude - location.latitude;
        const deltaLongitude =tag.longitude - location.longitude;
        const distance = Math.sqrt(deltaLatitude * deltaLatitude + deltaLongitude * deltaLongitude);

        return distance <= radius;
    }

    #matchesKeyword(tag, keyword) {
        const searchTerm = keyword.toLowerCase();
        const nameMatch = tag.name.toLowerCase().includes(searchTerm);
        const hashtagMatch = tag.hashtag.toLowerCase().includes(searchTerm);

        return nameMatch || hashtagMatch;
    }
}

module.exports = InMemoryGeoTagStore
