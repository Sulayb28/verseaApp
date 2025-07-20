import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { text, voice } = await req.json()

    if (!text) {
      throw new Error('Text is required')
    }

    console.log('Generating speech for text:', text.substring(0, 50) + '...')

    const azureKey = Deno.env.get('AZURE_SPEECH_KEY')
    const azureRegion = Deno.env.get('AZURE_SPEECH_REGION')

    if (!azureKey || !azureRegion) {
      throw new Error('Azure Speech Services configuration missing')
    }

    // Map voice names to Azure voices (default to a clear English voice)
    const voiceMap: Record<string, string> = {
      'alloy': 'en-US-JennyNeural',
      'echo': 'he-IL-AvriNeural',  // Hebrew male voice for Torah
      'fable': 'ar-SA-ZariyahNeural', // Arabic female voice for Quran
      'onyx': 'en-US-DavisNeural',
      'nova': 'en-US-JaneNeural',
      'shimmer': 'en-US-SaraNeural',
      'hebrew': 'he-IL-HilaNeural', // Hebrew female voice
      'arabic': 'ar-SA-HamedNeural'  // Arabic male voice
    }

    const azureVoice = voiceMap[voice || 'alloy'] || 'en-US-JennyNeural'

    // Determine language from voice selection
    let xmlLang = 'en-US'
    if (azureVoice.startsWith('he-')) xmlLang = 'he-IL'
    else if (azureVoice.startsWith('ar-')) xmlLang = 'ar-SA'

    // Create SSML for Azure Speech Services
    const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${xmlLang}">
      <voice name="${azureVoice}">${text}</voice>
    </speak>`

    // Generate speech using Azure Speech Services
    const endpoint = `https://${azureRegion}.tts.speech.microsoft.com/cognitiveservices/v1`
    console.log('Azure endpoint URL:', endpoint)
    
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': azureKey,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-16khz-128kbitrate-mono-mp3',
        'User-Agent': 'Lovable-Scripture-App'
      },
      body: ssml
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Azure Speech Services error:', errorText)
      throw new Error(`Azure Speech Services failed: ${response.status} ${errorText}`)
    }

    // Convert audio buffer to base64
    const arrayBuffer = await response.arrayBuffer()
    const base64Audio = btoa(
      String.fromCharCode(...new Uint8Array(arrayBuffer))
    )

    console.log('Speech generation successful')

    return new Response(
      JSON.stringify({ audioContent: base64Audio }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  } catch (error) {
    console.error('Error in text-to-speech function:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})