const express = require('express');

// Routes for /search (db comes from server.js)
module.exports = function (db) {
    const router = express.Router();

    // GET /search?q=...
    router.get("/", async (req, res, next) => {
        try {
            // Lowercase the search text so "ART" and "art" both match "Art"
            const searchText = (req.query.q || "").toLowerCase();
            const lessons = await db.collection("lesson").find({}).toArray();
            const results = [];
            for (let i = 0; i < lessons.length; i++) {
                const lesson = lessons[i];
                // Check the topic, location, price and spaces for the search text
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

    return router;
};
