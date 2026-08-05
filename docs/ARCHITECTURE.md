One source of truth (AppState).
One persistence layer (Storage).
UI never talks to localStorage.
Modules own business logic only.
Components own rendering.
Dashboard owns no data—it derives data.
Never store calculated values.