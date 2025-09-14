const express = require('express');
const { db } = require('./database');
const app = express();
const { enterRawMaterial, find_raw_material, get_id_by_name, stock_report, all_Raw_material_products, get_all_names, issue_raw_material, spendin_on_raw } = require("./models/raw-material")
const { Add_raw_material } = require("./models/transaction_raw_material")
const { find_Dealer } = require("./models/dealer")
const { addProductWithCategories, get_all_products_with, get_detail_by_id, updateProductWithCategories, get_products, id_by_name_product, id_by_name_grade } = require("./models/products")
const { get_expense_categories, category_by_name, store_in_expense, Find_expense_by_date } = require("./models/Expense")
const { get_Departments, get_id_by_name_dp ,add_departmet} = require("./models/department")
const { insert_paking, ge_paking_expence, insert_sales,get_paking_report } = require("./models/paking")
const { add_user } = require('./models/users')
const expressLayouts = require('express-ejs-layouts');


const path = require('path')
const PORT = 3000;


app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(expressLayouts);
app.set('layout', 'layout');
app.get('/', (req, res) => {
  res.render('index', { title: 'Sunny Crafts' });
});
app.get("/add-raw-material", (req, res) => {
  res.render("add-raw-material")
})

app.post("/add-raw-product", async (req, res) => {
  const { product_name, unit } = req.body;
  const result = await enterRawMaterial(product_name, unit);
  if (result.success) {
    res.send(`<script>alert('${result.message}'); window.location.href='/';</script>`);

  } else {
    res.send(`<script>alert('${result.message}'); window.location.href='/add-raw-material';</script>`);
  }
});
app.get("/raw-material-transaction", (req, res) => {
  res.render("purchase-raw-material")
})

app.get("/api/raw-maters", async (req, res) => {

  let search = req.query.search || ""
  try {
    const result = await find_raw_material(search)
    if (result) {
      res.json(result);
    }
  } catch (error) {
    console.log("error at app.js")
  }
})

app.get("/api/get-dealer", async (req, res) => {
  let search = req.query.search || ""
  try {
    const result = await find_Dealer(search)
    if (result) {
      res.json(result);
    }
  } catch (error) {
    console.log("error at app.js")
  }
})


app.post("/transactions/add", async (req, res) => {
  const { rawMaterial, dealer, quantity, price, date } = req.body;
  const id = await get_id_by_name(rawMaterial);
  if (id) {
    try {
      const result = await Add_raw_material(id[0].id, date, quantity, price)
      if (result.success) {
        res.send(`<script>alert('${result.message}'); window.location.href='/';</script>`);
      }
    } catch (error) {
      res.send(`<script>alert('${result.message}'); window.location.href='/add-raw-material';</script>`);
    }
  }
})

app.get("/stock/report", (req, res) => {
  res.render("stock-report")
})


app.get("/generate-stock-report", async (req, res) => {
  const { startDate, endDate } = req.query
  try {

    const result = await stock_report(startDate, endDate)
    res.render("see_stock_report", { data: result, startDate: startDate, endDate: endDate })
  } catch (error) {
    res.send(`<script>alert('${result.message}'); window.location.href='/';</script>`);
  }
})

app.get("/see-all-raw-materials", async (req, res) => {
  try {
    const result = await all_Raw_material_products()
    if (result) {
      res.render("see-all-raw-materials", { data: result })
    }
    else {
      res.render("see-all-raw-materials", { data: null })
    }
  } catch (error) {
    res.send(`<script>alert('${result.message}'); window.location.href='/see-all-raw-materials';</script>`);
  }
})
app.get("/edit-raw-material", (req, res) => {
  res.render("edit-rawwmaterial")
})

app.get("/api/raw-materials/:id", async (req, res) => {
  const { id } = req.params;
  const result = await db.query("SELECT * FROM raw_materila_products WHERE id = $1", [id]);
  if (result.length === 0) {
    return res.status(404).send("Not found");
  }
  res.json(result);
});


app.post("/raw-materials/update", async (req, res) => {
  const { id, name, unit } = req.body;
  await db.query(
    "UPDATE raw_materila_products SET name=$1, unit=$2 WHERE id=$3",
    [name.toLowerCase(), unit.toLowerCase(), id]
  );
  res.redirect("/edit-raw-material");
});

app.get('/add-today-expense', async (req, res) => {
  try {
    const result = await get_expense_categories();

    res.render('add-today-expense', { categories: result });
  } catch (error) {

  }

});

app.post("/today-expense", async (req, res) => {
  const { expenseType, expenseDate, expenseAmount, expenseDescription } = req.body;

  try {
    const categoryIds = await Promise.all(expenseType.map(name => category_by_name(name)));

    const object = expenseDate.map((date, i) => ({
      category_id: categoryIds[i][0].id,
      amount: expenseAmount[i],
      expense_date: date,
      description: (expenseDescription[i] || '').toUpperCase(),
    }));

    const result = await store_in_expense(object);

    res.send(`<script>alert('${result.message}'); window.location.href='/';</script>`);
  } catch (error) {
    res.send(`<script>alert('Something went wrong: ${error.message}'); window.location.href='/';</script>`);
  }
});
app.get("/espense-by-date", (req, res) => {
  res.render("expense-by-date")
})
app.get("/generate-expense-bydate-report", async (req, res) => {
  const { startDate, endDate } = req.query;
  try {
    const result = await Find_expense_by_date(startDate, endDate);
    if (result && result.length > 0) {

      result.forEach(itme => {
      })
      res.render("expense-report", { data: result, startDate: startDate, endDate: endDate })
    } else {
      res.send(`<script>alert('No data found'); window.location.href='/espense-by-date';</script>`);
    }
  } catch (error) {
    res.send(`<script>alert('Something went wrong: ${error.message}'); window.location.href='/espense-by-date';</script>`);
  }
});


app.get("/add-product", (req, res) => {
  res.render("Add-product")
})

app.post("/add-product", async (req, res) => {
  const { product_name, unit, priceA, priceB, priceBB, priceC } = req.body;
  try {
    const prices = [
      parseFloat(priceA),
      parseFloat(priceB),
      parseFloat(priceBB),
      parseFloat(priceC)
    ];
    console.log("prices ",prices)
    const result = await addProductWithCategories(product_name, unit, prices);
    res.send(`<script>alert('Data Added Succesfully'); window.location.href='/add-product';</script>`);
  } catch (err) {
    res.send(`<script>alert('Something went wrog'); window.location.href='/add-product';</script>`);
  }
})
app.get("/see-products", async (req, res) => {
  try {
    const result = await get_all_products_with()
    res.render("see-all-products", { data: result })
  } catch (error) {
    res.send(`<script>alert('Something went wrog'); window.location.href='/';</script>`);
  }
})

app.get("/edit-product", (req, res) => {
  res.render("edit-product")
})
app.get('/api/products/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await get_detail_by_id(id)
    if (result.length === 0) res.send(`<script>alert('Not Found'); window.location.href='/edit-product';</script>`);;
    const prices = {};
    result.forEach(r => {
      prices[r.category] = r.price
    });

    res.json({
      id: result[0].id,
      name: result[0].name,
      unit: result[0].unit,
      prices
    });
  } catch (err) {

    res.status(500).json({ error: "Server error" });
  }
});

app.post("/update-product", async (req, res) => {
  const { id, product_name, unit, priceA, priceB, priceBB, priceC } = req.body;
  try {
    const prices = [
      parseFloat(priceA),
      parseFloat(priceB),
      parseFloat(priceBB),
      parseFloat(priceC)
    ];
    const result = await updateProductWithCategories(id, product_name, unit, prices);
    res.send(`<script>alert('Data Added Succesfully'); window.location.href='/edit-product';</script>`);
  } catch (err) {
    res.send(`<script>alert('Something went wrog'); window.location.href='/edit-product';</script>`);
  }
})
app.get("/issue-raw-material", async (req, res) => {
  const result = await get_Departments()
  const raw = await get_all_names()

  res.render("issue-raw-material", { departments: result, materials: raw })
})

app.post("/issue-raw-material", async (req, res) => {
  const { department, rawMaterial, issueDate, unit, quantity } = req.body;
  try {

    const rm = [];
    for (const item of rawMaterial) {
      const result = await get_id_by_name(item);
      if (!result || result.length === 0) {
        return res.send(`<script>alert('${item} Not Found in Raw Material'); window.location.href='/issue-raw-material';</script>`);
      }
      rm.push(result[0].id);
    }
    const de = [];
    for (const item of department) {
      const result = await get_id_by_name_dp(item);
      if (!result || result.length === 0) {
        return res.send(`<script>alert('Department ${item} Not Found'); window.location.href='/issue-raw-material';</script>`);
      }
      de.push(result[0].id);
    }
    const finalQuantities = [];
    for (let i = 0; i < quantity.length; i++) {
      finalQuantities.push(convertToStandard(Number(quantity[i]), unit[i]));
    }
    await issue_raw_material(rm, de, issueDate, finalQuantities);

    return res.send(`<script>alert('Added'); window.location.href='/issue-raw-material';</script>`);

  } catch (error) {
   
    return res.send(`<script>alert('Something Went Wrong'); window.location.href='/issue-raw-material';</script>`);
  }
});
app.get("/add-today-paking", (req, res) => {
  res.render("Add-today-paking")
})
app.get("/api/products", async (req, res) => {
  let search = req.query.search || ""
  try {
    const result = await get_products(search)
    if (result) {
      res.json(result);
    }
  } catch (error) {
   
  }
})
app.post("/post-packed-product", async (req, res) => {
  const { Product_Name, Grade, Date, Boxes, dozen_per_box } = req.body;
  try {
    const products = [];
    for (const item of Product_Name) {
      const result = await id_by_name_product(item);
      if (!result || result.length === 0) {
        return res.send(`<script>alert('${item} Not Found in Products'); window.location.href='/add-today-paking';</script>`);
      }
      products.push(result[0].id);
    }
    console.log(products.length)
    const grades = [];
    for (const item of Grade) {
      const result = await id_by_name_grade(item);
      if (!result || result.length === 0) {
        return res.send(`<script>alert('Department ${item} Not Found'); window.location.href='/add-today-paking';</script>`);
      }
      grades.push(result[0].id);
    }
    await insert_paking(products, grades, Date, Boxes, dozen_per_box);

    return res.send(`<script>alert('Added'); window.location.href='/add-today-paking';</script>`);

  } catch (error) {
   
    return res.send(`<script>alert('Something Went Wrong'); window.location.href='/add-today-paking';</script>`);
  }
})




app.get("/expense-report", async (req, res) => {


  res.render("expense-spending-report")
})

app.post("/generate-expense-spending-report", async (req, res) => {

  const { startDate, endDate } = req.body
  try {
    const result_rm_spending = await spendin_on_raw(startDate, endDate)
   
    const expence_within_dates = await Find_expense_by_date(startDate, endDate)
    const pakcing = await ge_paking_expence(startDate, endDate)
    res.render("see-expense-spending", { result_rm_spending: result_rm_spending, expence_within_dates: expence_within_dates, pakcing: pakcing, startDate: startDate, endDate: endDate })
  } catch (error) {
    return res.send(`<script>alert('Something Went Wrong'); window.location.href='/add-today-paking';</script>`);
  }

})

app.get("/add-user", (req, res) => {
  res.render("Add-user")
})


app.post("/add-user-product", async (req, res) => {
  const { User_name, password } = req.body

  try {
    const result = await add_user(User_name, password)
    return res.send(`<script>alert('Added User'); window.location.href='/add-user';</script>`);
  } catch (error) {
    return res.send(`<script>alert('Something Went Wrong'); window.location.href='/add-user';</script>`);
  }
})
app.get("/sales-transaction", (req, res) => {
  res.render("sales-trasaction")
})

app.post("/sale-product", async (req, res) => {
  const { Product_Name, Grade, Date, Boxes } = req.body;
  try {
    const products = [];
    for (const item of Product_Name) {
      const result = await id_by_name_product(item);
      if (!result || result.length === 0) {
        return res.send(`<script>alert('${item} Not Found in Products'); window.location.href='/sales-transaction';</script>`);
      }
      products.push(result[0].id);
    }
    const grades = [];
    for (const item of Grade) {
      const result = await id_by_name_grade(item);
      if (!result || result.length === 0) {
        return res.send(`<script>alert('Department ${item} Not Found'); window.location.href='/sales-transaction';</script>`);
      }
      grades.push(result[0].id);
    }
    await insert_sales(products, grades, Date, Boxes);

    return res.send(`<script>alert('Added'); window.location.href='/sales-transaction';</script>`);

  } catch (error) {
   
    return res.send(`<script>alert('Something Went Wrong'); window.location.href='/sales-transaction';</script>`);
  }

})
app.get("/sales-report",(req,res)=>{
  res.render("sales-report")
})
app.post("/generate-sales-report",async(req,res)=>{
  const{startDate,endDate}=req.body

  try {
    const result=await get_paking_report(startDate,endDate)
   
    res.render("sales-paking-report",{stock_data:result,startDate:startDate,endDate:endDate})
  } catch (err) {
     return res.send(`<script>alert('Something Went Wrong'); window.location.href='/sales-report';</script>`);
  }
})

app.get("/add-department",(req,res)=>{
  res.render("Add-department")
})
app.post("/add-department",async(req,res)=>{
  const{Department}=req.body
  try {
      const result=await add_departmet(Department)
      res.send(`<script>alert('Added'); window.location.href='/add-department';</script>`);

  } catch (error) {
         return res.send(`<script>alert(<%=error.message %>); window.location.href='/add-department';</script>`);

  }
})
app.get("/see-departments",async(req,res)=>{
  try {
    const result=await get_Departments()
    res.render("see-all-departments",{departments:result})
  } catch (error) {
     return res.send(`<script>alert("error fetching departments"); window.location.href='/add-department';</script>`);

  }
})
function convertToStandard(quantity, unit) {
  switch (unit.toLowerCase()) {
    case "bag (25 kg)":
      return quantity * 25;
    case "bag (50 kg)":
      return quantity * 50;
    case "kg":
      return quantity;
    case "dozen":
      return quantity * 12;
    default:
      return quantity;
  }
}


// app.get("/reports", (req,res)=>{
//   res.render("reports")
// })
// app.get("/stock-page",(req,res)=>{
//   res.render("stocks")
// })

app.listen(PORT, () => {
  console.log(`Express running on http://localhost:${PORT}`);
});


module.exports = app;
