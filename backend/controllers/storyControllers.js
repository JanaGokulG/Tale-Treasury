import Story, { CompletedStory } from "../models/Story.js";
// Save or update the active story session
export const saveStorySession = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      genre, ageGroup, prompt, storyTitle,
      storySegments, currentText, choices,
      isFinalChapter, storyDone, wordCount, isGenerating
    } = req.body;

    // Upsert: one active story per user
    const story = await Story.findOneAndUpdate(
      { userId },
      {
        genre, ageGroup, prompt, storyTitle,
        storySegments, currentText, choices,
        isFinalChapter, storyDone, wordCount, isGenerating
      },
      { upsert: true, new: true }
    );

    res.json({ success: true, story });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to save story session" });
  }
};

// Get the active story session
export const getStorySession = async (req, res) => {
  try {
    const story = await Story.findOne({ userId: req.user.id });
    res.json({ story: story || null });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch story session" });
  }
};

// Clear the story session (new story / cancel)
export const clearStorySession = async (req, res) => {
  try {
    await Story.findOneAndDelete({ userId: req.user.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: "Failed to clear story session" });
  }
};
export const saveCompletedStory = async (req, res) => {
  try {
    const { genre, ageGroup, prompt, storyTitle, chapters, finalText, wordCount } = req.body;
    const saved = await CompletedStory.create({
      userId: req.user.id, genre, ageGroup, prompt, storyTitle, chapters, finalText, wordCount,
    });
    res.json({ success: true, story: saved });
  } catch (err) {
    res.status(500).json({ message: "Failed to save completed story" });
  }
};
export const getCompletedStories = async (req, res) => {
  try {
    const stories = await CompletedStory.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json({ stories });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch completed stories" });
  }
};

export const deleteCompletedStory = async (req, res) => {
  try {
    const deleted = await CompletedStory.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!deleted) return res.status(404).json({ message: "Story not found" });
    res.json({ success: true, message: "Story deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete completed story" });
  }
};

export const getStoryById = async (req, res) => {
  try {
    const story =
      (await CompletedStory.findOne({ _id: req.params.id, userId: req.user.id })) ||
      (await Story.findOne({ _id: req.params.id, userId: req.user.id }));
    if (!story) return res.status(404).json({ message: "Story not found" });
    res.json({ success: true, story });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch story" });
  }
};

// Stream story generation via Groq API
export const generateStory = async (req, res) => {
  try {
    const { messages } = req.body;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ message: "messages array is required" });
    }

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({ message: "GROQ_API_KEY is not configured on the server" });
    }

    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
        messages,
        stream: true,
      }),
    });

    if (!groqRes.ok || !groqRes.body) {
      const errText = await groqRes.text().catch(() => "Groq API error");
      return res.status(groqRes.status || 502).json({ message: errText });
    }

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const reader = groqRes.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(decoder.decode(value, { stream: true }));
    }

    res.end();
  } catch (err) {
    console.error("Groq generation error:", err);
    if (!res.headersSent) {
      res.status(500).json({ message: "Failed to generate story" });
    } else {
      res.end();
    }
  }
};