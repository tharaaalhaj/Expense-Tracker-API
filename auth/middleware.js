import jwt from "jsonwebtoken";


function cookieAuth() {
    return async (req,res,next) => {

        try{

            let token = req.cookies.token;

            if(!token) {
                return res.status(401).json({message : "Access denied. No token provided."})
            }
            else {
                const decoded =  jwt.verify(token,process.env.SECRET_KEY);

               req.user = decoded;
            

               next();
            }

        }
        catch(err) {
            return res.status(401).json({message : "Invalid token."})
        }
    } 
}


export default cookieAuth ;