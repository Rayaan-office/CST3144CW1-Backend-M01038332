const express = require('express');

// Routes for /enrolment (db comes from server.js)
module.exports = function (db) {
    const router = express.Router();

    // GET /enrolment/:lessonid
    router.get("/:lessonid", async (req, res, next) => {
        try {
            const lessonId = parseInt(req.params.lessonid);
            if (isNaN(lessonId)) {
                return res.status(400).send({"msg": "Invalid lesson ID"})
            }
            // Find the orders that contain this lesson
            const orders = await db.collection("order").find({ lessonIDs: lessonId }).toArray();
            // Count how many times the lesson appears in each order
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

    return router;
};
