# 🎨 HueHarmonics

### Transform your creative ideas into stunning visuals with AI.

HueHarmonics is an AI-powered image editing platform that helps users transform their images using natural language prompts. Users can describe the changes they want, improve their prompts with AI, and generate visually enhanced images.

## 🚀 Features

- **Image Upload:** Upload an image to use as the starting point for editing.
- **AI Prompt Assistant:** Uses Google Gemini to improve and refine image editing prompts.
- **AI Image Generation:** Uses FLUX to generate edited images based on user prompts.
- **Before & After Comparison:** Compare the original and generated images using an interactive slider.

## 🛠️ Tech Stack

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Python, FastAPI
- **LLM Integration:** Google Gemini API
- **Image Generation:** FLUX (via Gradio Client)

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/anushkaaishwary-dotcom/HueHarmonics.git
cd HueHarmonics
```

### 2. Install dependencies

Install the required Python packages:

```bash
pip install fastapi uvicorn python-dotenv google-genai gradio-client python-multipart
```

### 3. Configure environment variables

Create a `.env` file in the project root directory:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Replace `your_gemini_api_key` with your own Gemini API key.

**Important:** Never upload your `.env` file or share your API key publicly.

### 4. Run the backend

Open a terminal in the `backend` folder and run:

```bash
python -m uvicorn app:app --reload
```

### 5. Run the frontend

Open `frontend/index.html` using VS Code Live Server.

## 🎯 Project Goal

Our goal is to make AI-powered image editing easier and more accessible by allowing users to express their creative ideas through simple text prompts.

## 👩‍💻 Contributors

Developed as an AI-powered image editing project.
