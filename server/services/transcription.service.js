import openai from "../utils/openai.js";
import fs from "fs";
import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "@ffmpeg-installer/ffmpeg";

ffmpeg.setFfmpegPath(ffmpegPath.path);

export async function extractAudio(videoPath, audioPath) {
  return new Promise((resolve, reject) => {
    ffmpeg(videoPath)
      .output(audioPath)
      .audioCodec("libmp3lame")
      .audioBitrate("128k")
      .on("end", () => resolve(audioPath))
      .on("error", reject)
      .run();
  });
}

export async function transcribeVideo(videoPath) {
  const audioPath = videoPath.replace(".mp4", ".mp3");

  try {
    await extractAudio(videoPath, audioPath);

    let audioStream = fs.createReadStream(audioPath);

    audioStream.on("error", (err) => {
      console.error(
        "Audio stream error:",
        err && err.message ? err.message : err
      );
    });

    let fileSize = 0;
    try {
      const stat = fs.statSync(audioPath);
      fileSize = stat.size;
    } catch (e) {
      // ignore
    }

    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

    const maxAttempts = 3;
    let lastError = null;
    let transcription = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        console.log(
          `Calling OpenAI transcription (attempt ${attempt}) - audio size: ${fileSize} bytes`
        );

        transcription = await openai.audio.transcriptions.create({
          file: audioStream,
          model: "whisper-1",
          response_format: "verbose_json",
          timestamp_granularity: ["segment"],
        });
        break;
      } catch (err) {
        lastError = err;

        const causeCode =
          err?.cause?.code || err?.cause?.errno || err?.code || err?.name;
        console.error(
          `Transcription attempt ${attempt} failed:`,
          causeCode || err.message || err
        );

        // If it's the last attempt, rethrow below
        if (
          attempt < maxAttempts &&
          (causeCode === "ECONNRESET" ||
            String(causeCode).includes("FetchError") ||
            String(causeCode).includes("ETIMEDOUT") ||
            String(causeCode).includes("ENOTFOUND"))
        ) {
          const backoff = 1000 * attempt;
          console.log(
            `Transient error detected, retrying after ${backoff}ms...`
          );

          await sleep(backoff);
          try {
            audioStream.destroy?.();
          } catch (closeErr) {
            // ignore
          }

          audioStream = fs.createReadStream(audioPath);
          audioStream.on("error", (err) => {
            console.error(
              "Audio stream error:",
              err && err.message ? err.message : err
            );
          });
          continue;
        }

        break;
      }
    }

    if (!transcription && lastError) {
      throw lastError;
    }

    try {
      try {
        audioStream.destroy?.();
      } catch (e) {}
      fs.unlinkSync(audioPath);
    } catch (e) {}

    const segments = transcription.segments || [];
    const formattedSegments = segments.map((segment) => ({
      start: segment.start,
      end: segment.end,
      text: segment.text.trim(),
    }));

    return {
      fullText: transcription.text,
      duration: segments.length > 0 ? segments[segments.length - 1].end : 0,
      segments: formattedSegments,
    };
  } catch (error) {
    try {
      audioStream?.destroy?.();
    } catch (e) {
      // ignore
    }
    if (fs.existsSync(audioPath)) {
      try {
        fs.unlinkSync(audioPath);
      } catch (e) {
        // ignore
      }
    }
    throw error;
  }
}

export async function getVideoDuration(videoPath) {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(videoPath, (err, metadata) => {
      if (err) reject(err);
      else resolve(metadata.format.duration);
    });
  });
}
