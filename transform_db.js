const mongodb = require("mongodb");

const client = new mongodb.MongoClient(
    "mongodb+srv://sahartahir2002_db_user:abc12345@cluster0.6wsyzfc.mongodb.net/infs3201_winter2026"
);

async function addEmployeesArray(db) {

    const shifts = db.collection("shifts");

    await shifts.updateMany(
        {},
        { $set: { employees: [] } }
    );

    console.log("Step 1 complete: employees array added");
}


async function embedEmployees(db) {

    const assignments = db.collection("assignments");
    const employees = db.collection("employees");
    const shifts = db.collection("shifts");

    const cursor = assignments.find();

    while (await cursor.hasNext()) {

        const assignment = await cursor.next();

        const employee = await employees.findOne({
            employeeId: assignment.employeeId
        });

        const shift = await shifts.findOne({
            shiftId: assignment.shiftId
        });

        if (employee && shift) {

            await shifts.updateOne(
                { _id: shift._id },
                {
                    $push: {
                        employees: employee._id
                    }
                }
            );
        }
    }

    console.log("Step 2 complete: employees embedded");
}


async function removeOldFields(db) {

    await db.collection("employees").updateMany(
        {},
        { $unset: { employeeId: "" } }
    );

    await db.collection("shifts").updateMany(
        {},
        { $unset: { shiftId: "" } }
    );

    await db.collection("assignments").drop();

    console.log("Step 3 complete: old fields removed");
}


async function runMigration() {

    await client.connect();

    const db = client.db("infs3201_winter2026");

    console.log("Running database migration...");

    await addEmployeesArray(db);

    await embedEmployees(db);

    await removeOldFields(db);

    await client.close();

    console.log("Migration finished successfully");
}

runMigration();