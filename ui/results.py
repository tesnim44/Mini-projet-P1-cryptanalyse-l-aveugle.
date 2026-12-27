from html import escape

import streamlit as st


def _hypothesis_label(hypothesis: dict) -> str:
    return (
        f"{hypothesis['premiere_methode']} ({hypothesis['premier_parametre']})"
        f" → {hypothesis['seconde_methode']} ({hypothesis['second_parametre']})"
    )


def _render_plaintext(candidate: dict, key: str) -> None:
    direction = "rtl" if candidate["langue"] == "Arabe" else "ltr"
    alignment = "right" if direction == "rtl" else "left"
    with st.container(key=key):
        st.markdown(
            f"<div class='recovered-text' dir='{direction}' style='text-align:{alignment}'>"
            f"{escape(candidate['texte'])}</div>",
            unsafe_allow_html=True,
        )


def _start_another() -> None:
    st.session_state["analysis_report"] = None
    st.session_state["analysis_error"] = None
    st.session_state["ciphertext"] = ""


def _language_label(label: str) -> str:
    return {"Français": "FRENCH", "Anglais": "ENGLISH", "Arabe": "ARABIC"}.get(label, label.upper())


def _confidence_label(label: str) -> str:
    return {
        "Confiance élevée": "HIGH",
        "Confiance moyenne": "MEDIUM",
        "Confiance faible": "LOW",
        "Résultat ambigu": "AMBIGUOUS",
    }.get(label, label.upper())


def render_results(report: dict) -> None:
    if not report["resultats"]:
        st.warning("No candidate could be ranked for this message.", title="No recovered plaintext")
        st.button("Analyze another message", on_click=_start_another, icon=":material/restart_alt:")
        return

    best = report["resultats"][0]
    st.markdown("<p class='stage-label'>ANALYSIS COMPLETE</p>", unsafe_allow_html=True)
    st.markdown("<h1 class='results-title'>PLAINTEXT<br>RECOVERED<em>.</em></h1>", unsafe_allow_html=True)
    if not report["complet"]:
        st.warning(
            "The calculation limit was reached; this is the best available selection.",
            title="Partial search",
            icon=":material/timer_off:",
        )

    with st.container(key="revelation_panel"):
        _render_plaintext(best, "best_plaintext")
        st.code(best["texte"], language=None, line_numbers=False)
        st.caption("Use the copy control on the recovered text above to copy the plaintext.")

    language, confidence, duration = st.columns(3)
    language.metric("Detected language", _language_label(best["langue"]))
    confidence.metric("Confidence", _confidence_label(best["confiance"]))
    duration.metric("Processing time", f"{report['duree']:.3f} S")
    st.caption(best["explication_confiance"])

    if best["confiance"] in {"Confiance faible", "Résultat ambigu"}:
        st.warning(
            "Treat this reading as a hypothesis and compare it with the alternatives below.",
            title="Interpret with care",
            icon=":material/warning:",
        )

    with st.expander("Cryptographic analysis", icon=":material/key:"):
        st.caption(f"{report['testes']:,} evaluated hypotheses · {'complete' if report['complet'] else 'partial'} search")
        st.markdown("**Possible encryption methods**")
        for hypothesis in best["hypotheses"][:6]:
            st.code(_hypothesis_label(hypothesis), language=None)
        remaining = len(best["hypotheses"]) - 6
        if remaining > 0:
            st.caption(f"+ {remaining} equivalent explanation(s)")

    with st.expander("Equivalence analysis", icon=":material/account_tree:"):
        if best["hypothese_equivalente"]:
            st.info(
                "Different allowed hypotheses recover the same plaintext. The plaintext is recovered, but the encryption order is not independently established.",
                title="Equivalent explanations",
                icon=":material/account_tree:",
            )
        else:
            st.caption("One retained explanation led to this plaintext. Recovery alone does not prove an encryption order.")

    alternatives = report["resultats"][1:]
    if alternatives:
        with st.expander("Alternative candidates", icon=":material/format_list_numbered:"):
            for rank, candidate in enumerate(alternatives, start=2):
                st.markdown(f"**#{rank} · {_language_label(candidate['langue'])} · score {candidate['score']:.2f}**")
                _render_plaintext(candidate, f"alternative_{rank}")
                st.caption(_hypothesis_label(candidate["hypotheses"][0]))

    with st.expander("Performance", icon=":material/query_stats:"):
        st.caption(f"Total analysis time: {report['duree']:.3f} seconds")
        st.caption(f"Hypotheses evaluated: {report['testes']:,}")
        status = "within" if report["duree"] <= 15 else "exceeded"
        st.caption(f"Performance status: {status} the 15-second target.")

    with st.container(horizontal=True):
        st.button("Analyze another message", icon=":material/restart_alt:", key="analyse_again", on_click=_start_another)
