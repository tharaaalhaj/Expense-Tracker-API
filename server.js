import express from "express";
import  connectionDB  from "./config/connectionDB.js";
import userRouter from "./routes/user.js";
import expensesRouter from "./routes/expenses.js";


const app = express();

const port = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

connectionDB();

app.use("/users" , userRouter);
app.use("/expenses",expensesRouter);




app.listen(port , () => {
    console.log(`Server started on port ${port}`);
})