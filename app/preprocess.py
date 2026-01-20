import spacy
import re

nlp = spacy.load("en_core_web_sm")

def should_keep_sentence(s: str) -> bool:
    s = s.strip()

    if len(s.split()) < 5:
        return False

    if re.fullmatch(r'[\d\W]+', s):
        return False

    if s.endswith("?"):
        return False

    if s.startswith("$") or "egrep" in s or "`" in s:
        return False

    QUESTION_PATTERNS = (
        "what is", "what are", "why", "how",
        "explain", "define", "discuss",
        "compare", "differentiate", "describe"
    )
    if s.lower().startswith(QUESTION_PATTERNS):
        return False

    return True


def preprocess_text(text: str):
    text = text.lower()
    text = re.sub(r"\s+", " ", text)

    doc = nlp(text)

    clean_sentences = []
    raw_sentences = []
    tokens = []

    for sent in doc.sents:
        sentence_text = sent.text.strip()

        if not should_keep_sentence(sentence_text):
            continue

        raw_sentences.append(sentence_text)

        sent_tokens = [
            token.lemma_
            for token in sent
            if token.is_alpha and not token.is_stop
        ]

        if sent_tokens:
            clean_sentence = " ".join(sent_tokens)
            clean_sentences.append(clean_sentence)
            tokens.extend(sent_tokens)

    clean_text = " ".join(tokens)

    return clean_text, clean_sentences, raw_sentences
