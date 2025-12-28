/**
 * The code includes functions for user registration and login logic, including hashing passwords,
 * creating users, checking user existence, comparing passwords, generating tokens, and setting
 * cookies.
 * @param req - The `req` parameter in your code represents the request object, which contains
 * information about the HTTP request that triggered your function. This object includes details such
 * as the request headers, parameters, body, URL, and more. You can access specific data from the
 * request object using properties like `req.body`,
 * @param res - The `res` parameter in your code refers to the response object in Express.js. It is
 * used to send a response back to the client making the request. In your code, `res` is used to render
 * views, redirect to different routes, set cookies, and send responses back to the client
 */
import { Result } from "pg";
import { getUser,
        hashPassword,
        createUser,
        getUserByEmail,
        generateToken,
        comparePassword,
        generateResetCode,
        updateResetCode,
        sendMail,
        updatePassword

 } from "../models/auth.model.js";
import { log } from "console";
import { verify } from "crypto";

//SINGUP LOGIC
export const getRegisterpage = async (req,res)=>{
    res.render("../views/auth/register")
}

export const postRegisterpage = async (req,res)=>{
    const {username,email,password} = req.body;

    const userExists = await getUser(username,email);

    console.log("User Exists:",userExists);

    if(userExists) return res.redirect("/login");

    const hashedPassword = await hashPassword(password);

    const user = await createUser({username,email,password:hashedPassword});

    console.log("user:",user);

    res.redirect("/login");
  
}

// LOGIN LOGIC
export const getLoginpage = async (req,res)=>{
    res.render("../views/auth/login")
}

export const postLoginpage = async (req,res)=>{
    
    const {email,password} = req.body;

    const [user] = await getUserByEmail(email);
    console.log("user:",user);
    

    if(!user) return res.redirect("/login")

    const isPasswordValid = await comparePassword(password,user.password_hash)
    console.log("isPasswordValid:",isPasswordValid);

    if(!isPasswordValid) return res.redirect("/login")

    const token=await generateToken({
        id:user.id,
        username:user.username,
        email:user.email
    })
    console.log("token:",token);

    res.cookie("access_token",token)
    res.redirect("/")
        
    
}

//Forgot Password
export const getForgotPasswordPage = async(req,res)=>{
    res.render("../views/ForgetPassword/index.ejs")
}

export const postForgotPasswordPage = async(req,res)=>{
    const {id} = req.body
    
    const result=await getUserByEmail(id)
    
    const userExists = Boolean(result.length)

    
    if(!userExists) 
    {    
        return res.status(200).json({
        success: false,
        });
    }
    
    res.status(200).json({success: true});

    const resetCode = generateResetCode();
    console.log("resetCode:", resetCode);
    
    updateResetCode(resetCode,id);

    sendMail(id,resetCode);
    
}



export const getResetPasswordPage = async(req,res)=>{
    res.render("../views/resetPassword/index.ejs")
}

export const postVerification = async(req,res)=>{
    const {code,id} =req.body
    
   const [rows] = await getUserByEmail(id);

   const now = new Date();
   const resetCode = rows.reset_token;
   const targetDate = rows.expire_time;
   const expireTime = new Date(targetDate);

   if(resetCode === code && expireTime>=now){
    return res.status(200).json({success:true})
   }
    
   res.status(200).json({success:false});
}

export const postResetPassword = async(req,res)=>{
    const {password,id} = req.body;
    console.log("body123:",req.body);
    
    const hashedPassword = await hashPassword(password)
    const isValid = await updatePassword(hashedPassword,id)
    console.log("isvalid:",isValid);
    
    if(isValid)
          
      return  res.status(200).json({success:true})

    res.status(200).json({success:false})

}