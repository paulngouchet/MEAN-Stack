// Homework 2: same as homework 1 but the strings are saved in mongodb. Needs a local mongodb
let express = require('express');
let router = express.Router();


let mongoose = require('mongoose')

// Opens the connection to the database cs591, when this file is loaded
mongoose.connect('mongodb://localhost/cs591')     // I need more explanation and this thing works, i don't quite get it yet.

let Schema = mongoose.Schema

// One document per string
let stringSchema = new Schema({

  string: String,
  length: Number,
})

// The collection is named strings
let string = mongoose.model('String', stringSchema)



let bodyParser = require('body-parser');
router.use(bodyParser.json());
router.use(bodyParser.urlencoded({ extended: true }));

//Handle the case where no string is passed in req.body.length == 0
// POST /hw2, save the string if it is new or give the saved one
router.post('/', function(req, res) {


    if((Object.keys(req.body).length == 0 )|| (req.body.string.length== 0) )
    {
      res.json({message: "Enter a string to check or save in the database"})
    }
    else{


    // Searching first to not save the same string twice
    string.find( {string: req.body.string}, function(err, user){

      // A throw inside this callback stops the server, express does not catch it
      if(err) throw err

      if(!user.length){

        let text = req.body.string
        let lengthString = text.length

        let newString = new string({
          string: text,
          length: lengthString
        })

        // Not waiting for the end, saved is sent even when the save fails
        newString.save()

          res.send("saved");


      }
      else{

        res.send(user)
      }
    })


}
});



// GET /hw2/hello, also saves the string when it is new
router.get('/:name', function(req, res) {


    string.find( {string: req.params.name}, function(err, user){

      if(err) throw err

      if(!user.length){
        let text = req.params.name
        let lengthString = req.params.name.length

        let newString = new string({
          string: text,
          length: lengthString
        })

        newString.save()

        res.send("saved");
      }
      else{

        res.send(user)
      }
    } )


});

// DELETE /hw2/hello, remove the string from the database
router.delete('/:name', function (req, res, next) {

  string.find( {string: req.params.name}, function(err, user){

    if(err) throw err

    if(!user.length){

    let empty = req.params.name
    res.json({message: "String with message " + empty + " is not in the database"});


    }
    else{

      let message = req.params.name

      string.remove({string: message}, function(err, response){
      if(err) res.json({message: "Error in deleting string " + message})
      else res.json({message: "String with message " + message + " removed."})
   } )

    }
  })



})

// GET /hw2, all the saved strings
router.get('/', function(req, res, next) {

    string.find({}, function(err, users)
    {
      res.send(users)
    })
});



module.exports = router;
