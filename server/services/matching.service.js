import openai from '../utils/openai.js';

export async function generateEmbedding(text) {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text,
  });
  return response.data[0].embedding;
}

export function cosineSimilarity(vecA, vecB) {
  const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
  const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
  return dotProduct / (magnitudeA * magnitudeB);
}

export async function generateTimelinePlan(aRollData, bRollsData) {
  const { fullText, segments, duration } = aRollData;

  const bRollDescriptions = bRollsData.map((broll) => ({
    id: broll.id,
    metadata: broll.metadata,
    url: broll.url,
  }));

  const prompt = `You are an expert video editor. Given an A-roll transcript and B-roll clip descriptions, determine the optimal placement of B-roll clips.

A-Roll Transcript (${duration.toFixed(2)}s total):
${segments
  .map((seg, idx) => `[${seg.start.toFixed(2)}s - ${seg.end.toFixed(2)}s] ${seg.text}`)
  .join('\n')}

Available B-Roll Clips:
${bRollDescriptions.map((b) => `- ${b.id}: ${b.metadata}`).join('\n')}

Rules:
1. Insert 3-6 B-roll clips total
2. Each insertion should be 2-4 seconds long
3. Don't insert during the first or last 2 seconds of speech
4. Choose moments where visual context adds value
5. Ensure B-roll semantically matches what's being said
6. Space out insertions (minimum 3 seconds between insertions)
7. Avoid interrupting key statements

Return a JSON array of insertions with this exact structure:
{
  "insertions": [
    {
      "start_sec": 12.5,
      "duration_sec": 2.5,
      "broll_id": "broll_1",
      "confidence": 0.85,
      "reason": "Brief explanation of why this B-roll matches this moment"
    }
  ]
}

Be strategic and selective. Only insert where it truly enhances the narrative.`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content:
          'You are a professional video editor who creates strategic B-roll insertion plans. Always respond with valid JSON only.',
      },
      { role: 'user', content: prompt },
    ],
    temperature: 0.7,
    response_format: { type: 'json_object' },
  });

  const result = JSON.parse(completion.choices[0].message.content);

  const validatedInsertions = result.insertions.filter((insertion) => {
    return (
      insertion.start_sec >= 2 &&
      insertion.start_sec + insertion.duration_sec <= duration - 2 &&
      insertion.duration_sec >= 1.5 &&
      insertion.duration_sec <= 5
    );
  });

  validatedInsertions.sort((a, b) => a.start_sec - b.start_sec);

  const finalInsertions = [];
  for (const insertion of validatedInsertions) {
    const hasOverlap = finalInsertions.some((existing) => {
      const existingEnd = existing.start_sec + existing.duration_sec;
      const insertionEnd = insertion.start_sec + insertion.duration_sec;
      return !(insertion.start_sec >= existingEnd + 3 || insertionEnd <= existing.start_sec - 3);
    });

    if (!hasOverlap) {
      finalInsertions.push(insertion);
    }

    if (finalInsertions.length >= 6) break;
  }

  return {
    aRollDuration: duration,
    transcript: segments,
    insertions: finalInsertions,
    totalInsertions: finalInsertions.length,
  };
}
