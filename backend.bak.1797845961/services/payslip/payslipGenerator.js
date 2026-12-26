import { buildPayslipPdf, pdfToBuffer } from './payslipPdfService.js';
import { cloudinaryService } from '../upload/cloudinaryService.js';
import { logger } from '../../config/logger.js';

/**
 * Build a payslip PDF and upload it to Cloudinary.
 * Returns { url, publicId, generatedAt }.
 */
export async function generateAndStorePayslip(slip, settings) {
  const doc = await buildPayslipPdf(slip, settings);
  const buffer = await pdfToBuffer(doc);

  const safeId = String(slip.slipNumber || slip._id).replace(/[^a-zA-Z0-9_-]/g, '_');
  const publicId = `slip_${safeId}_${Date.now()}`;

  const result = await cloudinaryService.uploadBuffer(buffer, {
    folder: 'hrms/payslips',
    publicId,
    resourceType: 'raw',
  });

  logger.info(`Payslip uploaded for ${slip.slipNumber}: ${result.secure_url}`);
  return {
    url: result.secure_url,
    publicId: result.public_id,
    generatedAt: new Date(),
  };
}
