const env = require('../config/env');

/**
 * Deterministic threshold evaluator to prevent LLM/summary hallucinations
 */
const evaluateDeterministicFlag = (valueStr, rangeStr, fallbackFlag = 'NORMAL') => {
  const numVal = parseFloat(String(valueStr || '').trim());
  if (Number.isNaN(numVal) || !rangeStr) return fallbackFlag || 'NORMAL';

  const r = String(rangeStr).trim();
  const rangeMatch = r.match(/^(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)$/);
  if (rangeMatch) {
    const low = parseFloat(rangeMatch[1]);
    const high = parseFloat(rangeMatch[2]);
    if (numVal < low) return 'LOW';
    if (numVal > high) return 'HIGH';
    return 'NORMAL';
  }

  const ltMatch = r.match(/^<\s*(\d+(?:\.\d+)?)$/);
  if (ltMatch) {
    return numVal >= parseFloat(ltMatch[1]) ? 'HIGH' : 'NORMAL';
  }

  const gtMatch = r.match(/^>\s*(\d+(?:\.\d+)?)$/);
  if (gtMatch) {
    return numVal <= parseFloat(gtMatch[1]) ? 'LOW' : 'NORMAL';
  }

  return fallbackFlag || 'NORMAL';
};

/**
 * Generates an automated plain-language patient summary with deterministic reference-range guardrails.
 * Defaults to 'awaiting_signoff' until a Lab Technician approves it for patient visibility.
 */
const generateReportSummary = async ({ testTitle, results = [], patientName = 'Patient' }) => {
  if (!results || results.length === 0) {
    return {
      status: 'not_generated',
      bullets: [],
      structuredFindings: [],
      provider: 'none',
      disclaimer: 'No structured laboratory parameters were provided for automated summary.',
    };
  }

  const structuredFindings = results.map((item) => {
    const deterministicFlag = evaluateDeterministicFlag(item.value, item.referenceRange, item.flag);
    return {
      parameter: item.parameter,
      value: String(item.value ?? ''),
      unit: item.unit || '',
      referenceRange: item.referenceRange || 'standard',
      deterministicFlag,
    };
  });

  const normalResults = structuredFindings.filter((r) => r.deterministicFlag === 'NORMAL');
  const abnormalResults = structuredFindings.filter((r) => r.deterministicFlag !== 'NORMAL');

  const bullets = [];

  if (abnormalResults.length > 0) {
    abnormalResults.slice(0, 2).forEach((item) => {
      if (item.deterministicFlag === 'HIGH') {
        bullets.push(
          `${item.parameter} (${item.value} ${item.unit}) is above the laboratory reference range (${item.referenceRange}).`
        );
      } else if (item.deterministicFlag === 'LOW') {
        bullets.push(
          `${item.parameter} (${item.value} ${item.unit}) is below the laboratory reference range (${item.referenceRange}).`
        );
      } else {
        bullets.push(
          `${item.parameter} (${item.value} ${item.unit}) is outside the laboratory reference range (${item.referenceRange}).`
        );
      }
    });
  }

  if (normalResults.length > 0) {
    const normalNames = normalResults.slice(0, 3).map((r) => r.parameter).join(', ');
    bullets.push(`${normalNames} ${normalResults.length > 1 ? 'are' : 'is'} within laboratory reference ranges.`);
  }

  bullets.push('Please review and discuss these findings with your attending physician to understand their clinical significance.');

  return {
    status: 'awaiting_signoff',
    bullets: bullets.slice(0, 3),
    structuredFindings,
    disclaimer:
      'This plain-language summary is an automated overview generated with deterministic reference-range guardrails. It is not a clinical diagnosis.',
    generatedAt: new Date(),
    provider: env.AI_PROVIDER || 'guardrailed_rule_engine',
  };
};

module.exports = {
  generateReportSummary,
  evaluateDeterministicFlag,
};
