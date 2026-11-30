import express from "express";
import { saveStorySession, getStorySession, clearStorySession, saveCompletedStory, getCompletedStories, deleteCompletedStory, getStoryById, generateStory } from "../controllers/storyControllers.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/generate", protect, generateStory);
router.get("/session", protect, getStorySession);
router.post("/session", protect, saveStorySession);
router.delete("/session", protect, clearStorySession);
router.post("/completed", protect, saveCompletedStory);
router.get("/completed", protect, getCompletedStories);
router.delete("/completed/:id", protect, deleteCompletedStory);
router.get("/:id", protect, getStoryById);
export default router;