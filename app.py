"""Private Streamlit wrapper for Christmas 2026.
Serves the full interactive site natively via /app/static/index.html
with zero base64 bloat so photos, .opus voice notes, .mp4 videos, Santa,
and all cinema VFX work identically on desktop and mobile phones.
"""
import streamlit as st
import streamlit.components.v1 as components

# Must stay RELATIVE: Streamlit Cloud serves the app under /~/+/, so an
# absolute "/app/static/..." path hits the app shell instead of the static file.
SITE_URL = "./app/static/index.html"

st.set_page_config(
    page_title="Christmas 2026",
    page_icon="✦",
    layout="wide",
    initial_sidebar_state="collapsed",
)

# Remove all Streamlit padding/headers so the site fills 100% of the phone & desktop screen
st.markdown(
    """
    <style>
      html, body, .stApp, [data-testid="stAppViewContainer"], [data-testid="stMain"] {
        margin: 0 !important;
        padding: 0 !important;
        background: #000000 !important;
        overflow: hidden !important;
        height: 100dvh !important;
      }
      header[data-testid="stHeader"],
      [data-testid="stToolbar"],
      [data-testid="stDecoration"],
      footer,
      #MainMenu {
        display: none !important;
      }
      [data-testid="stMainBlockContainer"],
      .block-container {
        padding: 0 !important;
        margin: 0 !important;
        max-width: 100vw !important;
        height: 100dvh !important;
      }
      [data-testid="stCustomComponentV1"],
      iframe {
        position: fixed !important;
        inset: 0 !important;
        width: 100vw !important;
        height: 100dvh !important;
        border: 0 !important;
        display: block !important;
        background: #000000 !important;
      }
      .fullscreen-open-link {
        position: fixed;
        bottom: 14px;
        left: 14px;
        z-index: 999999;
        padding: 5px 11px;
        border-radius: 999px;
        background: rgba(8, 10, 16, 0.72);
        border: 1px solid rgba(214, 181, 109, 0.45);
        color: #F0D99B !important;
        font-size: 11px;
        letter-spacing: 0.08em;
        text-decoration: none;
        backdrop-filter: blur(8px);
        opacity: 0.55;
      }
      .fullscreen-open-link:hover {
        opacity: 1;
      }
    </style>
    <a class="fullscreen-open-link" href="./app/static/index.html" target="_self">Full Screen ↗</a>
    """,
    unsafe_allow_html=True,
)

# Render the full standalone site cleanly inside a full-viewport same-origin iframe.
# (st.iframe treats paths without a leading "/" as raw HTML, so keep components.iframe.)
components.iframe(SITE_URL, height=900, scrolling=True)
