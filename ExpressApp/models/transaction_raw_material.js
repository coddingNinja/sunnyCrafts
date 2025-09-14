const { db } = require("../database")

async function Add_raw_material(raw_material_id,trasaction_date,quantity,price_per_unit) {

   try {
        await db.none(
            "INSERT INTO Raw_material_trasactions(raw_material_id, trasaction_date,quantity,price_per_unit) VALUES($1, $2, $3, $4)",
            [raw_material_id, trasaction_date,quantity,price_per_unit]
        );
        return { success: true, message: "added successfully!" };

    } catch (error) {
        
        if (error.code==="23505") { 
            return { success: false, message: "Somthing Wrong" };
        }
        return { success: false, message: "Something went wrong!" };
    }
    
}

module.exports={Add_raw_material}