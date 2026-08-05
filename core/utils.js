/**
 * ==========================================================
 * StudentOS Core v1
 * Utilities
 * ----------------------------------------------------------
 * Shared helper functions.
 *
 * Rules:
 * - No AppState dependency
 * - No Storage dependency
 * - No UI logic
 * - No business logic
 * - Generic and reusable
 * ==========================================================
 */

const Utils = (() => {

    /**
     * ------------------------------------------------------
     * Generate Unique ID
     * ------------------------------------------------------
     */

    function generateId() {

        if (window.crypto?.randomUUID) {
            return crypto.randomUUID();
        }

        return (
            Date.now().toString(36) +
            Math.random().toString(36).substring(2, 10)
        );
    }

    /**
     * ------------------------------------------------------
     * Format Date
     * Example:
     * 05 Aug 2026
     * ------------------------------------------------------
     */

    function formatDate(date = new Date(), locale = "en-IN") {

        return new Intl.DateTimeFormat(locale, {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }).format(new Date(date));

    }

    /**
     * ------------------------------------------------------
     * Format Time
     * Example:
     * 09:45 AM
     * ------------------------------------------------------
     */

    function formatTime(date = new Date(), locale = "en-IN") {

        return new Intl.DateTimeFormat(locale, {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        }).format(new Date(date));

    }

    /**
     * ------------------------------------------------------
     * Get Initials
     * Example:
     * Monkey D Luffy -> ML
     * ------------------------------------------------------
     */

    function getInitials(name = "") {

        return name
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map(part => part[0].toUpperCase())
            .join("");

    }

    /**
     * ------------------------------------------------------
     * Query Selector
     * ------------------------------------------------------
     */

    function $(selector, parent = document) {

        return parent.querySelector(selector);

    }

    /**
     * ------------------------------------------------------
     * Query Selector All
     * ------------------------------------------------------
     */

    function $$(selector, parent = document) {

        return [...parent.querySelectorAll(selector)];

    }

    /**
     * ------------------------------------------------------
     * Create Element
     * ------------------------------------------------------
     */

    function create(tag, className = "", text = "") {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== "") {
            element.textContent = text;
        }

        return element;

    }

    /**
     * ------------------------------------------------------
     * Safe JSON Parse
     * ------------------------------------------------------
     */

    function parseJSON(value, fallback = null) {

        try {
            return JSON.parse(value);
        } catch {
            return fallback;
        }

    }

    /**
     * ------------------------------------------------------
     * Deep Clone
     * ------------------------------------------------------
     */

    function clone(value) {

        if (typeof structuredClone === "function") {
            return structuredClone(value);
        }

        return JSON.parse(JSON.stringify(value));

    }

    /**
     * ------------------------------------------------------
     * Debounce
     * ------------------------------------------------------
     */

    function debounce(callback, delay = 300) {

        let timer;

        return (...args) => {

            clearTimeout(timer);

            timer = setTimeout(() => {
                callback(...args);
            }, delay);

        };

    }

    /**
     * ------------------------------------------------------
     * Public API
     * ------------------------------------------------------
     */

    return {

        generateId,

        formatDate,

        formatTime,

        getInitials,

        $,

        $$,

        create,

        parseJSON,

        clone,

        debounce

    };

})();

/**
 * Temporary global exposure.
 * Removed later when ES Modules are introduced.
 */

Object.freeze(Utils);

window.Utils = Utils;