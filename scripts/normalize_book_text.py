import argparse
import json
import re
from pathlib import Path
from typing import Any

from normalize_book_linebreaks import normalize_book


STRICT_SALAWAT_PATTERN = re.compile(
    r"(?:مَ\s*ی\s*)?"
    r"صَلَّ\s*ی*\s*[یى]?للاہی\s*تَعَالٰ\s*ی*\s*"
    r"عَلَی\s*ہ\s*ی*\s*وَاٰ\s*ی?\s*ل\s*ہ\s*ی*\s*"
    r"(?:مَ\s*ی\s*)?وَسَ\s*لَّ"
)

BROAD_SALAWAT_PATTERN = re.compile(
    r"(?:مَ\s*ی\s*)?صَلَّ[\s\S]{0,180}?وَسَ[\s\S]{0,20}?لَّ(?:\s*مَ\s*ی)?"
)

SPLIT_WAW_SALAWAT_PATTERN = re.compile(
    r"(?:مَ\s*ی\s*)?صَلَّ[\s\S]{0,180}?وَ[\s\S]{0,30}?سَ\s*لَّ(?:\s*مَ\s*ی)?"
)

URDU_OCR_SALAWAT_PATTERN = re.compile(
    r"[َُِْٰ\s]*(?:مَ\s*)?صَّلََ[\s\S]{0,160}?وَ\s*سَ\s*لََ(?:\s*مَ)?"
)

URDU_OCR_LOOSE_SALAWAT_PATTERN = re.compile(
    r"[َُِْٰ\s]*(?:مَ\s*)?صَّلََ[\s\S]{0,180}?و[\s\S]{0,35}?سَ\s*ل(?:ََ)?\s*(?:مَ|م)?"
)

URDU_OCR_FRAGMENTED_SALAWAT_PATTERN = re.compile(
    r"[َُِْٰ\s]*(?:مَ\s*)?ص[\s\S]{0,14}?ل[َُِّْٰ\s]*(?:مَ?\s*)?ہللا[\s\S]{0,180}?و[\s\S]{0,35}?سَ\s*ل[َُِْٰ\s]*(?:مَ|م)?"
)

URDU_OCR_SPLIT_SALAWAT_REMAINDER_PATTERN = re.compile(
    r"[َُِْٰ\s]*(?:مَ?\s*)?تَعَاٰلی\s+عَلَیْہِ\s+وَای\s+لِہٖ\s+وَسَ\s*ل[َُِْٰ\s]*(?:مَ|م)?"
)

URDU_OCR_ORPHANED_SALAWAT_TAIL_PATTERN = re.compile(
    r"[َُِْٰ\s]*(?:مَ\s*)?وَای\s+لِہٖ\s+وَسَ\s*ل[َُِْٰ\s]*(?:مَ|م)?"
)

URDU_OCR_PARTIAL_SALAWAT_START_PATTERN = re.compile(
    r"[َُِْٰ\s]*ص[َُِّْٰ\s]*ل[َُِْٰ\s]*ہللا(?:ُ)?"
)

ROMAN_SALAWAT_PATTERN = re.compile(
    r"\bsall?all[aā]h[uo]?\s+al[aiy]+h[ie]?\s+wa\s*sal+am\b",
    re.IGNORECASE,
)

BURDA_COUPLET_PATTERN = re.compile(
    r"وضرتھا\s+الدنیا\s+وجودک\s+من\s+فان\s+ومن علومك علم اللوح والقلم"
)

DREAM_COUPLET_PATTERN = re.compile(
    r"خیالہ\s+الا\s+النوم\s+فی\s+زارنی\s+ما\s+و\s+اھلا\s+لہ\s+فقلت\s+مرحبا\s+سھلا"
)

ARABIC_CORRECTIONS = {
    "انباء الصطفی": "انباء المصطفى",
    "انباء الصطفی بحال سر و اخفی": "انباء المصطفى بحال سر و اخفى",
    "انباء المصطفی بحال سر و اخفی": "انباء المصطفى بحال سر و اخفى",
    "اخفی": "اخفى",
    "وضرتھا الدنیا وجودک من فان": "فإن من جودك الدنيا وضرتها",
    "وضرتھا الدنیا وجودک من فان ومن علومك علم اللوح والقلم": "فإن من جودك الدنيا وضرتها ومن علومك علم اللوح والقلم",
    "من علومک علم اللوح والقلم": "من علومك علم اللوح والقلم",
    "و من علومک علم اللوح و القلم": "ومن علومك علم اللوح والقلم",
    "مالی الحبیب بعلوم الغیب": "ما للحبيب بعلوم الغيب",
    "اللؤلؤ المکنون فی علم البشیر ماکان و مایکون": "اللؤلؤ المكنون في علم البشير ما كان وما يكون",
    "فان من جودک الدنیا وضرتھا و من علومک علم اللوح و القلم": "فإن من جودك الدنيا وضرتها ومن علومك علم اللوح والقلم",
    "وضرتھا الدنیا وجودک من فان و من علومک علم اللوح و القلم": "فإن من جودك الدنيا وضرتها ومن علومك علم اللوح والقلم",
    "البحث الفاحص عن طرق احادیث الخصائص": "البحث الفاحص عن طرق أحاديث الخصائص",
    "اعلام الاذکیاء": "إعلام الأذكياء",
    "وعلمھا النبی": "وعلمها النبي",
    "عینی فی اللوح المحفوظ": "عيني في اللوح المحفوظ",
    "نسأل اللہ العفو والعافیۃ وعلی الحبیب الصلوۃ والسلام": "نسأل الله العفو والعافية وعلى الحبيب الصلاة والسلام",
    "نسأل اللہ العفو والافیۃ": "نسأل الله العفو والعافية",
    "ھو الاول والآخر والظاھر والباطن الحمد لله": "هو الأول والآخر والظاهر والباطن الحمد لله",
    "ھو الاول والآخر والظاھر والباطن الحمد للہ": "هو الأول والآخر والظاهر والباطن الحمد لله",
    "ھو الاول": "هو الأول",
    "والظاھر": "والظاهر",
    "وصلی اللہ علی من ھو الاول والآخر والظاھ )ر والباطن و ھو بکل شیء علیم (سورہ بنی اسرائیل": "وصلى الله على من هو الأول والآخر والظاهر والباطن وهو بكل شيء عليم",
    "علیہ من الصلوات افضلھا ومن التحیات ا کملھا": "عليه من الصلوات أفضلها ومن التحيات أكملها",
    "یعلمیمایبنییایدھیم": "يعلم ما بين أيديهم",
    "یعلم ما بین ایدیھم": "يعلم ما بين أيديهم",
    "یعلمیحممدیرسولیللای": "يعلم محمد رسول الله",
    "بنییایدھیم": "بين أيديهم",
    "نمیذایالذییشفعیعندہیاالیابذنہ": "من ذا الذي يشفع عنده إلا بإذنه",
    "نمیذایالذیییشفعیعندہیاالیابذنہ": "من ذا الذي يشفع عنده إلا بإذنه",
    "ابذنہ": "بإذنه",
    "مایخلفھم": "ما خلفهم",
    "االیمبایشاءی": "إلا بما يشاء",
    "وسعیکرسیہیالسموتیواالرض": "وسع كرسيه السماوات والأرض",
    "وسعیکرسیہیالسماوتیواالرض": "وسع كرسيه السماوات والأرض",
    "والی ؤیدہی حفظھما": "ولا يؤوده حفظهما",
    "لا یحیطون بشیء من علمہ": "ولا يحيطون بشيء من علمه",
    "مایاکنی": "ما كان",
    "مایکون": "ما يكون",
    "مشفوعیلھم": "مشفوع لهم",
    "وصل ی اللہ علیہ و علی آلہ و بارک وسلم": "وصلى الله عليه وعلى آله وبارك وسلم",
    "فانہیریاک": "فإنه يراك",
    "فانہیریاکی": "فإنه يراك",
    "فإنه يراكی": "فإنه يراك",
    "ارسلہیمعنایغدایریتعیویلعب": "أرسله معنا غداً يرتع ويلعب",
    "ونمیتقیویصرب": "ومن يتق ويصبر",
    "فانیملیتکنی": "فإن لم تكن",
    "فانیملیتکن": "فإن لم تكن",
    "خیالہ الا النوم فی زارنی ما و اھلا لہ فقلت مرحبا سھلا": "ما زارني في النوم إلا خياله فقلت له أهلاً وسهلاً مرحباً",
    "خیالہ الا النوم فی زارنی ما و اھلا لہ فقلت مرحبا\nسھلا": "ما زارني في النوم إلا خياله فقلت له أهلاً وسهلاً مرحباً",
    "خیالہ الا النوم فی زارنی ما": "ما زارني في النوم إلا خياله",
    "و اھلا لہ فقلت مرحبا سھلا": "فقلت له أهلاً وسهلاً مرحباً",
    "مای ملی تکنی تعلم": "ما لم تكن تعلم",
    "تبیان لکل شیء": "تبياناً لكل شيء",
    "الحمد للہ ثم الجواب وظھر الصواب": "الحمد لله ثم الجواب وظهر الصواب",
    "الحمد للہ": "الحمد لله",
}


def normalize_text(value: str) -> str:
    value = STRICT_SALAWAT_PATTERN.sub("ﷺ", value)
    value = BROAD_SALAWAT_PATTERN.sub("ﷺ", value)
    value = SPLIT_WAW_SALAWAT_PATTERN.sub("ﷺ", value)
    value = URDU_OCR_SALAWAT_PATTERN.sub("ﷺ", value)
    value = URDU_OCR_LOOSE_SALAWAT_PATTERN.sub("ﷺ", value)
    value = URDU_OCR_FRAGMENTED_SALAWAT_PATTERN.sub("ﷺ", value)
    value = URDU_OCR_SPLIT_SALAWAT_REMAINDER_PATTERN.sub("ﷺ", value)
    value = URDU_OCR_ORPHANED_SALAWAT_TAIL_PATTERN.sub("ﷺ", value)
    value = URDU_OCR_PARTIAL_SALAWAT_START_PATTERN.sub("ﷺ", value)
    value = ROMAN_SALAWAT_PATTERN.sub("ﷺ", value)
    value = BURDA_COUPLET_PATTERN.sub(
        "فإن من جودك الدنيا وضرتها ومن علومك علم اللوح والقلم", value
    )
    value = DREAM_COUPLET_PATTERN.sub(
        "ما زارني في النوم إلا خياله فقلت له أهلاً وسهلاً مرحباً", value
    )

    for incorrect, correct in ARABIC_CORRECTIONS.items():
        value = value.replace(incorrect, correct)

    value = re.sub(r"^وَسَ\s*لَّ\s+", "Huzoor ﷺ ", value)
    value = re.sub(r"[َُِْٰ\s]*ص[َُِّْٰ\s]*ل[َُِْٰ\s]*ہللا(?:ُ)?\s*ﷺ", " ﷺ", value)
    value = re.sub(r"[َُِْٰ\s]*مَ?\s*ﷺ", " ﷺ", value)
    value = re.sub(r"ﷺ[َُِْٰ\s]*(?:مَ|م)\b", "ﷺ", value)
    value = re.sub(r"ﷺ\s*تَعَاٰلی\s+عَلَیْہ(?:ِ)?(?:\s+وَای\s+لِہٖ(?:\s+وَسَ\s*ل(?:ََ)?\s*(?:مَ|م)?)?)?", "ﷺ", value)
    value = re.sub(r"(^|\s)[یي]\s+ﷺ", r"\1ﷺ", value)
    value = re.sub(r"ﷺ\s+مَ\s*[یي]\s+", "ﷺ ", value)
    value = re.sub(r"ﷺ\s+[یي]\s+", "ﷺ ", value)
    value = re.sub(r"(?<=[A-Za-z])ﷺ", " ﷺ", value)
    value = re.sub(r"ﷺ(?=[A-Za-z])", "ﷺ ", value)
    value = re.sub(r"\s+ﷺ", " ﷺ", value)
    value = re.sub(r"ﷺ\s+", "ﷺ ", value)
    return value


def normalize_item(item: Any) -> Any:
    if isinstance(item, str):
        return normalize_text(item)

    if isinstance(item, list):
        return [normalize_item(value) for value in item]

    if isinstance(item, dict):
        return {key: normalize_item(value) for key, value in item.items()}

    return item


def main() -> None:
    parser = argparse.ArgumentParser(description="Normalize extracted book text.")
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()

    original = args.input.read_text(encoding="utf-8")
    match_count = len(STRICT_SALAWAT_PATTERN.findall(original)) + len(
        BROAD_SALAWAT_PATTERN.findall(original)
    ) + len(
        SPLIT_WAW_SALAWAT_PATTERN.findall(original)
    ) + len(
        URDU_OCR_SALAWAT_PATTERN.findall(original)
    ) + len(
        URDU_OCR_LOOSE_SALAWAT_PATTERN.findall(original)
    ) + len(
        URDU_OCR_FRAGMENTED_SALAWAT_PATTERN.findall(original)
    ) + len(
        URDU_OCR_SPLIT_SALAWAT_REMAINDER_PATTERN.findall(original)
    ) + len(
        URDU_OCR_ORPHANED_SALAWAT_TAIL_PATTERN.findall(original)
    ) + len(
        URDU_OCR_PARTIAL_SALAWAT_START_PATTERN.findall(original)
    ) + len(
        ROMAN_SALAWAT_PATTERN.findall(original)
    )
    book = normalize_book(normalize_item(json.loads(original)))
    args.output.write_text(json.dumps(book, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Normalized {match_count} salawat occurrences in {args.output}")


if __name__ == "__main__":
    main()
