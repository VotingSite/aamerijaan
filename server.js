// server.js
import express from "express";
import cors from "cors";
import fileUpload from "express-fileupload";
import vision from "@google-cloud/vision";
import path from "path";
import fs from "fs";

const app = express();
app.use(cors());
app.use(fileUpload());

// Check if service key exists
const keyPath = path.join(process.cwd(), "ocr-key.json");
const hasServiceKey = fs.existsSync(keyPath);

let client;
if (hasServiceKey) {
  try {
    client = new vision.ImageAnnotatorClient({
      keyFilename: keyPath,
    });
    console.log("✅ Google Vision client initialized with service key");
  } catch (error) {
    console.error("❌ Failed to initialize Google Vision client:", error.message);
  }
} else {
  console.warn("⚠️  Service key 'ocr-key.json' not found. Place your Google Vision service key as 'ocr-key.json' in the root directory.");
}

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ 
    status: "ok", 
    hasServiceKey,
    googleVision: !!client,
    timestamp: new Date().toISOString()
  });
});

// OCR endpoint with improved text extraction
app.post("/ocr", async (req, res) => {
  try {
    if (!hasServiceKey || !client) {
      return res.status(503).json({ 
        error: "Google Vision not configured. Please add ocr-key.json service key file." 
      });
    }

    if (!req.files || !req.files.image) {
      return res.status(400).json({ error: "No image uploaded" });
    }

    console.log(`📸 Processing OCR for: ${req.files.image.name}`);

    // Use document text detection for better results with code/text images
    const [result] = await client.documentTextDetection(req.files.image.data);
    
    let extractedText = "";
    let confidence = 0;
    let detectionCount = 0;

    if (result.fullTextAnnotation) {
      // Use the full text annotation which preserves layout and formatting
      extractedText = result.fullTextAnnotation.text;
      confidence = result.fullTextAnnotation.pages?.[0]?.confidence || 0;
      detectionCount = result.textAnnotations?.length || 0;
      
      console.log(`✅ Document OCR completed. Text length: ${extractedText.length} characters`);
    } else if (result.textAnnotations && result.textAnnotations.length > 0) {
      // Fallback to regular text detection
      extractedText = result.textAnnotations[0].description;
      confidence = result.textAnnotations[0].score || 0;
      detectionCount = result.textAnnotations.length;
      
      console.log(`✅ Text OCR completed. Text length: ${extractedText.length} characters`);
    } else {
      console.log("⚠️ No text detected in image");
      extractedText = "No text detected in the image";
    }

    res.json({
      text: extractedText,
      confidence: confidence,
      detectionCount: detectionCount,
      method: result.fullTextAnnotation ? "document" : "text",
      raw: {
        fullTextAnnotation: result.fullTextAnnotation,
        textAnnotations: result.textAnnotations
      }
    });

  } catch (err) {
    console.error("❌ OCR error:", err.message);
    res.status(500).json({ 
      error: "OCR processing failed", 
      details: err.message 
    });
  }
});

// Enhanced OCR endpoint with multiple detection methods
app.post("/ocr-enhanced", async (req, res) => {
  try {
    if (!hasServiceKey || !client) {
      return res.status(503).json({ 
        error: "Google Vision not configured. Please add ocr-key.json service key file." 
      });
    }

    if (!req.files || !req.files.image) {
      return res.status(400).json({ error: "No image uploaded" });
    }

    console.log(`📸 Processing enhanced OCR for: ${req.files.image.name}`);

    // Try multiple detection methods for best results
    const imageBytes = req.files.image.data;
    
    // Method 1: Document Text Detection (best for structured text like code)
    const [docResult] = await client.documentTextDetection(imageBytes);
    
    // Method 2: Regular Text Detection (fallback)
    const [textResult] = await client.textDetection(imageBytes);

    let bestText = "";
    let method = "none";
    let confidence = 0;

    // Prefer document detection for longer, more structured text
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

    console.log(`✅ Enhanced OCR completed using ${method} method. Text length: ${bestText.length} characters`);

    res.json({
      text: bestText,
      confidence: confidence,
      method: method,
      detectionCount: textResult.textAnnotations?.length || 0,
      documentDetection: !!docResult.fullTextAnnotation,
      textDetection: !!textResult.textAnnotations?.length,
      raw: {
        document: docResult.fullTextAnnotation,
        text: textResult.textAnnotations
      }
    });

  } catch (err) {
    console.error("❌ Enhanced OCR error:", err.message);
    res.status(500).json({ 
      error: "Enhanced OCR processing failed", 
      details: err.message 
    });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 OCR server running on http://localhost:${PORT}`);
  console.log(`📋 Available endpoints:`);
  console.log(`   POST /ocr - Standard OCR`);
  console.log(`   POST /ocr-enhanced - Enhanced OCR with multiple methods`);
  console.log(`   GET /health - Health check`);
  
  if (!hasServiceKey) {
    console.log("\n📋 To enable Google Vision OCR:");
    console.log("1. Place your service key as 'ocr-key.json' in the root directory");
    console.log("2. Restart the server\n");
  }
});
