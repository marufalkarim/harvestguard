import React, { useState } from 'react'
import api from '../../api'

export default function Scan(){
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function upload(e){
    e.preventDefault();
    if (!file) return alert('Select a photo');
    setLoading(true);
    const fd = new FormData(); fd.append('file', file);
    try {
      const r = await api.post('/api/scan', fd, {headers:{'Content-Type': 'multipart/form-data'}});
      setResult(r.data);
    } catch (err) { alert(err.response?.data?.error || err.message) }
    setLoading(false);
  }

  return (
    <div>
      <h3>Crop Health Scanner</h3>
      <p className='small'>Upload a photo of your harvest. The classifier will return Fast Fresh vs Rotten results. (Fast, mobile-friendly)</p>
      <form onSubmit={upload}>
        <input type='file' accept='image/*' onChange={e=>setFile(e.target.files[0])} />
        <div style={{marginTop:8}}>
          <button type='submit'>{loading ? 'Scanning...' : 'Scan Photo'}</button>
        </div>
      </form>
      {result && <div style={{marginTop:12}} className='card'>
        <div><strong>Label: </strong>{result.label}</div>
        <pre style={{fontSize:12}}>{JSON.stringify(result.raw || result, null, 2)}</pre>
      </div>}
    </div>
  )
}
