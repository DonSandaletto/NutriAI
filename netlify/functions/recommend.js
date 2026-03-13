exports.handler = async function (event) {
  // CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
      body: '',
    };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'ANTHROPIC_API_KEY non configurée dans les variables d\'environnement Netlify.' }),
    };
  }

  try {
    const { entries, goal, diet, nextMeal } = JSON.parse(event.body);

    const sorted = [...entries].sort((a, b) => a.time.localeCompare(b.time));
    const summary = sorted.map(e => {
      if (e.type === 'meal')  return `[${e.time}] REPAS (${e.label}): ${e.description}${e.kcal ? ` (~${e.kcal} kcal)` : ''}`;
      if (e.type === 'snack') return `[${e.time}] COLLATION: ${e.description}${e.kcal ? ` (~${e.kcal} kcal)` : ''}`;
      if (e.type === 'sport') return `[${e.time}] SPORT: ${e.label} - ${e.description}`;
    }).join('\n');

    const totalKcal = entries.reduce((s, e) => s + (e.kcal || 0), 0);
    const sportMin  = entries.filter(e => e.type === 'sport').reduce((s, e) => s + (e.duration || 0), 0);

    const prompt = `Tu es nutritionniste expert. Analyse ce journal journalier.

OBJECTIF: ${goal}
RÉGIME: ${diet}
PROCHAIN REPAS: ${nextMeal}
KCAL AUJOURD'HUI: ${totalKcal || 'non renseigné'}
SPORT: ${sportMin} min

JOURNAL:
${summary}

Propose une recommandation pour le prochain repas (${nextMeal}). Réponds UNIQUEMENT avec un objet JSON valide, sans texte avant ou après, sans backticks:
{"meal_name":"...","emoji":"...","ingredients":"...","rationale":"...","protein_g":0,"carbs_g":0,"fat_g":0,"calories":0,"tip":"..."}`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 800,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: err?.error?.message || 'Erreur API Anthropic' }),
      };
    }

    const data = await response.json();
    const text = data.content.map(b => b.text || '').join('').trim();
    const clean = text.replace(/```json|```/g, '').trim();
    const rec = JSON.parse(clean);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify(rec),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: err.message }),
    };
  }
};
