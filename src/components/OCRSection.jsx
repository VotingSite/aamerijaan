import React, { useState } from 'react'
import { Scan, Copy, Save, Download, Trash2, FileText, Loader, AlertCircle, CheckCircle, Zap } from 'lucide-react'
import { getApiUrl } from '../config/api'
import './OCRSection.css'

const OCRSection = ({ images, onSaveAsNote }) => {
  const [extractedTexts, setExtractedTexts] = useState([])
  const [processingImages, setProcessingImages] = useState(new Set())
  const [serverStatus, setServerStatus] = useState('checking') // checking, online, offline

  // Check if OCR server is running
  React.useEffect(() => {
    checkServerStatus()
  }, [])

  const checkServerStatus = async () => {
    try {
      const response = await fetch(getApiUrl('/health'), { 
        method: 'GET'
      })
      setServerStatus(response.ok ? 'online' : 'offline')
    } catch (error) {
      setServerStatus('offline')
    }
  }

  const extractTextFromImage = async (image, useEnhanced = false) => {
    if (processingImages.has(image.id)) return

    setProcessingImages(prev => new Set([...prev, image.id]))

    try {
      // Convert image src to blob
      const response = await fetch(image.src)
      const blob = await response.blob()
      
      // Create FormData for upload
      const formData = new FormData()
      formData.append('image', blob, image.name)

      // Choose endpoint based on method
      const endpoint = useEnhanced ? '/ocr-enhanced' : '/ocr'
      
      // Call OCR API
      const ocrResponse = await fetch(getApiUrl(endpoint), {
        method: 'POST',
        body: formData,
      })

      if (!ocrResponse.ok) {
        throw new Error(`OCR failed: ${ocrResponse.statusText}`)
      }

      const data = await ocrResponse.json()

      const extractedText = {
        id: Date.now(),
        imageId: image.id,
        imageName: image.name,
        text: data.text || 'No text detected in image',
        extractedAt: new Date().toLocaleString(),
        isDemo: false,
        confidence: data.confidence || 'N/A',
        method: data.method || 'unknown',
        detectionCount: data.detectionCount || 0,
        enhanced: useEnhanced
      }

      setExtractedTexts(prev => [extractedText, ...prev])
      
    } catch (error) {
      console.error('OCR Error:', error)
      
      // Fallback to demo text if server is down
      const fallbackText = {
        id: Date.now(),
        imageId: image.id,
        imageName: image.name,
        text: "// OCR Server unavailable - Demo text:\nfunction calculateTotal(items) {\n  return items.reduce((sum, item) => sum + item.price, 0);\n}",
        extractedAt: new Date().toLocaleString(),
        isDemo: true,
        error: error.message
      }
      
      setExtractedTexts(prev => [fallbackText, ...prev])
      alert(`OCR failed: ${error.message}\nShowing demo text instead.`)
      
    } finally {
      setProcessingImages(prev => {
        const newSet = new Set(prev)
        newSet.delete(image.id)
        return newSet
      })
    }
  }

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      alert('Text copied to clipboard!')
    } catch (error) {
      console.error('Failed to copy text:', error)
      alert('Failed to copy text to clipboard')
    }
  }

  const downloadAsText = (extractedText) => {
    const blob = new Blob([extractedText.text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `extracted-text-${extractedText.imageName}.txt`
    link.click()
    URL.revokeObjectURL(url)
  }

  const deleteExtractedText = (textId) => {
    setExtractedTexts(prev => prev.filter(text => text.id !== textId))
  }

  const saveAsNote = (text) => {
    onSaveAsNote(text)
    alert('Text saved as note!')
  }

  return (
    <div className="ocr-section">
      <div className="section-header">
        <h2 className="section-title">
          <Scan className="section-icon" />
          Text Extraction (OCR)
        </h2>
        
        <div className={`server-status ${serverStatus}`}>
          {serverStatus === 'checking' && (
            <>
              <Loader size={16} className="spinning" />
              <span>Checking OCR server...</span>
            </>
          )}
          {serverStatus === 'online' && (
            <>
              <CheckCircle size={16} />
              <span>Google Vision OCR Ready</span>
            </>
          )}
          {serverStatus === 'offline' && (
            <>
              <AlertCircle size={16} />
              <span>OCR Server Offline - Demo Mode</span>
              <button 
                className="retry-btn" 
                onClick={checkServerStatus}
                title="Retry connection"
              >
                Retry
              </button>
            </>
          )}
        </div>
      </div>

      {images.length === 0 ? (
        <div className="empty-state">
          <FileText className="empty-icon" />
          <p>Upload images first to extract text from them</p>
        </div>
      ) : (
        <>
          <div className="images-for-ocr">
            <h3 className="subsection-title">Select Image to Extract Text</h3>
            <div className="ocr-images-grid">
              {images.map((image) => {
                const isProcessing = processingImages.has(image.id)
                const hasExtracted = extractedTexts.some(text => text.imageId === image.id)
                
                return (
                  <div key={image.id} className="ocr-image-card">
                    <div className="ocr-image-wrapper">
                      <img 
                        src={image.src} 
                        alt={image.name}
                        className="ocr-image-preview"
                      />
                      {isProcessing && (
                        <div className="processing-overlay">
                          <Loader className="processing-spinner" />
                          <span>Extracting...</span>
                        </div>
                      )}
                    </div>
                    <div className="ocr-image-actions">
                      <button
                        className={`extract-btn ${isProcessing ? 'processing' : ''} ${hasExtracted ? 'extracted' : ''}`}
                        onClick={() => extractTextFromImage(image, false)}
                        disabled={isProcessing}
                      >
                        <Scan size={16} />
                        {isProcessing ? 'Processing...' : hasExtracted ? 'Re-extract' : 'Extract Text'}
                      </button>
                      
                      {serverStatus === 'online' && (
                        <button
                          className={`extract-btn enhanced ${isProcessing ? 'processing' : ''}`}
                          onClick={() => extractTextFromImage(image, true)}
                          disabled={isProcessing}
                          title="Enhanced OCR with multiple detection methods"
                        >
                          <Zap size={16} />
                          {isProcessing ? 'Processing...' : 'Enhanced OCR'}
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="extracted-texts">
            <h3 className="subsection-title">
              Extracted Text ({extractedTexts.length})
            </h3>
            
            {extractedTexts.length === 0 ? (
              <div className="empty-extracted">
                <p>No text extracted yet. Click "Extract Text" on any image above.</p>
              </div>
            ) : (
              <div className="extracted-texts-list">
                {extractedTexts.map((extractedText) => (
                  <div key={extractedText.id} className="extracted-text-card">
                    <div className="extracted-text-header">
                      <div className="text-info">
                        <h4 className="text-source">From: {extractedText.imageName}</h4>
                        <span className="extraction-date">{extractedText.extractedAt}</span>
                        <div className="text-badges">
                          {extractedText.isDemo ? (
                            <span className="demo-badge">Demo</span>
                          ) : extractedText.enhanced ? (
                            <span className="enhanced-badge">Enhanced OCR</span>
                          ) : (
                            <span className="real-badge">Google Vision</span>
                          )}
                          {extractedText.method && !extractedText.isDemo && (
                            <span className="method-badge">{extractedText.method}</span>
                          )}
                          {extractedText.error && (
                            <span className="error-badge">Error</span>
                          )}
                        </div>
                        {extractedText.detectionCount > 0 && (
                          <span className="detection-info">
                            {extractedText.detectionCount} text blocks detected
                          </span>
                        )}
                      </div>
                      <div className="text-actions">
                        <button
                          className="action-btn copy"
                          onClick={() => copyToClipboard(extractedText.text)}
                          title="Copy to clipboard"
                        >
                          <Copy size={16} />
                        </button>
                        <button
                          className="action-btn save"
                          onClick={() => saveAsNote(extractedText.text)}
                          title="Save as note"
                        >
                          <Save size={16} />
                        </button>
                        <button
                          className="action-btn download"
                          onClick={() => downloadAsText(extractedText)}
                          title="Download as text file"
                        >
                          <Download size={16} />
                        </button>
                        <button
                          className="action-btn delete"
                          onClick={() => deleteExtractedText(extractedText.id)}
                          title="Delete extracted text"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    <div className="extracted-text-content">
                      <pre className="extracted-text">{extractedText.text}</pre>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default OCRSection
