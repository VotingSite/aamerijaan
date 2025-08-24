import React, { useState } from 'react'
import { Save, Edit3, Trash2, Code } from 'lucide-react'
import './NotesSection.css'

const NotesSection = ({ notes, onSaveNote, onDeleteNote }) => {
  const [currentNote, setCurrentNote] = useState('')
  const [isEditing, setIsEditing] = useState(false)

  const handleSave = () => {
    onSaveNote(currentNote)
    setCurrentNote('')
    setIsEditing(false)
  }

  const handleClear = () => {
    setCurrentNote('')
    setIsEditing(false)
  }

  const handleEdit = () => {
    setIsEditing(true)
  }

  return (
    <div className="notes-section">
      <div className="section-header">
        <h2 className="section-title">
          <Code className="section-icon" />
          Notes & Code
        </h2>
      </div>

      <div className="editor-container">
        <div className="editor-toolbar">
          <button 
            className="toolbar-btn primary"
            onClick={handleSave}
            disabled={!currentNote.trim()}
          >
            <Save size={16} />
            Save
          </button>
          <button 
            className="toolbar-btn"
            onClick={handleEdit}
          >
            <Edit3 size={16} />
            Edit
          </button>
          <button 
            className="toolbar-btn danger"
            onClick={handleClear}
          >
            <Trash2 size={16} />
            Clear
          </button>
        </div>

        <textarea
          className="code-editor"
          value={currentNote}
          onChange={(e) => setCurrentNote(e.target.value)}
          placeholder="Write your code notes here..."
          spellCheck={false}
        />
      </div>

      <div className="notes-list-container">
        <h3 className="notes-list-title">Saved Notes ({notes.length})</h3>
        <div className="notes-list">
          {notes.length === 0 ? (
            <div className="empty-state">
              <p>No notes saved yet. Start writing above!</p>
            </div>
          ) : (
            notes.map((note) => (
              <div key={note.id} className="note-card">
                <div className="note-content">
                  <pre className="note-text">{note.content.substring(0, 100)}</pre>
                  {note.content.length > 100 && (
                    <span className="note-truncated">...</span>
                  )}
                </div>
                <div className="note-meta">
                  <span className="note-date">{note.createdAt}</span>
                  <button 
                    className="note-delete"
                    onClick={() => onDeleteNote(note.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default NotesSection
