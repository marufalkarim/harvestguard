import { useEffect } from 'react'
import api from '../../api'

export default function DashboardSync(){
  useEffect(()=>{
    async function attemptSync(){
      const token = localStorage.getItem('token');
      if (!token) return;
      const queue = JSON.parse(localStorage.getItem('queuedBatches') || '[]');
      if (!queue.length) return;
      try {
        for (const item of queue){
          await api.post('/api/batches', item, {headers:{Authorization:`Bearer ${token}`}});
        }
        localStorage.removeItem('queuedBatches');
        console.log('Synced queued batches');
      } catch (err) { console.error('Failed to sync', err) }
    }
    attemptSync();
  }, [])
  return null;
}
