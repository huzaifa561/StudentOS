/* =====================================================
   StudentOS
   Module: Workspace
   Version: v0.5
===================================================== */

const Workspace = {

    currentSubjectId: null,

    open(subjectId) {

        this.currentSubjectId = subjectId;

        const subject = Subjects.get(subjectId);

        if (!subject) return;

        console.log("Workspace Opened:", subject.info.name);

        // Temporary
        alert(`Opening ${subject.info.name}`);

    },

    close() {

        this.currentSubjectId = null;

        console.log("Workspace Closed");

    }

};

window.Workspace = Workspace;