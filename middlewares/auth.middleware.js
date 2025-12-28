import jwt from "jsonwebtoken"

export async function authMiddleware(req,res,next){
    console.log("cookie:",req.cookies);
    
    const token = req.cookies.access_token
    console.log("Mtoke:",token);
    

     if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
    }

    try {
    const decoded = jwt.verify(token, process.env.JWT_Secret);
    req.user = decoded; // attach user info
    next();
    } catch (err) {
        return res.status(401).json({ message: "Invalid token" });
    }
}


