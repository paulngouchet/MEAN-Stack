// Server of homework 1, port 8080 or the PORT variable. Open http://localhost:8080/hw1/something
// grab the packages we need
let express = require('express');
let app = express();
let port = process.env.PORT || 8080;
let route = require('./hw1')

// routes will go here

app.use('/hw1', route)


// start the server
app.listen(port);
console.log('Server started! At http://localhost:' + port);
