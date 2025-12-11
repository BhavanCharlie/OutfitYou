# OutfitYou — AI Personal Stylist & Virtual Wardrobe

![React](https://img.shields.io/badge/React-19.0-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)
![TailwindCSS](https://img.shields.io/badge/Tailwind-3.0-38bdf8?logo=tailwindcss)
![Gemini API](https://img.shields.io/badge/Powered%20By-Google%20Gemini-8E75B2?logo=google)

**OutfitYou** is a sophisticated personal styling assistant that digitizes your wardrobe and uses Generative AI to create personalized outfit combinations. Unlike generic styling apps, OutfitYou offers a **Virtual Try-On** feature, visualizing recommended outfits directly on your uploaded body photo using Google's Gemini 2.5 Flash-Image model.

## ✨ Key Features

### 👗 Digital Wardrobe Manager
- **AI-Powered Upload**: Upload photos of your clothes. The AI automatically detects the category (Top, Bottom, Shoes, etc.), color, pattern, style tags, and seasonality.
- **Bulk Processing**: Upload multiple items at once to digitize your closet in seconds.
- **Smart Filtering**: Filter items by category or search by specific attributes (e.g., "Navy", "Formal").

### 🧠 Intelligent Stylist Engine
- **Context-Aware Recommendations**: Tell the AI where you are going (e.g., "Wedding Guest", "Job Interview") and the weather.
- **Strict Inventory Logic**: The AI only creates outfits using items *actually* in your wardrobe. No hallucinations of missing items.
- **Style Persona**: Customize recommendations based on your style (Minimalist, Edgy, Classic, etc.) and fit preferences.

### 📸 Virtual Try-On (Virtual Model)
- **Identity Preservation**: Upload full-body photos of yourself to the "My Virtual Model" tab.
- **Realistic Visualization**: When generating outfits, the AI overlays the selected clothing items onto your specific photo, maintaining your body shape and pose.
- **Fallback Modes**: If no user photo is available, the AI generates a clean mannequin visualization.

### 📅 History & Feedback
- **Style Diary**: Track what you wore and when.
- **Adaptive Learning**: Rate outfits (Like/Dislike). The AI learns from your feedback to improve future suggestions.
- **Color Preferences**: Explicitly define "Loved" and "Avoid" colors.

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS, Lucide React (Icons)
- **AI Integration**: `@google/genai` SDK
  - **Text/Logic**: `gemini-2.5-flash` (for outfit logic and image analysis)
  - **Image Generation/Editing**: `gemini-2.5-flash-image` (for virtual try-on and visualization)

## 🚀 Getting Started

### Prerequisites

1.  **Node.js**: Ensure you have Node.js installed (v18+ recommended).
2.  **Google Gemini API Key**: You need a paid or free tier API key from [Google AI Studio](https://aistudio.google.com/).

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/yourusername/outfityou.git
    cd outfityou
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  **Configuration**:
    The application requires an API key to function. 
    
    *Note: In a production environment, this should be handled via a secure backend proxy to protect your key.*
    
    For local development, create a `.env` file in the root directory:
    ```env
    API_KEY=your_google_gemini_api_key_here
    ```

    *Alternatively, if using the provided build setup, ensure `process.env.API_KEY` is accessible.*

4.  Start the development server:
    ```bash
    npm run dev
    ```

5.  Open your browser to `http://localhost:5173` (or the port shown in your terminal).

## 📖 Usage Guide

1.  **Onboarding**: Create a generic account (local simulation) or click "Skip".
2.  **Add Items**: Go to the **Wardrobe** tab. Click "Bulk Add" or the camera icon. Upload photos of your clothes. Wait for the AI to tag them.
3.  **Set Up Model**: (Optional but Recommended) Go to the **Wardrobe** tab and switch to **"My Virtual Model"**. Upload a full-body photo of yourself standing in good lighting.
4.  **Generate Outfits**: Go to the **Stylist** tab. Enter an occasion (e.g., "Brunch") and destination. Click "Generate Outfits".
5.  **Visualize**: Click "Try On Now" on any outfit card to see it generated on your uploaded photo.

## 🔒 Privacy Note

This application processes images using Google's Gemini API. 
- Photos are sent to the API for analysis and generation.
- In this demo version, wardrobe data and preferences are stored in your browser's state/local storage (simulated).
- **Clear Data**: You can wipe all local data via the Settings menu -> "Clear Data".

## 🤝 Contributing

Contributions are welcome! Please fork the repository and submit a pull request for any features or bug fixes.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.