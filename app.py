import streamlit as st

from services.analysis_service import analyse
from ui.background import render_background
from ui.components import render_input_view
from ui.results import render_results


st.set_page_config(
    page_title="Double chiffre — cryptanalyse",
    page_icon=":material/encrypted:",
    layout="wide",
    initial_sidebar_state="collapsed",
)


def initialise_state() -> None:
    st.session_state.setdefault("ciphertext", "")
    st.session_state.setdefault("analysis_report", None)
    st.session_state.setdefault("analysis_error", None)
    st.session_state.setdefault("analysis_active", False)


def begin_analysis() -> None:
    st.session_state["analysis_active"] = True
    st.session_state["analysis_error"] = None
    st.session_state["analysis_report"] = None


initialise_state()
render_background(active=st.session_state["analysis_active"])

with st.container(key="app_shell"):
    header_left, header_right = st.columns((3, 1), vertical_alignment="center")
    with header_left:
        st.markdown("<p class='wordmark'>DOUBLE CHIFFRE<span>.</span></p>", unsafe_allow_html=True)
        st.caption("AUTOMATED CRYPTANALYSIS SYSTEM / 2026")
    with header_right:
        st.markdown("<p class='system-status'>● LOCAL SYSTEM · READY</p>", unsafe_allow_html=True)

    if st.session_state["analysis_active"]:
        message = st.session_state["ciphertext"].strip()
        if not message:
            st.session_state["analysis_error"] = "Collez un message chiffré avant de lancer l’analyse."
            st.session_state["analysis_active"] = False
            st.rerun()
        else:
            from ui.components import render_analysis_view

            render_analysis_view()
            try:
                with st.status("Exploring hypotheses…", expanded=True) as status:
                    st.caption("The search will report only measurements returned by the engine.")
                    # The real, synchronous search provides every reported measurement.
                    report = analyse(message)
                    st.session_state["analysis_report"] = report
                    status.update(label="Cryptanalysis complete", state="complete", expanded=False)
            except ValueError as error:
                st.session_state["analysis_error"] = str(error)
            finally:
                st.session_state["analysis_active"] = False
            st.rerun()

    elif report := st.session_state.get("analysis_report"):
        render_results(report)
    else:
        render_input_view(on_submit=begin_analysis)
        if error := st.session_state.get("analysis_error"):
            st.error(error, title="Analyse impossible", icon=":material/error:")
