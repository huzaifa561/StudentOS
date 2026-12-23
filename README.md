# StudentOS

**A semester planner for students balancing more than one degree.**

[Explore v1.1](v1/) · [Academic calculations](v1/app/model.ts) · [Tests](v1/scripts/tests.mjs) · [Android source](v1/android/)

I built StudentOS around a question I kept coming back to while managing two degrees. If I miss a class for an exam in another course, what happens to my attendance, and how many classes would it take to get back on track?

With 18 of 24 classes attended, you're at **75%**. Miss one and you're at **72%**. Attend the next three and you're back at **75%**. The simulator lets you try these decisions without changing your actual attendance.

## How it works

| Student need | Product decision |
| --- | --- |
| See today's work quickly | Open a single dashboard by default. Add more course workspaces and an optional combined view when needed. |
| Keep study material together | Each subject brings together attendance, tasks, exams, notes, PDFs and links. |
| Plan around a target | Compare credit-weighted grade scenarios, replacement attempts and attendance projections against a target. |
| Start a new semester | Archive the term, keep a printable Semester Wrapped report and carry selected work forward. Earlier terms can be entered as grades alone. |

## Try it locally

Use Node.js 22.13+ and npm. The current project lives in [v1](v1/). The files at the repository root preserve the [original v0.4 prototype](https://github.com/mohdhuzaifa007/StudentOS/tree/06707e7f0d1fae64e6dd6ec4803da75859f53a6b).

```sh
git clone https://github.com/mohdhuzaifa007/StudentOS.git
cd StudentOS/v1
npm ci
npm run check
npm test
npm run build
```

Open `dist/index.html` in a browser or serve `dist` locally with `python -m http.server 8000 --bind 127.0.0.1 --directory dist` and visit [localhost](http://127.0.0.1:8000). Use the same origin each time to retain your local records.

1. Open **Simulator → Attendance** in the fictional sample semester.
2. Add one class to **Classes to miss**. Increase **Classes to attend** until the projected percentage meets the target.
3. Open **Attendance** and check that the original record is unchanged. Try **Simulator → Target** to estimate the semester GPA needed for a cumulative goal.

## Architecture and limits

- **React and TypeScript** power the interface. [Academic logic](v1/app/model.ts) and [semester transitions](v1/app/semesters.ts) are separate from the UI. The Node test suite covers grade projections, attendance, timetable clashes, data merging and archiving.
- **Local storage** holds records and preferences. IndexedDB holds attachments. Export JSON from Settings before clearing data and save attachments separately. Reminder checks run while the app is open. Calendar export is available for external reminders.
- **esbuild** bundles the web interface into one HTML file. The [Java Android app](v1/android/src/MainActivity.java) loads the same file in WebView and uses the system file picker and print service.
- This repository contains the standalone edition with fictional examples. It has no private backend, credentials or cross-device sync. Grade calculations are planning estimates and depend on the grading rules you enter.

## Build an Android test APK

From `v1`, use a Linux shell with JDK 21, Bash, OpenSSL, zip and the Android SDK. Set `ANDROID_HOME` to an SDK containing platform 35 and build-tools 35.0.0.

```sh
npm run android
```

The [build script](v1/android/build.sh) creates and verifies `.local/build/StudentOS.apk` for Android 8 or later. Keep the generated signing files in `.local/signing/` private and backed up for future updates. A current Android System WebView is recommended.

The default build runs locally. Optionally set `WORKSPACE_URL` to an HTTPS origin you control to add a browser shortcut. The URL becomes readable in the APK. The shortcut opens an external browser and leaves offline records on the device.

---

Product concept and workflow design by **Mohd Huzaifa**. Implementation developed with AI assistance. [Third-party notices](v1/THIRD_PARTY_NOTICES.txt)
