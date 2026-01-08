## Features

- **Automated Transcription**: Extracts timestamped transcripts from A-roll videos using OpenAI Whisper
- **Semantic Matching**: Uses GPT-4 to intelligently match B-roll clips to relevant moments in the A-roll
- **Timeline Generation**: Creates a structured JSON timeline plan with insertion points and reasoning
- **Interactive UI**: React-based interface to visualize transcripts and B-roll insertion plans
- **Smart Placement**: Avoids interrupting critical moments and spaces out B-roll insertions appropriately

## Tech Stack

### Backend

- Node.js with Express
- OpenAI API (Whisper for transcription, GPT-4 for matching)
- FFmpeg for video/audio processing
- Axios for HTTP requests

### Frontend

- React with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Lucide React for icons

## Project Structure

```
.
├── server/                    # Backend Node.js application
│   ├── server.js             # Express server entry point
│   ├── routes/               # API route handlers
│   │   └── video.routes.js
│   ├── services/             # Business logic
│   │   ├── transcription.service.js
│   │   ├── matching.service.js
│   │   └── video.service.js
│   └── utils/                # Utility functions
│       └── openai.js
├── src/                      # Frontend React application
│   ├── components/           # React components
│   │   ├── VideoInput.tsx
│   │   ├── TranscriptDisplay.tsx
│   │   └── TimelineDisplay.tsx
│   ├── services/             # API client
│   │   └── api.ts
│   ├── types/                # TypeScript type definitions
│   │   └── video.ts
│   └── App.tsx               # Main application component
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- OpenAI API key
- FFmpeg installed on your system

### Backend Setup

1. Navigate to the server directory:

```bash
cd server
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the server directory:

```bash
cp .env.example .env
```

4. Add your OpenAI API key to the `.env` file:

```
PORT=3001
OPENAI_API_KEY=your_openai_api_key_here
```

5. Start the backend server:

```bash
npm start
```

The backend will run on `http://localhost:3001`

### Frontend Setup

1. Navigate to the project root directory:

```bash
cd ..
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the project root:

```bash
cp .env.example .env
```

4. Configure the API URL in the `.env` file:

```
VITE_API_URL=http://localhost:3001
```

5. Start the frontend development server:

```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Usage

1. Open the application in your browser at `http://localhost:5173`

2. Click the "Load Sample Video Data" button to load the provided food quality awareness video data

3. Click "Generate Timeline Plan" to analyze the A-roll video and generate B-roll insertion recommendations

4. View the results:
   - **Transcript**: Timestamped segments of what was said in the A-roll
   - **B-Roll Timeline**: Visual timeline showing where each B-roll clip will be inserted
   - **Insertion Details**: Each insertion includes:
     - Start time and duration
     - B-roll clip ID and description
     - Confidence score
     - Reasoning for the placement

## API Endpoints

### POST `/api/video/analyze`

Analyzes an A-roll video and generates a timeline plan for B-roll insertions.

**Request Body:**

```json
{
  "aRoll": {
    "url": "https://example.com/video.mp4",
    "metadata": "Description of the A-roll video"
  },
  "bRolls": [
    {
      "id": "broll_1",
      "url": "https://example.com/broll1.mp4",
      "metadata": "Description of B-roll clip"
    }
  ]
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "aRoll": {
      "url": "...",
      "metadata": "...",
      "duration": 45.2,
      "transcript": "Full transcript text..."
    },
    "timeline": {
      "aRollDuration": 45.2,
      "transcript": [
        {
          "start": 0.5,
          "end": 3.2,
          "text": "Segment text"
        }
      ],
      "insertions": [
        {
          "start_sec": 12.5,
          "duration_sec": 2.5,
          "broll_id": "broll_1",
          "confidence": 0.85,
          "reason": "Explanation for this insertion"
        }
      ],
      "totalInsertions": 5
    }
  }
}
```

## How It Works

### 1. A-Roll Analysis

- Downloads the A-roll video from the provided URL
- Extracts audio using FFmpeg
- Transcribes audio using OpenAI Whisper API with timestamp granularity
- Segments the transcript with precise timing information

### 2. B-Roll Matching

- Analyzes the A-roll transcript and B-roll clip descriptions
- Uses GPT-4 to determine optimal insertion points based on:
  - Semantic relevance to what's being said
  - Natural pauses and sentence boundaries
  - Avoiding the first and last 2 seconds
  - Maintaining minimum spacing between insertions (3+ seconds)
  - Strategic placement to enhance the narrative

### 3. Timeline Generation

- Creates a structured JSON plan with:
  - Exact timestamps for each insertion
  - Duration of each B-roll overlay
  - Confidence scores
  - Reasoning for each placement decision
- Validates and filters insertions to ensure no overlaps

## System Design Decisions

### Why Node.js Backend?

While the assignment suggested Python, Node.js was chosen for:

- Better integration with the JavaScript/TypeScript ecosystem
- Excellent FFmpeg bindings via fluent-ffmpeg
- Strong async/await support for handling multiple API calls
- Consistent TypeScript usage across frontend and backend

### Semantic Matching Approach

The system uses GPT-4 for semantic matching instead of pure embedding similarity because:

- GPT-4 understands context and narrative flow
- It can reason about visual-audio synchronization
- It provides human-readable explanations for each decision
- It can apply complex rules (spacing, timing, avoiding interruptions)

### Architecture Benefits

- **Separation of Concerns**: Services are modular and focused
- **Scalability**: Easy to add video rendering or database persistence
- **Maintainability**: Clear structure with TypeScript type safety
- **User Experience**: Real-time feedback with loading states

## Future Enhancements

- Video rendering using FFmpeg to generate the final output
- Database persistence for analysis results and user sessions
- Support for custom video uploads
- Advanced timeline editing interface
- Batch processing for multiple videos
- Export timeline plans in various formats

## License

MIT
