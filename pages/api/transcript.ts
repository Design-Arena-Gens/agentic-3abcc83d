import type { NextApiRequest, NextApiResponse } from 'next'
import { YoutubeTranscript } from 'youtube-transcript'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { url } = req.body

  if (!url) {
    return res.status(400).json({ error: 'URL is required' })
  }

  try {
    const transcript = await YoutubeTranscript.fetchTranscript(url)

    if (!transcript || transcript.length === 0) {
      return res.status(404).json({ error: 'No transcript found for this video' })
    }

    const narrative = transcript
      .map(entry => entry.text)
      .join(' ')
      .replace(/\s+/g, ' ')
      .replace(/\[.*?\]/g, '')
      .trim()

    const sentences = narrative.match(/[^.!?]+[.!?]+/g) || [narrative]
    const formattedNarrative = sentences
      .map(sentence => sentence.trim())
      .join(' ')
      .replace(/\s+([.,!?])/g, '$1')

    const paragraphs = []
    let currentParagraph = []

    for (let i = 0; i < sentences.length; i++) {
      currentParagraph.push(sentences[i])
      if (currentParagraph.length >= 5 || i === sentences.length - 1) {
        paragraphs.push(currentParagraph.join(' ').trim())
        currentParagraph = []
      }
    }

    const finalNarrative = paragraphs.join('\n\n')

    return res.status(200).json({ narrative: finalNarrative })
  } catch (error: any) {
    console.error('Error fetching transcript:', error)
    return res.status(500).json({
      error: error.message || 'Failed to fetch transcript. Make sure the video has captions available.'
    })
  }
}
