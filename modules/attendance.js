/* =====================================================
   StudentOS
   Module: Attendance
   Version: Core v1
===================================================== */

const Attendance = {

    /* ---------------------------------------
       Add Attendance Entry
    --------------------------------------- */

    add(subjectId, status) {

        const subjects = [...Subjects.list];

        const subject = subjects.find(

            item => item.id === subjectId

        );

        if (!subject) {

            return null;

        }

        const today = new Date().toDateString();

        const existingRecord = subject.attendance.history.find(

            record => new Date(record.date).toDateString() === today

        );

        if (existingRecord) {

            existingRecord.status = status;

            existingRecord.updatedAt = new Date().toISOString();

        } else {

            subject.attendance.history.push({

                id: Utils.generateId(),

                status,

                date: new Date().toISOString()

            });

        }

        Subjects.list = subjects;

        Storage.save();

        return subject;

    },

    /* ---------------------------------------
       Attendance Statistics
    --------------------------------------- */

    getStats(subjectId) {

        const subject = Subjects.get(subjectId);

        if (!subject) {

            return {

                total: 0,

                present: 0,

                absent: 0,

                percentage: 0

            };

        }

        const history = subject.attendance.history;

        const total = history.length;

        const present = history.filter(

            entry => entry.status === "present"

        ).length;

        const absent = history.filter(

            entry => entry.status === "absent"

        ).length;

        const percentage =

            total === 0

                ? 0

                : Math.round((present / total) * 100);

        return {

            total,

            present,

            absent,

            percentage

        };

    },

    /* ---------------------------------------
       Attendance HTML
    --------------------------------------- */

    render(subjectId) {

        const subject = Subjects.get(subjectId);

        if (!subject) {

            return `

<div class="dashboard-card">

    Subject not found.

</div>

`;

        }

        const stats = this.getStats(subjectId);

     return `

<div class="dashboard-card">

    <div class="flex items-center justify-between">

        <h3 class="text-xl font-bold">

            Attendance

        </h3>

        <span class="text-sm text-zinc-400">

            ${stats.percentage}%

        </span>

    </div>

    <!-- Attendance Actions -->

    <div class="mt-6 flex gap-3">

        <button
            data-action="attendance"
            data-status="present"
            class="flex-1 rounded-xl bg-green-500 hover:bg-green-600 px-4 py-3 font-semibold transition-colors">

            ✅ Present

        </button>

        <button
            data-action="attendance"
            data-status="absent"
            class="flex-1 rounded-xl bg-red-500 hover:bg-red-600 px-4 py-3 font-semibold transition-colors">

            ❌ Absent

        </button>

        <button
            data-action="attendance"
            data-status="cancelled"
            class="flex-1 rounded-xl bg-zinc-600 hover:bg-zinc-700 px-4 py-3 font-semibold transition-colors">

            ⏸ Cancelled

        </button>

    </div>

    <!-- Attendance Dashboard -->

    <div class="mt-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

        <div class="dashboard-card border border-zinc-800">

            <p class="text-zinc-400 text-sm">

                Total Classes

            </p>

            <h2 class="mt-3 text-4xl font-bold">

                ${stats.total}

            </h2>

        </div>

        <div class="dashboard-card border border-green-500/30">

            <p class="text-green-400 text-sm font-medium">

                Present

            </p>

            <h2 class="mt-3 text-4xl font-bold text-green-400">

                ${stats.present}

            </h2>

        </div>

        <div class="dashboard-card border border-red-500/30">

            <p class="text-red-400 text-sm font-medium">

                Absent

            </p>

            <h2 class="mt-3 text-4xl font-bold text-red-400">

                ${stats.absent}

            </h2>

        </div>

        <div class="dashboard-card border border-blue-500/30">

            <p class="text-blue-400 text-sm font-medium">

                Attendance %

            </p>

            <h2 class="mt-3 text-4xl font-bold text-blue-400">

                ${stats.percentage}%

            </h2>

        </div>

    </div>

</div>

`;  

    }

};