const { connect, disconnect } = require('./src/mongodb');
const express = require('express')
const app = express()
const port = process.env.PORT || 3001

app.get('/', (req, res) => {
  res.send('Bienvenido a la API de frutas')
})

/* app.use('/frutas', async (req, res, next) => {
  const client = await connect()
  const db = client.db('verduleria')
  const collection = db.collection('frutas')
  app.locals.db = db
  app.locals.collection = collection
  next()
})
app.use('/frutas', async (req, res, next) => {
  // Cada vez que se llame a esta ruta, se cierra la conexión
  res.on('finish', async () => {
    await disconnect()
  })
  next()
})
 */
app.get('/frutas', async (req, res) => {
  const frutas = await app.locals.collection.find({}).toArray()
  if (frutas.length === 0) {
    return res.status(404).send('No se encontraron frutas')
  }
  res.json(frutas)
})

app.get('/frutas/:id', async (req, res) => {
  /* const id = Number(req.params.id) O parseInt(req.params.id) */
  const id = +req.params.id
  /* const fruta = await collection.findOne({ id: id }) */
  const fruta = await app.locals.collection.findOne({ id })
  if (!fruta) {
    return res.status(404).send('No se encontró la fruta')
  }
  res.json(fruta)
})

app.use((req, res, next) => {
  res.status(404).send('No encontrado')
})

process.on('SIGINT', async () => {
  console.log('\n🛑 Cerrando conexión con MongoDB...');
  await disconnect()
  process.exit(0);
});

app.listen(port, async () => {
  const client = await connect()
  if (!client) {
    console.log('Error al conectarse a la BD')
    return
  }
  const db = client.db('verduleria')
  const collection = db.collection('frutas')
  app.locals.db = db
  app.locals.collection = collection
  console.log(`http://127.0.0.1:${port}`)
})