import { prepare } from './api.js'
import mongoose from 'mongoose'
import { app } from './app.js'

const uri = process.env.MONGODB_URI?.trim()
if (!uri) throw new Error('Missing MONGODB_URI. See backend/.env.example')
const port = Number(process.env.PORT ?? 5000)
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT')

const server = app.listen(port, '127.0.0.1', () => {
  console.log('Viora API listening on http://127.0.0.1:' + port)
})

let stopping = false
async function connect() {
  try {
    await mongoose.connect(uri!, {serverSelectionTimeoutMS:3000})
    await prepare()
    console.log('MongoDB connected')
  } catch {
    if (!stopping) {
      console.error('MongoDB unavailable. Check MONGODB_URI. Retrying in five seconds.')
      setTimeout(() => { if (!stopping) void connect() }, 5000).unref()
    }
  }
}
void connect()

async function stop() {
  stopping = true
  server.close()
  await mongoose.disconnect()
}
process.once('SIGINT',stop)
process.once('SIGTERM',stop)
