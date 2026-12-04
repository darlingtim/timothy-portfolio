# Timothy Ododo — Portfolio

[![Go](https://img.shields.io/badge/Go-1.22%2B-00ADD8?style=flat&logo=go)](https://go.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?style=flat&logo=node.js)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react)](https://react.dev/)
[![Docker](https://img.shields.io/badge/Docker-supported-2496ED?style=flat&logo=docker)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

The portfolio website and content-management interface for **Timothy Ododo**. The live site is [timothyododo.onrender.com](https://timothyododo.onrender.com).

The portfolio highlights technology mentorship and advocacy, IT support, backend engineering, and community education. Existing portfolio content includes training more than 200 students and supporting over 1,000 participants at Anambra Innovation Week 2024.

**Author:** [Timothy Ododo](https://github.com/darlingtim)

## Contents

- [Application architecture](#application-architecture)
- [Repository structure](#repository-structure)
- [Content storage and database choice](#content-storage-and-database-choice)
- [Requirements](#requirements)
- [Local development](#local-development)
- [Graphical content management and publishing](#graphical-content-management-and-publishing)
- [API reference and Swagger](#api-reference-and-swagger)
- [API routes](#api-routes)
- [Configuration](#configuration)
- [Content and media](#content-and-media)
- [Tests and build](#tests-and-build)
- [Deployment](#deployment)
- [Security notes](#security-notes)
- [License](#license)

## Application architecture

| Layer | Implementation |
| --- | --- |
| Production and local application server | Go 1.22+, standard library (`net/http`) |
| Website | React 19, TypeScript, Vite, Tailwind CSS 4; built to `dist/` and served by Go |
| Content storage | Version-controlled JSON files under `content/` |
| Admin publishing | Browser-based admin dashboard and GitHub API commits |
| Node development/documentation server | Express 4 and Vite middleware (`server.ts`) |
| API documentation | OpenAPI 3.0.3 in `openapi.ts`; Swagger UI is available on the Express server |
| Deployment | Multi-stage Docker image; Render Blueprint in `render.yaml` |

Both local Go runs and the deployed Render service use the Go server to deliver the compiled React application. `server.ts` is a separate Express/Vite development and Swagger-docs server; it is not the Render production runtime.

## Repository structure

```text
.
├── .github/
│   └── workflows/
│       └── ci-cd.yml                     # Node checks, tests, and build on push/PR
├── assets/
│   └── .aistudio/.gitignore
├── cmd/web/
│   ├── main.go                           # Go server, middleware, and route registration
│   ├── api_data_test.go
│   └── spa_test.go
├── content/
│   ├── certifications.json
│   ├── community.json
│   ├── education.json
│   ├── experience.json
│   ├── portfolio_data.json               # Combined editable site content
│   ├── profile.json
│   ├── projects.json
│   └── skills.json
├── internal/
│   ├── config/config.go                  # Environment configuration
│   ├── handlers/
│   │   ├── auth.go                       # Login, 2FA, session, mail, and media handlers
│   │   ├── auth_test.go
│   │   ├── handlers.go                   # Content, contact, upload, health, SEO handlers
│   │   ├── handlers_test.go
│   │   ├── handlers_templates_test.go
│   │   └── static/images/profile/        # Bundled profile image assets
│   ├── models/models.go                  # Go data models
│   └── services/content.go               # JSON content loading
├── src/
│   ├── components/
│   │   ├── admin/
│   │   │   ├── AboutPageEditor.tsx
│   │   │   ├── AchievementModal.tsx
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── CarouselSettingsManager.tsx
│   │   │   ├── CertificationModal.tsx
│   │   │   ├── CustomFieldEditor.tsx
│   │   │   ├── EducationModal.tsx
│   │   │   ├── EmailReplyModal.tsx
│   │   │   ├── EventModal.tsx
│   │   │   ├── ExperienceModal.tsx
│   │   │   ├── GalleryModal.tsx
│   │   │   ├── GitDeployManager.tsx
│   │   │   ├── HomePageEditor.tsx
│   │   │   ├── MediaLibraryModal.tsx
│   │   │   ├── MentoringModal.tsx
│   │   │   ├── MultiPhotoField.tsx
│   │   │   ├── ProfilePhotoUploader.tsx
│   │   │   ├── ProjectModal.tsx
│   │   │   ├── SkillCategoryModal.tsx
│   │   │   └── SkillModal.tsx
│   │   ├── AboutView.tsx
│   │   ├── AdminLoginModal.tsx
│   │   ├── Capabilities.tsx
│   │   ├── CertificationsView.tsx
│   │   ├── ContactView.tsx
│   │   ├── EventsView.tsx
│   │   ├── ExperienceView.tsx
│   │   ├── Footer.tsx
│   │   ├── GalleryView.tsx
│   │   ├── Header.tsx
│   │   ├── Hero.tsx
│   │   ├── HeroPhotoCarousel.tsx
│   │   ├── ImpactMetrics.tsx
│   │   ├── MentoringView.tsx
│   │   ├── ProjectDetailView.tsx
│   │   ├── ProjectsView.tsx
│   │   ├── ResumeView.tsx
│   │   ├── SkillsView.tsx
│   │   └── WhatIDo.tsx
│   ├── utils/
│   │   ├── githubSync.ts
│   │   ├── imageSync.ts
│   │   └── imageUpload.ts
│   ├── App.tsx                           # SPA routing and application state
│   ├── data.ts                            # Client data loading and persistence
│   ├── index.css
│   ├── main.tsx
│   └── types.ts
├── static/
│   ├── css/style.css                     # Retained legacy styles
│   ├── images/
│   │   ├── achievements/
│   │   ├── carousel/
│   │   ├── certifications/
│   │   ├── education/
│   │   ├── events/
│   │   ├── experience/
│   │   ├── gallery/
│   │   ├── general/
│   │   ├── mentoring/
│   │   ├── profile/
│   │   └── projects/
│   └── js/main.js                        # Retained legacy browser script
├── templates/                            # Retained Go HTML templates and error pages
│   ├── 404.html
│   ├── 500.html
│   ├── about.html
│   ├── contact.html
│   ├── experience.html
│   ├── index.html
│   ├── layout.html
│   ├── project.html
│   ├── projects.html
│   ├── resume.html
│   └── skills.html
├── tests/
│   ├── integration/
│   │   ├── CarouselSettings.test.tsx
│   │   ├── ContactView.test.tsx
│   │   ├── Header.test.tsx
│   │   ├── MediaLibraryModal.test.tsx
│   │   ├── PageEditors.test.tsx
│   │   └── api.test.ts
│   ├── unit/
│   │   ├── data.test.ts
│   │   ├── gitSync.test.ts
│   │   ├── githubSync.test.ts
│   │   ├── imageSync.test.ts
│   │   ├── imageUpload.test.ts
│   │   └── theme.test.ts
│   └── setup.ts
├── .env.example                          # Environment variable reference
├── .gitignore
├── bun.lock
├── Dockerfile                            # React build + Go runtime image
├── go.mod
├── index.html                            # Vite/React HTML entry point
├── LICENSE
├── metadata.json
├── openapi.ts                            # OpenAPI spec for the Express API
├── package-lock.json
├── package.json
├── README.md
├── render.yaml                           # Render Docker service configuration
├── server.ts                             # Express/Vite development server
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

Static media directories are listed above; individual binary files are omitted from this tree.

## Content storage and database choice

This project intentionally does not use MySQL, PostgreSQL, or another separate database service. Site content is represented as JSON, with `content/*.json` files in the repository and `content/portfolio_data.json` as the combined document used by the admin interface. This keeps the portfolio data portable, reviewable in Git, and deployable with the application without provisioning or migrating a database.

This is a deliberate fit for the current content-managed portfolio, not a claim that file-based JSON is a universal replacement for a database. Writes to the running Render container are not durable across redeploys unless persistent storage is configured; commit durable content back to the repository using the admin publishing workflow below.

## Requirements

- Go 1.22 or later
- Node.js 22 or later and npm
- Docker (optional, for container-based development)

## Local development

### Run the Go server and React app locally

The Go server serves the compiled React application. Build the React assets first, then run the Go service:

```bash
git clone https://github.com/darlingtim/timothy-portfolio.git
cd timothy-portfolio
npm ci
npm run build
APP_ENV=development go run ./cmd/web
```

Open [http://localhost:8080](http://localhost:8080). The Go service listens on port `8080` by default; override it with `PORT`, for example `PORT=9000`. This is the same Go-plus-built-React serving model used by the production container on Render.

### Run the Express/Vite development server

```bash
npm ci
npm run dev
```

The Express server starts on port `3000` and uses Vite middleware for the frontend. Its Swagger UI is available at [http://localhost:3000/api-docs](http://localhost:3000/api-docs). This is a separate server path from the Go application used by Docker and Render.

## Graphical content management and publishing

The site includes a graphical admin dashboard for editing portfolio information without manually editing JSON. Depending on the content area, administrators can manage profile and site settings, home/about page copy, projects, experience, skills, education, certifications, mentoring, events, gallery items, carousel images, and contact replies. The media library supports image uploads and organization.

To publish changes from the dashboard:

1. Sign in to the admin dashboard and make the desired content or media changes.
2. Open **Git Deployment** in the dashboard and configure the GitHub owner, repository, target branch, and a GitHub Personal Access Token with repository write access. Test the connection and save the configuration.
3. Choose **Commit & Auto-Deploy Now**. The dashboard commits `content/portfolio_data.json` and referenced uploaded media to the configured GitHub branch.
4. The push to the repository triggers the configured GitHub Actions workflow. Render is configured to deploy the `main` branch; when Render auto-deploy is enabled for that branch, it builds the Go service with the React app and deploys the updated site.
5. Confirm the new version at [https://timothyododo.onrender.com](https://timothyododo.onrender.com) after the Render deploy completes.

The GitHub Actions workflow runs the npm TypeScript check, frontend tests, and build; it uploads build artifacts. Render performs the production deployment from the branch it watches. The dashboard commit feature requires a token with write access to the target repository. The current UI persists its Git configuration, including the token, in browser `localStorage`; use a dedicated token, keep browser access private, and remove the saved token when no longer needed.

## API reference and Swagger

The OpenAPI 3.0.3 document is maintained in [`openapi.ts`](openapi.ts). When the Express server is running, its Swagger UI and raw specification are available at:

- **Swagger UI:** `http://localhost:3000/api-docs`
- **OpenAPI JSON:** `http://localhost:3000/api-docs.json`

Swagger is enabled by default when `NODE_ENV` is not `production`. Set `SWAGGER_ENABLED=true` to explicitly enable it or `SWAGGER_ENABLED=false` to disable it. Invalid values cause the Express server to fail at startup.

For operations that declare admin security in the OpenAPI document, use Swagger UI's **Authorize** control and provide the admin token returned by the 2FA flow. The spec supports both `Authorization: Bearer <token>` and `x-admin-token`.

> **Production runtime note:** The deployed Docker/Render application runs the Go server in `cmd/web`. That server does not currently register `/api-docs` or `/api-docs.json`; `SWAGGER_ENABLED` applies only to `server.ts`. The OpenAPI document describes the Express API, not the production Go API: for example, it includes `/api/git/*` operations that the Go server does not register and omits the Go `/api/projects` route. Use the production route list below as the source of truth for Go deployments. Do not expose the Express development server publicly as a substitute for production.

### Authentication flow

The API's admin login is a two-step process:

1. `POST /api/auth/login` with an email, password, and optional `channel` (`email` or `sms`) to request a verification code.
2. `POST /api/auth/verify-2fa` with the returned `tempToken` and the code to obtain an admin session token.
3. Send that token on authenticated requests as `Authorization: Bearer <adminToken>` or `x-admin-token: <adminToken>`.
4. `POST /api/auth/logout` to end the session.

The code can be resent or its delivery channel changed with `POST /api/auth/send-otp`. A configured recovery code can be used in place of the verification code.

## API routes

These routes are registered by the production Go server. JSON API handlers generally return JSON responses; handlers enforce their supported HTTP methods.

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/health` | Service health check; used by Docker and Render |
| `GET` | `/api/health` | Health-check alias |
| `GET` | `/api/projects` | Public projects feed |
| `GET`, `POST` | `/api/data` | Read or update portfolio data |
| `POST` | `/api/contact` | Submit a contact message; accepts JSON or form data |
| `POST` | `/api/reply` | Record and send an email reply |
| `POST` | `/api/auth/login` | Verify admin credentials and request 2FA |
| `POST` | `/api/auth/send-otp` | Resend or switch the 2FA delivery channel |
| `POST` | `/api/auth/verify-2fa` | Verify 2FA and issue an admin token |
| `GET` | `/api/auth/session` | Check whether the session token is valid |
| `POST` | `/api/auth/logout` | Revoke the current session token |
| `GET` | `/api/mail/status` | Report whether outbound email is configured |
| `POST` | `/api/upload-photo`, `/api/upload-image` | Upload a photo; the routes are aliases |
| `GET` | `/api/images` | List media-library images |
| `GET` | `/api/images/categories` | List image categories and their image URLs |
| `POST` | `/api/images/move` | Move images and update portfolio references |
| `POST` | `/api/images/delete` | Delete images and remove portfolio references |
| `POST` | `/api/images/deduplicate` | Find and remove duplicate image files |
| `GET` | `/sitemap.xml` | Sitemap |
| `GET` | `/robots.txt` | Crawler instructions |

The media move, delete, and deduplicate handlers require admin authentication outside development mode. Static assets are served from `/assets/` and `/static/`; image compatibility routes are available under `/images/` and `/static/images/`.

The React application also renders these client-side views: `/`, `/about`, `/experience`, `/projects`, `/events`, `/certifications`, `/skills`, `/mentoring`, `/gallery`, `/resume`, and `/contact`.

### Contact request example

```bash
curl -X POST http://localhost:8080/api/contact \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Ada Lovelace",
    "email": "ada@example.com",
    "subject": "Workshop collaboration",
    "message": "I would like to discuss a technology workshop."
  }'
```

The Go handler validates the name, email, subject, and message. Form submissions may also include the `website` honeypot field.

## Configuration

Copy [`.env.example`](.env.example) as a reference for configuration, then set variables in your shell, deployment platform, or container environment. The Go executable does not load a `.env` file automatically.

| Variable | Purpose |
| --- | --- |
| `PORT` | HTTP port; defaults to `8080` |
| `APP_ENV` | Application environment; defaults to `production` |
| `CONTENT_DIR` | Portfolio JSON directory; defaults to `content` |
| `STATIC_DIR` | Static files and uploaded images directory; defaults to `static` |
| `TEMPLATES_DIR` | Go template directory; defaults to `templates` |
| `CONTACT_EMAIL` | Contact destination address |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin login configuration |
| `ADMIN_2FA_PHONE`, `ADMIN_RECOVERY_CODE` | Optional SMS destination and recovery code |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | SMTP mail configuration |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Gmail alternatives for SMTP credentials |
| `RESEND_API_KEY` | Optional Resend mail provider credential |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_PHONE` | Optional Twilio SMS configuration |
| `TERMII_API_KEY` | Optional Termii SMS configuration |
| `ENABLE_ANALYTICS` | Analytics feature flag |
| `SWAGGER_ENABLED` | Enables/disables Swagger only on the Express server; see [Swagger](#api-reference-and-swagger) |

For Gmail SMTP, use a Google App Password rather than an account password. Keep credentials out of source control and configure production values through the hosting provider's secret/environment settings.

## Content and media

- The content service reads profile, projects, experience, skills, certifications, education, and community data from JSON files in `content/`.
- The React admin interface works with the portfolio data API at `/api/data`; the editable combined document is `content/portfolio_data.json`.
- Uploaded and organized images are stored below `static/images/`.
- Changes to tracked JSON content can be committed and deployed with the application.

The Render Blueprint does not configure a persistent disk. Treat files written to the running container (such as uploaded images or runtime JSON edits) as ephemeral unless persistent storage is separately configured. Keep durable content in version control or an external persistent store.

## Tests and build

```bash
# Frontend / Express TypeScript type-check
npm run lint

# React unit and integration tests
npm test

# Go backend tests
go test ./...

# Production frontend and Express bundle
npm run build
```

The GitHub Actions workflow currently installs npm dependencies and runs the TypeScript check, frontend tests, and production build. Go tests can be run locally with `go test ./...`.

## Deployment

### Docker

The Docker build installs Node dependencies, builds the React application, compiles the Go server, and packages the Go binary with the built assets.

```bash
docker build -t timothy-portfolio .
docker run --rm -p 8080:8080 \
  -e APP_ENV=production \
  -e ADMIN_EMAIL='your-admin@example.com' \
  -e ADMIN_PASSWORD='set-a-strong-password' \
  timothy-portfolio
```

Check the service with `curl http://localhost:8080/health`.

### Render

The repository includes [`render.yaml`](render.yaml), which defines the Docker web service, deploy branch (`main`), and `/health` health check. The Dockerfile builds the React application and Go binary; Render runs the Go service, which serves the compiled React app and API from the same origin. Connect the repository to Render as a Blueprint, then configure admin credentials and optional email/SMS settings in the service environment. The Express Swagger routes are not part of that runtime.

The live deployment is [https://timothyododo.onrender.com](https://timothyododo.onrender.com).

## Security notes

- Use `APP_ENV=production` in deployed environments. Development mode permits admin access without a token for selected operations.
- Set a unique admin password, configure the intended 2FA delivery method, and avoid using development credentials in production.
- Do not put SMTP, SMS, recovery, or admin credentials in committed files.
- The Swagger UI belongs to the Express development server in the current setup; do not make that development server publicly accessible.

## License

This project is licensed under the [MIT License](LICENSE).

## Author

**Timothy Ododo** — [GitHub](https://github.com/darlingtim) · [Portfolio](https://timothyododo.onrender.com)
