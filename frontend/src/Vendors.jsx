import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function Vendors(){
  const [vendors, setVendors] = useState([])
  useEffect(()=>{ axios.get('http://localhost:4000/api/vendors').then(r=>setVendors(r.data)) }, [])
  return (
    <div>
      <h2>Vendors</h2>
      {vendors.map(v=>(
        <div key={v.id} className="card">
          <strong>{v.name}</strong>
          <div>{v.contact_email}</div>
        </div>
      ))}
    </div>
  )
}
