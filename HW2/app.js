// grab the packages we need
let express = require('express');
let app = express();
let port = process.env.PORT || 8080;
// Only this computer. HOST=0.0.0.0 to open it to the others
let host = process.env.HOST || '127.0.0.1';
let route = require('./hw2')
let tokenCheck = require('./tokenCheck')

// routes will go here

app.use('/hw2', tokenCheck, route)


// start the server
let server = app.listen(port, host, function() {
    console.log('Server started! At http://localhost:' + server.address().port);
});
module.exports = server;
