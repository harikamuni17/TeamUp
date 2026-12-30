# TeamUp full-stack implementation plan

**Progress** · Repository review complete. Implementation starts at milestone 1.

TeamUp is ready when a person can register, edit a profile, find teammates, send a connection request, exchange messages live, and join hackathons or teams. Data should survive a refresh, a server restart, and a sign-in from another device.

## Architecture and scope

- Keep the React, TypeScript, Tailwind, and Vite frontend. Use the existing React Query setup to fetch and refresh server data.
- Add a Node.js and Express API in TypeScript under `backend/` and use PostgreSQL for persistent data. The React project lives under `frontend/`. Choose the database access and migration tool in milestone 2 after walking through the first table together.
- Use REST for reading and writing records, including sending messages. Use Socket.IO to deliver live chat updates to authenticated participants. A message is saved to PostgreSQL before the server broadcasts it.
- Move application data and editable page content into PostgreSQL. Move example data into a repeatable development seed so we can test a fresh database. Interface labels, icons, and layout stay in React. Uploaded files go into file storage, with ownership and file metadata in PostgreSQL.
- Work on one milestone at a time. Before we tick off a milestone, follow one request through the code together, run its acceptance check, review the diff, and commit the working result. Push reviewed checkpoints to GitHub. Record blockers or decisions alongside the relevant tasks.

## 1. Run the frontend and build the first API route

**Learn** · Follow an HTTP request from URL to status code and JSON response.

- [x] Install the frontend dependencies and run TeamUp locally. See the README for the commands under the new `frontend/` layout.
- [x] Create the `feat-backend` branch and separate the frontend and backend packages.
- [ ] Add the local Express server with its own start command, environment configuration, and `GET /api/health`.
- [ ] Add `GET /api/profiles` with a small, temporary server-side fixture. Agree on the public profile fields and return shape before connecting React.
- [ ] Call both endpoints directly and inspect their status and JSON. **Checkpoint** · Commit and push the working API foundation.

## 2. Store and read profiles from PostgreSQL

**Learn** · Create a table with a migration, add sample rows with a seed, and read them through the API.

- [ ] Set up local PostgreSQL, add an example environment file, and confirm that real credentials are ignored by Git.
- [ ] Add the first migration for public profiles. Agree on stable IDs and how to store bio, skills, tech stack, location, availability, and public links.
- [ ] Consolidate the Discover and public profile fixtures into development seed data. Use those rows for `GET /api/profiles` and `GET /api/profiles/:id` and return `404` for a missing profile. Keep private account fields out of public responses.
- [ ] Wire Discover and public profile details to the API. Preserve the existing skill, location, and availability behavior, and show loading, empty, error, and missing-profile states. The skills and locations shown in filters come from database-backed data.
- [ ] Verify that editing a seeded row in PostgreSQL changes the displayed card and detail page. Restart the API and check again. **Checkpoint** · Commit and push database-backed profile discovery.

## 3. Add accounts and save profile edits

**Learn** · Trace how the server identifies the signed-in user and checks who owns a record.

- [ ] Create accounts and session tables. Link each account to its profile and create both records together at signup.
- [ ] Implement registration, login, logout, and session lookup. Validate input, enforce unique account emails, use a maintained password-hashing library, and use HTTP-only session cookies. Add rate limits and CSRF protection for session-based writes. Define the email verification and password reset flows before enabling public signups.
- [ ] Wire Login, Register, Navbar, and the personal Profile screen to the account and session APIs. Replace the `localStorage` login simulation and protect profile writes on the server.
- [ ] Save profile edits through `PATCH /api/me/profile`. Keep account email changes in the account flow, and make saved public fields visible in Discover and the public profile view.
- [ ] Store projects and uploaded file metadata with the profile. Validate file size and type, and check authorization when accessing files.
- [ ] Verify with two accounts that edits persist after signing out and back in and that one account cannot edit the other’s profile. **Checkpoint** · Commit and push account and profile management.

## 4. Make connection requests persistent

**Learn** · Model a request that moves from pending to accepted, declined, or cancelled.

- [ ] Add connection records and rules that prevent self-requests and duplicate requests between the same two users, including simultaneous requests.
- [ ] Add APIs to send, list, accept, decline, and cancel requests. Enforce who can perform each action. Create the direct conversation once when a request is accepted.
- [ ] Wire the Discover and public profile buttons and the Connect screen to these actions. Display real incoming and outgoing requests and accepted connections.
- [ ] Verify with two accounts that a request appears for the recipient, acceptance creates a single conversation, and both accounts see the saved status after a refresh. **Checkpoint** · Commit and push connections.

## 5. Deliver real-time chat

**Learn** · Follow a message from a database write to a live event in another browser.

- [ ] Add conversation membership, messages, and per-member read state. Use database queries for paginated history and unread counts.
- [ ] Add conversation, message-history, send-message, and mark-as-read APIs. Check membership on every operation. Use a client-generated message ID to make a send retry safe and prevent duplicate messages.
- [ ] Authenticate socket connections with the same session as REST. Authorize room joins for conversation members, and broadcast saved messages and read updates only to those members. Revoke socket access when the session ends.
- [ ] Replace the two mock chat implementations in Connect and ConnectionDetails with the shared conversation APIs. Show sending, failed, and reconnecting states. On subscribe or reconnect, reconcile database history with live events using message IDs and a server-issued cursor.
- [ ] Verify in two separate browser sessions that messages appear without a refresh. Refresh and restart the API to verify history, disconnect and reconnect to check missed messages, retry a send to check for duplicates, and use a third account to check conversation privacy. **Checkpoint** · Commit and push live messaging.

## 6. Make hackathons, participation, and teams persistent

**Learn** · Model relationships across users, events, and teams and enforce rules in one database transaction when needed.

- [ ] Add tables and development seed data for hackathons, categories, interests, participants, teams, and memberships. Store dates, descriptions, links, images, and the details already displayed in the UI.
- [ ] Add APIs to list, filter, create, view, and edit hackathons. Validate dates, authorize writes, and make the details route load the actual event by ID.
- [ ] Add APIs for saving event interests and joining or leaving a TeamUp event roster. Keep external registration links visible so users can register with the event organizer where required.
- [ ] Build team creation and join workflows. Enforce membership and capacity rules, and use actual participants and availability for the event teammate list.
- [ ] Wire the Hackathon Board, Add Hackathon, details, teams, teammates, and personal profile event tabs to these endpoints. Read participant counts and event categories from stored data.
- [ ] Verify that an event created in the UI appears on the Board, has the correct details URL, can be joined by a second account, and shows the resulting team membership after a refresh. **Checkpoint** · Commit and push hackathons and teams.

## 7. Finish the remaining data-backed screens and forms

- [ ] Move editable content for Home, Blog, FAQ, Terms, and Support into database records with read APIs. Seed the current content and decide who can publish changes before adding any editing UI.
- [ ] Save newsletter subscriptions from the footer and Stay Updated form through one API. Validate addresses and handle duplicate submissions consistently.
- [ ] Wire the support form to a support request API and record the submission status. Use saved records for any stats or counts shown across the app.
- [ ] Audit the UI for remaining hardcoded app records, fake success toasts, console-only submissions, and mock account or chat fallbacks. Verify that a fresh seeded database can populate the app through its APIs. **Checkpoint** · Commit and push the remaining screens and forms.

## 8. Test, deploy, and validate the live application

- [ ] Add repeatable checks for the API and database flows, including unauthorized requests, invalid form values, duplicate writes, and chat reconnect. Run the frontend build and lint and resolve release-blocking failures.
- [ ] Deploy the frontend, an API host that supports persistent WebSocket connections, and a PostgreSQL instance with backups. Configure HTTPS, environment secrets, and API routing for both REST and Socket.IO.
- [ ] Apply migrations to the deployment database. Verify health checks, logs, and the backup and restore process. Keep local development seed data out of production.
- [ ] Run the complete journey on the deployed site with two accounts on separate devices. Verify sign-up, profile discovery, connections, live chat, and team participation, then verify persisted data after signing back in. **Checkpoint** · Commit and push the release changes and record the deployment URL.

## First working session

Open the existing frontend, run the new API next to it, and inspect the first `GET /api/profiles` response together. The deliverable is a running server and a response we can explain line by line. PostgreSQL begins in the following session.
