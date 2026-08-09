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

    switchTab(tab) {

        const content =
            Utils.$("#workspaceContent");

        /* ---------------------------------------
           Attendance
        --------------------------------------- */

        if (tab === "attendance") {

            content.innerHTML =
                Attendance.render(this.currentSubjectId);

            content
                .querySelectorAll(
                    '[data-action="attendance"]'
                )
                .forEach(button => {

                    button.addEventListener("click", () => {

                        const status =
                            button.dataset.status;

                        Attendance.add(
                            this.currentSubjectId,
                            status
                        );

                        this.switchTab("attendance");

                    });

                });

        /* ---------------------------------------
           Resources
        --------------------------------------- */

        } else if (tab === "resources") {

            content.innerHTML =
                Resources.render(this.currentSubjectId);

            /* -----------------------------------
               Add Resource
            ----------------------------------- */

            const addResourceButton =
                content.querySelector(
                    '[data-action="add-resource"]'
                );

            if (addResourceButton) {

                addResourceButton.addEventListener(
                    "click",
                    () => {

                        Utils.$("#resourceModal")
                            .classList.remove("hidden");

                        Utils.$("#resourceModal")
                            .classList.add("flex");

                    }
                );

            }

            /* -----------------------------------
               Cancel Resource
            ----------------------------------- */

            const cancelResource =
                Utils.$("#cancelResource");

            if (cancelResource) {

                cancelResource.addEventListener(
                    "click",
                    () => {

                        Utils.$("#resourceModal")
                            .classList.add("hidden");

                        Utils.$("#resourceModal")
                            .classList.remove("flex");

                    }
                );

            }

            /* -----------------------------------
               Save Resource
            ----------------------------------- */

            const saveResource =
                Utils.$("#saveResource");

            if (saveResource) {

                saveResource.onclick = () => {

                    const title =
                        Utils.$("#resourceTitle")
                            .value
                            .trim();

                    const type =
                        Utils.$("#resourceType")
                            .value;

                    const url =
                        Utils.$("#resourceUrl")
                            .value
                            .trim();

                    const description =
                        Utils.$("#resourceDescription")
                            .value
                            .trim();

                    const tags =
                        Utils.$("#resourceTags")
                            .value
                            .split(",")
                            .map(tag => tag.trim())
                            .filter(Boolean);

                    if (!title || !url) {

                        alert(
                            "Please enter a resource title and URL."
                        );

                        return;

                    }

                    const editingResourceId =
                        Utils.$("#editingResourceId")
                            .value;

                    /* ---------------------------
                       Add Mode
                    --------------------------- */

                    if (!editingResourceId) {

                        Resources.add(
                            this.currentSubjectId,
                            {
                                title,
                                type,
                                url,
                                description,
                                tags
                            }
                        );

                    /* ---------------------------
                       Edit Mode
                    --------------------------- */

                    } else {

                        Resources.update(
                            this.currentSubjectId,
                            editingResourceId,
                            {
                                title,
                                type,
                                url,
                                description,
                                tags
                            }
                        );

                    }

                    /* ---------------------------
                       Clear Form
                    --------------------------- */

                    Utils.$("#resourceTitle")
                        .value = "";

                    Utils.$("#resourceType")
                        .value = "";

                    Utils.$("#resourceUrl")
                        .value = "";

                    Utils.$("#resourceDescription")
                        .value = "";

                    Utils.$("#resourceTags")
                        .value = "";

                    Utils.$("#editingResourceId")
                        .value = "";

                    /* ---------------------------
                       Reset Modal
                    --------------------------- */

                    Utils.$("#resourceModalTitle")
                        .textContent = "Add Resource";

                    Utils.$("#saveResourceText")
                        .textContent = "Add Resource";

                    const resourceModal =
                        Utils.$("#resourceModal");

                    resourceModal.classList.add("hidden");

                    resourceModal.classList.remove("flex");

                    /* ---------------------------
                       Re-render Resources
                    --------------------------- */

                    this.switchTab("resources");

                };

            }

            /* -----------------------------------
               Delete Resource
            ----------------------------------- */

            const deleteResourceButtons =
                content.querySelectorAll(
                    '[data-action="delete-resource"]'
                );

            deleteResourceButtons.forEach(button => {

                button.addEventListener(
                    "click",
                    () => {

                        const resourceId =
                            button.dataset.resourceId;

                        const confirmed =
                            confirm(
                                "Delete this resource?"
                            );

                        if (!confirmed) {

                            return;

                        }

                        Resources.delete(
                            this.currentSubjectId,
                            resourceId
                        );

                        this.switchTab("resources");

                    }
                );

            });

            /* -----------------------------------
               Edit Resource
            ----------------------------------- */

            content
                .querySelectorAll(
                    '[data-action="edit-resource"]'
                )
                .forEach(button => {

                    button.addEventListener(
                        "click",
                        () => {

                            const resourceId =
                                button.dataset.resourceId;

                            const resources =
                                Resources.get(
                                    this.currentSubjectId
                                );

                            const resource =
                                resources.find(
                                    item =>
                                        item.id === resourceId
                                );

                            if (!resource) {

                                return;

                            }

                            Utils.$("#editingResourceId")
                                .value = resource.id;

                            Utils.$("#resourceTitle")
                                .value =
                                resource.title || "";

                            Utils.$("#resourceType")
                                .value =
                                resource.type || "PDF";

                            Utils.$("#resourceUrl")
                                .value =
                                resource.url || "";

                            Utils.$("#resourceDescription")
                                .value =
                                resource.description || "";

                            Utils.$("#resourceTags")
                                .value =
                                Array.isArray(resource.tags)
                                    ? resource.tags.join(", ")
                                    : "";

                            Utils.$("#resourceModalTitle")
                                .textContent =
                                "Edit Resource";

                            Utils.$("#saveResourceText")
                                .textContent =
                                "Save Changes";

                            const resourceModal =
                                Utils.$("#resourceModal");

                            resourceModal.classList.remove(
                                "hidden"
                            );

                            resourceModal.classList.add(
                                "flex"
                            );

                        }
                    );

                });

        /* ---------------------------------------
           Other Workspace Tabs
        --------------------------------------- */

        } else {

            content.innerHTML = `
                <h2 class="text-3xl font-bold">
                    ${tab.charAt(0).toUpperCase() + tab.slice(1)}
                </h2>

                <p class="text-zinc-400 mt-5">
                    ${tab} module coming in the next sprint.
                </p>
            `;

        }

        /* ---------------------------------------
           Active Tab
        --------------------------------------- */

        Utils.$$(".workspace-tab")
            .forEach(button => {

                button.classList.remove("active");

                if (button.dataset.tab === tab) {

                    button.classList.add("active");

                }

            });

    }

};

window.Workspace = Workspace;