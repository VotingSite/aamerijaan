import React from 'react'
import { LogOut } from 'lucide-react'
import './Header.css'

const Header = ({ user, onLogout }) => {
  const getUserInitial = () => {
    if (user?.email) {
      return user.email.charAt(0).toUpperCase()
    }
    return 'U'
  }

  return (
    <header className="header">
      <div className="header-content">
        <nav className="navigation">
          <a href="#" className="nav-link active">Home</a>
          <a href="#" className="nav-link">Notes</a>
          <a href="#" className="nav-link">Images</a>
          <a href="#" className="nav-link">OCR</a>
        </nav>
        
        <h1 className="app-title">AA MERI JAAN </h1>
        
        <div className="header-actions">
          <div className="user-info">
            <span className="user-email">{user?.email}</span>
            <button 
              className="user-profile"
              title="User Profile"
            >
              <span className="user-avatar">{getUserInitial()}</span>
            </button>
            <button 
              className="logout-button"
              onClick={onLogout}
              title="Sign Out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
