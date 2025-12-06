import React from 'react'
import RfpCreate from './RfpCreate'
import RfpList from './RfpList'
import Vendors from './Vendors'
import './styles.css'

export default function App(){
  return (
    <div className="container">
      <h1>RFP Manager - Minimal MVP</h1>
      <div className="grid">
        <div className="col">
          <RfpCreate />
        </div>
        <div className="col">
          <RfpList />
          <Vendors />
        </div>
      </div>
    </div>
  )
}
