import React, { useState } from 'react'
import axios from 'axios'

export default function RfpCreate(){
  const [text, setText] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  async function submit(){
    setLoading(true)
    try{
      const res = await axios.post('http://localhost:4000/api/rfps', { text })
      setResult(res.data)
      setText('')
    }catch(e){
      alert('Error: ' + (e.response?.data?.error || e.message))
    }finally{
      setLoading(false)
    }
  }

  return (
    <div>
      <h2>Create RFP (natural language)</h2>
      <textarea value={text} onChange={e=>setText(e.target.value)} rows={8} style={{width:'100%'}} placeholder="Describe what you need..." />
      <button onClick={submit} disabled={loading || !text}>Create RFP</button>

      {result && (
        <div className="card">
          <h3>Structured RFP</h3>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  )
}
