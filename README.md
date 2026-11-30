# The Clean Divorce — FAQ Assistant Prototype V2

The Clean Divorce FAQ Assistant Prototype V2 is a local web application that helps users find answers from the approved FAQ content. It includes an FAQ assistant interface, a knowledge-base view, testing tools, matching details for development, and glossary explanations.

## Project files

- `index.html` — browser page and application entry point.
- `src/` — React interface, application views, components, styles, and data.
- `src/App.jsx` — main application and view navigation.
- `src/components/AssistantView.jsx` — chatbot conversation interface.
- `src/components/KnowledgeBaseView.jsx` — FAQ/knowledge-base view.
- `src/components/TestSuiteView.jsx` — testing interface and test prompts.
- `src/components/ThresholdsView.jsx` — matching threshold configuration view.
- `src/components/MatchInspector.jsx` — matching details for testing and debugging.
- `src/components/GlossaryAnswerText.jsx` — glossary definitions displayed with FAQ answers.
- `src/data/faqs.js` — FAQ content used by the application.
- `src/data/testPrompts.js` — test questions and expected outcomes.
- `server/` — server-side matching and related application logic.
- `server.js` — Express server and API endpoints.
- `vite.config.js` — Vite configuration.
- `.env.example` — example environment-variable configuration.

## Requirements

- Node.js (Node.js 22 is recommended for the included dependencies)
- Visual Studio Code
- Internet connection for the application’s online services
- A Gemini API key for semantic question matching

## Run in Visual Studio Code

1. Extract the project ZIP.
2. Open Visual Studio Code.
3. Select **File → Open Folder** and open the `The-Clean-Divorce-AI-Copilot-JavaScript` folder.
4. Open **Terminal → New Terminal**.
5. Install the dependencies:

   ```powershell
   npm install
   ```

## Configure the API key

1. In the project root, make a copy of `.env.example`.
2. Rename the copy to `.env` (not `.env.txt`).
3. Open `.env` and enter your Gemini API key:

   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   ```

Keep `.env` private. It is excluded from Git through `.gitignore`. Never commit or share your API key.

## Run the chatbot locally

From the project folder, run:

```powershell
npm run dev
```

Open **http://localhost:3000** in your browser. Keep the terminal running while using the application. Press **Ctrl + C** in the terminal to stop it.

## Create a production build

Run:

```powershell
npm run build
```

Vite creates the production frontend in the `dist` folder.

## Main features

- Chat interface for submitting questions and viewing responses.
- Responses retrieved from the approved FAQ content.
- Safety handling and predefined safety response.
- Greeting and help responses.
- Spelling correction support.
- Out-of-scope and FAQ-not-found responses.
- Glossary definitions for selected terms in FAQ answers.
- Knowledge-base view for FAQ content.
- Test suite for checking chatbot matching behavior.
- Matching details and debugging information for development and testing.
- Threshold configuration view.
- Responsive interface for different screen sizes.

## Response order

The chatbot follows a general sequence when processing a question:

1. **Safety check:** Recognized safety concerns are handled before normal FAQ matching.
2. **Help request:** Help commands display a predefined help response.
3. **Greeting:** Simple greetings receive a predefined response.
4. **FAQ data check:** The application checks that FAQ content is available.
5. **Spelling correction:** The question may be corrected before matching.
6. **Local command recheck:** The corrected question is checked again for safety, help, and greeting commands.
7. **Question matching:** The application compares the question with the approved FAQ questions and identifies relevant candidates.
8. **Scope check:** Questions that are not sufficiently related to the supported FAQ topic receive an out-of-scope response.
9. **Candidate ranking:** Relevant FAQ candidates are evaluated and ranked.
10. **Threshold check:** The best candidate must meet the configured matching requirements.
11. **FAQ not found:** If a candidate does not meet the requirements, the chatbot displays a fallback response instead of guessing.
12. **Technical error:** If a required component fails, the application displays an unavailable/error response. Local help, greeting, and safety responses may remain available.

## Glossary definitions

The chatbot includes definitions for selected terms within displayed FAQ answers.

- Selected terms are visually marked.
- Hovering over a marked term displays its definition.
- Keyboard focus can be used to access definitions where supported.
- Definitions are written in simple language.
- Glossary definitions are maintained in the application source code.

The glossary supplements the FAQ answers and does not replace or rewrite the approved FAQ content.

## Testing

Use the built-in test suite to test questions and review the matching results.

Recommended testing includes:

- Questions using the original FAQ wording.
- Paraphrased questions.
- Short or casual questions.
- Questions with spelling mistakes.
- Similar-but-different questions.
- Unrelated questions.
- Help and greeting commands.
- Safety-related wording.

Review correct and incorrect matches before changing matching settings. The application’s thresholds and matching behavior are prototype settings and require testing.

## Important limitations

- Safety handling is limited and may miss wording it does not recognize or flag some harmless questions. It is not a complete safety assessment.
- Scope detection is a prototype feature and may not recognize every relevant or unrelated question.
- The chatbot retrieves answers from approved FAQ content and does not provide personalized legal advice.
- Glossary definitions are available for selected terms only.
- Matching thresholds and behavior are prototype settings and have not been validated for production use.
- Online services, spelling support, and matching functionality may require an internet connection.
- The application should be tested on the computer where it will be used before public deployment.

## Overall workflow

**User question → Safety check → Local commands → Spelling correction → FAQ matching → Candidate ranking → Threshold checks → Approved FAQ answer or fallback response**

The purpose of the prototype is to help users find relevant information from the approved FAQ content while avoiding generated or personalized legal responses.
