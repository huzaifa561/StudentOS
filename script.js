/* ==========================================
   StudentOS
   Version: Core v1
   Core Engine
========================================== */

/* ------------------------------
   Greeting
------------------------------ */

function updateGreeting() {

    const hour = new Date().getHours();

    let greeting = "Good Evening";

    if (hour < 12) {

        greeting = "Good Morning";

    } else if (hour < 17) {

        greeting = "Good Afternoon";

    }

    const profile = AppState.get("profile") || {};

    Utils.$("#greeting").textContent =
        `${greeting}, ${profile.name || "Student"} 👋`;

}

/* ------------------------------
   Date
------------------------------ */

function updateDate() {

    const today = new Date();

    Utils.$("#todayDate").textContent =
        today.toLocaleDateString("en-IN", {

            weekday: "long",

            day: "numeric",

            month: "long",

            year: "numeric"

        });

}

/* ------------------------------
   Initialize Application
------------------------------ */

function init() {

    /*
        Initialize application state.
        Storage loads data into AppState.
    */

    Storage.load();

    /*
        Initialize modules.
    */

    Subjects.load();

    Subjects.render();

    /*
        Update UI.
    */

    updateGreeting();

    updateDate();

    /*
        Render Lucide icons.
    */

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

const modal = Utils.$("#subjectModal");

Utils.$("#createSubjectBtn").onclick = () => {

    modal.classList.remove("hidden");

    modal.classList.add("flex");

};

Utils.$("#cancelSubject").onclick = () => {

    modal.classList.add("hidden");

    modal.classList.remove("flex");

};
/* ===========================
   CREATE SUBJECT
=========================== */

Utils.$("#saveSubject").onclick = () => {

    const name = Utils.$("#subjectName").value.trim();
    const teacher = Utils.$("#subjectTeacher").value.trim();
    const room = Utils.$("#subjectRoom").value.trim();
    const time = Utils.$("#subjectTime").value;

    if (!name) {
        alert("Please enter a subject name.");
        return;
    }

    Subjects.create({
        name,
        teacher,
        room,
        time,
        days: []
    });

    Subjects.render();

    // Close modal
    modal.classList.add("hidden");
    modal.classList.remove("flex");

    // Clear form
    Utils.$("#subjectName").value = "";
    Utils.$("#subjectTeacher").value = "";
    Utils.$("#subjectRoom").value = "";
    Utils.$("#subjectTime").value = "";

    console.log("Subject Created Successfully!");
};
/* ===========================
   BACK BUTTON
=========================== */

Utils.$("#backToDashboard").onclick = () => {

    Workspace.close();

};
/* ===========================
   WORKSPACE TABS
=========================== */

Utils.$$(".workspace-tab")
.forEach(button=>{

    button.onclick=()=>{

        Workspace.switchTab(

            button.dataset.tab

        );

    };

});

/* ======================================================
   Mobile Navigation
   Sprint 2
====================================================== */

const mobileMenuButton =
    Utils.$("#mobileMenuButton");

const sidebar =
    Utils.$(".sidebar");

const mobileNavBackdrop =
    Utils.$("#mobileNavBackdrop");


function openMobileNavigation() {

    if (!sidebar) return;

    sidebar.classList.add("mobile-open");

    if (mobileNavBackdrop) {

        mobileNavBackdrop.classList.add("active");

    }

}


function closeMobileNavigation() {

    if (!sidebar) return;

    sidebar.classList.remove("mobile-open");

    if (mobileNavBackdrop) {

        mobileNavBackdrop.classList.remove("active");

    }

}


if (mobileMenuButton) {

    mobileMenuButton.addEventListener("click", () => {

        if (sidebar.classList.contains("mobile-open")) {

            closeMobileNavigation();

        } else {

            openMobileNavigation();

        }

    });

}


if (mobileNavBackdrop) {

    mobileNavBackdrop.addEventListener(
        "click",
        closeMobileNavigation
    );

}


const mobileNavItems =
    Utils.$$(".nav-item");

mobileNavItems.forEach(item => {

    item.addEventListener("click", () => {

        if (window.innerWidth <= 640) {

            closeMobileNavigation();

        }

    });

});