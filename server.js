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

        app.get("/lessons", async (req, res, next) => {
            try {
                const results = await db.collection("lesson").find({}).toArray();
                res.send(results);
            } catch (err) {
                next(err);
            }
        });

        app.get("/search", async (req, res, next) => {
            try {
                // Lowercase the search text so "ART" and "art" both match "Art"
                const searchText = (req.query.q || "").toLowerCase();
                const lessons = await db.collection("lesson").find({}).toArray();
                const results = [];
                for (let i = 0; i < lessons.length; i++) {
                    const lesson = lessons[i];
                    // String() turns numbers into text, so "2" matches a price of 200
                    if (lesson.topic.toLowerCase().includes(searchText) ||
                        lesson.location.toLowerCase().includes(searchText) ||
                        String(lesson.price).includes(searchText) ||
                        String(lesson.space).includes(searchText)) {
                        results.push(lesson);
                    }
                }
                res.send(results);
            } catch (err) {
                next(err);
            }
        });

        app.post("/orders", async (req, res, next) => {
            try {
                const result = await db.collection("order").insertOne(req.body);
                res.status(201).send({
                    msg: "success",
                    insertedId: result.insertedId
                });
            } catch (err) {
                next(err);
            }
        });

        app.put("/lessons/:id", async (req, res, next) => {
            try {
                const lessonId = parseInt(req.params.id);
                if (isNaN(lessonId)) {
                    return res.status(400).send({"msg": "Invalid lesson ID"})
                }
                const result = await db.collection("lesson").updateOne(
                    { id: lessonId },
                    { $set: req.body }
                );

                res.send(result.matchedCount === 1 ? {msg: "success"} : {msg: "error"});
            } catch (err) {
                next(err);
            }
        });

        app.get("/enrolment/:lessonid", async (req, res, next) => {
            try {
                const lessonId = parseInt(req.params.lessonid);
                if (isNaN(lessonId)) {
                    return res.status(400).send({"msg": "Invalid lesson ID"})
                }
                // Only the orders that contain this lesson
                const orders = await db.collection("order").find({ lessonIDs: lessonId }).toArray();
                // Count every time the lesson appears, because one ID is one space bought
                let enrolment = 0;
                for (let i = 0; i < orders.length; i++) {
                    const lessonIDs = orders[i].lessonIDs;
                    for (let j = 0; j < lessonIDs.length; j++) {
                        if (lessonIDs[j] === lessonId) {
                            enrolment++;
                        }
                    }
                }
                res.send({ lessonId: lessonId, enrolment: enrolment });
            } catch (err) {
                next(err);
            }
        });

        app.get("/teachers", async (req, res, next) => {
            try {
                const results = await db.collection("teacher").find({}).toArray();
                res.send(results);
            } catch (err) {
                next(err);
            }
        });

        app.get("/teachers/:id/lessons", async (req, res, next) => {
            try {
                const teacherId = parseInt(req.params.id);
                if (isNaN(teacherId)) {
                    return res.status(400).send({"msg": "Invalid teacher ID"})
                }
                const teacher = await db.collection("teacher").findOne({ id: teacherId });
                if (!teacher) {
                    return res.status(404).send({"msg": "Teacher not found"})
                }
                // Keep only the lessons whose ID is in this teacher's lessonIDs list
                const lessons = await db.collection("lesson").find({}).toArray();
                const results = [];
                for (let i = 0; i < lessons.length; i++) {
                    if (teacher.lessonIDs.includes(lessons[i].id)) {
                        results.push(lessons[i]);
                    }
                }
                res.send(results);
            } catch (err) {
                next(err);
            }
        });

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
