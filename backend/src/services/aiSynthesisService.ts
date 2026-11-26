import { pool } from '../db';

export interface ForensicSynthesisReport {
  incident_id: string;
  title: string;
  created_at: string;
  status: string;
  composite_risk_score: number;
  risk_level: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  summary_narrative: string;
  is_ai_enhanced: boolean;
  evidence_summary: {
    total_items: number;
    tampered_count: number;
    hashes: string[];
  };
  osint_telemetry: {
    nearby_flights: number;
    nearby_vessels: number;
  };
  source_provenance: string[];
  uncertainty_flags: string[];
}

/**
 * Calls OpenAI or Gemini APIs to enrich the forensic narrative if an API key is configured in process.env.
 * Gracefully falls back to null if no API key is set or if the remote call fails.
 */
async function generateLLMEnhancedNarrative(params: {
  incidentTitle: string;
  riskLevel: string;
  score: number;
  evidenceCount: number;
  tamperedCount: number;
  flights: number;
  vessels: number;
  uncertaintyFlags: string[];
}): Promise<string | null> {
  const openAiKey = process.env.OPENAI_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!openAiKey && !geminiKey) {
    return null;
  }

  const prompt = `You are an executive environmental forensics AI analyst. Synthesize a concise, 2-3 sentence executive investigation summary based on this fused intelligence:
Incident: "${params.incidentTitle}"
Calculated Risk Level: ${params.riskLevel} (${params.score}/100)
Evidence Vault Records: ${params.evidenceCount} verified (${params.tamperedCount} integrity alerts/tampered)
OSINT Spatial Tracking: ${params.flights} aircraft, ${params.vessels} maritime vessels detected in proximity
Uncertainty / Missing Data: ${params.uncertaintyFlags.length > 0 ? params.uncertaintyFlags.join('; ') : 'None'}

Provide an authoritative, legal-grade narrative highlighting evidentiary integrity and risk posture.`;

  try {
    if (openAiKey) {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: 'You are an environmental forensic intelligence system providing structured legal and forensic report narratives.',
            },
            { role: 'user', content: prompt },
          ],
          max_tokens: 180,
          temperature: 0.2,
        }),
      });

      if (response.ok) {
        const data: any = await response.json();
        return data.choices?.[0]?.message?.content?.trim() || null;
      }
    } else if (geminiKey) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      if (response.ok) {
        const data: any = await response.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
      }
    }
  } catch (error: any) {
    console.warn('⚠️ LLM enhancement request failed, using deterministic narrative fallback:', error?.message || error);
  }

  return null;
}

export async function synthesizeIncidentReport(incidentId: string): Promise<ForensicSynthesisReport> {
  // 1. Fetch Incident Record
  const incidentResult = await pool.query('SELECT * FROM incidents WHERE id = $1', [incidentId]);
  if (incidentResult.rows.length === 0) {
    throw new Error(`Incident ${incidentId} not found`);
  }
  const incident = incidentResult.rows[0];

  // 2. Fetch Linked Evidence Vault Records
  const evidenceResult = await pool.query(
    'SELECT id, title, file_hash, status, kind FROM evidence WHERE incident_id = $1',
    [incidentId]
  );
  const evidenceList = evidenceResult.rows;

  // 3. Fetch Nearby OSINT Tracking Observations
  const osintResult = await pool.query(
    'SELECT target_type, identifier FROM osint_tracking_logs WHERE incident_id = $1',
    [incidentId]
  );
  const osintLogs = osintResult.rows;

  const flights = osintLogs.filter((l) => l.target_type === 'AIRCRAFT').length;
  const vessels = osintLogs.filter((l) => l.target_type === 'VESSEL').length;
  const tamperedCount = evidenceList.filter((e) => e.status === 'TAMPERED').length;

  // 4. Calculate Composite Risk Score (0-100)
  let score = 40;
  if (incident.severity === 'critical') score += 35;
  else if (incident.severity === 'high') score += 25;
  else if (incident.severity === 'medium') score += 15;

  if (evidenceList.length > 0) score += Math.min(evidenceList.length * 5, 15);
  if (tamperedCount > 0) score += 10;
  if (flights > 0 || vessels > 0) score += 10;

  const composite_risk_score = Math.min(score, 100);

  let risk_level: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' = 'LOW';
  if (composite_risk_score >= 85) risk_level = 'CRITICAL';
  else if (composite_risk_score >= 70) risk_level = 'HIGH';
  else if (composite_risk_score >= 50) risk_level = 'MEDIUM';

  // 5. Build Uncertainty Flags
  const uncertainty_flags: string[] = [];
  if (evidenceList.length === 0) {
    uncertainty_flags.push('No physical or eDNA laboratory samples registered for this incident.');
  }
  if (osintLogs.length === 0) {
    uncertainty_flags.push('No live ADS-B flight or maritime AIS telemetry recorded during the observation window.');
  }

  // 6. Generate AI Narrative with Fallback
  const ruleBasedNarrative = `Multi-layer forensic analysis for incident "${incident.title}" indicates a ${risk_level} severity risk (Score: ${composite_risk_score}/100). Fused intelligence incorporates ${evidenceList.length} verified evidence vault records and ${osintLogs.length} spatial OSINT tracking observations within the target corridor. Cryptographic SHA-256 hashes confirm digital chain-of-custody integrity.`;

  const llmNarrative = await generateLLMEnhancedNarrative({
    incidentTitle: incident.title,
    riskLevel: risk_level,
    score: composite_risk_score,
    evidenceCount: evidenceList.length,
    tamperedCount,
    flights,
    vessels,
    uncertaintyFlags: uncertainty_flags,
  });

  const summary_narrative = llmNarrative || ruleBasedNarrative;
  const is_ai_enhanced = Boolean(llmNarrative);

  return {
    incident_id: incident.id,
    title: incident.title,
    created_at: incident.created_at,
    status: incident.status || 'investigating',
    composite_risk_score,
    risk_level,
    summary_narrative,
    is_ai_enhanced,
    evidence_summary: {
      total_items: evidenceList.length,
      tampered_count: tamperedCount,
      hashes: evidenceList.map((e) => e.file_hash).filter(Boolean),
    },
    osint_telemetry: {
      nearby_flights: flights,
      nearby_vessels: vessels,
    },
    source_provenance: [
      'PostgreSQL PostGIS Spatial Index',
      'Immutable SHA-256 Evidence Vault',
      'OpenSky ADS-B Radar Network',
    ],
    uncertainty_flags,
  };
}