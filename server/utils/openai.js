import "dotenv/config";
import OpenAI from "openai";

const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  throw new Error(
    "Missing OPENAI_API_KEY environment variable. Add it to your environment or create a server/.env file with OPENAI_API_KEY=your_key"
  );
}

const openai = new OpenAI({
  apiKey,
});

export default openai;
