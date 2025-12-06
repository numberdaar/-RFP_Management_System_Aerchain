import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function RfpList(){
  const [list, setList] = useState([])

  async function load(){
    const res = await axios.get('http://localhost:4000/api/rfps')
    setList(res.data)
  }
  useEffect(()=>{ load() }, [])

  return (
    <div>
      <h2>RFPs</h2>
      {list.length===0 && <div>No RFPs yet</div>}
      {list.map(r=>(
        <div key={r.id} className="card">
          <strong>{r.structured?.title || r.text.slice(0,50)}</strong>
          <div><small>Created: {new Date(r.created_at).toLocaleString()}</small></div>
          <pre>{JSON.stringify(r.structured, null, 2)}</pre>
        </div>
      ))}
    </div>
  )
}
