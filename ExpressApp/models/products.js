const { db } = require("../database")

async function addProductWithCategories(productName, unit, prices) {
    try {

        const productRes = await db.query(
            `INSERT INTO products (name, unit) 
             VALUES ($1, $2) 
             RETURNING id`,
            [productName, unit]
        );
        const productId = productRes[0].id;
       
        const categoryIds = [1, 2, 3, 4];
        for (let i = 0; i < prices.length; i++) {
            await db.query(
                `INSERT INTO productCategory (product_id, grade_id, price) 
         VALUES ($1, $2, $3)`,
                [productId, categoryIds[i], prices[i]]
            );
        }
        return { success: true, productId };
    } catch (err) {
       console.log("the error in the add products ",err)
        throw err;
    }
}
async function get_all_products_with() {
    try {
        const result = await db.query(
            `select p.id As id, p.name as Name, p.unit as Unit, g.name as Grade, pc.price
            from products p
            join productCategory pc on pc.product_id=p.id
            join Production_Grades g on g.id=pc.grade_id
            order by g.name
`)
            return result;
    } catch (error) {
        throw err;
    }
}
async function get_detail_by_id(id) {
    try {
        const result = await db.query(`
      SELECT p.id, p.name, p.unit, c.name AS category, pc.price
      FROM products p
      JOIN productcategory pc ON p.id = pc.product_id
      JOIN Production_Grades c ON c.id = pc.grade_id
      WHERE p.id = $1
    `, [id]);

        if (result){
            return result
        }
    } catch (error) {
        throw error
    }
}
async function updateProductWithCategories(productId, productName, unit, prices) {
    try {
        await db.query("BEGIN");

        await db.query(
            `UPDATE products 
             SET name = $1, unit = $2 
             WHERE id = $3`,
            [productName, unit, productId]
        );

        const categoryIds = [1, 2, 3, 4]; 
        for (let i = 0; i < prices.length; i++) {
            await db.query(
                `UPDATE productCategory
                 SET price = $1
                 WHERE product_id = $2 AND grade_id = $3`,
                [prices[i], productId, categoryIds[i]]
            );
        }
        await db.query("COMMIT");

        return { success: true, productId };
    } catch (err) {
        await db.query("ROLLBACK");
       
        throw err;
    }
}

async function get_products(like) {
    if(like){

        try {
           const result= await db.query(
                "select name from products where name ILIKE $1 ",
                [`%${like.toLowerCase()}%`]
            
            )
            if(result){
              
                return result;
            }
        } catch (error) {
            throw error
        }
    }
    
}
async function id_by_name_product(name) {
    try {
        const result=await db.query(
            `select id from products where name = $1`,
            [name]
        )
        return result
    } catch (error) {
        throw error
    }
    
}
async function id_by_name_grade(name) {
    try {
        const result=await db.query(
            `select id from Production_Grades  where name = $1`,
            [name]
        )
     
        return result
    } catch (error) {
        throw error
    }
    
}
module.exports = { addProductWithCategories,get_all_products_with,get_detail_by_id,updateProductWithCategories,get_products,id_by_name_product,id_by_name_grade }

