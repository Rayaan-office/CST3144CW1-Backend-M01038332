const express = require('express');

// Routes for /lessons (db comes from server.js)
module.exports = function (db) {
    const router = express.Router();

    // GET /lessons
    router.get("/", async (req, res, next) => {
        try {
            const results = await db.collection("lesson").find({}).toArray();
            res.send(results);
        } catch (err) {
            next(err);
        }
    });

    // PUT /lessons/:id
    router.put("/:id", async (req, res, next) => {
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

    return router;
};
