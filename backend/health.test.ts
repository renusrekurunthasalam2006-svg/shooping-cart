import { beforeAll, afterAll, test, expect } from 'vitest'
import { randomUUID } from 'node:crypto'
import { MongoMemoryServer } from 'mongodb-memory-server-core'
import mongoose from 'mongoose'
import request from 'supertest'
import { app } from './src/app.js'
import { prepare } from './src/api.js'

let db: MongoMemoryServer | undefined
beforeAll(async () => {
  await request(app).get('/api/health').expect(503)
  db = await MongoMemoryServer.create()
  await mongoose.connect('mongodb://127.0.0.1:1/viora',{serverSelectionTimeoutMS:800})
  await prepare()
},1200000)
afterAll(async () => {
  await mongoose.disconnect()
  await db?.stop()
})

test('ping and catalogue routes',async () => {
  await request(app).get('/api/health').expect(200,{status:'ok',database:'connected'})
  const result = await request(app).get('/api/products').expect(200)
  expect(result.body.products).toHaveLength(16)
  const detail = await request(app).get('/api/products/1').expect(200)
  expect(detail.body.priceInPaise).toBe(349900)
  await request(app).get('/api/products/999').expect(404)
  await request(app).get('/api/products/wrong').expect(400)
})

const body = {
  customer:{name:'Test Buyer',email:'buyer@example.com',phone:'9876543210'},
  address:{street:'42 Example Road',city:'Delhi',state:'Delhi',pin:'110001'},
  items:[{productId:'1',quantity:2}],paymentMethod:'mock'
}
function post(key:string, data:object) {
  return request(app).post('/api/orders').set('Idempotency-Key',key).send(data)
}
test('invalid requests, wrong price, missing products', async () => {
  const key = randomUUID()
  for (const quantity of [0,100,-1,1.5,'1']) {
    await post(key,{...body,items:[{productId:'1',quantity}]}).expect(400)
  }
  await post(key,{...body,items:[]}).expect(400)
  await post(key,{...body,customer:{...body.customer,name:' '}}).expect(400)
  await post(key,{...body,total:1}).expect(400)
  await post(key,{...body,expectedTotal:1}).expect(409)
  await post(key,{...body,items:[{productId:'999',quantity:1}]}).expect(404)
  expect(await mongoose.connection.collection('orders').countDocuments({key})).toBe(0)
})

test('concurrent and repeated orders use a single stored receipt',async () => {
  const key = randomUUID()
  const results = await Promise.all([post(key,body),post(key,body)])
  expect(results.map(r=>r.status).sort()).toEqual([200,201])
  expect(results[0].body).toEqual(results[1].body)
  const replay = await post(key,body).expect(200)
  expect(replay.body.total).toBe(699800)
  expect(await mongoose.connection.collection('orders').countDocuments({key})).toBe(1)
  await post(key,{...body,items:[{productId:'1',quantity:3}]}).expect(409)
  await request(app).get('/api/orders/'+replay.body.reference).expect(200,replay.body)
  expect(Object.keys(replay.body).sort()).toEqual(['lines','paymentStatus','reference','total'])
  await request(app).get('/api/orders/'+randomUUID()).expect(404)
})
