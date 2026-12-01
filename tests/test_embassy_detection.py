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
    ("Minister-Counsellor Saliou Tine will chair.", "Saliou Tine"),  # neither name in any lexicon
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


# ------------------------------------------------------------------ 1.2 West African names
@pytest.mark.parametrize("text,expected", [
    ("Ibrahima Ba called this morning.", "Ibrahima Ba"),
    ("Please send it to Awa Sy before noon.", "Awa Sy"),
    ("Ndeye Fatou Diop will attend.", "Ndeye Fatou Diop"),
    ("Khady Mbaye confirmed.", "Khady Mbaye"),
    # out-of-lexicon given names: only the surname is known, so this measures generalization
    ("Fama Diouf confirmed the appointment.", "Fama Diouf"),
    ("The file of Saliou Ndiaye is complete.", "Saliou Ndiaye"),
])
def test_west_african_names(text, expected):
    assert expected in names(text)


@pytest.mark.parametrize("text", ["We will meet in the Fall.", "Next Fall the office moves.", "Read the Ba manual.",
                                  "The Sy column is empty."])
def test_short_surnames_alone_are_not_names(text):
    assert names(text) == []


def test_csv_row_with_two_letter_surname_is_replaced(aegis):
    csv = "applicant,city\nIbrahima Ba,Riyadh\nFatou Ndiaye,Jeddah\n"
    d = aegis.evaluate("Count these requests by region.", csv, dry_run=True)
    assert "Ibrahima Ba" not in d.minimized_content and "Fatou Ndiaye" not in d.minimized_content


# ------------------------------------------------------------------ 1.3 Arabic name span stops at verbs
@pytest.mark.parametrize("text,expected", [
    ("السيد موسى سو حضر الاجتماع في الرياض", "موسى سو"),
    ("سعادة السفير موسى سو افتتح الحفل", "موسى سو"),
    ("السيدة فاطو نجاي أكدت الموعد", "فاطو نجاي"),
    ("الأستاذ خالد العتيبي زار المكتب يوم الأحد", "خالد العتيبي"),
    ("المهندسة نورة بنت محمد العتيبي طلبت إجازة", "نورة بنت محمد العتيبي"),
])
def test_arabic_name_stops_at_verb(text, expected):
    assert expected in names(text)


def test_arabic_sentence_keeps_its_verb_after_minimization(aegis):
    d = aegis.evaluate("ترجم هذه المذكرة", "السيد موسى سو حضر الاجتماع في الرياض", dry_run=True)
    assert "حضر الاجتماع" in d.minimized_content
    assert "موسى" not in d.minimized_content
