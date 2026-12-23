import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Expected a JSON object.' }, { status: 400 })
  }

  const { amount, people } = body
  if (!Number.isInteger(people) || people < 2 || people > 8) {
    return NextResponse.json({ error: 'Choose between 2 and 8 people.' }, { status: 400 })
  }

  // Convert the digits directly. Multiplying a floating-point amount by 100 can lose a satang.
  if (typeof amount !== 'string' || !/^\d+(\.\d{1,2})?$/.test(amount)) {
    return NextResponse.json({ error: 'Enter a baht amount with up to two decimal places.' }, { status: 400 })
  }
  const [baht, fraction = ''] = amount.split('.')
  const totalSatang = Number(baht + fraction.padEnd(2, '0'))
  if (!Number.isSafeInteger(totalSatang) || totalSatang < 1) {
    const error = totalSatang === 0 ? 'Enter a bill of at least ฿0.01.' : 'That bill is too large. Try a smaller amount.'
    return NextResponse.json({ error }, { status: 400 })
  }

  const spare = totalSatang % people
  const share = (totalSatang - spare) / people
  const sharesSatang = Array.from({ length: people }, (_, i) => share + (i < spare ? 1 : 0))
  return NextResponse.json({ totalSatang, sharesSatang })
}
