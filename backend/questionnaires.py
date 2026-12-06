"""Quantitative questionnaires shown inside the demo (after each task, and at the end).

Question types: single, multi, likert (scale + labels), number, text.
`required` defaults to True except for text questions.
"""

# Post-task questions (Protocol "Post-task questions"), wording copied verbatim.
POST_TASK = {
    "id": "posttask",
    "title": "About this task",
    "intro": "Answer based on the task you just finished.",
    "questions": [
        {"id": "r2_goal_alignment", "type": "likert", "scale": 5,
         "labels": ["Not at all aligned", "Completely aligned"],
         "text": "To what extent did the assistance provided by the prototype align with your initial debugging goal?",
         "requirement": "R2"},
        {"id": "overall_satisfaction", "type": "likert", "scale": 5,
         "labels": ["Very dissatisfied", "Very satisfied"],
         "text": "Overall, how satisfied are you with the prototype's support for completing this debugging task?"},
    ],
}

# Closing and debriefing (Protocol Part III): one open-ended question, read verbally by the
# evaluator in the original protocol - captured here as free text instead.
FINAL = {
    "id": "final",
    "title": "Closing",
    "questions": [
        {"id": "debrief", "type": "text", "required": False,
         "text": "Is there anything else you would like to share about your experience using the prototype? For "
                 "example, did you encounter any difficulties, confusing features, or limitations that we have not "
                 "discussed?"},
    ],
}


ALL = {"posttask": POST_TASK, "final": FINAL}
