const { db } = require("../database")

async function get_Departments() {
    try {
        const result=await db.query(
            "select name from Departments"
        )
        return result
    } catch (error) {
        throw error
    }
}
async function get_id_by_name_dp(name) {
    try {
        const result=await db.query(
            "select id from Departments where name = $1",
            [name]
        )
        return result;
    } catch (error) {
        
    }
    
}
async function add_departmet(name) {
    try {
         const result=await db.query(
            `insert into Departments(name) values ($1)`,
            [name]
        )
       
    } catch (error) {
        throw error
    }
}

module.exports={get_Departments,get_id_by_name_dp,add_departmet}