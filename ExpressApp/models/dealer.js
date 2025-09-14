const { db } = require("../database")

async function enterDealer(name, unit) {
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
        if (error.code==="23505") { 
            return { success: false, message: "Material Already Existed" };
        }
        return { success: false, message: "Something went wrong!" };
    }
}
async function find_Dealer(like) {
    if(like){

        try {
           const result= await db.query(
                "select name from dealer where name ILIKE $1 ",
                [`%${like}%`]
            )
            if(result){
                
                return result;
            }
        } catch (error) {
            
        }
    }
}
module.exports = { find_Dealer };
