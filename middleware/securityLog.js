const mongodb = require("mongodb");

const client = new mongodb.MongoClient("mongodb://127.0.0.1:27017");

async function securityLog(req, res, next) {

    await client.connect();

    const db = client.db("scheduleDB");

    await db.collection("security_log").insertOne({

        timestamp: new Date(),

        username: req.cookies?.sessionId || "unknown",

        url: req.originalUrl,

        method: req.method

    });

    next();
}

module.exports = securityLog;