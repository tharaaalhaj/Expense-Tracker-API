import express from "express" ;
import {db} from "../config/connectionDB.js";
import cookieAuth from "../auth/middleware.js";

const router = express.Router();

router.get("/" ,cookieAuth(), async(req,res) => {

    const userId = req.user.id;
    const week = req.query.week;
    const month = req.query.month;
    const threeMonth = req.query.threeMonth;
    let date = new Date();
    const startDate = req.query.startDate;
    const endDate = req.query.endDate;
    let result;

    try{
        
        if(week) {
           date.setDate(date.getDate() - 7);
          
           result = await db.query("SELECT * FROM expenses WHERE expense_time>=$1 AND user_id=$2",[date,userId]);

        }
        else if(month) {
             date.setDate(date.getDate() - 30);

           result = await db.query("SELECT * FROM expenses WHERE expense_time>=$1 AND user_id=$2",[date,userId]);
        }
        else if (threeMonth) {
            date.setDate(date.getDate() - 90);

           result = await db.query("SELECT * FROM expenses WHERE expense_time>=$1 AND user_id=$2",[date,userId]);
        }
        else if(startDate && endDate) {
            result = await db.query("SELECT * FROM expenses WHERE expense_time>=$1 AND expense_time<=$2 AND user_id=$3",[startDate,endDate,userId]);
        }
        else {
            
           result = await db.query("SELECT * FROM expenses WHERE user_id=$1",[userId]);
        }

         const response = result.rows;

          res.status(200).json({response})
    }
    catch(err) {
        console.log(err);
        res.status(500).json({message: "Something went wrong"});
    }
});

router.post("/add" ,cookieAuth(), async(req,res) => {
    const expense = req.body.expense;
    const expense_name = req.body.expense_name;
    const expenseCategories = req.body.expense_categories;
    const expense_time = req.body.expense_time;
    const userId = req.user.id;

    
    if(!expense || !expense_name || !expenseCategories || !expense_time) {
        return res.status(400).json({message : " expense , expense_name , expenseCategories and expense_time are required"});
    }


    try {
        const result = await db.query("INSERT INTO expenses (expense,expense_name,expense_categories,expense_time,user_id) VALUES($1,$2,$3,$4,$5)  RETURNING *",[expense,expense_name,expenseCategories,expense_time,userId]);

        const response = result.rows;

          res.status(201).json({response})
    }
    catch(err) {
        console.log(err);
        res.status(500).json({message: "Something went wrong"});
    }
});


router.delete("/remove/:id" ,cookieAuth(), async(req,res) => {

    const id = req.params.id;
    const userId = req.user.id;

    try{

        const deletedTask = await db.query("DELETE FROM expenses WHERE id = $1 AND user_id=$2 RETURNING *",[id,userId]);

        if (deletedTask.rows.length === 0) {
            return res.status(404).json({message: "expenses not found"});
        }

          const result = await db.query("SELECT * FROM expenses WHERE user_id =$1",[userId]);

         const response = result.rows;
   
          res.status(200).json({response});
    }
    catch(err) {
        console.log(err);
        res.status(500).json({message: "Something went wrong"});
    }
});


router.patch("/update/:id" ,cookieAuth(), async(req,res) => {

    const userId = req.user.id;
    const id = req.params.id;
   try {

      const oldExpenses = await db.query("SELECT * FROM expenses WHERE id=$1 AND user_id=$2" ,[id,userId]);

      if(oldExpenses.rows.length === 0) {
        return res.status(404).json({message: "Not fount expense"})
      }

        const expense = req.body.expense || oldExpenses.rows[0].expense;
        const expense_name = req.body.expense_name || oldExpenses.rows[0].expense_name;
        const expenseCategories = req.body.expense_categories || oldExpenses.rows[0].expense_categories;
        const expense_time = req.body.expense_time || oldExpenses.rows[0].expense_time;

      const result = await db.query(`
        UPDATE expenses
         SET expense =$1 , expense_name=$2 ,expense_categories=$3 , expense_time=$4 
          WHERE id = $5
          AND user_id = $6
        RETURNING *
        `,[expense,expense_name,expenseCategories,expense_time,id,userId]);

        const response = result.rows;

            res.status(200).json({response});

   }
   catch(err) {
    console.log(err);
    res.status(500).json({message: "Something went wrong"});
   }
})


export default router;