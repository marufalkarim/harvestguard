import React from 'react'
import { Link } from 'react-router-dom'
import { t } from '../i18n'

export default function Landing(){
  return (
    <div>
      <header>
        <div>HarvestGuard 🌾</div>
        <div>
          <Link to="/register" style={{color:'#fff', textDecoration:'none', marginRight:12}}>Register</Link>
          <Link to="/login" style={{color:'#fff', textDecoration:'none'}}>Login</Link>
        </div>
      </header>
      <div className="container">
        <div className="landing-hero card">
          <h1>{t('bn','title')}</h1>
          <p className="small">HarvestGuard helps small farmers detect risk and take action: Data → Warning → Action → Saved Food</p>
          <div style={{display:'flex', gap:8}}>
            <div className="card" style={{padding:8}}>
              <strong>Problem</strong>
              <p className="small">Each year Bangladesh loses millions of metric tonnes of staple crops due to poor storage, handling and transport.</p>
            </div>
            <div className="card" style={{padding:8}}>
              <strong>Solution</strong>
              <p className="small">A mobile-first app that alerts farmers (Bangla/En) with weather-informed advisories, ETCL forecasts and AI-based crop checks.</p>
            </div>
          </div>
          <div style={{display:'flex', gap:8, marginTop:12}}>
            <Link to="/register"><button>{t('bn','getStarted')}</button></Link>
            <a href="/download/demo.mp4" style={{alignSelf:'center'}}>Watch Demo</a>
          </div>
        </div>

        <div className="card" style={{marginTop:12}}>
          <h3>How it works</h3>
          <ol>
            <li>Register as a farmer and add a crop batch.</li>
            <li>HarvestGuard fetches weather, calculates ETCL and shows the risk summary (Bangla).</li>
            <li>Upload a crop photo to check Fresh/Rotten. Take action and log interventions.</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
