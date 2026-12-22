import { createClient } from 'npm:@supabase/supabase-js@2'

const MAX_FILE_BYTES = 5 * 1024 * 1024
const MAX_REQUEST_BYTES = MAX_FILE_BYTES + 128 * 1024

// Add the real website's origin in this Edge Function's secrets when deploying it.
const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...((Deno.env.get('LICENSE_ALLOWED_ORIGINS') || '').split(',')
    .map((value) => value.trim()).filter(Boolean)),
])

function cors(origin: string | null) {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-api-version',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  }
  if (origin && allowedOrigins.has(origin)) {
    headers['Access-Control-Allow-Origin'] = origin
  }
  return headers
}

function reply(origin: string | null, status: number, body: unknown) {
  return Response.json(body, {
    status,
    headers: { ...cors(origin), 'Cache-Control': 'no-store' },
  })
}

function readField(data: FormData, name: string) {
  const value = data.get(name)
  return typeof value === 'string' ? value.trim() : ''
}

async function imageType(file: File): Promise<'image/png' | 'image/jpeg' | null> {
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer())
  const png = [137, 80, 78, 71, 13, 10, 26, 10]
  if (bytes.length >= 8 && png.every((byte, i) => bytes[i] === byte)) return 'image/png'
  if (bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg'
  return null
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get('origin')
  if (origin && !allowedOrigins.has(origin)) {
    return reply(origin, 403, { error: 'This website is not allowed to submit documents.' })
  }
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: cors(origin) })
  }
  if (request.method !== 'POST') {
    return reply(origin, 405, { error: "Use POST to submit a driver's license." })
  }

  const contentType = request.headers.get('content-type') || ''
  const contentLength = Number(request.headers.get('content-length') || 0)
  if (contentLength > MAX_REQUEST_BYTES) {
    return reply(origin, 413, { error: 'The license image must be 5 MB or smaller.' })
  }
  if (!contentType.startsWith('multipart/form-data')) {
    return reply(origin, 400, { error: 'Use the website license upload form to submit your document.' })
  }

  try {
    const form = await request.formData()
    const reference = readField(form, 'reference').toUpperCase()
    const passcode = readField(form, 'passcode')
    const file = form.get('proof')

    if (!/^BNB-[A-F0-9]{16}$/.test(reference) || !/^[a-f0-9]{16}$/i.test(passcode)) {
      return reply(origin, 400, { error: 'Enter a valid booking reference and passcode.' })
    }
    if (!(file instanceof File) || file.size === 0 || file.size > MAX_FILE_BYTES) {
      return reply(origin, 400, { error: 'Choose a license image no larger than 5 MB.' })
    }
    const mime = await imageType(file)
    if (!mime || file.type !== mime) {
      return reply(origin, 400, { error: 'Only JPG and PNG license images are accepted.' })
    }

    // These keys exist only inside the hosted Edge Function, never in Vite.
    const url = Deno.env.get('SUPABASE_URL')
    const secretKeys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}')
    const serverKey = secretKeys.default || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    if (!url || !serverKey) {
      return reply(origin, 500, { error: 'Document upload service is not configured.' })
    }
    const admin = createClient(url, serverKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })

    // Verify booking credentials and eligibility BEFORE accepting the upload.
    const { data, error: contextError } = await admin.rpc('get_driver_license_context', {
      p_reference: reference,
      p_passcode: passcode,
    })
    if (contextError) {
      return reply(origin, 503, { error: 'Unable to check this booking. Please try again.' })
    }
    const booking = Array.isArray(data) ? data[0] : data
    if (!booking) {
      return reply(origin, 403, { error: 'Invalid booking credentials.' })
    }
    if (booking.booking_status !== 'Pending') {
      return reply(origin, 409, { error: 'Only pending bookings can submit a driver license.' })
    }
    if (['Submitted', 'Verified'].includes(booking.verification_status)) {
      return reply(origin, 409, { error: 'A license has already been submitted or verified for this booking.' })
    }

    const extension = mime === 'image/png' ? 'png' : 'jpg'
    const path = crypto.randomUUID() + '.' + extension
    const bucket = admin.storage.from('driver-licenses')
    const { error: uploadError } = await bucket.upload(path, file, {
      contentType: mime,
      upsert: false,
    })
    if (uploadError) {
      return reply(origin, 503, { error: 'Unable to upload the license image. Please try again.' })
    }

    // The service-only RPC repeats the checks under a booking row lock.
    const { data: documentId, error: saveError } = await admin.rpc('submit_driver_license', {
      p_reference: reference,
      p_passcode: passcode,
      p_proof_path: path,
    })

    if (saveError) {
      // Delete only when the database explicitly rejected the transaction.
      // With an uncertain network result, preserve the private proof so that
      // it cannot disappear from a payment record that may have committed.
      const definitelyRejected = ['P0001', '23505', '23514'].includes(saveError.code)
      if (definitelyRejected) {
        const { error: cleanupError } = await bucket.remove([path])
        if (cleanupError) console.error('Private license image cleanup failed.')
        return reply(origin, 409, {
          error: 'License submission was not saved. Check the booking and try again.',
        })
      }
      return reply(origin, 503, {
        error: 'Document submission could not be confirmed. Check the license status before trying again.',
      })
    }

    return reply(origin, 201, { document_id: documentId, verification_status: 'Submitted' })
  } catch {
    // Avoid logging customer credentials, reference numbers or license images.
    return reply(origin, 500, { error: 'Unable to submit the license. Check its status before retrying.' })
  }
})
