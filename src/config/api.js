// API Configuration for different environments

const isDevelopment = import.meta.env.DEV;
const isProduction = import.meta.env.PROD;

// Your Firebase project configuration
const FIREBASE_PROJECT_ID = 'systemm-7e1d1';
const FIREBASE_REGION = 'us-central1'; // Change if your functions are in a different region

export const API_CONFIG = {
  // Development - local server
  development: {
    baseURL: 'http://localhost:5000',
    healthEndpoint: '/health',
    ocrEndpoint: '/ocr',
    ocrEnhancedEndpoint: '/ocr-enhanced'
  },
  
  // Production - Firebase Functions
  production: {
    baseURL: `https://${FIREBASE_REGION}-${FIREBASE_PROJECT_ID}.cloudfunctions.net/api`,
    healthEndpoint: '/health',
    ocrEndpoint: '/ocr', 
    ocrEnhancedEndpoint: '/ocr-enhanced'
  }
};

// Get current environment config
export const getCurrentConfig = () => {
  return isDevelopment ? API_CONFIG.development : API_CONFIG.production;
};

// Helper function to get full URL
export const getApiUrl = (endpoint) => {
  const config = getCurrentConfig();
  return `${config.baseURL}${endpoint}`;
};
