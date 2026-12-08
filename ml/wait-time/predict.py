"""
Inference script for predicting wait time using the trained regression model
enriched with real-time online clinical context.
"""

import os
import json
import pandas as pd
import joblib

APPOINTMENT_TYPE_MULTIPLIER = {
    'new_consult': 1.15,
    'consultation': 1.0,
    'follow_up': 0.75,
    'lab_review': 0.65,
}


def predict_wait_time(
    department='GEN',
    priority='normal',
    day_of_week=2,
    hour_of_day=10,
    patients_ahead=3,
    recent_consult_velocity_mins=None,
    pending_lab_return_backlog=0,
    appointment_type='consultation',
):
    model_path = os.path.join(os.path.dirname(__file__), 'wait_time_model.pkl')

    if not os.path.exists(model_path):
        historical_duration = 15.0
        source = 'deterministic_baseline_fallback'
    else:
        model = joblib.load(model_path)
        df = pd.DataFrame([{
            'department': department,
            'priority': priority,
            'day_of_week': day_of_week,
            'hour_of_day': hour_of_day,
            'patients_ahead': patients_ahead,
        }])
        historical_duration = float(model.predict(df)[0])
        source = 'gradient_boosting_online_enriched'

    # Blend historical duration with real-time doctor consultation velocity (last 5 consults)
    if recent_consult_velocity_mins is not None and recent_consult_velocity_mins > 0:
        effective_duration = 0.65 * float(recent_consult_velocity_mins) + 0.35 * historical_duration
    else:
        effective_duration = historical_duration

    type_mult = APPOINTMENT_TYPE_MULTIPLIER.get(str(appointment_type).lower(), 1.0)
    adjusted_duration = effective_duration * type_mult

    # Factor in pending lab-return priority queue backlog (each consumes ~5m priority slot)
    backlog_penalty = max(0, int(pending_lab_return_backlog)) * 5
    total_wait = max(0, round(adjusted_duration * patients_ahead + backlog_penalty))

    return {
        'predicted_wait_minutes': total_wait,
        'estimated_duration_per_patient': round(adjusted_duration, 1),
        'online_features': {
            'recent_consult_velocity_mins': recent_consult_velocity_mins,
            'pending_lab_return_backlog': pending_lab_return_backlog,
            'appointment_type': appointment_type,
        },
        'source': source,
    }


if __name__ == '__main__':
    res = predict_wait_time(
        department='GEN',
        priority='normal',
        day_of_week=2,
        hour_of_day=11,
        patients_ahead=4,
        recent_consult_velocity_mins=12.5,
        pending_lab_return_backlog=1,
        appointment_type='follow_up',
    )
    print(json.dumps(res, indent=2))
