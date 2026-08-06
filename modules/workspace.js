/* =====================================================
   StudentOS
   Workspace Module
===================================================== */

const Workspace = {

    currentSubjectId: null,

    open(subjectId) {

        this.currentSubjectId = subjectId;

        const subject = Subjects.get(subjectId);

        if (!subject) return;

        Utils.$("#dashboardPage").classList.add("hidden");
Utils.$("#workspacePage").classList.remove("hidden");

        Utils.$("#workspaceTitle").textContent =
            subject.info.name;

        Utils.$("#workspaceTeacher").textContent =
            subject.info.teacher.name || "No Teacher";

        Utils.$("#workspaceRoom").textContent =
            subject.info.room || "--";

        Utils.$("#workspaceTime").textContent =
            subject.schedule.time || "--";
this.switchTab("attendance");
    },

    close() {

        this.currentSubjectId = null;

        Utils.$("#workspacePage").classList.add("hidden");

Utils.$("#dashboardPage").classList.remove("hidden");

    },
    switchTab(tab){

    const content =
        Utils.$("#workspaceContent");

    content.innerHTML = `

<h2 class="text-3xl font-bold">

${tab.charAt(0).toUpperCase()+tab.slice(1)}

</h2>

<p class="text-zinc-400 mt-5">

${tab} module coming in the next sprint.

</p>

`;

    Utils.$$(".workspace-tab")
    .forEach(button=>{

        button.classList.remove("active");

        if(button.dataset.tab===tab){

            button.classList.add("active");

        }

    });

},

};

window.Workspace = Workspace;