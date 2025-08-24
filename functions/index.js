const functions = require('firebase-functions');
const admin = require('firebase-admin');
const express = require('express');
const cors = require('cors');
const vision = require('@google-cloud/vision');
const multer = require('multer');

admin.initializeApp();

const app = express();
app.use(cors({ origin: true }));

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

// Initialize Google Vision client
const client = new vision.ImageAnnotatorClient();

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: "ok", 
    googleVision: true,
    timestamp: new Date().toISOString(),
    environment: "firebase-functions"
  });
});

// Standard OCR endpoint
app.post('/ocr', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image uploaded" });
    }

    console.log(`📸 Processing OCR for: ${req.file.originalname}`);

    const [result] = await client.documentTextDetection(req.file.buffer);
    
    let extractedText = "";
    let confidence = 0;
    let detectionCount = 0;

    if (result.fullTextAnnotation) {
      extractedText = result.fullTextAnnotation.text;
      confidence = result.fullTextAnnotation.pages?.[0]?.confidence || 0;
      detectionCount = result.textAnnotations?.length || 0;
    } else if (result.textAnnotations && result.textAnnotations.length > 0) {
      extractedText = result.textAnnotations[0].description;
      confidence = result.textAnnotations[0].score || 0;
      detectionCount = result.textAnnotations.length;
    } else {
      extractedText = "No text detected in the image";
    }

    res.json({
      text: extractedText,
      confidence: confidence,
      detectionCount: detectionCount,
      method: result.fullTextAnnotation ? "document" : "text"
    });

  } catch (err) {
    console.error("❌ OCR error:", err.message);
    res.status(500).json({ 
      error: "OCR processing failed", 
      details: err.message 
    });
  }
});

// Enhanced OCR endpoint
app.post('/ocr-enhanced', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image uploaded" });
    }

    console.log(`📸 Processing enhanced OCR for: ${req.file.originalname}`);

    const imageBytes = req.file.buffer;
    
    const [docResult] = await client.documentTextDetection(imageBytes);
    const [textResult] = await client.textDetection(imageBytes);

    let bestText = "";
    let method = "none";
    let confidence = 0;

    if (docResult.fullTextAnnotation && docResult.fullTextAnnotation.text.length > 0) {
      bestText = docResult.fullTextAnnotation.text;
      method = "document";
      confidence = docResult.fullTextAnnotation.pages?.[0]?.confidence || 0;
    } else if (textResult.textAnnotations && textResult.textAnnotations.length > 0) {
      bestText = textResult.textAnnotations[0].description;
      method = "text";
      confidence = textResult.textAnnotations[0].score || 0;
    } else {
      bestText = "No text detected in the image";
      method = "none";
    }

    res.json({
      text: bestText,
      confidence: confidence,
      method: method,
      detectionCount: textResult.textAnnotations?.length || 0,
      documentDetection: !!docResult.fullTextAnnotation,
      textDetection: !!textResult.textAnnotations?.length
    });

  } catch (err) {
    console.error("❌ Enhanced OCR error:", err.message);
    res.status(500).json({ 
      error: "Enhanced OCR processing failed", 
      details: err.message 
    });
  }
});

exports.api = functions.https.onRequest(app);
