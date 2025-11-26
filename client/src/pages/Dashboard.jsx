import React from 'react'
import { Link, Routes, Route, useNavigate } from 'react-router-dom'
import Profile from './dashboard/Profile'
import Batches from './dashboard/Batches'
import AddBatch from './dashboard/AddBatch'
import Scan from './dashboard/Scan'
import DashboardSync from './dashboard/DashboardSync'

export default function Dashboard(){
  const nav = useNavigate();
  function logout(){ localStorage.removeItem('token'); nav('/') }
  return (
    <div>
      <header>
        <div>HarvestGuard</div>
        <div>
          <button onClick={logout}>Logout</button>
        </div>
      </header>
      <div className="container">
        <DashboardSync/>
        <nav style={{display:'flex', gap:8, marginBottom:12}}>
          <Link to="/dashboard/profile" className="card" style={{padding:8}}>Profile</Link>
          <Link to="/dashboard/batches" className="card" style={{padding:8}}>Batches</Link>
          <Link to="/dashboard/add" className="card" style={{padding:8}}>Add</Link>
          <Link to="/dashboard/scan" className="card" style={{padding:8}}>Scan Photo</Link>
        </nav>

        <div className="card">
          <Routes>
            <Route path="/" element={<Profile/>} />
            <Route path="profile" element={<Profile/>} />
            <Route path="batches" element={<Batches/>} />
            <Route path="add" element={<AddBatch/>} />
            <Route path="scan" element={<Scan/>} />
          </Routes>
        </div>
      </div>
    </div>
  )
}
