from transformers import GPT2LMHeadModel, GPT2TokenizerFast
import torch
import math

tokenizer = GPT2TokenizerFast.from_pretrained("gpt2")
model = GPT2LMHeadModel.from_pretrained("gpt2")
model.eval()


def calculate_perplexity(text: str) -> float:
    encodings = tokenizer(text, return_tensors="pt", truncation=True, max_length=512)
    with torch.no_grad():
        outputs = model(**encodings, labels=encodings["input_ids"])
    loss = outputs.loss
    return math.exp(loss.item())

def chunk_sentences(sentences, chunk_size=3):
    return [
        " ".join(sentences[i:i+chunk_size])
        for i in range(0, len(sentences), chunk_size)
    ]

def detect_ai_usage(sentences, threshold=80):
    chunks = chunk_sentences(sentences)
    ai_chunks = 0

    for chunk in chunks:
        ppl = calculate_perplexity(chunk)
        if ppl < threshold:
            ai_chunks += 1

    return round((ai_chunks / len(chunks)) * 100, 2) if chunks else 0
