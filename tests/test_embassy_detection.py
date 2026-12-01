"""Detection on diplomatic / consular text (Phase 1 of the embassy edition).

All names, numbers and references are fictional.
"""
import pytest

from aegis.detection.detector import Detector

D = Detector()


def names(text):
    return [f.text for f in D.detect(text) if f.type == "person_name"]


# ------------------------------------------------------------------ 1.1 diplomatic titles
@pytest.mark.parametrize("text,expected", [
    ("Counsellor Amadou Diallo attended.", "Amadou Diallo"),
    ("H.E. Ambassador Fatou Ndiaye opened the event.", "Fatou Ndiaye"),
    ("Consul General Moussa Sow signed the register.", "Moussa Sow"),
    ("Chargé d'affaires Awa Diop arrived on Monday.", "Awa Diop"),
    ("First Secretary Cheikh Fall presented the agenda.", "Cheikh Fall"),
    ("Minister-Counsellor Babacar Tine will chair.", "Babacar Tine"),  # neither name in any lexicon
    ("Mme Aminata Sarr est arrivée.", "Aminata Sarr"),
    ("le Conseiller Ousmane Seck a confirmé.", "Ousmane Seck"),
    ("سعادة السفير موسى سو في الرياض", "موسى سو"),
    ("الملحق الثقافي خالد العتيبي", "خالد العتيبي"),
    ("القنصل العام فاطمة الزهراني", "فاطمة الزهراني"),
])
def test_title_followed_by_name(text, expected):
    assert expected in names(text)


@pytest.mark.parametrize("text", ["The Ambassador attended the reception.", "Counsellor Office hours are posted.",
                                  "Please ask the Consul.", "السفير"])
def test_title_alone_is_not_a_name(text):
    assert names(text) == []
