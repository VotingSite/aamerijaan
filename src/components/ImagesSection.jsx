import React, { useRef } from 'react'
import { Upload, Image as ImageIcon, Download, Trash2, Eye } from 'lucide-react'
import './ImagesSection.css'

const ImagesSection = ({ images, onUploadImage, onDeleteImage }) => {
  const fileInputRef = useRef(null)

  const handleFileSelect = (e) => {
    const files = e.target.files
    if (files && files.length > 0) {
      onUploadImage(files)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      onUploadImage(files)
    }
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleDownload = (image) => {
    const link = document.createElement('a')
    link.href = image.src
    link.download = image.name
    link.click()
  }

  const handleView = (image) => {
    window.open(image.src, '_blank')
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="images-section">
      <div className="section-header">
        <h2 className="section-title">
          <ImageIcon className="section-icon" />
          Images & Screenshots
        </h2>
      </div>

      <div 
        className="upload-area"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div className="upload-content">
          <Upload className="upload-icon" />
          <p className="upload-text">Drag & drop images here</p>
          <button 
            className="upload-button"
            onClick={handleUploadClick}
          >
            <Upload size={16} />
            Upload Images
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileSelect}
          className="file-input"
        />
      </div>

      <div className="images-grid-container">
        <h3 className="images-list-title">Gallery ({images.length})</h3>
        
        {images.length === 0 ? (
          <div className="empty-state">
            <p>No images uploaded yet. Start by uploading some screenshots!</p>
          </div>
        ) : (
          <div className="images-grid">
            {images.map((image) => (
              <div key={image.id} className="image-card">
                <div className="image-wrapper">
                  <img 
                    src={image.src} 
                    alt={image.name}
                    className="image-preview"
                  />
                  <div className="image-overlay">
                    <button 
                      className="image-action view"
                      onClick={() => handleView(image)}
                      title="View full size"
                    >
                      <Eye size={16} />
                    </button>
                    <button 
                      className="image-action download"
                      onClick={() => handleDownload(image)}
                      title="Download"
                    >
                      <Download size={16} />
                    </button>
                    <button 
                      className="image-action delete"
                      onClick={() => onDeleteImage(image.id)}
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <div className="image-info">
                  <p className="image-name">{image.name}</p>
                  <div className="image-meta">
                    <span className="image-size">{formatFileSize(image.size)}</span>
                    <span className="image-date">{image.uploadedAt}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ImagesSection
