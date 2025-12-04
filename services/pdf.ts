/**
 * PDF Export Service
 * 
 * Generates PDF summaries of assessments for sharing with healthcare providers
 */

import { Assessment, SeverityLevel } from '@/types';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

const DOMAIN_LABELS: Record<string, string> = {
  mood: 'Mood',
  anxiety: 'Anxiety',
  sleep: 'Sleep',
  daily_functioning: 'Daily Functioning',
  safety: 'Safety Concerns',
  duration: 'Duration',
  social: 'Social Connection',
  physical: 'Physical Symptoms',
};

const SEVERITY_COLORS: Record<SeverityLevel, string> = {
  mild: '#28A745',
  moderate: '#FFC107',
  severe: '#FD7E14',
  crisis: '#DC3545',
};

/**
 * Generate and share a PDF summary of an assessment
 */
export async function generateAndSharePDF(
  assessment: Assessment,
  patientName?: string
): Promise<{ success: boolean; error?: Error }> {
  try {
    const html = await generatePDFHTML(assessment, patientName);
    
    // Generate PDF
    const { uri } = await Print.printToFileAsync({
      html,
      base64: false,
    });

    // Check if sharing is available
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      return { success: false, error: new Error('Sharing is not available on this device') };
    }

    // Share the PDF
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: 'Share Assessment Summary',
      UTI: 'com.adobe.pdf',
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}

/**
 * Generate the HTML content for the PDF
 */
async function generatePDFHTML(
  assessment: Assessment,
  patientName?: string
): Promise<string> {
  const { 
    severityLevel, 
    severityScore, 
    domains, 
    recommendations, 
    riskFlags,
    completedAt,
    summary,
  } = assessment;

  const date = completedAt 
    ? new Date(completedAt).toLocaleDateString('en-AU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Not completed';

  const severityColor = severityLevel ? SEVERITY_COLORS[severityLevel] : '#666';

  // Use existing summary or generate fallback
  let summaryText = summary;
  if (!summaryText) {
    summaryText = generateFallbackSummary(assessment);
  }

  const domainRows = domains
    .filter(d => d.maxScore > 0)
    .map(d => {
      const percentage = Math.round((d.score / d.maxScore) * 100);
      return `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #eee;">
            ${DOMAIN_LABELS[d.domain] || d.domain}
          </td>
          <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">
            ${percentage}%
          </td>
          <td style="padding: 8px; border-bottom: 1px solid #eee;">
            ${d.interpretation}
          </td>
        </tr>
      `;
    })
    .join('');

  const recommendationsList = recommendations
    ?.map(r => `
      <div style="margin-bottom: 16px; padding: 12px; background: #f8f9fa; border-radius: 8px;">
        <h4 style="margin: 0 0 8px 0; color: #333;">${r.title}</h4>
        <p style="margin: 0 0 8px 0; color: #666; font-size: 14px;">${r.description}</p>
        <ul style="margin: 0; padding-left: 20px;">
          ${r.actionSteps.map(s => `<li style="margin-bottom: 4px;">${s.title}</li>`).join('')}
        </ul>
      </div>
    `)
    .join('') ?? '';

  const riskSection = riskFlags && riskFlags.length > 0 
    ? `
      <div style="margin-top: 20px; padding: 16px; background: #fff3cd; border: 1px solid #ffc107; border-radius: 8px;">
        <h3 style="margin: 0 0 8px 0; color: #856404;">⚠️ Safety Considerations</h3>
        <p style="margin: 0; color: #856404;">
          This assessment identified potential safety concerns. Please discuss these with the patient directly.
        </p>
      </div>
    `
    : '';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>MindPath Assessment Summary</title>
      <style>
        * {
          box-sizing: border-box;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        body {
          padding: 40px;
          max-width: 800px;
          margin: 0 auto;
          color: #333;
          line-height: 1.5;
        }
        h1, h2, h3 {
          color: #2D7D7D;
        }
        .header {
          border-bottom: 2px solid #2D7D7D;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .logo {
          font-size: 24px;
          font-weight: bold;
          color: #2D7D7D;
        }
        .score-box {
          display: inline-block;
          padding: 20px 40px;
          background: ${severityColor}15;
          border: 2px solid ${severityColor};
          border-radius: 12px;
          text-align: center;
          margin: 20px 0;
        }
        .score-number {
          font-size: 48px;
          font-weight: bold;
          color: ${severityColor};
        }
        .score-label {
          font-size: 14px;
          color: #666;
        }
        .severity-badge {
          display: inline-block;
          padding: 4px 12px;
          background: ${severityColor};
          color: white;
          border-radius: 20px;
          font-weight: bold;
          text-transform: uppercase;
          font-size: 12px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin: 20px 0;
        }
        th {
          background: #f8f9fa;
          padding: 12px 8px;
          text-align: left;
          border-bottom: 2px solid #ddd;
        }
        .disclaimer {
          margin-top: 40px;
          padding: 16px;
          background: #e9ecef;
          border-radius: 8px;
          font-size: 12px;
          color: #666;
        }
        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          font-size: 12px;
          color: #999;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">🧠 MindPath</div>
        <div style="color: #666; font-size: 14px;">Mental Health Screening Summary</div>
      </div>

      <div style="display: flex; justify-content: space-between; margin-bottom: 30px;">
        <div>
          ${patientName ? `<p><strong>Patient:</strong> ${patientName}</p>` : ''}
          <p><strong>Date:</strong> ${date}</p>
        </div>
        <div class="score-box">
          <div class="score-number">${severityScore ?? '-'}</div>
          <div class="score-label">out of 10</div>
          ${severityLevel ? `<div class="severity-badge">${severityLevel}</div>` : ''}
        </div>
      </div>

      <h2>Assessment Summary</h2>
      <p style="color: #666;">${summaryText}</p>

      ${riskSection}

      <h2>Domain Analysis</h2>
      <table>
        <thead>
          <tr>
            <th>Domain</th>
            <th style="text-align: center;">Score</th>
            <th>Interpretation</th>
          </tr>
        </thead>
        <tbody>
          ${domainRows}
        </tbody>
      </table>

      <h2>Recommendations</h2>
      ${recommendationsList || '<p style="color: #666;">No specific recommendations generated.</p>'}

      <div class="disclaimer">
        <strong>Important Disclaimer:</strong> This assessment summary is generated by MindPath, a mental health screening tool. 
        It is NOT a clinical diagnosis and should NOT be used as a substitute for professional medical advice, diagnosis, or treatment. 
        The information provided is intended to support clinical decision-making and should be interpreted by a qualified healthcare professional 
        as part of a comprehensive assessment. If the patient is in crisis, please contact emergency services (000) or Lifeline (13 11 14).
      </div>

      <div class="footer">
        <p>Generated by MindPath • ${new Date().toLocaleDateString('en-AU')}</p>
        <p>For support: Lifeline 13 11 14 | Beyond Blue 1300 22 4636</p>
      </div>
    </body>
    </html>
  `;
}

/**
 * Generate a fallback summary when AI is not available
 */
function generateFallbackSummary(assessment: Assessment): string {
  const { severityLevel, severityScore, domains, answers } = assessment;
  
  let summary = `This mental health screening was completed on ${
    assessment.completedAt 
      ? new Date(assessment.completedAt).toLocaleDateString('en-AU') 
      : 'an unspecified date'
  }. `;

  summary += `The overall severity was assessed as ${severityLevel?.toUpperCase() || 'UNDETERMINED'} `;
  summary += `with a score of ${severityScore ?? 'N/A'} out of 10. `;

  // Add domain-specific insights
  const highDomains = domains.filter(d => {
    const percentage = d.maxScore > 0 ? (d.score / d.maxScore) * 100 : 0;
    return percentage >= 50;
  });

  if (highDomains.length > 0) {
    summary += `Areas of concern include: ${highDomains.map(d => DOMAIN_LABELS[d.domain]).join(', ')}. `;
  }

  summary += `The patient answered ${answers.length} screening questions during this assessment. `;
  summary += `Please review the domain breakdown and recommendations for detailed insights.`;

  return summary;
}

/**
 * Print the assessment summary directly
 */
export async function printAssessmentSummary(
  assessment: Assessment,
  patientName?: string
): Promise<{ success: boolean; error?: Error }> {
  try {
    const html = await generatePDFHTML(assessment, patientName);
    await Print.printAsync({ html });
    return { success: true };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}

