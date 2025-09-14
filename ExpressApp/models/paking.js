const { db } = require("../database")



async function insert_paking(p_id, c_id, date, boxes, doznperbox) {

    for (let i = 0; i < p_id.length; i++) {
        try {
            let result = await db.query(
                `insert into packedproducts (product_id,grade_id,packed_date,number_of_boxes,dozens_per_box) values ($1,$2,$3,$4,$5)`,
                [p_id[i], c_id[i], date[i], boxes[i], doznperbox[i]]
            )
        } catch (error) {
            console.log("error in the insert paking",error)
            throw error
        }
    }
    
    return true


}
async function ge_paking_expence(start_daate, end_date) {
    try {
        const result = await db.query(`
        select p.name As Name, 
       pg.name As Grade, 
       pc.price As price,
       sum(pp.number_of_boxes) as total_boxes,
       sum(pp.total_dozens) as total_dozens,
       sum(pp.total_dozens * pc.price) as total_value
from packedproducts pp
join products p on p.id = pp.product_id
join Production_Grades pg on pg.id = pp.grade_id
join productcategory pc on pc.product_id = pp.product_id 
                        and pc.grade_id = pp.grade_id
where pp.packed_date between $1 and $2
group by p.name, pg.name, pc.price
order by pg.name;
        `,
            [start_daate, end_date]
        )

        return result

    } catch (error) {
        throw error
    }
}
async function insert_sales(p_id, c_id, date, boxes) {

    for (let i = 0; i < p_id.length; i++) {
        try {
            let result = await db.query(
                `insert into sales (product_id,grade_id,sale_date,boxes) values ($1,$2,$3,$4)`,
                [p_id[i], c_id[i], date[i], boxes[i]]
            )
        } catch (error) {
            throw error
        }
    }
    return true



}
async function get_paking_report(start_daate,end_date) {
    try {
        const result=await db.query(
            `select * from stock_report ($1,$2)
`,
[start_daate,end_date]
        )

        return result
    } catch (error) {
        throw error
    }
}

module.exports = { insert_paking,ge_paking_expence,insert_sales,get_paking_report }