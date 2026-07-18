import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { search, getSearchSuggestions, getTrendingSearches } from "../controllers/search.controller.js";

const router = Router();
router.use(protect);

router.get("/", search);
router.get("/suggestions", getSearchSuggestions);
router.get("/trending", getTrendingSearches);

export default router;
