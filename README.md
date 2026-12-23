# Oficina em Dia

[Português](README.pt-BR.md)

A web app for small independent car repair shops in Brazil: one private link per job, where the car owner reads the estimate, approves or declines it, and follows the repair. The interface is in Brazilian Portuguese.

It started as an individual academic project. The address published back then still shows the old design.

![The shop publishes an estimate, the owner approves it on a phone and the dipstick rises](docs/screenshots/approval-flow.gif)

## What it does

- The shop signs in with Google, registers the car, lists parts and services and publishes a numbered estimate.
- The owner opens the link with no account. Each version is frozen, valid for seven days and answered once.
- A refusal, an expired version or extra work found during the repair requires a new version and a new approval.
- After approval the shop records start, ready and delivery, including who picked up the car. A delivery recorded by mistake can be corrected without erasing history.
- The shop can revoke a link.

## The interface

Three objects from the garage carry the information:

- **Dipstick**: the progress of the job, from estimate to delivery. It never drops when extra work is waiting for approval.
- **License plate**: how a car is identified, in the Mercosul or the older Brazilian format.
- **Oil-change sticker**: how long the estimate is still valid.

| Yard: what needs attention first | What the car owner sees |
| --- | --- |
| ![Yard with jobs grouped by next action](docs/screenshots/yard.png) | ![Client view on a phone](docs/screenshots/client-view.png) |
| ![Service order with a single next step](docs/screenshots/service-order.png) | ![Expired estimate](docs/screenshots/client-view-expired.png) |

![Sign-in page](docs/screenshots/entrance.png)

All names, cars and values in the screenshots are fictional.

## Stack

React 19, TypeScript, Vite, Tailwind CSS 4, Firebase Authentication and Cloud Firestore. Access control lives in `firestore.rules`: each shop reads only its own jobs, and the public document is reachable only by `get` with a long unguessable token.

## Run it locally

Requires Node 22 or later and Java 21 (for the emulators). No Firebase project is needed.

```bash
npm install
npm run dev:emulador   # Auth and Firestore emulators plus Vite at http://localhost:3000
npm run seed           # in a second terminal: fictional jobs
```

In the emulator sign-in popup choose `oficina@demo.test`. The popup loads a script from `apis.google.com`, so signing in needs an internet connection; the data stays in the emulator.

## Checks

```bash
npm run lint
npm test
npm exec -- eslint firestore.rules
npm run test:rules:emulador
npm run build
```

Real Firebase setup and publishing are described in [`docs/setup.md`](docs/setup.md) (in Portuguese), along with [architecture](docs/architecture.md) and [design](docs/design.md).
