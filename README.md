# 🧚 Little Tales – Big Adventures for Little Readers

**Little Tales** is a children's fairy-tale website designed to make reading more enjoyable, interactive, and accessible for young readers. It provides a magical space where children can discover stories, explore different categories, and enjoy reading or listening to fairy tales.

## 🌟 Features

- **Home Page** – Introduces the website and highlights featured stories.
- **Explore Stories** – Allows users to discover and browse fairy tales.
- **Story Categories** – Helps readers find stories based on different categories.
- **Popular Stories** – Highlights stories loved by readers.
- **Audio Experience** – Allows users to listen to stories.
- **Subscription** – Provides access to the subscription section.

## 🎯 Project Objectives

- Encourage children to develop a reading habit.
- Make storytelling more fun and engaging.
- Provide an accessible platform for discovering fairy tales.
- Create a friendly and enjoyable reading experience.

## 🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript

*Update this section if your project uses additional technologies or frameworks.*

## 🌐 Live Website

Visit the website here:

https://fairy-tales-for-children.netlify.app/

## 👥 Target Audience

- Children who enjoy fairy tales and storytelling.
- Parents looking for enjoyable reading experiences for their children.
- Young readers who want to explore magical stories.

## 📌 Project Status

**Status:** Deployed

Developed as a web development project.

---

**Little Tales – A little wonder before lights out.** ✨

---

## 📊 Visitor Tracking Backend

Every page load sends a `fetch()` to a Netlify Function, which stores the visitor in **Netlify Blobs** (built-in database, no setup).

| Piece | File |
|---|---|
| Frontend tracker (fetch) | `js/tracker.js` (included on every page) |
| Save a visit – `POST /api/track` | `netlify/functions/track.mjs` |
| List visitors – `GET /api/visitors` (admin only) | `netlify/functions/visitors.mjs` |
| Admin dashboard | `visitors.html` |
| Config | `netlify.toml`, `package.json` |

**Setup (Netlify → Site configuration → Environment variables):**

- `ADMIN_TOKEN` – **required**. A long random secret used to open `visitors.html` and `/api/visitors`.
- `IP_SALT` – optional. Salt for hashing IP addresses.
- `STORE_RAW_IP` – optional. Set to `true` to store raw IPs (default: hashed only).

Then redeploy (push to Git, or drag the folder into Netlify). View data at `https://fairy-tales-for-children.netlify.app/visitors.html`.

**What is stored per visitor:** anonymous visitor ID, first/last seen, visits, page views, pages visited, country/city, device/browser/OS, language, timezone, screen size, referrer, hashed IP, and the account email if they are logged in.
