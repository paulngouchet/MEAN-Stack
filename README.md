# MEAN-Stack

Two homeworks of CS591, MEAN stack development, Boston University, 2017. Two small apis written with Node and Express.

| Folder | What |
|---|---|
| `HW1` | gives the length of a string |
| `HW2` | the same, and saves the strings in MongoDB |

## What you need
- Node 20.19 or newer
- MongoDB for HW2

## HW1
```
cd HW1
npm install
npm start
curl http://localhost:8080/hw1/chris
```
It answers `{"string":"chris","length":5}`. `POST /hw1` with `{"string": "chris"}` gives the same.

## HW2
Start MongoDB, then:
```
cd HW2
npm install
cp .env.example .env
node --env-file=.env app.js
```
Fill `API_TOKEN` in `.env` before the last line, and send it with every call:
```
curl -H "Authorization: Bearer $API_TOKEN" http://localhost:8080/hw2
```

| Call | What it does |
|---|---|
| `POST /hw2` with `{"string": "chris"}` | saves the string if it is new, else gives the saved one |
| `GET /hw2/chris` | the same with the address |
| `DELETE /hw2/chris` | removes it |
| `GET /hw2` | all the strings |

| Setting | For | Example |
|---|---|---|
| `API_TOKEN` | HW2, required | `any-long-random-text` |
| `MONGODB_URL` | HW2, localhost when empty | `mongodb://localhost:27017/cs591` |
| `PORT` | 8080 when empty | `9000` |
| `HOST` | `0.0.0.0` to open the api to other computers | `0.0.0.0` |

HW1 and HW2 use the same port, change `PORT` to run both.

## Tests
```
cd HW1 && npm test
cd HW2 && MONGODB_URL=mongodb://127.0.0.1:27017/cs591_test npm test
```
The tests of HW2 delete the database of `MONGODB_URL`, so its name must have "test" in it.

## State
Homework, finished.
