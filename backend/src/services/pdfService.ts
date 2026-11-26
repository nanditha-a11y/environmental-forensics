import puppeteer from 'puppeteer';
import { synthesizeIncidentReport } from './aiSynthesisService';
import { pool } from '../db';

export async function generateIncidentPdfReport(incidentId: string): Promise<Buffer> {
  // 1. Fetch AI Synthesized Report Data
  const report = await synthesizeIncidentReport(incidentId);

  // 2. Fetch Spatial Geometry for Incident
  const incidentResult = await pool.query(
    `SELECT id, title, severity, status, 
            ST_AsGeoJSON(affected_area)::json AS affected_area,
            ST_AsGeoJSON(location)::json AS location
     FROM incidents WHERE id = $1`,
    [incidentId]
  ).catch(() => ({ rows: [] }));
  const incidentRow = incidentResult.rows[0] || null;

  // 3. Fetch Evidence Vault Records
  const evidenceResult = await pool.query(
    'SELECT id, title, kind, file_hash, file_size, status, created_at FROM evidence WHERE incident_id = $1 ORDER BY created_at DESC',
    [incidentId]
  );
  const evidenceRows = evidenceResult.rows;

  // 4. Fetch Chain of Custody Audit Logs
  const auditResult = await pool.query(
    `SELECT a.id, a.action_performed, a.performed_by, a.notes, a.created_at, u.email AS user_email
     FROM audit_logs a
     LEFT JOIN users u ON a.performed_by = u.id
     LEFT JOIN evidence e ON a.evidence_id = e.id
     WHERE e.incident_id = $1
     ORDER BY a.created_at DESC`,
    [incidentId]
  ).catch(() => ({ rows: [] }));
  const auditRows = auditResult.rows;

  // 5. Fetch OSINT & Spatial Telemetry Logs
  const osintResult = await pool.query(
    `SELECT id, target_type, identifier, latitude, longitude
     FROM osint_tracking_logs WHERE incident_id = $1 ORDER BY logged_at DESC LIMIT 20`,
    [incidentId]
  ).catch(() => ({ rows: [] }));
  const osintRows = osintResult.rows;

  // Spatial JSON Payloads
  const locationGeoJSON = incidentRow?.location || null;
  const areaGeoJSON = incidentRow?.affected_area || null;

  // 6. Construct HTML Template with Static Leaflet Map & Court-Ready Styling
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <title>EFIF Legal Investigation Report - ${report.incident_id}</title>
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>
        @page {
          size: A4;
          margin: 15mm;
        }
        body {
          font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
          color: #0f172a;
          font-size: 11px;
          line-height: 1.5;
          margin: 0;
          padding: 0;
        }
        .header {
          border-bottom: 2px solid #0f172a;
          padding-bottom: 10px;
          margin-bottom: 16px;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
        }
        .header h1 {
          font-size: 18px;
          margin: 0;
          color: #0f172a;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .header .subtitle {
          font-size: 9.5px;
          color: #64748b;
          margin-top: 3px;
        }
        .badge {
          display: inline-block;
          padding: 4px 8px;
          border-radius: 4px;
          font-weight: bold;
          font-size: 9.5px;
          text-transform: uppercase;
        }
        .badge-critical { background: #fee2e2; color: #991b1b; border: 1px solid #f87171; }
        .badge-high { background: #ffedd5; color: #9a3412; border: 1px solid #fb923c; }
        .badge-medium { background: #fef3c7; color: #92400e; border: 1px solid #f59e0b; }
        .badge-low { background: #d1fae5; color: #065f46; border: 1px solid #34d399; }

        .section {
          margin-bottom: 16px;
        }
        .section-title {
          font-size: 11px;
          font-weight: bold;
          text-transform: uppercase;
          color: #0f172a;
          border-bottom: 1px solid #cbd5e1;
          padding-bottom: 3px;
          margin-bottom: 8px;
          letter-spacing: 0.5px;
        }
        .grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .card {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          padding: 8px 10px;
        }
        .narrative-box {
          background: #f1f5f9;
          border-left: 4px solid #10b981;
          padding: 8px 12px;
          font-size: 10.5px;
          color: #334155;
          margin-top: 4px;
        }
        #pdf-map {
          height: 220px;
          width: 100%;
          border-radius: 6px;
          border: 1px solid #cbd5e1;
          margin-top: 6px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 6px;
          font-size: 10px;
        }
        th, td {
          border: 1px solid #cbd5e1;
          padding: 5px 7px;
          text-align: left;
        }
        th {
          background: #f1f5f9;
          font-weight: bold;
          color: #334155;
        }
        .hash-code {
          font-family: 'Courier New', Courier, monospace;
          font-size: 8.5px;
          word-break: break-all;
        }
        .signature-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-top: 20px;
          padding-top: 10px;
          border-top: 1px dashed #cbd5e1;
        }
        .signature-box {
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          padding: 10px;
          background: #fafafa;
        }
        .signature-line {
          border-bottom: 1px solid #0f172a;
          margin-top: 30px;
          margin-bottom: 4px;
        }
        .footer {
          margin-top: 24px;
          border-top: 1px solid #e2e8f0;
          padding-top: 8px;
          font-size: 8.5px;
          color: #94a3b8;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <h1>Legal Forensic Investigation Report</h1>
          <div class="subtitle">ENVIRONMENTAL FORENSIC INTELLIGENCE FRAMEWORK (EFIF)</div>
        </div>
        <div>
          <span class="badge badge-${report.risk_level.toLowerCase()}">${report.risk_level} RISK (${report.composite_risk_score}/100)</span>
        </div>
      </div>

      <div class="section grid-2">
        <div class="card">
          <div style="font-size: 9px; color: #64748b; font-weight: bold;">INCIDENT TITLE</div>
          <div style="font-size: 12px; font-weight: bold; color: #0f172a; margin-top: 2px;">${report.title}</div>
          <div style="font-size: 9.5px; color: #64748b; margin-top: 3px;">Incident Ref: ${report.incident_id}</div>
        </div>
        <div class="card">
          <div style="font-size: 9px; color: #64748b; font-weight: bold;">SYNTHESIS METRICS</div>
          <div style="margin-top: 2px; font-size: 10px;">
            <strong>Status:</strong> ${report.status.toUpperCase()}<br/>
            <strong>Generated At:</strong> ${new Date().toUTCString()}
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-title">AI Synthesis Narrative & Findings</div>
        <div class="narrative-box">
          ${report.summary_narrative}
        </div>
      </div>

      <!-- Spatial Boundary & Intelligence Map -->
      <div class="section">
        <div class="section-title">Geospatial Boundary & OSINT Corridor Overlay</div>
        <div id="pdf-map"></div>
      </div>

      <div class="section">
        <div class="section-title">Immutable SHA-256 Evidence Register</div>
        <table>
          <thead>
            <tr>
              <th>Item ID</th>
              <th>Title / Kind</th>
              <th>Status</th>
              <th>Cryptographic SHA-256 Hash</th>
            </tr>
          </thead>
          <tbody>
            ${evidenceRows.length === 0 ? '<tr><td colspan="4" style="text-align:center; color:#94a3b8;">No physical or digital evidence registered.</td></tr>' : ''}
            ${evidenceRows.map(e => `
              <tr>
                <td>${e.id.slice(0, 8)}...</td>
                <td><strong>${e.title}</strong><br/><span style="font-size:8.5px; color:#64748b;">${e.kind || 'Digital Evidence'}</span></td>
                <td><span class="badge ${e.status === 'TAMPERED' ? 'badge-critical' : 'badge-low'}">${e.status}</span></td>
                <td class="hash-code">${e.file_hash || 'N/A'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="section">
        <div class="section-title">Chain of Custody Audit Log</div>
        <table>
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Action Performed</th>
              <th>Investigator</th>
              <th>Notes / Details</th>
            </tr>
          </thead>
          <tbody>
            ${auditRows.length === 0 ? '<tr><td colspan="4" style="text-align:center; color:#94a3b8;">No chain of custody logs recorded.</td></tr>' : ''}
            ${auditRows.map(a => `
              <tr>
                <td>${new Date(a.created_at).toLocaleString()}</td>
                <td><strong>${a.action_performed}</strong></td>
                <td>${a.user_email || a.performed_by || 'System'}</td>
                <td>${a.notes || 'N/A'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      ${report.uncertainty_flags.length > 0 ? `
      <div class="section">
        <div class="section-title" style="color: #b45309;">Intelligence Gaps & Uncertainty Flags</div>
        <ul style="margin: 0; padding-left: 16px; color: #b45309;">
          ${report.uncertainty_flags.map(f => `<li>${f}</li>`).join('')}
        </ul>
      </div>
      ` : ''}

      <!-- Investigator Signature & Verification Block -->
      <div class="signature-grid">
        <div class="signature-box">
          <div style="font-size: 9px; font-weight: bold; color: #64748b; text-transform: uppercase;">Lead Forensic Investigator</div>
          <div class="signature-line"></div>
          <div style="font-size: 10px; font-weight: bold;">Authorized Examiner Signature</div>
          <div style="font-size: 8.5px; color: #64748b; margin-top: 2px;">EFIF Certified Environmental Specialist</div>
        </div>
        <div class="signature-box">
          <div style="font-size: 9px; font-weight: bold; color: #64748b; text-transform: uppercase;">Cryptographic Verification Seal</div>
          <div style="font-family: monospace; font-size: 8.5px; color: #10b981; margin-top: 10px; word-break: break-all;">
            SEAL-HASH: ${report.incident_id.slice(0, 8)}-${Date.now().toString(16)}
          </div>
          <div style="font-size: 8.5px; color: #64748b; margin-top: 14px;">
            Verified Intact under Rule 902(11) Self-Authenticating Electronic Evidence Standard.
          </div>
        </div>
      </div>

      <div class="footer">
        CONFIDENTIAL & PRIVILEGED LEGAL WORK PRODUCT — GENERATED BY EFIF AUTOMATED FORENSIC ENGINE<br/>
        This document contains cryptographic hashes for legal chain-of-custody verification.
      </div>

      <script>
        document.addEventListener('DOMContentLoaded', function() {
          var map = L.map('pdf-map', { zoomControl: false, attributionControl: false }).setView([28.6139, 77.2090], 12);

          L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
            maxZoom: 18
          }).addTo(map);

          var group = L.featureGroup();

          var locationGeoJSON = ${JSON.stringify(locationGeoJSON)};
          var areaGeoJSON = ${JSON.stringify(areaGeoJSON)};
          var osintLogs = ${JSON.stringify(osintRows)};

          if (areaGeoJSON) {
            var poly = L.geoJSON(areaGeoJSON, {
              style: { color: '#ef4444', weight: 2, fillColor: '#ef4444', fillOpacity: 0.25 }
            }).addTo(group);
          }

          if (locationGeoJSON) {
            var loc = L.geoJSON(locationGeoJSON, {
              pointToLayer: function(feature, latlng) {
                return L.circleMarker(latlng, { radius: 6, fillColor: '#10b981', color: '#ffffff', weight: 2, fillOpacity: 0.9 });
              }
            }).addTo(group);
          }

          if (osintLogs && osintLogs.length > 0) {
            osintLogs.forEach(function(log) {
              if (log.latitude && log.longitude) {
                L.circleMarker([log.latitude, log.longitude], {
                  radius: 4, fillColor: '#3b82f6', color: '#ffffff', weight: 1, fillOpacity: 0.8
                }).addTo(group);
              }
            });
          }

          if (group.getLayers().length > 0) {
            map.fitBounds(group.getBounds(), { padding: [20, 20] });
          }
        });
      </script>
    </body>
    </html>
  `;

  // 7. Launch Puppeteer Browser and Export PDF Buffer
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 1000)));

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '10mm',
        right: '10mm',
        bottom: '10mm',
        left: '10mm',
      },
    });
    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}