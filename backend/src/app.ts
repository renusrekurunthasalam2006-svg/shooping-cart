import express from 'express'
import mongoose from 'mongoose'

export const app = express()
app.disable('x-powered-by')
app.use(express.json({limit:'32kb'}))

app.get('/api/health', async (_req, res) => {
  res.set('Cache-Control','no-store')
  const {db, readyState} = mongoose.connection
  if (db && readyState === 1) {
    try {
      await db.admin().ping()
      res.json({status:'ok',database:'connected'})
      return
    } catch {
      // Do not expose database connection details to clients.
    }
  }
  res.status(503).json({status:'unavailable', database:'disconnected'})
})

import { api } from './api.js'
app.use('/api',api)
app.use(((error, _req, res, _next) => {
  const status = error.status === 400 || error.status === 413 ? error.status : 500
  res.sendStatus(status)
}) as import('express').ErrorRequestHandler)
