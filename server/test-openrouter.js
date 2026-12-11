import OpenAI from 'openai';
import 'dotenv/config';

const client = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    'HTTP-Referer': 'http://localhost:5173',
    'X-Title': 'RitePrompt',
  },
});

async function testOpenRouter() {
  try {
    console.log('Testing OpenRouter connection...');

    const response = await client.chat.completions.create({
      model: 'qwen/qwen4-35b-a3b',
      messages: [
        {
          role: 'system',
          content:
            'You are a prompt improvement assistant. Preserve the user’s original intent. Return exactly 3 distinct, complete, clear, and beginner-friendly prompts. Avoid unrelated features.',
        },
        {
          role: 'user',
          content:
            'I want to build CampusFix, a web app where college students report campus problems like broken fans, damaged benches, water leaks, and Wi-Fi issues. Students submit a problem with its location and photo, then track its status. Campus staff have a dashboard to manage reports and update their status. Improve this idea into exactly 3 distinct development prompts without adding unrelated features.',
        },
      ],
      temperature: 0.7,
    });

    console.log('\nOpenRouter response:\n');
    console.log(response.choices[0].message.content);
  } catch (error) {
    console.error('\nOpenRouter test failed:');
    console.error(error.message);
  }
}

testOpenRouter();