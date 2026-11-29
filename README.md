<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>
# Intezaar: the waiting is on us

Intezaar is a voice-first assistant for India. It handles helpline calls for you (the menus, the hold music, the language gap) and tells you the result in your own language.

## What it does

- You speak or type a problem in your language.
- Two AI agents act out the call: Intezaar, who works for you, and a pretend helpline.
- A phone-style call screen with a dial pad, hold time and live captions.
- Join-the-Call: when an OTP is needed, you take over and the AI never hears it.
- A summary in your language, a cases page, and follow-up reminders.

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/61698361-fe88-4d95-8803-b69836d84064

## Run Locally

**Prerequisites:**  Node.js
1. Copy `.env.example` to `.env` and add your `GEMINI_API_KEY`.
2. Install dependencies: `npm install --legacy-peer-deps`
3. Start the server: `npm run dev`
4. Open `http://localhost:3000` in your browser.

## No secret keys in this repository

No API keys are committed. The `.env` file is not included. Only `.env.example` is, with an empty key.

## Honest limits

- Calls are simulated. No real phone call is placed.
- Sign-in is a local demo; no email or SMS is sent.

## Next steps

Real internet calling from the app's own number, a verified helpline directory with sources, and live Indian-language speech models.