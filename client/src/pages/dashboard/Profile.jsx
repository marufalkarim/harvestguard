import React, {useEffect, useState} from 'react'
import api from '../../api'
import { mockProfile } from '../../mockData'

export default function Profile(){
  const [user, setUser] = useState(null);

  useEffect(()=>{ (async ()=>{
    const token = localStorage.getItem('token');
    if (!token) { setUser(mockProfile); return; }
    try { const r = await api.get('/api/me', {headers:{Authorization: `Bearer ${token}`}}); setUser(r.data.user) }catch(e){ console.warn('Using mock profile', e); setUser(mockProfile) }
  })() }, [])

  if (!user) return <div>Loading...</div>
  return (
    <div>
      <h3>{user.name} ({user.language === 'bn' ? 'বাংলা' : 'English'})</h3>
      <p><strong>Phone:</strong> {user.phone}</p>
      <p><strong>Badges:</strong> {user.badges?.length ? user.badges.map(b=> <span key={b} className='badge'>{b}</span>) : '—'}</p>
      <p><strong>Batches:</strong> {user.batches?.length || 0}</p>
    </div>
  )
}
