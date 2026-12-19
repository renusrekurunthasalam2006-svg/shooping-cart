import { Router } from 'express'
import mongoose, { Schema, model } from 'mongoose'
import { createHash, randomUUID } from 'node:crypto'
import { z } from 'zod'
import catalogue from './catalogue.json' with {type:'json'}

const Product = model('Product',new Schema({
  sku:{type:String,unique:true,required:true},
  name:{type:String,required:true}, category:String, description:String, image:String,
  priceInPaise:{type:Number,required:true,min:0,validate:Number.isSafeInteger}
},{versionKey:false}))

const Order = model('Order',new Schema({
  reference:{type:String,unique:true,required:true},
  key:{type:String,unique:true,required:true}, digest:String,
  customer:{name:String,email:String,phone:String},
  address:{street:String,city:String,state:String,pin:String},
  lines:[{_id:false,productId:String,name:String,quantity:Number,unitPriceInPaise:Number,amount:Number}],
  total:Number, paymentStatus:String
},{timestamps:true,writeConcern:{w:1,j:true}}))

export async function prepare() {
  await Promise.all([Product.init(),Order.init()])
  await Product.bulkWrite(catalogue.map(({id,...product}) => ({
    updateOne:{filter:{sku:id},update:{$setOnInsert:product},upsert:true}
  })))
}

const text = z.string().trim().min(1).max(160)
const id = z.string().regex(/^[1-9]\d{0,9}$/)
const checkout = z.strictObject({
  customer:z.strictObject({name:text,email:text.email(),phone:text.regex(/^[6-9]\d{9}$/)}),
  address:z.strictObject({street:text,city:text,state:text,pin:text.regex(/^[1-9]\d{5}$/)}),
  items:z.array(z.strictObject({productId:id,quantity:z.number().int().min(1).max(99)})).min(1).max(100),
  paymentMethod:z.literal('mock'),
  expectedTotal:z.number().int().nonnegative().optional()
})

export const api = Router()
api.use((_req,res,next) => {
  if (mongoose.connection.readyState !== 1) return res.sendStatus(503)
  next()
})

api.get('/products',async (_req,res) => {
  const rows = await Product.find({},'-_id').lean()
  res.json({products:rows.map(({sku,...row}) => ({id:sku,...row}))})
})

api.get('/products/:id',async (req,res) => {
  if (!id.safeParse(req.params.id).success) return res.sendStatus(400)
  const row = await Product.findOne({sku:req.params.id},'-_id').lean()
  if (!row) return res.sendStatus(404)
  const {sku,...product} = row
  res.json({id:sku,...product})
})

const projection = 'reference lines total paymentStatus -_id'
api.get('/orders/:reference',async (req,res) => {
  res.set('Cache-Control','no-store')
  if (!z.uuid().safeParse(req.params.reference).success) return res.sendStatus(404)
  const order = await Order.findOne({reference:req.params.reference},projection)
  if (!order) return res.sendStatus(404)
  res.json(order)
})

api.post('/orders',async (req,res) => {
  const key = req.get('Idempotency-Key')
  const parsed = checkout.safeParse(req.body)
  if (!key || !z.uuid().safeParse(key).success || !parsed.success) return res.sendStatus(400)
  const {items,customer,address,expectedTotal} = parsed.data
  const ids = items.map(i => i.productId)
  if (new Set(ids).size !== ids.length) return res.sendStatus(400)
  const digest = createHash('sha256').update(JSON.stringify(parsed.data)).digest('hex')
  async function replay() {
    const prior = await Order.findOne({key},projection+' digest').lean()
    if (!prior) return false
    const {digest:original,...receipt} = prior
    if (original !== digest) res.sendStatus(409)
    else res.json(receipt)
    return true
  }
  if (await replay()) return
  const rows = await Product.find({sku:{$in:ids}})
  if (rows.length !== ids.length) return res.sendStatus(404)
  const lines = items.map(({productId,quantity}) => {
    const product = rows.find(p => p.sku === productId)!
    return {productId,quantity,name:product.name,unitPriceInPaise:product.priceInPaise,amount:product.priceInPaise * quantity}
  })
  const total = lines.reduce((sum,line) => sum+line.amount,0)
  if (!Number.isSafeInteger(total)) return res.sendStatus(500)
  if (expectedTotal !== undefined && total !== expectedTotal) return res.status(409).json({error:'Price changed',total})
  const receipt = {reference:randomUUID(),lines,total,paymentStatus:'mock_success'}
  try {
    await Order.create({...receipt,customer,address,key,digest})
  } catch (err) {
    // A concurrent request can win the unique key race after our first lookup.
    if (err instanceof mongoose.mongo.MongoServerError && err.code === 11000 && await replay()) return
    throw err
  }
  res.status(201).json(receipt)
})

api.get('/orders/:reference/tracking',async (req,res) => {
  res.set('Cache-Control','no-store')
  if (!z.uuid().safeParse(req.params.reference).success) return res.sendStatus(404)
  const shipment = await Order.findOne({reference:req.params.reference},'createdAt lines total -_id').lean()
  if (!shipment) return res.sendStatus(404)
  res.json(shipment)
})
