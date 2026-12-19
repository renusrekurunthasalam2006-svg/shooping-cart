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
  await mongoose.connect(db.getUri('verification'))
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

test('requires a UUID, unique lines, valid contact details and JSON', async () => {
  await request(app).post('/api/orders').send(body).expect(400)
  await post('invalid',body).expect(400)
  await post(randomUUID(),{...body,items:[...body.items,...body.items]}).expect(400)
  await post(randomUUID(),{...body,address:{...body.address,pin:'000001'}}).expect(400)
  await post(randomUUID(),{...body,customer:{...body.customer,email:'invalid'}}).expect(400)
  await request(app).post('/api/orders').type('json').send('{').expect(400)
  await request(app).post('/api/orders').send({value:'x'.repeat(33000)}).expect(413)
})

test('maximum quantity and multiple products use integer paise', async () => {
  const result = await post(randomUUID(),{...body,items:[
    {productId:'1',quantity:99},{productId:'3',quantity:1}
  ]}).expect(201)
  expect(result.body.total).toBe(349900*99 + 429900)
})

test('receipt survives price changes and database restart', async () => {
  if (!db) throw new Error('Missing isolated database')
  const key = randomUUID()
  const first = await post(key,body).expect(201)
  const products = mongoose.connection.collection('products')
  const change = await products.updateOne({sku:'1'},{$set:{priceInPaise:12345}},{writeConcern:{w:1,j:true}})
  expect(change.modifiedCount).toBe(1)
  await post(randomUUID(),{...body,expectedTotal:first.body.total}).expect(409)
  const stored = () => mongoose.connection.collection('orders').countDocuments({key})
  expect(await stored()).toBe(1)
  const folder = db.instanceInfo?.dbPath
  await mongoose.disconnect()
  await db.stop({doCleanup:false})
  await request(app).get('/api/health').expect(503)
  await db.start(true)
  await mongoose.connect(db.getUri('verification'))
  expect(db.instanceInfo?.dbPath).toBe(folder)
  expect(await stored()).toBe(1)
  await prepare()
  await request(app).get('/api/orders/'+first.body.reference).expect(200,first.body)
  await post(key,body).expect(200,first.body)
  const current = await request(app).get('/api/products/1').expect(200)
  expect(current.body.priceInPaise).toBe(12345)
  await mongoose.connection.collection('products').updateOne({sku:'1'},{$set:{priceInPaise:349900}})
},60000)

test('tracking requires a receipt reference and excludes customer details', async () => {
  const receipt = await post(randomUUID(),body).expect(201)
  const result = await request(app).get('/api/orders/'+receipt.body.reference+'/tracking').expect(200)
  expect(Object.keys(result.body).sort()).toEqual(['createdAt','lines','total'])
  expect(result.body.total).toBe(699800)
  expect(Date.parse(result.body.createdAt)).toBeGreaterThan(0)
  await request(app).get('/api/orders/'+randomUUID()+'/tracking').expect(404)
  await request(app).get('/api/orders/bad/tracking').expect(404)
})
