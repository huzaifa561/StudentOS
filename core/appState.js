/**
 * ==========================================================
 * StudentOS Core v1
 * AppState
 * ----------------------------------------------------------
 * Single Source of Truth for application state.
 *
 * This module intentionally contains NO UI logic,
 * NO LocalStorage logic,
 * and NO rendering logic.
 *
 * Other modules should eventually interact with state
 * through this object instead of maintaining their own
 * copies of application data.
 * ==========================================================
 */

const AppState = (() => {

    /**
     * ------------------------------------------------------
     * Internal State
     * ------------------------------------------------------
     */

    let state = {};

    /**
     * ------------------------------------------------------
     * Deep Clone Helper
     * ------------------------------------------------------
     */

    function clone(value) {
        return structuredClone
            ? structuredClone(value)
            : JSON.parse(JSON.stringify(value));
    }

    /**
     * ------------------------------------------------------
     * Default State
     * ------------------------------------------------------
     */

    const DEFAULT_STATE = {

        profile: {},

        settings: {},

        subjects: [],

        attendance: {},

        planner: [],

        exams: [],

        notes: [],

        habits: [],

        expenses: [],

        shopping: [],

        analytics: {},

        metadata: {
            version: "1.0.0",
            initialized: false,
            createdAt: null,
            updatedAt: null
        }

    };

    /**
     * ------------------------------------------------------
     * Initialize
     * ------------------------------------------------------
     */

    function initialize(initialState = {}) {

        state = {

            ...clone(DEFAULT_STATE),

            ...clone(initialState)

        };

        if (!state.metadata.createdAt) {
            state.metadata.createdAt = new Date().toISOString();
        }

        state.metadata.updatedAt = new Date().toISOString();
        state.metadata.initialized = true;
    }

    /**
     * ------------------------------------------------------
     * Entire State
     * ------------------------------------------------------
     */

    function getState() {
        return clone(state);
    }

    function replaceState(newState = {}) {

        state = clone(newState);

        state.metadata = state.metadata || {};

        state.metadata.updatedAt = new Date().toISOString();
    }

    /**
     * ------------------------------------------------------
     * Key Access
     * ------------------------------------------------------
     */

    function get(key) {
        return clone(state[key]);
    }

    function set(key, value) {

        state[key] = clone(value);

        if (state.metadata) {
            state.metadata.updatedAt = new Date().toISOString();
        }

        return state[key];
    }

    /**
     * ------------------------------------------------------
     * Nested Path Helpers
     * Example:
     * AppState.path("profile.name")
     * AppState.setPath("profile.name", "Huzaifa")
     * ------------------------------------------------------
     */

    function path(pathString) {

        if (!pathString) return undefined;

        return pathString
            .split(".")
            .reduce((obj, key) => obj?.[key], state);
    }

    function setPath(pathString, value) {

        const keys = pathString.split(".");

        let current = state;

        while (keys.length > 1) {

            const key = keys.shift();

            if (!(key in current)) {
                current[key] = {};
            }

            current = current[key];
        }

        current[keys[0]] = clone(value);

        state.metadata.updatedAt = new Date().toISOString();
    }

    /**
     * ------------------------------------------------------
     * Reset
     * ------------------------------------------------------
     */

    function reset() {
        initialize();
    }

    /**
     * ------------------------------------------------------
     * Status
     * ------------------------------------------------------
     */

    function isInitialized() {
        return !!state.metadata?.initialized;
    }

    /**
     * ------------------------------------------------------
     * Public API
     * ------------------------------------------------------
     */

    return {

        initialize,

        reset,

        getState,

        replaceState,

        get,

        set,

        path,

        setPath,

        isInitialized

    };

})();

/**
 * Expose globally.
 * (Temporary until ES Modules are introduced.)
 */

window.AppState = AppState;