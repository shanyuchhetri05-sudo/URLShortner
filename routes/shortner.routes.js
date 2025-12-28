import { getHomePage } from "../controllers/shortner.controller.js";
import { Router } from "express";

const router = Router();

router
    .route("/")
    .get(getHomePage);

export const homeroutes = router