# IdeaToBuild 🚀

**Turn your shower thought into an AI-ready project brief in minutes.**

![IdeaToBuild Demo](./public/demo.png)

**IdeaToBuild** is an intelligent scoping tool for developers and founders. It stops the cycle of "overambitious ideas that never ship" by using AI to refine your concept and breakdown a realistic build plan based on your *actual* time constraints.

## ✨ Key Features

- 🧠 **AI Idea Refinement**: Powered by **Google Gemini 2.5 Flash**, it expands a one-sentence idea into a full product brief (Problem, Solution, Core Value, Target Audience).
- ⏱️ **Constraint-Based Scoping**: Input your available time (e.g., "Wait, I only have 1 weekend" vs "I have 1 month"). The AI adjusts the feature set volume to fit your schedule.
- 🗺️ **Interactive Roadmap**: A data-driven, step-by-step accordion roadmap that breaks the project into Phases, Weeks, and Days.
- ⚡ **Smart Caching**: Generated plans are cached in `localStorage`. Switching between constraints or refreshing the page is instant and saves API costs.
- 🤖 **IDE-Ready Prompts**: Generates a context-rich prompt specifically designed for **Cursor** (Claude 3.5 Sonnet) or **Windsurf**. Copy-paste it to start coding with the right folder structure and tech stack immediately.

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Language**: TypeScript
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) + [Shadcn UI](https://ui.shadcn.com/)
- **AI Integration**: [Vercel AI SDK](https://sdk.vercel.ai/docs)
- **LLM Provider**: Google Generative AI (Gemini 2.5 Flash)
- **Validation**: [Zod](https://zod.dev/) (for structured AI outputs)
- **Icons**: Lucide React

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A Google Cloud API Key with access to Generative AI (Gemini)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/ideatobuild.git
   cd ideatobuild
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment:**
   Create a `.env.local` file in the root directory:
   ```bash
   cp .env.local.example .env.local
   ```
   Add your API key:
   ```env
   GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
   LLM_PROVIDER=google
   LLM_MODEL=gemini-2.5-flash
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5.Open [http://localhost:3000](http://localhost:3000) with your browser.

## 📂 Project Structure

- `/app`: Next.js App Router pages (`page.tsx`, `plan/page.tsx`)
- `/components`: React UI components (leveraging Shadcn)
- `/lib`: Utilities and AI client configuration (`llm.ts`)
- `/api`: Server-side API routes for interacting with Gemini (`api/refine`, `api/plan`)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.
