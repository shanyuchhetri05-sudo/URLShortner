import express, { Router } from "express";
import * as authControllers from "../controllers/auth.controller.js";
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const router = Router();

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// app.set('view engine', 'ejs');
// app.set('views',path.resolve("./views"));



// // Serve CSS & static files
// router.use(express.static(path.resolve("./public")));



// const PORT = 3000;

router
    .route("/register")
    .get(authControllers.getRegisterpage)
    .post(authControllers.postRegisterpage);

router
    .route("/login")
    .get(authControllers.getLoginpage)
    .post(authControllers.postLoginpage)

router
    .route("/forgot-password")
    .get(authControllers.getForgotPasswordPage)
    .post(authControllers.postForgotPasswordPage)
   
router
    .route("/reset-password")
    .get(authControllers.getResetPasswordPage)
    .post(authControllers.postResetPassword)

router
    .route("/postVerification")
    .post(authControllers.postVerification)

export const authRouter = router






