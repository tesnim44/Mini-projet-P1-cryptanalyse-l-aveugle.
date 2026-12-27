import streamlit as st


def clear_message() -> None:
    st.session_state["ciphertext"] = ""
    st.session_state["analysis_report"] = None
    st.session_state["analysis_error"] = None


def render_input_view(on_submit) -> None:
    """The landing stage. Input remains native for keyboard and screen-reader use."""
    st.markdown("<p class='stage-label'>AUTOMATED CRYPTANALYSIS SYSTEM / 2026</p>", unsafe_allow_html=True)
    st.markdown("<h1 class='hero-title'>DECODE THE<br>UNKNOWN<em>.</em></h1>", unsafe_allow_html=True)
    st.markdown(
        "<p class='hero-copy'>Two layers of encryption. Unknown keys. One original message. "
        "An intelligent cryptanalysis engine designed to recover hidden plaintext across French, English, and Arabic.</p>",
        unsafe_allow_html=True,
    )

    with st.container(key="input_console"):
        message = st.text_area(
            "Encrypted message",
            key="ciphertext",
            height=240,
            max_chars=10_000,
            placeholder="Paste your encrypted message here…",
            help="French, English and Arabic are detected automatically. Punctuation and line breaks are preserved.",
        )
        details, clear = st.columns((4, 1), vertical_alignment="center")
        with details:
            st.caption(f"{len(message):,} / 10,000 CHARACTERS · LOCAL BUFFER")
        with clear:
            st.button(
                "Clear",
                icon=":material/close:",
                key="clear_input",
                on_click=clear_message,
                disabled=not bool(message),
                width="stretch",
            )

    st.button(
        "Initiate analysis",
        icon=":material/arrow_outward:",
        key="initiate_analysis",
        type="primary",
        on_click=on_submit,
        width="stretch",
    )
    st.caption("LOCAL CRYPTANALYSIS · OFFLINE PROCESSING")


def render_analysis_view() -> None:
    """An honest indeterminate state while the local engine is working."""
    st.markdown("<p class='stage-label'>STAGE 02 / ANALYSIS</p>", unsafe_allow_html=True)
    st.markdown("<h1 class='analysis-title'>DECRYPTION<br><em>IN PROGRESS</em></h1>", unsafe_allow_html=True)
    st.markdown(
        "<p class='analysis-copy'>Exploring permitted cryptographic hypotheses and ranking recovered language patterns.</p>",
        unsafe_allow_html=True,
    )
    st.markdown(
        "<div class='analysis-signal' aria-label='Cryptographic analysis in progress'>"
        "<span>01</span><i></i><span>VIGENÈRE · CÆSAR · AFFINE · RAIL · COLUMNAR</span><i></i><span>∞</span>"
        "</div>",
        unsafe_allow_html=True,
    )
