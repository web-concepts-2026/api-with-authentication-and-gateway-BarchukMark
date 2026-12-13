
import Fastify from 'fastify'
import fastifyStatic from '@fastify/static'
import path from 'node:path'
import { loadEnvFile } from "node:process";
import { genJWT,isTokenValid } from './jwt.js'


loadEnvFile('.env')

const fastify = Fastify({
  logger: true
})

fastify.register(fastifyStatic, {
    root: path.join(import.meta.dirname, 'public'),
    prefix: '/'
})

fastify.post("/auth", (request, reply) =>{
    const { login, password } = request.body

    if(login === process.env.LOGIN && password === process.env.PASSWORD){
        const JWT = genJWT(login)
        reply.code(200).send({token: JWT})
        
    }else{
        reply.code(401).send('Incorrect credentials')
    }


 })

fastify.addHook('onRequest', function(request,reply,done) {
    if(request.url.startsWith('/api/')){
        const authHeader = request.headers.authorization
        try{
            const token = parseToken(authHeader ?? '')
            isTokenValid(token)

            return done()
        }catch(err){
            reply.code(401).send({error:err.message})
        }

    }else{
        return done()
    }
})


function parseToken(header){
    const [type, token] = header.split(' ')

    if (type != 'Bearer'){
        throw new Error("Not bearer")
    }
    return token
}

fastify.get('/api/products', async function (request, reply) {
    const params = new URLSearchParams(request.query)

    try {
        const response = await fetch(
            `${process.env.BASEURL}?${params}`
        )
        

        if (!response.ok) {
            return reply.code(502).send({error: 'External API error'})
        }

        const data = await response.json()

        return reply.code(200).send(data)

    } catch (error) {
        return reply.code(502).send({error: 'External API unavailable'})
    }
})

fastify.listen({ port: 3000 }, function (err, address) {
  if (err) {
    fastify.log.error(err)
    process.exit(1)
  }
})