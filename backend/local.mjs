import { MongoMemoryServer } from 'mongodb-memory-server-core'
import mongoose from 'mongoose'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { prepare } from './dist/api.js'
import { app } from './dist/app.js'

export async function launch(persistent = false) {
  const dbPath = new URL('./.data/',import.meta.url)
  if (persistent) await mkdir(dbPath,{recursive:true})
  const db = await MongoMemoryServer.create({instance:persistent ? {
    dbPath:(await import('node:url')).fileURLToPath(dbPath),storageEngine:'wiredTiger'
  } : {}})
  let server
  async function close() {
    server?.close()
    await mongoose.disconnect()
    await db.stop()
  }
  try {
    await mongoose.connect(db.getUri('viora'))
    await prepare()
    server = app.listen(persistent ? 5000 : 0,'127.0.0.1')
    await once(server,'listening')
    return {close,url:'http://127.0.0.1:'+server.address().port}
  } catch (error) {
    await close()
    throw error
  }
}

if (process.argv.includes('--local')) {
  const local = await launch(true)
  console.log('Local API ready at '+local.url)
  process.once('SIGINT',local.close)
  process.once('SIGTERM',local.close)
}
