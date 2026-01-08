import express from "express";
import path from "path";
import {
  downloadVideo,
  ensureTempDir,
  cleanupFile,
} from "../services/video.service.js";
import {
  transcribeVideo,
  getVideoDuration,
  extractAudio,
} from "../services/transcription.service.js";
import { generateTimelinePlan } from "../services/matching.service.js";

const router = express.Router();

router.post("/analyze", async (req, res) => {
  let aRollPath = null;

  try {
    const { aRoll, bRolls } = req.body;

    if (!aRoll || !aRoll.url) {
      return res.status(400).json({ error: "A-roll video URL is required" });
    }

    if (!bRolls || !Array.isArray(bRolls) || bRolls.length === 0) {
      return res.status(400).json({ error: "B-roll clips are required" });
    }

    const tempDir = ensureTempDir();

    console.log("Downloading A-roll video...");
    aRollPath = path.join(tempDir, `aroll_${Date.now()}.mp4`);
    await downloadVideo(aRoll.url, aRollPath);

    console.log("Transcribing A-roll video...");
    const transcriptionData = await transcribeVideo(aRollPath);

    console.log("Generating timeline plan...");
    const timelinePlan = await generateTimelinePlan(transcriptionData, bRolls);

    cleanupFile(aRollPath);

    res.json({
      success: true,
      data: {
        aRoll: {
          url: aRoll.url,
          metadata: aRoll.metadata,
          duration: transcriptionData.duration,
          transcript: transcriptionData.fullText,
        },
        timeline: timelinePlan,
      },
    });
  } catch (error) {
    console.error("Error in video analysis:", error);

    if (aRollPath) {
      cleanupFile(aRollPath);
    }

    res.status(500).json({
      error: "Failed to analyze video",
      message: error.message,
    });
  }
});

router.post("/extract-test", async (req, res) => {
  let videoPath = null;
  let audioPath = null;
  try {
    const { videoUrl } = req.body;

    if (!videoUrl) {
      return res.status(400).json({ error: "Video URL is required" });
    }

    const tempDir = ensureTempDir();
    videoPath = path.join(tempDir, `video_test_${Date.now()}.mp4`);
    audioPath = videoPath.replace(".mp4", ".mp3");

    console.log("Downloading video for extract-test...");
    await downloadVideo(videoUrl, videoPath);

    console.log("Extracting audio...");
    await extractAudio(videoPath, audioPath);

    res.download(audioPath, (err) => {
      cleanupFile(videoPath);
      cleanupFile(audioPath);
      if (err) console.error("Error sending audio file:", err);
    });
  } catch (error) {
    console.error("Error in extract-test:", error);
    if (videoPath) cleanupFile(videoPath);
    if (audioPath) cleanupFile(audioPath);
    res
      .status(500)
      .json({ error: "Failed to extract audio", message: error.message });
  }
});

router.post("/transcribe", async (req, res) => {
  let videoPath = null;

  try {
    const { videoUrl } = req.body;

    if (!videoUrl) {
      return res.status(400).json({ error: "Video URL is required" });
    }

    const tempDir = ensureTempDir();
    videoPath = path.join(tempDir, `video_${Date.now()}.mp4`);

    console.log("Downloading video...");
    await downloadVideo(videoUrl, videoPath);

    console.log("Transcribing video...");
    const transcriptionData = await transcribeVideo(videoPath);

    cleanupFile(videoPath);

    res.json({
      success: true,
      data: transcriptionData,
    });
  } catch (error) {
    console.error("Error in transcription:", error);

    if (videoPath) {
      cleanupFile(videoPath);
    }

    res.status(500).json({
      error: "Failed to transcribe video",
      message: error.message,
    });
  }
});

export default router;
