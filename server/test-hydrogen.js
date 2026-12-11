
import dotenv from 'dotenv'
import { GoogleGenAI } from '@google/genai'

dotenv.config()

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
})

async function main() {
  try {
    const interaction = await ai.interactions.create({
      model: 'models/gemini-4-hydrogen',
      input: 'Reply with: Gemini 4 Hydrogen is working!',
    })

    console.log('Gemini response:')
    console.dir(interaction, { depth: null })

  } catch (error) {
    console.error('Hydrogen test failed:', error)
  }
}

main()
