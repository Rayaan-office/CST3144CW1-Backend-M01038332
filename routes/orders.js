const express = require('express');

// Routes for /orders (db comes from server.js)
module.exports = function (db) {
    const router = express.Router();

    // POST /orders
    router.post("/", async (req, res, next) => {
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

    return router;
};
