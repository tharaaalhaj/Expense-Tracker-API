import express from "express" ;
import {db} from "../config/connectionDB.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const router = express.Router();


router.post("/signup" , async(req,res) => {

    const name = req.body.name;
    const email = req.body.email;
    const password = req.body.password ;

    if(!name || !password || !email) {
        return res.status(400).json({message : "name , password and email are required"});
    }

    try {
    const existingUser = await db.query("SELECT * FROM users WHERE email=$1" , [email]);
       

    if(existingUser.rows[0]) {
      return res.status(400).json({message : "User already exists"})
    }
        
    const hashPassword = await bcrypt.hash(password, 10);

    const result = await db.query("INSERT INTO users (name,email,password) VALUES ($1,$2,$3) RETURNING *",[name,email,hashPassword]);

    const id = result.rows[0].id;

    const token = jwt.sign({email,id} , process.env.SECRET_KEY , {expiresIn : "1w"});

    res.cookie("token",token ,{
        httpOnly : true ,
        secure : process.env.NODE_ENV === "production" ,
        sameSite : "lax",
        maxAge : 7 * 24 * 60 * 60 * 1000 ,
    });

    const response = result.rows;

         res.status(200).json({message : "User register successfully",token })
    }
    catch (err) {
        console.log(err);
         
        res.status(500).json({message: "Something went wrong"});
    }
});

router.post("/login" , async(req,res) => {

    const email = req.body.email;
    const password = req.body.password;
    let result;

    if(!password || !email) {
        return res.status(400).json({message : " password and email are required"});
    }

    try {

        const oldUser = await db.query("SELECT * FROM users WHERE email =$1", [email]);

        if(oldUser.rows.length === 0) {
           return res.status(400).json({message : "User not found"});
        }
        if(oldUser.rows[0].email === email &&  await bcrypt.compare(password , oldUser.rows[0].password)) {

            result = oldUser;
         }
         else {
            return res.status(401).json({message : "Invalid email or password"});
         }

          const id = result.rows[0].id;

        const token = jwt.sign({email,id} , process.env.SECRET_KEY , {expiresIn : "1w"});

            res.cookie("token",token ,{
                httpOnly : true ,
                secure : process.env.NODE_ENV === "production" ,
                sameSite : "lax",
                maxAge : 7 * 24 * 60 * 60 * 1000 ,
            });

         const response = result.rows;

             res.status(200).json({message : "User signin successfully",token })

    }
    catch(err) {
        console.log(err);
          res.status(500).json({message: "Something went wrong"});
    }

    
})



export default router;