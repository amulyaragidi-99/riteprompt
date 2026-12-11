
import dotenv from 'dotenv'

dotenv.config()

async function main() {
  try {
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': process.env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: 'Reply with: RitePrompt REST test successful!',
                },
              ],
            },
          ],
        }),
      }
    )

    const data = await response.json()

    console.log('HTTP STATUS:', response.status)
    console.log(JSON.stringify(data, null, 2))

  } catch (error) {
    console.error('REST TEST FAILED:', error)
  }
}

main()
