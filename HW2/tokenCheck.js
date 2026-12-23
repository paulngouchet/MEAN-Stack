// Every call reads or changes the database, so it needs the secret of the environment:
// Authorization: Bearer <API_TOKEN>
let crypto = require('crypto')

let hash = text => crypto.createHash('sha256').update(text).digest()

module.exports = function(req, res, next) {
  let secret = process.env.API_TOKEN
  // Closed when the secret is not set
  if(!secret) return res.status(503).json({message: "API_TOKEN is not set on the server"})

  let sent = (req.get('authorization') || '').replace(/^Bearer /, '')
  // timingSafeEqual takes the same time for a good or a wrong secret
  if(!crypto.timingSafeEqual(hash(sent), hash(secret))) return res.status(401).json({message: "Wrong or missing token"})
  next()
}
