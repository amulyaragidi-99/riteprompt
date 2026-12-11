
import dotenv from 'dotenv'
import { GoogleGenAI } from '@google/genai'

dotenv.config()

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
})

async function main() {
  try {
    console.log('Testing Gemini 3.8 Flash with Interactions API...')

    const interaction = await ai.interactions.create({
      model: 'models/gemini-3.8-flash',
      input: 'Reply with: RitePrompt Interactions API is working!',
    })

    console.log('\nSUCCESS! Gemini responded:')
    console.dir(interaction, { depth: null })

  } catch (error) {
    console.error('\nINTERACTIONS API TEST FAILED:')
    console.error(error)
  }
}

main()
