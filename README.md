# My Code Vault

A personal code notebook with OCR capabilities using Firebase and Google Vision API.

## Setup Instructions

### 1. Place your Google Vision service key
- Take your downloaded service key JSON file
- Rename it to: `ocr-key.json`
- Place it in the root directory (same level as package.json)

### 2. Start the application
```bash
# Start the OCR backend server
npm run server

# In another terminal, start the frontend
npm run dev
```

### 3. Use the app
- Login with Firebase authentication
- Upload images and notes
- Extract text from images using real Google Vision OCR

## Features
- 📝 Notes & Code editor
- 🖼️ Image upload and management  
- 🔍 Real OCR text extraction with Google Vision
- 🔐 Firebase authentication
- 💾 Save extracted text as notes
