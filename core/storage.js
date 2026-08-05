/**
 * ==========================================================
 * StudentOS Core v1
 * Storage
 * ----------------------------------------------------------
 * The ONLY module allowed to access localStorage.
 *
 * Responsibilities:
 * - Load application state
 * - Save application state
 * - Reset stored data
 * - Export data
 * - Import data
 *
 * AppState remains the single source of truth.
 * Storage simply synchronizes AppState with localStorage.
 * ==========================================================
 */

const Storage = (() => {

    /**
     * ------------------------------------------------------
     * Storage Key
     * ------------------------------------------------------
     * Uses APP_CONFIG.STORAGE_KEY if available to remain
     * compatible with the existing project.
     */

    const STORAGE_KEY =
        (window.APP_CONFIG && CONFIG.storageKey) ||
        "studentos-data";

    /**
     * ------------------------------------------------------
     * Deep Clone
     * ------------------------------------------------------
     */

    function clone(value) {
        if (value === undefined) return undefined;

        if (typeof structuredClone === "function") {
            return structuredClone(value);
        }

        return JSON.parse(JSON.stringify(value));
    }

    /**
     * ------------------------------------------------------
     * Read Raw Storage
     * ------------------------------------------------------
     */

    function read() {

        try {

            const raw = localStorage.getItem(STORAGE_KEY);

            if (!raw) {
                return null;
            }

            return JSON.parse(raw);

        } catch (error) {

            console.error("StudentOS Storage Read Error:", error);

            return null;
        }
    }

    /**
     * ------------------------------------------------------
     * Write Raw Storage
     * ------------------------------------------------------
     */

    function write(data) {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(data)
            );

            return true;

        } catch (error) {

            console.error("StudentOS Storage Write Error:", error);

            return false;
        }
    }

    /**
     * ------------------------------------------------------
     * Load
     * ------------------------------------------------------
     * Loads storage into AppState.
     * If storage is empty,
     * AppState keeps its defaults.
     */

    function load() {

        if (!window.AppState) {
            throw new Error("AppState must be loaded before Storage.");
        }

        const stored = read();

        if (stored) {
            AppState.replaceState(stored);
        } else {
            AppState.initialize();
        }

        return AppState.getState();
    }

    /**
     * ------------------------------------------------------
     * Save
     * ------------------------------------------------------
     * Saves the current AppState.
     */

    function save() {

        if (!window.AppState) {
            throw new Error("AppState must be loaded before Storage.");
        }

        return write(
            AppState.getState()
        );
    }

    /**
     * ------------------------------------------------------
     * Reset
     * ------------------------------------------------------
     * Clears storage and resets AppState.
     */

    function reset() {

        if (!window.AppState) {
            throw new Error("AppState must be loaded before Storage.");
        }

        localStorage.removeItem(STORAGE_KEY);

        AppState.reset();

        save();

        return AppState.getState();
    }

    /**
     * ------------------------------------------------------
     * Export
     * ------------------------------------------------------
     * Returns a JSON string of current AppState.
     */

    function exportData() {

        return JSON.stringify(
            AppState.getState(),
            null,
            2
        );
    }

    /**
     * ------------------------------------------------------
     * Import
     * ------------------------------------------------------
     * Accepts either a JSON string
     * or an already parsed object.
     */

    function importData(data) {

        try {

            const imported =
                typeof data === "string"
                    ? JSON.parse(data)
                    : clone(data);

            AppState.replaceState(imported);

            save();

            return true;

        } catch (error) {

            console.error("StudentOS Import Error:", error);

            return false;
        }
    }

    /**
     * ------------------------------------------------------
     * Public API
     * ------------------------------------------------------
     */

    return {

        load,

        save,

        reset,

        export: exportData,

        import: importData

    };

})();

/**
 * Temporary global exposure.
 * Will be removed once ES Modules are adopted.
 */

window.Storage = Storage;