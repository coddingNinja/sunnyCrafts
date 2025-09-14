const { db } = require("../database")


async function get_expense_categories() {
    try {
        const result = await db.query(
            "select name from expenseCategories"
        )
        if (result) {
            return result
        }
        else {
            return { success: true, message: "Error from databaase" };
        }
    } catch (error) {
        return { success: true, message: "Somthing Gone Wrong" };

    }
}
async function category_by_name(name) {
    try {
        const result = await db.query(
            "select id from expenseCategories where name = $1",
            [name]
        )
        if (result) {
            return result
        }
        else {
            return { success: true, message: "Error from databaase" };
        }
    } catch (error) {
        return { success: true, message: "Somthing Gone Wrong" };

    }
}
async function store_in_expense(array) {
    const values = [];
    const placeholders = [];
    array.forEach((exp, i) => {
        const idx = i * 4;
        placeholders.push(`($${idx + 1}, $${idx + 2}, $${idx + 3}, $${idx + 4})`);
        values.push(exp.category_id, exp.amount, exp.expense_date, exp.description.toUpperCase());
    });

    const query = `
  INSERT INTO expenseTransactions (category_id, amount, expense_date, description)
  VALUES ${placeholders.join(", ")}
`;

    try {
        const result=await db.query(query, values);
        if(result){
          
             return { success: true, message: "Expence Added " };
        }
        else{
              return { success: false, message: "Could'n Add Expense" };
        }
    } catch (error) {
    throw error
    }
}
async function Find_expense_by_date(start_date, end_date) {
    try {
        const result = await db.query(`select ec.name As Desription, et.description as note,  TO_CHAR(et.expense_date, 'YYYY-MM-DD') AS date ,
            sum(
                case
                when et.expense_date between $1 and $2 then et.amount end
            ) as Value
             from expenseCategories ec
              join expenseTransactions et on ec.id = et.category_id
              group by ec.name, et.description, et.expense_date
              having et.expense_date between $1 and $2
              order by et.expense_date`,
            [start_date, end_date])
        if (result) {
          
            return result
        }
    } catch (error) {
      
       throw error
    }
}

module.exports = { get_expense_categories, category_by_name, store_in_expense,Find_expense_by_date }