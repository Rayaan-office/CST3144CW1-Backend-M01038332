const express = require('express');
const { MongoClient } = require('mongodb');
const path = require('path');
const fs = require('fs');

const app = express();

app.use(express.json());

app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,HEAD,OPTIONS,POST,PUT,DELETE');
    res.setHeader('Access-Control-Allow-Headers',
        'Origin, Accept, X-Requested-With, Content-Type');

    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }

    next();
});

app.use(function logger(request, response, next) {
    console.log(`${request.method} ${request.url} - ${new Date()}`);
    next();
});

app.use("/images", function (req, res, next) {
    var filePath = path.join(__dirname, "public", "images", req.url);
    fs.stat(filePath, function (err, fileInfo) {
        if (err) {
            res.status(404);
            res.send("Image not found!");
            return;
        }
        if (fileInfo.isFile()) {
            res.sendFile(filePath);
        } else {
            res.status(404);
            res.send("Image not found!");
        }
    });
});

const uri = process.env.MONGODB_URI;

if (!uri) {
    throw new Error('MONGODB_URI environment variable is required');
}

const client = new MongoClient(uri);

let db;

async function startServer() {
    try {
        await client.connect();

        console.log("Connected Successfully to Mongodb");

        db = client.db("after_school_classes");

        app.get("/", (req, res) => {
            res.send('After School Classes API, e.g. /lessons');
        });

        // Each group of routes is kept in its own file in the routes folder
        app.use("/lessons", require("./routes/lessons")(db));
        app.use("/search", require("./routes/search")(db));
        app.use("/orders", require("./routes/orders")(db));
        app.use("/enrolment", require("./routes/enrolment")(db));
        app.use("/teachers", require("./routes/teachers")(db));

        app.use(function (request, response) {
            response.status(404).send("Page not found!");
        });

        app.use((err, req, res, next) => {
            console.error(err);
            res.status(500).send({error: "Server Error"});
        });

        const port = process.env.PORT || 3000;

        app.listen(port, () => {
            console.log(`Express.js server running at localhost:${port}`)
        });

    } catch (err) {
        console.error("Mongodb connection failed", err);
    }
}

startServer();
