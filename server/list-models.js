
import dotenv from 'dotenv'

dotenv.config()

async function main() {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`
    )

    const data = await response.json()

    if (!response.ok) {
      console.log('Error:', data)
      return
    }

    console.log('\nAvailable Gemini models:\n')

    for (const model of data.models || []) {
      console.log('Model:', model.name)
      console.log('Display name:', model.displayName)
      console.log(
        'Supported methods:',
        model.supportedGenerationMethods
      )
      console.log('-----------------------------')
    }
  } catch (error) {
    console.error('Error:', error)
  }
}

main()
