import React, { useState, useEffect } from 'react'
import api from '../../api'
import { mockBatches } from '../../mockData'

export default function Batches(){
  const [batches, setBatches] = useState([]);
  const [selected, setSelected] = useState(null);
  const [weather, setWeather] = useState(null);
  const [etcl, setEtcl] = useState(null);

  useEffect(()=>{ fetchList(); }, []);

  async function fetchList(){
    const token = localStorage.getItem('token');
    if (!token) { setBatches(mockBatches); return }
    try {
      const r = await api.get('/api/batches', {headers:{Authorization:`Bearer ${token}`}});
      setBatches(r.data);
    } catch (err) { console.warn('Using mock batches', err); setBatches(mockBatches) }
  }

  async function fetchDetails(b){
    setSelected(b);
    // fetch weather
    const q = `${b.district},BD`;
    const r = await api.get('/api/weather', {params: {q}});
    setWeather(r.data);
    // aggregate to 5-day average
    const sample = r.data.list && r.data.list[0] && r.data.list[0].main ? r.data.list[0].main : {temp:30, humidity:80};
    const rainProb = r.data.list && r.data.list[0] && r.data.list[0].pop ? r.data.list[0].pop*100 : 20;
    const et = await api.post('/api/etcl', {temp: sample.temp, humidity: sample.humidity, rainProbability: Math.round(rainProb), cropType: b.cropType});
    setEtcl(et.data);
  }

  async function markIntervention(b){
    const token = localStorage.getItem('token');
    if (!token) return alert('Offline: please login to sync');
    await api.post(`/api/batches/${b.id}/events`, {type:'intervention_success', note:'User ventilated storage'}, {headers:{Authorization:`Bearer ${token}`}});
    fetchList();
    alert('Intervention logged and badge may be awarded.');
  }

  function exportJSON(){
    const data = JSON.stringify(batches, null, 2);
    const blob = new Blob([data], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'batches.json'; a.click();
  }

  function exportCSV(){
    const rows = (batches.length ? Object.keys(batches[0]) : []).join(',') + '\n' + batches.map(b => Object.values(b).map(v=> typeof v === 'object' ? '"'+JSON.stringify(v)+'"' : '"'+v+'"').join(',')).join('\n');
    const blob = new Blob([rows], {type:'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'batches.csv'; a.click();
  }

  return (
    <div>
      <h3>Your Batches</h3>
      <div style={{display:'flex', gap:12, flexWrap:'wrap'}}>
        {batches.map(b => <div key={b.id} className='card' style={{padding:12, minWidth:160}}>
          <div><strong>{b.name}</strong></div>
          <div>{b.cropType} - {b.estimatedWeightKg} kg</div>
          <div className='small'>{b.storageType} - {b.district}/{b.division}</div>
          <button onClick={()=>fetchDetails(b)} style={{marginTop:8}}>View</button>
        </div>)}
      </div>
      <div style={{marginTop:12}}>
        <button onClick={exportJSON} style={{marginRight:8}}>Export JSON</button>
        <button onClick={exportCSV}>Export CSV</button>
      </div>

      {selected && <div style={{marginTop:12}} className='card'>
        <h4>{selected.name}</h4>
        <div>Harvest: {selected.harvestDate}</div>
        <div>Storage: {selected.storageType}</div>
        <div style={{marginTop:8}}>
          <strong>Weather Advisory (Bangla):</strong>
          <div className='small'>{weather && weather.list ? `আগামী ৩ দিন বৃষ্টি ${Math.round((weather.list[0].pop||0)*100)}% → ধান রাখুন/ঢেকে রাখুন` : '—'}</div>
        </div>
        <div style={{marginTop:8}}>
          <strong>ETCL Summary:</strong>
          <div className='small'>{etcl ? etcl.message : '—'}</div>
        </div>
        <div style={{marginTop:12}}>
          <button onClick={()=>markIntervention(selected)}>Mark Intervention (e.g., Aeration)</button>
        </div>
      </div>}
    </div>
  )
}
