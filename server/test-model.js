
import dotenv from 'dotenv'
import { GoogleGenAI } from '@google/genai'

dotenv.config()

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
})

async function main() {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: 'Reply with: RitePrompt model test successful!',
    })

    console.log('SUCCESS!')
    console.log(response.text)

  } catch (error) {
    console.error('MODEL TEST FAILED:')
    console.error(error)
  }
}

main()
