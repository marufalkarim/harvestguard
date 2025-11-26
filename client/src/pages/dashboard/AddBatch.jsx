import React, { useState } from 'react'
import api from '../../api'

const divisions = ['Dhaka', 'Chattogram', 'Khulna']
const districtsByDiv = { 'Dhaka': ['Dhaka', 'Gazipur'], 'Chattogram':['Chattogram'], 'Khulna':['Khulna'] }

export default function AddBatch(){
  const [form, setForm] = useState({cropType:'Paddy/Rice', estimatedWeightKg: 100, harvestDate:'', division:'Dhaka', district:'Dhaka', storageType:'Jute Bag Stack'});
  const [offline, setOffline] = useState(false);

  async function submit(e){
    e.preventDefault();
    const token = localStorage.getItem('token');
    const payload = form;
    if (!token) {
      // offline mode -> save to localStorage queue
      const queue = JSON.parse(localStorage.getItem('queuedBatches') || '[]');
      queue.push(payload);
      localStorage.setItem('queuedBatches', JSON.stringify(queue));
      setOffline(true);
      return alert('Saved offline. It will sync when you next login.');
    }
    try {
      const r = await api.post('/api/batches', payload, {headers:{Authorization:`Bearer ${token}`}});
      alert('Batch added');
    } catch (err) { alert(err.response?.data?.error || err.message) }
  }

  return (
    <div>
      <h3>Add Crop Batch</h3>
      {offline && <p className="small">Saved locally (offline)</p>}
      <form onSubmit={submit}>
        <input className="input" placeholder="Crop Type" value={form.cropType} onChange={e=>setForm({...form, cropType:e.target.value})} />
        <input className="input" placeholder="Estimated Weight (kg)" type="number" value={form.estimatedWeightKg} onChange={e=>setForm({...form, estimatedWeightKg: e.target.value})} />
        <input className="input" placeholder="Harvest Date" type="date" value={form.harvestDate} onChange={e=>setForm({...form, harvestDate:e.target.value})} />
        <select className="input" value={form.division} onChange={e=>setForm({...form, division:e.target.value})}>
          {divisions.map(d=> <option key={d} value={d}>{d}</option>)}
        </select>
        <select className="input" value={form.district} onChange={e=>setForm({...form, district:e.target.value})}>
          {(districtsByDiv[form.division]||[]).map(d=> <option key={d} value={d}>{d}</option>)}
        </select>
        <select className="input" value={form.storageType} onChange={e=>setForm({...form, storageType:e.target.value})}>
          <option>Jute Bag Stack</option>
          <option>Silo</option>
          <option>Open Area</option>
        </select>
        <button>Log Harvest Batch</button>
      </form>
    </div>
  )
}
