# 🚀 Synapse CFO Web OS  
**The AI-Native Corporate Operating System for Modern CFOs**  

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-Latest-blue?style=for-the-badge&logo=google-chrome)](https://mediapipe.dev/)
[![Python](https://img.shields.io/badge/Python-3.12-yellow?style=for-the-badge&logo=python)](https://www.python.org/)

Synapse OS is a high-fidelity, web-based operating system designed for the **IIT Roorkee COMET 2026** competition. It transforms corporate financial management into a spatial, AI-driven experience, featuring real-time "Ahead-Of-Time" (AOT) scenario planning and advanced hand gesture controls.

---

## ✨ Key Features

### 🧠 AI-Native Dashboard
- **Live Spend Intelligence:** Integrated with Zaggle-style analytics for real-time liquidity and EBITDA tracking.
- **Predictive AR/AP:** Machine learning models projecting cash flow up to 12 months ahead.
- **Contextual AIBrain:** A persistent AI orchestrator grounded in your organization's PostgreSQL data and live Google Search.

### 🖐️ Hand Gesture Control System
Control the entire OS without a mouse or touch. Powered by **Google MediaPipe** and a dedicated Python WebSocket bridge.
- **Precision Move:** High-fidelity 1:1 cursor tracking.
- **Dynamic Click Smoothing:** Automated damping increase when pinching to ensure you never "slip" off buttons.
- **Smooth Scroll:** Pinch Index + Middle fingers together to trigger emerald-ring scrolling mode for long reports.

### 📊 FP&A AOT Studio
- **Scenario Modeling:** Instant stress-tests (Base, Fed Rate Hikes, CPI Volatility) with reactive UI updates.
- **Glass-morphic Design:** A premium, state-of-the-art UI that feels like an executive cockpit.

---

## 🛠️ Installation & Setup

### 1. Web OS (Frontend)
```bash
npm install
# Set your NEXT_PUBLIC_GEMINI_API_KEY in .env.local
npm run dev
```

### 2. Gesture Engine (Backend)
The engine requires Python 3.12+ and a working webcam.
```bash
pip install opencv-python mediapipe websockets numpy
python gesture_engine.py
```
*Tip: You can also start the engine directly from the **Hand Icon** in the OS status bar!*

---

## 🏗️ Architecture

```mermaid
graph TD
    A[Next.js Web OS] <-->|WebSocket:8765| B[Python Gesture Engine]
    B -->|cv2.VideoCapture| C[Webcam]
    B -->|MediaPipe| D[Landmark Detection]
    A -->|Firebase SDK| E[Cloud Firestore]
    A -->|Gemini SDK| F[AI Orchestrator]
    A -->|API Route| G[SQL / Zaggle Connectors]
```

---

## 🏆 Presentation Credits
Created for **IIT Roorkee COMET 2026**  
*Building the future of Autonomous Finance.*
