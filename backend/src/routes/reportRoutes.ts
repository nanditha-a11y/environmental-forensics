import { Router, Request, Response } from 'express';
import { synthesizeIncidentReport } from '../services/aiSynthesisService';
import { generateIncidentPdfReport } from '../services/pdfService';

const router = Router();

// GET /api/reports
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    // If querying all incident reports or bulk synthesis
    const reports: any[] = []; 
    res.json(reports.filter(Boolean));
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to generate reports' });
  }
});

// GET /api/reports/:incident_id/pdf
router.get('/:incident_id/pdf', async (req: Request, res: Response): Promise<void> => {
  const incident_id = req.params.incident_id as string;

  try {
    const pdfBuffer = await generateIncidentPdfReport(incident_id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=EFIF_Legal_Report_${incident_id}.pdf`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.send(pdfBuffer);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to generate PDF report' });
  }
});

// GET /api/reports/:incident_id
router.get('/:incident_id', async (req: Request, res: Response): Promise<void> => {
  const incident_id = req.params.incident_id as string;

  try {
    const report = await synthesizeIncidentReport(incident_id);
    res.json(report);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Report synthesis failed' });
  }
});

export default router;