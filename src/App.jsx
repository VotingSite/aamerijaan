import React, { useState, useEffect } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from './firebase'
import Header from './components/Header'
import NotesSection from './components/NotesSection'
import ImagesSection from './components/ImagesSection'
import OCRSection from './components/OCRSection'
import Login from './components/Login'
import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notes, setNotes] = useState([])
  const [images, setImages] = useState([])

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const handleLogin = (user) => {
    setUser(user)
  }

  const handleLogout = async () => {
    try {
      await signOut(auth)
      setUser(null)
      setNotes([])
      setImages([])
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  const handleSaveNote = (noteContent) => {
    if (noteContent.trim()) {
      const newNote = {
        id: Date.now(),
        content: noteContent,
        createdAt: new Date().toLocaleString()
      }
      setNotes(prev => [newNote, ...prev])
    }
  }

  const handleDeleteNote = (noteId) => {
    setNotes(prev => prev.filter(note => note.id !== noteId))
  }

  const handleUploadImage = (files) => {
    Array.from(files).forEach(file => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const newImage = {
          id: Date.now() + Math.random(),
          src: e.target.result,
          name: file.name,
          size: file.size,
          uploadedAt: new Date().toLocaleString()
        }
        setImages(prev => [newImage, ...prev])
      }
      reader.readAsDataURL(file)
    })
  }

  const handleDeleteImage = (imageId) => {
    setImages(prev => prev.filter(img => img.id !== imageId))
  }

  const handleSaveExtractedTextAsNote = (text) => {
    handleSaveNote(text)
  }

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    )
  }

  if (!user) {
    return <Login onLogin={handleLogin} />
  }

  return (
    <div className="app">
      <Header user={user} onLogout={handleLogout} />
      <main className="main-content">
        <div className="content-wrapper">
          <NotesSection 
            notes={notes}
            onSaveNote={handleSaveNote}
            onDeleteNote={handleDeleteNote}
          />
          <ImagesSection 
            images={images}
            onUploadImage={handleUploadImage}
            onDeleteImage={handleDeleteImage}
          />
          <OCRSection
            images={images}
            onSaveAsNote={handleSaveExtractedTextAsNote}
          />
        </div>
      </main>
    </div>
  )
}

export default App
