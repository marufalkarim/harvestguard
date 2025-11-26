import React, { useState } from 'react'
import api from '../api'
import { useNavigate } from 'react-router-dom'

export default function Login(){
  const [form, setForm] = useState({email:'', password:''});
  const nav = useNavigate();

  async function doLogin(e){
    e.preventDefault();
    try {
      const r = await api.post('/api/login', form);
      localStorage.setItem('token', r.data.token);
      nav('/dashboard');
    } catch (err) { alert(err.response?.data?.error || err.message)}
  }
  return (
    <div>
      <header>
        <div>HarvestGuard 🌾</div>
      </header>
      <div className="container card">
        <h2>Login</h2>
        <form onSubmit={doLogin}>
          <input className="input" placeholder="Email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})}/>
          <input className="input" type="password" placeholder="Password" value={form.password} onChange={e=>setForm({...form, password:e.target.value})}/>
          <button>Login</button>
        </form>
      </div>
    </div>
  )
}
