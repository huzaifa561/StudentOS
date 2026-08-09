/* =====================================================
   StudentOS
   Module: Resources
   Version: Core v1
===================================================== */

const Resources = {

    /* ---------------------------------------
       Get Resources
    --------------------------------------- */

    get(subjectId) {

        const subject = Subjects.get(subjectId);

        if (!subject) {

            return [];

        }

        return Array.isArray(subject.resources)
            ? subject.resources
            : [];

    },

    /* ---------------------------------------
       Render Resources
    --------------------------------------- */

render(subjectId) {

    const resources = this.get(subjectId);

    const header = `

<div class="flex items-center justify-between mb-6">

    <h3 class="text-2xl font-bold">

        Resources

    </h3>

    <button
        type="button"
        data-action="add-resource"
        class="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors">

        ＋ Add Resource

    </button>

</div>

`;

    if (resources.length === 0) {

        return `

<div>

    ${header}

    <div class="dashboard-card">

        <div class="flex flex-col items-center justify-center text-center py-12">

            <div class="text-5xl mb-5">

                📚

            </div>

            <h3 class="text-2xl font-bold">

                No Resources Yet

            </h3>

            <p class="text-zinc-400 mt-3 max-w-md leading-relaxed">

                Save PDFs,
                YouTube links,
                websites,
                books,
                and notes for this subject.

            </p>

        </div>

    </div>

</div>

`;

    }

    const html = resources
        .map(resource => {

            const addedDate = resource.addedAt
                ? new Date(resource.addedAt).toLocaleDateString(
                    "en-IN",
                    {
                        day: "numeric",
                        month: "short",
                        year: "numeric"
                    }
                )
                : "Unknown date";

            const tags = Array.isArray(resource.tags)
                ? resource.tags
                : [];

            return `

<div class="dashboard-card flex flex-col h-full">

    <div class="flex items-start justify-between gap-4">

        <div class="min-w-0">

            <h3 class="text-xl font-bold break-words">

                ${resource.title || "Untitled Resource"}

            </h3>

            <span class="inline-block mt-2 px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-400 text-xs font-medium">

                ${resource.type || "Other"}

            </span>

        </div>

        <div class="text-zinc-500 text-sm whitespace-nowrap">

            ${addedDate}

        </div>

    </div>

    ${
        resource.description
            ? `
                <p class="mt-4 text-zinc-400 text-sm leading-relaxed">

                    ${resource.description}

                </p>
              `
            : ""
    }

    ${
        tags.length
            ? `
                <div class="mt-4 flex flex-wrap gap-2">

                    ${tags.map(tag => `
                        <span class="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-400 text-xs font-medium">

                            ${tag}

                        </span>
                    `).join("")}

                </div>
              `
            : ""
    }

   <div class="mt-auto pt-6 flex gap-3">

    <a
        href="${resource.url || "#"}"
        target="_blank"
        rel="noopener noreferrer"
        class="flex-1 inline-flex items-center justify-center px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors">

        Open ↗

    </a>

    <button
        type="button"
        data-action="edit-resource"
        data-resource-id="${resource.id}"
        class="px-4 py-3 rounded-xl bg-zinc-700 hover:bg-zinc-600 text-white font-semibold transition-colors">

        Edit

    </button>

    <button
        type="button"
        data-action="delete-resource"
        data-resource-id="${resource.id}"
        class="px-4 py-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 font-semibold transition-colors">

        Delete

    </button>

</div>

</div>

`;

        })
        .join("");

    return `

<div>

    ${header}

    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

        ${html}

    </div>

</div>

`;

},

    /* ---------------------------------------
       Add Resource
    --------------------------------------- */

   add(subjectId, data) {

    const subjects = [...Subjects.list];

    const subjectIndex = subjects.findIndex(
        item => item.id === subjectId
    );

    if (subjectIndex === -1) {

        return null;

    }

    const subject = subjects[subjectIndex];

    if (!Array.isArray(subject.resources)) {

        subject.resources = [];

    }

    const timestamp = new Date().toISOString();

    const resource = {

        id: Utils.generateId(),

        title: data.title,

        type: data.type,

        url: data.url,

        description: data.description || "",

        tags: data.tags || [],

        favorite: false,

        addedAt: timestamp,

        updatedAt: timestamp

    };

    subject.resources.push(resource);

    Subjects.list = subjects;

    Storage.save();

    return resource;

},
/* ---------------------------------------
   Delete Resource
--------------------------------------- */

delete(subjectId, resourceId) {

    const subjects = [...Subjects.list];

    const subjectIndex = subjects.findIndex(
        item => item.id === subjectId
    );

    if (subjectIndex === -1) {

        return null;

    }

    const subject = subjects[subjectIndex];

    if (!Array.isArray(subject.resources)) {

        return null;

    }

    const resourceIndex = subject.resources.findIndex(
        resource => resource.id === resourceId
    );

    if (resourceIndex === -1) {

        return null;

    }

    const deletedResource =
        subject.resources[resourceIndex];

    subject.resources.splice(resourceIndex, 1);

    subjects[subjectIndex] = subject;

    Subjects.list = subjects;

    Storage.save();

    return deletedResource;

},
/* ---------------------------------------
   Update Resource
--------------------------------------- */

update(subjectId, resourceId, updates) {

    const subjects = [...Subjects.list];

    const subject = subjects.find(

        item => item.id === subjectId

    );

    if (!subject) {

        return null;

    }

    if (!Array.isArray(subject.resources)) {

        subject.resources = [];

    }

    const resource = subject.resources.find(

        item => item.id === resourceId

    );

    if (!resource) {

        return null;

    }

    const allowedFields = [

        "title",
        "type",
        "url",
        "description",
        "tags"

    ];

    allowedFields.forEach(field => {

        if (Object.prototype.hasOwnProperty.call(updates, field)) {

            resource[field] = updates[field];

        }

    });

    resource.updatedAt =
        new Date().toISOString();

    Subjects.list = subjects;

    Storage.save();

    return resource;

},

};

window.Resources = Resources;