/* ==========================================
   StudentOS
   Version 0.3
   Core Engine
========================================== */

/* ------------------------------
   Helpers
------------------------------ */

const $ = id => document.getElementById(id);

const STORAGE_KEY = CONFIG.storageKey;

/* ------------------------------
   Default Database
------------------------------ */

const DEFAULT_DATA = {

    profile: {

        name: "Huzaifa",

        theme: "dark"

    },

    attendance: [],

    planner: [],

    exams: [],

    habits: [],

    expenses: [],

    shopping: [],

    notes: []

};

/* ------------------------------
   App Data
------------------------------ */

let StudentOS = loadData();

/* ------------------------------
   Storage
------------------------------ */

function loadData(){

    const saved = localStorage.getItem(STORAGE_KEY);

    if(saved){

        return JSON.parse(saved);

    }

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(DEFAULT_DATA)
    );

    return structuredClone(DEFAULT_DATA);

}

function saveData(){

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(StudentOS)
    );

}

/* ------------------------------
   Greeting
------------------------------ */

function updateGreeting(){

    const hour = new Date().getHours();

    let greeting = "Good Evening";

    if(hour < 12){

        greeting = "Good Morning";

    }else if(hour < 17){

        greeting = "Good Afternoon";

    }

    $("greeting").textContent =
        `${greeting}, ${StudentOS.profile.name} 👋`;

}

/* ------------------------------
   Date
------------------------------ */

function updateDate(){

    const today = new Date();

    $("todayDate").textContent =
        today.toLocaleDateString("en-IN",{

            weekday:"long",

            day:"numeric",

            month:"long",

            year:"numeric"

        });

}

/* ------------------------------
   Init
------------------------------ */

function init(){

    Subjects.load();

    updateGreeting();

    updateDate();

    lucide.createIcons();

    console.log(Subjects.list);

}

document.addEventListener(
    "DOMContentLoaded",
    init
);
/* ===========================
   SUBJECT MODAL
=========================== */

const modal = $("subjectModal");

$("createSubjectBtn").onclick = () => {

    modal.classList.remove("hidden");

    modal.classList.add("flex");

};

$("cancelSubject").onclick = () => {

    modal.classList.add("hidden");

    modal.classList.remove("flex");

};