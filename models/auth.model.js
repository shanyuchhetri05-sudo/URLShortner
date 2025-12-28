/**
 * The above functions are used for user authentication and management in a JavaScript application,
 * including hashing passwords, creating users, retrieving users by username or email, comparing
 * passwords, and generating JWT tokens.
 * @param username - The `username` parameter is a unique identifier for a user in the system. It is
 * used to distinguish one user from another and is typically displayed to identify the user within the
 * application.
 * @param email - The code you provided includes functions for user authentication and token
 * generation. The parameters used in these functions are:
 * @returns The code snippet provided contains several functions related to user authentication and
 * authorization. Here is a summary of what each function returns:
 */
import { client } from "../config/db.js";
import argon from "argon2";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function getUser(username,email){

  const sql = `
  SELECT * FROM 
    Users
      WHERE 
      username=$1 OR email=$2
  `
  const {rowCount} = await client.query(sql,[username,email]);

  return Boolean(rowCount);
}


export async function hashPassword(password){

  return await argon.hash(password);
}

export async function createUser({username,email,password})
{
  const sql = `INSERT INTO Users (username,email,password_hash) 
  VALUES($1,$2,$3) 
  RETURNING username,email,id; 
  `
  const result = await client.query(sql,[username,email,password]);

  return result.rows;
}

export async function getUserByEmail(email){

  const sql = `
  SELECT * FROM 
    Users
      WHERE 
       email=$1 OR username=$1 
  `
  const {rows} = await client.query(sql,[email]);
  

  return rows;
}

export async function comparePassword(password,hashedPassword)
{
  return await argon.verify(hashedPassword,password)
}

export async function generateToken({id,username,email})
{
  return jwt.sign({id,username,email},process.env.JWT_Secret,{expiresIn:"7d"})
}

export function generateResetCode() {
  return crypto.randomInt(100000, 1000000); // 6 digits
}

export async function updateResetCode(resetCode,id){

  const sql = `
  UPDATE users
  SET
    reset_token = $1,
    expire_time = NOW() + INTERVAL '30 minutes'
  WHERE email = $2 OR username = $2
  RETURNING reset_token, expire_time;
`;

const { rows } = await client.query(sql, [resetCode, id]);


  

}

export async function sendMail(id,resetCode){
  const [rows]=await getUserByEmail(id);
  const email = rows.email

  await transporter.sendMail({
  from: `"My App" <${process.env.EMAIL_USER}>`,
  to: email,
  subject: "Your verification code",
  html: `
    <h2>Email Verification</h2>
    <p>Your verification code is:</p>
    <h1>${resetCode}</h1>
    <p>This code expires in 30 minutes.</p>
  `,
});

  
}

export async function updatePassword(hashedPassword,id){
  const sql = `
  UPDATE Users
  SET password_hash =$1
  WHERE username=$2 OR email=$2`

  const result= await client.query(sql,[hashedPassword,id])

  return result.rowCount;
}

