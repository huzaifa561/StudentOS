/* =====================================================
   StudentOS
   Module: Subjects
   Version: 0.4
===================================================== */

const Subjects = {

    list: [],

    /* ---------------------------------------
       Load Subjects
    --------------------------------------- */

    load() {

        const data = localStorage.getItem("studentos-subjects");

        this.list = data ? JSON.parse(data) : [];

    },

    /* ---------------------------------------
       Save Subjects
    --------------------------------------- */

    save() {

        localStorage.setItem(
            "studentos-subjects",
            JSON.stringify(this.list)
        );

    },

    /* ---------------------------------------
       Generate Initials
    --------------------------------------- */

    getInitials(name) {

        return name
            .trim()
            .split(" ")
            .map(word => word[0])
            .join("")
            .substring(0, 2)
            .toUpperCase();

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

            id: crypto.randomUUID(),

            info: {

                name: data.name,

                teacher: {

                    name: data.teacher || "",

                    email: "",

                    office: ""

                },

                room: data.room || "",

                color: this.getNextColor(),

                initials: this.getInitials(data.name)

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

        this.list.push(subject);

        this.save();

        return subject;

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

<div class="dashboard-card">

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

        <p>📅 ${subject.schedule.days.length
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

        grid.innerHTML = "";

        if (this.list.length === 0) {

            empty.style.display = "block";

            return;

        }

        empty.style.display = "none";

        this.list.forEach(subject => {

            grid.innerHTML += this.card(subject);

        });

    }

};