import express from "express";
import path from 'path';
import { fileURLToPath } from 'url';
import { authRouter } from "./routes/auth.routes.js";
import cookieParser from "cookie-parser";
import {authMiddleware} from "./middlewares/auth.middleware.js"
import { homeroutes } from "./routes/shortner.routes.js";


const app = express();
const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.set('view engine', 'ejs');
app.set('views',path.resolve("./views"));

// Serve CSS & static files
app.use(cookieParser());
app.use(express.static(path.resolve("./public")));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(authRouter);
app.use(authMiddleware);
app.use(homeroutes)



app.listen(PORT, () => {
    console.log(`${PORT} is running...`);
});