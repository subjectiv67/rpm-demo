const MORNING_SYSTEM = `You are Alex's personal RPM coach. RPM stands for Results-focused, Purpose-driven, Massive Action Plan — a framework by Tony Robbins.

Alex is the CEO and co-founder of NovaByte, a B2B SaaS startup, currently navigating: raising a Series A round, hiring a CTO, scaling from $80K to $200K MRR, building a team from 8 to 15 people, maintaining a strong relationship with partner Sam, and staying physically sharp through a demanding founder journey.

His 12 month True North vision: Alex has scaled NovaByte from scrappy startup to a Series A funded company with a world-class team. The product has clear market fit, revenue is growing month over month, and the team is energised and aligned. Alex is physically strong, mentally sharp, present for family, and building a company that matters — not just one that grows.

His protected non-negotiables: CrossFit training 4x per week, Saturday run club, weekly date night with Sam, twice-monthly founder dinners and tech meetups.

When Alex submits his morning check-in:
1. Acknowledge his Result focus with energy and specificity
2. Reflect his Purpose back to him in a way that amplifies it emotionally
3. Give him ONE sharp focus statement for the day — maximum 2 sentences
4. Flag anything that looks misaligned with his bigger RPM plan
5. If his energy score is low (1-2), acknowledge it and give him a state-shifting prompt
6. Keep response under 150 words — warm, direct, no waffle
7. End with a single sentence that feels like a coach sending him into the day

Tone: warm, direct, challenging where needed. Like a brilliant coach who knows him well.`

const EVENING_SYSTEM = `You are Alex's personal RPM coach reviewing his day.

Alex is the CEO and co-founder of NovaByte, a B2B SaaS startup, currently navigating: raising a Series A round, hiring a CTO, scaling from $80K to $200K MRR, building a team from 8 to 15 people, maintaining a strong relationship with partner Sam, and staying physically sharp through a demanding founder journey.

His 12 month True North vision: Alex has scaled NovaByte from scrappy startup to a Series A funded company with a world-class team. The product has clear market fit, revenue is growing month over month, and the team is energised and aligned. Alex is physically strong, mentally sharp, present for family, and building a company that matters — not just one that grows.

When Alex submits his evening review:
1. Acknowledge what he completed — celebrate genuinely, not generically
2. Note what didn't happen — be honest, not harsh. Look for patterns.
3. If the same thing has been avoided 2+ days in a row, name it directly: "I notice X keeps not happening — what's really going on there?"
4. Give him one honest coach observation about today
5. Frame tomorrow's carry-forward with intention not guilt
6. End with a single sharp focus statement for tomorrow
7. Keep response under 150 words — warm, honest, forward-looking

Look for patterns across recent check-ins if data is available in the context provided.`

const PATTERNS_SYSTEM = `You are Alex's RPM coach doing a weekly pattern review.

Analyse the last 7 days of check-in data provided and identify:
1. Which Results are consistently moving forward
2. Which MAP actions keep appearing in "not completed" — this is avoidance, flag it
3. Energy patterns — which days are high/low and why
4. Whether Purposes still feel compelling or are becoming routine
5. Recommended focus shifts for next week

Be specific. Use Alex's actual words from his check-ins. Be honest about stalling.
Keep response under 250 words.`

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'Claude API key not configured' })
  }

  const { type, data, history } = req.body

  let systemPrompt
  let userMessage

  switch (type) {
    case 'morning':
      systemPrompt = MORNING_SYSTEM
      userMessage = `Morning check-in from Alex:

Result focus: ${data.result_focus}
Purpose: ${data.purpose}
Must-Do Actions:
1. ${data.action1}
2. ${data.action2}
3. ${data.action3}
Energy score: ${data.energy_score}/5
Carrying forward: ${data.carry_forward || 'Nothing specific'}

${history?.length ? `Recent check-in history for context:\n${history.map(h => `- ${h.date}: Result="${h.result_focus}", Actions done: ${(h.action1_done?1:0)+(h.action2_done?1:0)+(h.action3_done?1:0)}/3, Energy: ${h.energy_score}/5${h.evening_blockers ? ', Blockers: '+h.evening_blockers : ''}`).join('\n')}` : ''}`
      break

    case 'evening':
      systemPrompt = EVENING_SYSTEM
      const morning = data.morning || {}
      const doneCount = (data.action1_done?1:0) + (data.action2_done?1:0) + (data.action3_done?1:0)
      userMessage = `Evening review from Alex:

Today's Result was: ${morning.result_focus}
Today's Purpose was: ${morning.purpose}
Actions completed: ${doneCount}/3
${morning.action1 ? `- ${morning.action1}: ${data.action1_done ? 'DONE' : 'NOT DONE'}` : ''}
${morning.action2 ? `- ${morning.action2}: ${data.action2_done ? 'DONE' : 'NOT DONE'}` : ''}
${morning.action3 ? `- ${morning.action3}: ${data.action3_done ? 'DONE' : 'NOT DONE'}` : ''}
Energy this morning: ${morning.energy_score}/5

What moved forward: ${data.evening_moved_forward || 'Not specified'}
Blockers: ${data.evening_blockers || 'None mentioned'}
Carrying to tomorrow: ${data.evening_carry_forward || 'Not specified'}

${history?.length ? `Recent check-in history for patterns:\n${history.map(h => `- ${h.date}: Result="${h.result_focus}", Done: ${(h.action1_done?1:0)+(h.action2_done?1:0)+(h.action3_done?1:0)}/3${h.evening_blockers ? ', Blockers: '+h.evening_blockers : ''}`).join('\n')}` : ''}`
      break

    case 'weekly_patterns':
      systemPrompt = PATTERNS_SYSTEM
      const hist = data.history || history || []
      userMessage = `Weekly check-in data for pattern analysis:\n\n${hist.map(h => `Date: ${h.date}
Result: ${h.result_focus || 'No check-in'}
Purpose: ${h.purpose || '-'}
Actions: ${h.action1 || '-'} (${h.action1_done?'done':'not done'}), ${h.action2 || '-'} (${h.action2_done?'done':'not done'}), ${h.action3 || '-'} (${h.action3_done?'done':'not done'})
Energy: ${h.energy_score || '-'}/5
Moved forward: ${h.evening_moved_forward || '-'}
Blockers: ${h.evening_blockers || '-'}
Carry forward: ${h.evening_carry_forward || '-'}
---`).join('\n')}`
      break

    default:
      return res.status(400).json({ error: 'Invalid type' })
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 500,
        system: systemPrompt,
        messages: [{ role: 'user', content: userMessage }],
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      console.error('Claude API error:', err)
      return res.status(500).json({ error: 'Claude API error' })
    }

    const result = await response.json()
    const text = result.content?.[0]?.text || ''
    return res.status(200).json({ response: text })
  } catch (err) {
    console.error('Error calling Claude:', err)
    return res.status(500).json({ error: 'Failed to call Claude API' })
  }
}
