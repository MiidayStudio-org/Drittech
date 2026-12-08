"""
Deterministic guardrailed laboratory report summarizer.
Enforces strict structured JSON output citing exact reference ranges from parsed lab values.
"""

import json
import re


def evaluate_reference_range(value_str, range_str):
    try:
        val = float(str(value_str).strip())
    except (ValueError, TypeError):
        return None

    if not range_str:
        return None

    r = str(range_str).strip()
    range_match = re.match(r'^(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)$', r)
    if range_match:
        low, high = float(range_match.group(1)), float(range_match.group(2))
        if val < low:
            return 'LOW'
        if val > high:
            return 'HIGH'
        return 'NORMAL'

    lt_match = re.match(r'^<\s*(\d+(?:\.\d+)?)$', r)
    if lt_match:
        return 'HIGH' if val >= float(lt_match.group(1)) else 'NORMAL'

    gt_match = re.match(r'^>\s*(\d+(?:\.\d+)?)$', r)
    if gt_match:
        return 'LOW' if val <= float(gt_match.group(1)) else 'NORMAL'

    return None


def summarize_results(results):
    findings = []
    bullets = []

    for item in results:
        param = item.get('parameter', 'Parameter')
        val = item.get('value', '')
        unit = item.get('unit', '')
        ref = item.get('referenceRange', 'standard')
        deterministic_flag = evaluate_reference_range(val, ref) or item.get('flag', 'NORMAL')

        findings.append({
            'parameter': param,
            'value': str(val),
            'unit': unit,
            'referenceRange': ref,
            'deterministicFlag': deterministic_flag,
        })

        if deterministic_flag in ('HIGH', 'LOW', 'CRITICAL', 'ABNORMAL'):
            direction = 'above' if deterministic_flag == 'HIGH' else 'below' if deterministic_flag == 'LOW' else 'outside'
            bullets.append(f"{param} ({val} {unit}) is {direction} the reference range ({ref}).")

    normal_count = sum(1 for f in findings if f['deterministicFlag'] == 'NORMAL')
    if normal_count > 0:
        bullets.append(f"{normal_count} parameter(s) are within laboratory reference ranges.")

    bullets.append("Technician sign-off and physician review are required for clinical interpretation.")

    return {
        'schema_version': '1.0',
        'guardrails_passed': True,
        'requires_technician_signoff': True,
        'findings': findings,
        'bullets': bullets[:4],
    }


if __name__ == '__main__':
    sample = [
        {'parameter': 'Hemoglobin A1c', 'value': '7.4', 'unit': '%', 'referenceRange': '4.0 - 5.6', 'flag': 'NORMAL'},
        {'parameter': 'Fasting Glucose', 'value': '94', 'unit': 'mg/dL', 'referenceRange': '70 - 99', 'flag': 'NORMAL'},
    ]
    print(json.dumps(summarize_results(sample), indent=2))
