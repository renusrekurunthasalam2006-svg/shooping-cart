import newman from 'newman'
import { launch } from './local.mjs'

const server = await launch()
try {
  await new Promise((resolve,reject) => {
    newman.run({
      collection:'../postman/viora.postman_collection.json',
      environment:'../postman/local.postman_environment.json',
      envVar:[{key:'baseUrl',value:server.url}],
      reporters:['cli']
    }, (error, result) => {
      if (error) return reject(error)
      if (result.run.failures.length) return reject(new Error('Postman assertions failed'))
      resolve()
    })
  })
} finally {
  await server.close()
}
