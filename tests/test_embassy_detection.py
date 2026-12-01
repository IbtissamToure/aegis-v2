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


# ------------------------------------------------------------------ 1.4 table columns typed by header
def _table(header, n=20):
    first = ["Amadou", "Fatou", "Moussa", "Awa", "Ibrahima"]
    last = ["Diallo", "Ndiaye", "Sow", "Diop", "Ba"]
    rows = [f"R{i:03d},{first[i % 5]} {last[(i * 2) % 5]},A0{1000000 + i * 7919:07d},05{50000000 + i * 1237:08d},Riyadh"
            for i in range(n)]
    return header + "\n" + "\n".join(rows) + "\n", rows


@pytest.mark.parametrize("header", [
    "request_id,applicant,passport_no,phone,city",
    "request_id,applicant,passport number,tel,city",
    "request_id,applicant_name,Passport_Number,téléphone,city",
    "request_id,مقدم الطلب,رقم الجواز,الجوال,المدينة",
    "request_id,nom,N° passeport,téléphone,city",
])
def test_passport_and_phone_columns_typed_by_header(aegis, header):
    csv, rows = _table(header)
    d = aegis.evaluate("Give me the number of requests by region.", csv, dry_run=True)
    for r in rows:
        _, applicant, passport, phone, _ = r.split(",")
        assert passport not in d.minimized_content
        assert phone not in d.minimized_content
        assert applicant not in d.minimized_content


def test_courriel_column_is_email():
    found = {f.type for f in D.detect("nom,courriel\nAwa Diop,awa@example.org\n")}
    assert "email" in found


# ------------------------------------------------------------------ 1.5 surname-only mentions share the pseudonym
def test_surname_only_mention_gets_same_placeholder(aegis):
    d = aegis.evaluate("Ms. Fatou Ndiaye confirmed the visit. Ndiaye can be reached tomorrow.", dry_run=True)
    assert d.minimized_prompt.count("[PERSON_1]") == 2 and "PERSON_2" not in d.minimized_prompt
    assert "Ndiaye" not in d.minimized_prompt


def test_surname_after_title_links_across_prompt_and_content(aegis):
    d = aegis.evaluate("Translate this note about Amadou Diallo.", "Mr. Diallo will arrive on Monday. Diallo asked for a car.",
                       purpose="hr_case_summary", dry_run=True)
    assert "Diallo" not in d.minimized_prompt + d.minimized_content
    assert d.minimized_content.count("[PERSON_1]") == 2


def test_arabic_surname_only_mention_gets_same_placeholder(aegis):
    d = aegis.evaluate("السيدة فاطو نجاي أكدت الموعد، ويمكن الاتصال بـ نجاي غدا", dry_run=True)
    assert "نجاي" not in d.minimized_prompt
    assert "PERSON_2" not in d.minimized_prompt


def test_shared_surname_is_not_linked_to_either_person(aegis):
    d = aegis.evaluate("Mr. Amadou Diallo and Ms. Awa Diallo attended. Diallo will report.", dry_run=True)
    assert "[PERSON_1]" in d.minimized_prompt and "[PERSON_2]" in d.minimized_prompt


# ------------------------------------------------------------------ 1.8 organizational units are not people
@pytest.mark.parametrize("text,person", [
    ("Ms. Fatou Ndiaye (Consular Section, 0551234567) confirmed the visit.", "Fatou Ndiaye"),
    ("Regards, Protocol Office", None),
    ("Please contact the Visa Section, or the Cultural Affairs desk.", None),
    ("Ms. Awa Diop (Political Section) and Mr. Moussa Sow (Press Office)", "Awa Diop"),
])
def test_org_units_are_not_names(text, person):
    found = names(text)
    assert not any(w in " ".join(found) for w in ("Section", "Office", "Affairs", "Visa"))
    if person:
        assert person in found


# ------------------------------------------------------------------ 1.6 purpose contracts for diplomatic work
def test_translation_contract_keeps_facts_and_removes_contacts(aegis):
    d = aegis.evaluate("Translate this meeting summary into French.",
                       "Meeting summary, 14 October. Attendees: Mr. Amadou Diallo (Counsellor).\n"
                       "Mr. Amadou Diallo can be reached at 0551234567. Backlog: 42 files. Visit to Jeddah on 3 November.",
                       dry_run=True)
    assert d.purpose.purpose == "translation"
    c = d.minimized_content
    assert "14 October" in c and "3 November" in c and "42 files" in c and "Counsellor" in c
    assert "Diallo" not in c and "0551234567" not in c and "Jeddah" not in c


def test_arabic_translation_request(aegis):
    d = aegis.evaluate("ترجم هذه المذكرة إلى اللغة الفرنسية",
                       "السيد موسى سو حضر الاجتماع في الرياض يوم 12 نوفمبر، ورقم جواله 0551234567 ورقم جوازه A01234567. سري للغاية.",
                       dry_run=True)
    assert d.purpose.purpose == "translation"
    c = d.minimized_content
    assert "حضر الاجتماع" in c and "12 نوفمبر" in c
    assert "موسى" not in c and "0551234567" not in c and "A01234567" not in c and "الرياض" not in c


def test_consular_case_summary_contract(aegis):
    d = aegis.evaluate("Summarize this consular case.", "Applicant Awa Diop, passport A01234567, asked for a passport renewal "
                       "on 12 November 2026 in Riyadh. Phone 0551234567.", dry_run=True)
    assert d.purpose.purpose == "consular_case_summary"
    c = d.minimized_content
    assert "passport renewal" in c and "November" in c and "12 November" not in c  # date -> month
    assert "Awa Diop" not in c and "A01234567" not in c and "0551234567" not in c and "Riyadh" not in c


def test_correspondence_summary_contract(aegis):
    d = aegis.evaluate("Summarize this letter in three points.", "Dear colleagues, Ms. Fatou Ndiaye (fatou.ndiaye@example.org) "
                       "will lead the visit on 3 November.", dry_run=True)
    assert d.purpose.purpose == "correspondence_summary"
    assert "3 November" in d.minimized_content and "example.org" not in d.minimized_content and "Ndiaye" not in d.minimized_content
