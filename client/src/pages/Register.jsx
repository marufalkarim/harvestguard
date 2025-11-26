import React, { useState } from 'react'
import api from '../api'
import { useNavigate } from 'react-router-dom'

export default function Register(){
  const [form, setForm] = useState({name:'', email:'', phone:'', password:'', language:'bn'});
  const nav = useNavigate();

  async function submit(e){
    e.preventDefault();
    try {
      const r = await api.post('/api/register', form);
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
        <h2>Register (কৃষক নিবন্ধন)</h2>
        <form onSubmit={submit}>
          <input className="input" placeholder="Name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})}/>
          <input className="input" placeholder="Email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})}/>
          <input className="input" placeholder="Phone" value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})}/>
          <input className="input" type="password" placeholder="Password" value={form.password} onChange={e=>setForm({...form, password:e.target.value})}/>
          <div>
            <label><input type="radio" checked={form.language==='bn'} onChange={()=>setForm({...form, language:'bn'})}/> বাংলা</label>
            <label style={{marginLeft:12}}><input type="radio" checked={form.language==='en'} onChange={()=>setForm({...form, language:'en'})}/> English</label>
          </div>
          <div style={{marginTop:8}}>
            <button>Register</button>
          </div>
        </form>
      </div>
    </div>
  )
}
