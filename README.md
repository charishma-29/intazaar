<!-- <div align="center">
  <img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div> -->

# Intazaar — The Waiting is on Us

**Intazaar** is a voice-first AI assistant for India that handles customer service helpline calls on your behalf—navigating IVR menus, hold queues, and language barriers—and reports back in your own language.

- **Live App:** https://intazaar.onrender.com

## What It Does
- **Multilingual Voice & Text Input:** Speak or type your issue in your preferred language.
- **Dual-Agent Call Simulation:** Two AI agents act out the live helpline call—Intazaar advocates for you while interacting with the support helpline.
- **Human-in-the-Loop Security:** Pauses and hands control back to you whenever sensitive verification (like an OTP) is required.
- **Native-Language Summary:** Delivers a clear post-call report and case reference ID in your own language.

## How to Run Locally.

**Prerequisites:** Node.js (LTS)

1. **Create your environment file:** Copy `.env.example` to `.env` and add your own Gemini API key (`GEMINI_API_KEY="your_gemini_api_key_here"` and `APP_URL="http://localhost:3000"`).
2. **Install dependencies:** Run `npm install --legacy-peer-deps`
3. **Start the development server:** Run `npm run dev`
4. **Open in browser:** Navigate to `http://localhost:3000`
