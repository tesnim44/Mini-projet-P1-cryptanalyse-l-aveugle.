import streamlit as st


def render_background(active: bool) -> None:
    """Mount an original, silent, low-cost animated background."""
    active_class = "is-analyzing" if active else ""
    st.html(
        f"""
        <div class="cipher-atmosphere {active_class}" aria-hidden="true">
          <div class="glyph-column c1">7 A ⌁ 0 Φ 3 / E 9 ∴ K 1</div>
          <div class="glyph-column c2">∴ C 1 8 / V 0 4 Ψ A 7</div>
          <div class="glyph-column c3">N 2 ⌁ 6 E 9 / 0 K 3 ∴</div>
        </div>
        <style>
          :root {{ color-scheme: light; }}
          .stApp {{ background: #FFFFFF; }}
          .cipher-atmosphere {{ position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; background: #FFFFFF; }}
          .cipher-atmosphere::after {{ content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(255,255,255,.94), rgba(255,255,255,.68) 55%, rgba(255,255,255,.92)), linear-gradient(0deg, rgba(255,255,255,.9), transparent 40%, rgba(255,255,255,.84)); }}
          .glyph-column {{ position: absolute; top: -30vh; color: rgba(23,23,23,.14); font: 500 clamp(11px,1.1vw,15px)/2.45 'IBM Plex Mono', ui-monospace, monospace; letter-spacing: .22em; white-space: pre-line; writing-mode: vertical-rl; text-orientation: mixed; animation: drift 32s linear infinite; }}
          .c1 {{ left: 12%; animation-duration: 35s; }} .c2 {{ left: 74%; opacity:.55; animation-delay:-13s; animation-duration:42s; }} .c3 {{ left: 89%; opacity:.32; animation-delay:-25s; animation-duration:37s; }}
          .cipher-atmosphere.is-analyzing .glyph-column {{ color: rgba(255,45,141,.48); animation-duration: 13s; }}
          @keyframes drift {{ to {{ transform: translateY(165vh); }} }}
          .stApp > header {{ background: transparent; }}
          .st-key-app_shell {{ max-width: 1080px; margin: 0 auto; padding: 1.2rem 1rem 4rem; }}
          .wordmark {{ margin:0; color:#171717; font:700 1.05rem/1 'Space Grotesk', sans-serif; letter-spacing:.16em; }} .wordmark span {{ color:#FF2D8D; }}
          .system-status {{ color:#777777; font:500 .66rem/1 'IBM Plex Mono', ui-monospace, monospace; letter-spacing:.12em; text-align:right; }} .system-status::first-letter {{ color:#198754; }}
          .stage-label {{ margin:4.5rem 0 1rem; color:#FF2D8D; font:500 .7rem/1 'IBM Plex Mono', ui-monospace, monospace; letter-spacing:.16em; }}
          .hero-title,.analysis-title,.results-title {{ margin:0; color:#171717; font:700 clamp(3.15rem, 8.8vw, 7.2rem)/.86 'Space Grotesk',sans-serif; letter-spacing:-.055em; }} .hero-title em,.analysis-title em,.results-title em {{ color:#FF2D8D; font-style:normal; }}
          .hero-copy,.analysis-copy {{ max-width:40rem; margin:1.8rem 0 2.6rem; color:#777777; font-size:1.02rem; line-height:1.65; }}
          .st-key-input_console,.st-key-revelation_panel {{ background:rgba(255,255,255,.94); border:1px solid #E7E7E7; padding:1.25rem; margin-top:1rem; }}
          .st-key-ciphertext textarea {{ background:#FFFFFF; color:#171717; border:1px solid #E7E7E7; border-radius:0; font-family:'IBM Plex Mono', ui-monospace, monospace; line-height:1.6; }} .st-key-ciphertext textarea:focus {{ border-color:#FF2D8D; box-shadow:0 0 0 1px #FF2D8D; }}
          .st-key-initiate_analysis button,.st-key-clear_input button,.st-key-analyse_again button {{ border-radius:0; text-transform:uppercase; letter-spacing:.09em; font-size:.76rem; font-weight:600; }} .st-key-initiate_analysis button {{ background:#FF2D8D; color:#171717; border-color:#FF2D8D; }} .st-key-initiate_analysis button:hover {{ background:#E91E78; color:#171717; border-color:#E91E78; }}
          .analysis-signal {{ display:flex; align-items:center; gap:.8rem; margin:3rem 0 1rem; color:#FF2D8D; font:.72rem/1.4 'IBM Plex Mono', ui-monospace, monospace; letter-spacing:.12em; }} .analysis-signal i {{ height:2px; flex:1; background:#F0F0F0; position:relative; overflow:hidden; }} .analysis-signal i::after {{ content:''; position:absolute; inset:0; background:#FF2D8D; animation:scan 1.8s ease-in-out infinite; }} @keyframes scan {{ from{{transform:translateX(-102%)}} to{{transform:translateX(102%)}} }}
          .st-key-best_plaintext .recovered-text,.st-key-alternative_2 .recovered-text,.st-key-alternative_3 .recovered-text,.st-key-alternative_4 .recovered-text,.st-key-alternative_5 .recovered-text,.st-key-alternative_6 .recovered-text,.st-key-alternative_7 .recovered-text,.st-key-alternative_8 .recovered-text {{ color:#171717; font:500 clamp(1.35rem,3vw,2.3rem)/1.4 'Space Grotesk',sans-serif; white-space:pre-wrap; padding:.75rem 0 1.25rem; }}
          @media (max-width: 640px) {{ .system-status {{ text-align:left; }} .stage-label {{ margin-top:3.5rem; }} .hero-title,.analysis-title,.results-title {{ font-size:3.3rem; }} .glyph-column.c2,.glyph-column.c3 {{ display:none; }} }}
          @media (prefers-reduced-motion: reduce) {{ .glyph-column,.analysis-signal i::after {{ animation:none !important; }} }}
        </style>
        """
    )
