# KJIT Media Management System (MMS)

An internal web app for **Kristu Jayanti Institute of Technology** that manages departmental events and their media, from registration to approval to the final report, in one place.

🌐 **Live site:** http://kjit-media.hucs.page/

---

## 📌 What It Does

Event photos, videos and reels are usually handled through WhatsApp groups, spreadsheets and shared drives. Details get repeated, approvals are verbal, and every report looks different.

MMS replaces this with **one system where the event is registered once and reused everywhere**.

1. **Register:** Faculty add the event (date, venue, audience, dignitaries, Chief Guest, poster).
2. **Assign:** The Media Team Head assigns the crew.
3. **Upload:** The crew uploads GeoTag Photos, Raw Photos and the Final Edited Reel.
4. **Approve:** The reel is approved in order: **Dean → HOD → Programme Coordinator**, with comments and version history.
5. **Publish:** The Social Media Handler reviews an AI-drafted caption, posts to Instagram/LinkedIn, and records the URLs.
6. **Report:** Faculty, Dean, HOD and Coordinator generate reports in 8 standard formats (PDF/Word).

## ✅ How It Helps

| Before | With MMS |
| --- | --- |
| Event details repeated in many places | One event record used everywhere |
| Informal crew allocation | Clear assignments, restricted access |
| Media scattered on personal devices | Central uploads with Google Drive links |
| Verbal or forwarded approvals | Enforced approval order with comments |
| Captions written from memory | AI draft from event data, edited by a human |
| Every faculty uses a different report format | 8 standard report formats |
| No record of who did what | Audit log of key actions |

**8 roles:** Admin, Media Team Head, Media Team Member, Teacher/Faculty, Dean, HOD, Programme Coordinator, Social Media Handler. Access is enforced on the server, and accounts are created by the Admin (no public sign-up).

---

## 🛠 Tech Stack

* **App:** Next.js 14 (App Router), React, TypeScript
* **Database:** SQLite via Prisma ORM
* **Styling:** Tailwind CSS, Framer Motion
* **Auth:** JWT and bcryptjs
* **Exports:** jsPDF, html2canvas, XLSX, Mammoth

---

## 🚀 Run on Another System (With All Data)

### Step 1: Install Prerequisites
* **Node.js** v18 or v20 LTS: [nodejs.org](https://nodejs.org/)
* **Git** (optional): [git-scm.com](https://git-scm.com/)

### Step 2: Get the Project Files
Copy the project folder (USB, Zip or Git).

> ⚠️ **To keep all existing data**, make sure these are copied too, because Git ignores them:
> * `prisma/dev.db`: the database (users, events, reports)
> * `uploads/`: posters and media files
> * `.env`: environment settings, if your project has one
>
> Do **not** copy `node_modules/` or `.next/`; they are recreated automatically.

### Step 3: Install and Start
Open a terminal in the project folder:

```bash
npm install
npx prisma generate
npm run dev
```

### Step 4: Open the App
* **Local:** http://localhost:3000
* **Live website:** 👉 **http://kjit-media.hucs.page/**