const express = require('express');

// Routes for /teachers (db comes from server.js)
module.exports = function (db) {
    const router = express.Router();

    // GET /teachers
    router.get("/", async (req, res, next) => {
        try {
            const results = await db.collection("teacher").find({}).toArray();
            res.send(results);
        } catch (err) {
            next(err);
        }
    });

    // GET /teachers/:id/lessons
    router.get("/:id/lessons", async (req, res, next) => {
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

    return router;
};
