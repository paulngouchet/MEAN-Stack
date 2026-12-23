let express = require('express');
let router = express.Router();

router.use(express.json()); // support json encoded bodies
router.use(express.urlencoded({ extended: true })); // support encoded bodies


router.post('/', function(req, res) {
let string = req.body.string
// Without this a request with no string was giving an error 500 with the code of the server
if(typeof string !== 'string')
    return res.status(400).send({ message: "Enter a string" })
let length = string.length

let postObject = { "string" : string , "length": length }
    res.send(postObject);
});


// http://localhost:8080/api/users/chris
// Before /:name, if not hw1 is taken as a name
router.get('/hw1', function(req, res, next) {
    res.send('Welcome to the page of the CS591 Homework1')
});

router.get('/:name', function(req, res) {
    // the user was found and is available in req.user
    let string = req.params.name
    let lengthString = req.params.name.length
    let jsonObject = { "string" : string , "length": lengthString }
    res.send(jsonObject);
});


module.exports = router;
