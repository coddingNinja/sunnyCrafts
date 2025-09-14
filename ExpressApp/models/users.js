const {db}=require("../database")

async function validateUser(username,password) {
  const user= await db.oneOrNone(
    "select * from users where username =$1 and password = $2",
    [username,password]

  )
  if(user){
   
    return true
  }
}

async function add_user(name, password) {
  try {
    const result=await db.query(`insert into users(username,password) values ($1, $2)`,
      [name,password]
    )
    
  } catch (error) {
    throw error
  }
}


module.exports={validateUser,add_user}