/* =====================================================
   StudentOS
   Module: Subjects
   Version: Core v1
===================================================== */

const Subjects = {

    /* ---------------------------------------
       Subjects Collection
    --------------------------------------- */

    get list() {

        const subjects = AppState.get("subjects");

        return Array.isArray(subjects)
            ? subjects
            : [];

    },

    set list(value) {

        AppState.set("subjects", value);

    },

    /* ---------------------------------------
       Load Subjects
    --------------------------------------- */

    load() {

        let subjects = AppState.get("subjects");

        if (!Array.isArray(subjects)) {

            subjects = [];

            AppState.set("subjects", subjects);

        }

        return subjects;

    },

    /* ---------------------------------------
       Save Subjects
    --------------------------------------- */

    save() {

        Storage.save();

    },

    /* ---------------------------------------
       Automatic Subject Colors
    --------------------------------------- */

    getNextColor() {

        const colors = [

            "#3B82F6",
            "#8B5CF6",
            "#22C55E",
            "#F59E0B",
            "#EF4444",
            "#06B6D4"

        ];

        return colors[
            this.list.length % colors.length
        ];

    },

    /* ---------------------------------------
       Create Subject
    --------------------------------------- */

    create(data) {

        const subject = {

            id: Utils.generateId(),

            info: {

                name: data.name,

                teacher: {

                    name: data.teacher || "",

                    email: "",

                    office: ""

                },

                room: data.room || "",

                color: this.getNextColor(),

                initials: Utils.getInitials(data.name)

            },

            schedule: {

                days: data.days || [],

                time: data.time || ""

            },

            attendance: {

                history: []

            },

            planner: [],

            exams: [],

            resources: [],

            notes: [],

            timeline: [],

            createdAt: new Date().toISOString()

        };

        const subjects = [...this.list];

        subjects.push(subject);

        this.list = subjects;

        this.save();

        return subject;

    },

    /* ---------------------------------------
       Update Subject
    --------------------------------------- */

    update(id, updates) {

        const subjects = [...this.list];

        const index = subjects.findIndex(

            subject => subject.id === id

        );

        if (index === -1) {

            return null;

        }

        subjects[index] = {

            ...subjects[index],

            ...updates

        };

        this.list = subjects;

        this.save();

        return subjects[index];

    },

    /* ---------------------------------------
       Delete Subject
    --------------------------------------- */

    delete(id) {

        this.list = this.list.filter(

            subject => subject.id !== id

        );

        this.save();

        this.render();

    },

    /* ---------------------------------------
       Find Subject
    --------------------------------------- */

    get(id) {

        return this.list.find(

            subject => subject.id === id

        );

    },

    /* ---------------------------------------
       Subject Card HTML
    --------------------------------------- */

    card(subject) {

        return `

<div
class="dashboard-card cursor-pointer hover:border-blue-500 transition"
onclick="Workspace.open('${subject.id}')">

    <div class="flex items-center gap-4">

        <div

        style="background:${subject.info.color}"

        class="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold">

            ${subject.info.initials}

        </div>

        <div>

            <h3 class="text-xl font-bold">

                ${subject.info.name}

            </h3>

            <p class="text-zinc-400">

                ${subject.info.teacher.name || "No Teacher"}

            </p>

        </div>

    </div>

    <div class="mt-6 space-y-2 text-sm text-zinc-400">

        <p>📍 ${subject.info.room || "No Room"}</p>

        <p>🕒 ${subject.schedule.time || "--:--"}</p>

        <p>📅 ${
            subject.schedule.days.length
                ? subject.schedule.days.join(", ")
                : "No Schedule"
        }</p>

    </div>

    <div class="mt-6">

        <span class="text-green-400">

            Ready to Start

        </span>

    </div>

</div>

`;

    },

    /* ---------------------------------------
       Render All Subjects
    --------------------------------------- */

    render() {

        const grid = document.getElementById("subjectGrid");

        const empty = document.getElementById("emptySubjects");

        if (!grid) return;

        if (this.list.length === 0) {

            grid.innerHTML = "";

            if (empty) {

                empty.style.display = "block";

            }

            return;

        }

        if (empty) {

            empty.style.display = "none";

        }

        const html = this.list

            .map(subject => this.card(subject))

            .join("");

        grid.innerHTML = html;

    }

};