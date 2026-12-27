def add(results, plain, score, hypothesis):
    """Regroupe les explications cryptographiques d'un même clair."""
    current = results.get(plain)
    if current is None:
        results[plain] = {"score": score, "hypotheses": [hypothesis]}
        return
    current["score"] = max(current["score"], score)
    current["hypotheses"].append(hypothesis)
