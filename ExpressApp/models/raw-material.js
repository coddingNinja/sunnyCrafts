const { db } = require("../database")

async function enterRawMaterial(name, unit) {
    if (unit == undefined) {
        unit = null;
    }

    try {
        await db.none(
            "INSERT INTO raw_materila_products(name, unit) VALUES($1, $2)",
            [name.toLowerCase(), unit]
        );
        return { success: true, message: "Material added successfully!" };

    } catch (error) {
        if (error.code === "23505") {
            return { success: false, message: "Material Already Existed" };
        }
        return { success: false, message: "Something went wrong!" };
    }
}
async function find_raw_material(like) {

    if (like) {

        try {
            const result = await db.query(
                "select name from raw_materila_products where name ILIKE $1 ",
                [`%${like.toLowerCase()}%`]

            )
            if (result) {

                return result;
            }
        } catch (error) {
            throw error
        }
    }


}

async function get_id_by_name(name) {
    try {
        const result = await db.query(
            "select id from raw_materila_products where name = $1",
            [name]
        )
        return result;
    } catch (error) {
        throw error
    }

}

async function stock_report(staartdate, enddate) {
    try {
        const result = await db.query(
            `SELECT * FROM get_stock_report($1, $2);


`,
            [staartdate, enddate]
        );

        return result;
    } catch (err) {
        throw err;
    }

}
async function all_Raw_material_products() {
    try {
        const result = await db.query(
            `select * from raw_materila_products 
            `
        )
        if (result) { return result }
        else null

    } catch (error) {
        return { success: false, message: "Something went wrong!" };
    }
}
async function get_all_names() {
    try {
        const result = await db.query(
            `select name from raw_materila_products 
            `
        )
        if (result) { return result }
        else null

    } catch (error) {
        return { success: false, message: "Something went wrong!" };
    }
}


async function issue_raw_material(rm_id, dp_id, date, quantity) {
    for (let i = 0; i < rm_id.length; i++) {
        try {
            let result = await db.query(
                `insert into issuedrawmaterial (raw_material_id,department_id,used_date,quantity) values ($1,$2,$3,$4)`,
                [rm_id[i], dp_id[i], date[i], quantity[i]]
            )
        } catch (error) {
            throw error
        }
    }
    return true
}

async function spendin_on_raw(start_daate,end_date) {
    try {
        const resut =await db.query("SELECT * FROM issued_spending($1,$2)",
            [start_daate,end_date]
        );
      
        return resut
 
    } catch (error) {
        throw error
    }
    
}

module.exports = { enterRawMaterial, find_raw_material, get_id_by_name, stock_report, all_Raw_material_products, get_all_names, issue_raw_material,spendin_on_raw };
