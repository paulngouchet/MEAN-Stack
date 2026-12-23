let express = require('express');
let router = express.Router();


let mongoose = require('mongoose')

// One connection for the whole program. The calls made before it is ready wait for it
mongoose.connect(process.env.MONGODB_URL || 'mongodb://localhost:27017/cs591')
  .catch(err => console.error('No database:', err.message))

let Schema = mongoose.Schema

let stringSchema = new Schema({

  // unique, 2 same requests at the same time were saving the string twice
  string: { type: String, unique: true },
  length: Number,
})

let string = mongoose.model('String', stringSchema)
// Strings already saved twice stop the creation of the index, the rest works
string.on('index', err => { if(err) console.error('Index:', err.message) })


router.use(express.json());
router.use(express.urlencoded({ extended: true }));

// Saves the string if it is new, else gives the one already saved
async function checkOrSave(text, res) {
  let found = await string.find( {string: text} )
  if(found.length) return res.send(found)

  try {
    await string.create({ string: text, length: text.length })
  } catch(err) {
    // 11000: somebody saved the same string in between
    if(err.code !== 11000) throw err
    return res.send(await string.find( {string: text} ))
  }
  // Answer after the save, not before
  res.send("saved")
}

//Handle the case where no string is passed in req.body.length == 0
router.post('/', function(req, res, next) {

    // Only a text goes to the database, an object could be read as a query
    let text = req.body && req.body.string
    if((typeof text !== 'string') || (text.length == 0) )
      return res.json({message: "Enter a string to check or save in the database"})

    checkOrSave(text, res).catch(next)
});


router.get('/:name', function(req, res, next) {
    checkOrSave(req.params.name, res).catch(next)
});

router.delete('/:name', async function (req, res, next) {
  try {
    let message = req.params.name
    let result = await string.deleteMany({string: message})
    if(!result.deletedCount) return res.json({message: "String with message " + message + " is not in the database"});
    res.json({message: "String with message " + message + " removed."})
  } catch(err) { next(err) }
})

router.get('/', async function(req, res, next) {
  try {
    res.send(await string.find({}))
  } catch(err) { next(err) }
});


module.exports = router;
