# DAWA DOST — Offline-first Medicine Companion

A frontend-only React application for organising a personal medicine list, tracking daily reminders, scanning prescription images with in-browser OCR, and using basic voice input/output.

## Requirements
- Node.js 18 or newer
- npm
- Internet connection for the first install and for loading OCR language data / web fonts

## Run locally
From this project folder:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

Create a production build:

```bash
npm run build
npm run preview
```

## Included
- Responsive animated React interface
- Three.js capsule scene, GSAP scroll reveals, Framer Motion and Lenis
- Add, edit and delete medicines
- Browser localStorage persistence (data stays in this browser on this device)
- Daily schedule with Taken, Skipped and Snooze actions
- Browser notifications while the app/browser is running and permission is granted
- Prescription image upload / camera capture and in-browser Tesseract OCR
- Hindi / English speech recognition where supported by the browser
- Browser text-to-speech
- Small offline glossary for common prescription abbreviations (OD, BD, BID, TDS, TID, SOS, AC, PC)

## Removed to keep this version simple
- Backend server and API endpoints
- OpenAI integration and API keys
- Environment-variable configuration
- Cloud database, accounts and authentication

## Important medical and privacy notes
This is an educational organiser, not a medical device or a substitute for professional care. OCR can misread printed text and handwriting. The app intentionally does not auto-convert OCR into medicine names or doses. Check every extracted line against the original prescription with a doctor or pharmacist. Abbreviation meanings can vary by context; confirm them with a qualified professional. Never start, stop, or change a medicine based on this app.

Medicine and reminder data is stored in localStorage in this browser. It is not encrypted, synced, or backed up. Do not use a shared/public device for private health information. Browser notifications are best-effort and are not guaranteed if the browser is closed, the device is asleep, or permissions are disabled.
