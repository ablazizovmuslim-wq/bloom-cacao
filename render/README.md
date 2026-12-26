# 3D rasmlar qanday yasalgan
`site/img/r/` dagi rasmlar shu Blender skriptlari bilan chizilgan (`pip install bpy scikit-image pillow numpy`).
Skriptlardagi `/tmp/bl/` — ishchi papka. `girl.py` — Shirin (qiz), `box.py` — quti, lenta va bon-bonlar, `bon.py` — bon-bon qatlamlari, `bar.py` — plitka, `kit.py` — tajriba bokslari, `pack.py` — hammasini yengil webp qiladi.
`intro.py` + `sdf.c` — kirish klipi (shokolad sachrashi, qatlamlar, quti, masalliqlar), `introp.py` — ularni `site/img/r/i_*.webp` qiladi. Klipning oʻzi: `site/js/intro.js`. Toʻliq klipni qayta koʻrish: `bloomcacao.uz/?klip`.
`voice.py` + `voice_lines.js` — Shirinning ovozi (`site/voice/`). Ovoz modeli: Silero v5_cis_base_nostress (MIT litsenziya, © Silero Team), soʻzlovchi `uzb_saida` / `ru_saida`. Qizning gaplari yoki taʼm nomlari oʻzgarsa, qaytadan yaratish kerak — aks holda yangi gap faqat yozuvda chiqadi.
**Hozirgi ovoz (26.12.2026):** `site/voice/s2/` — Manus'da tayyor AI ovoz "Leda" bilan oʻqitilgan, `voice_manus.py` saytga moslaydi, gaplar va fayl kodlari `voice_map.json` da. `voice.py` — oldingi (zaxira) ovoz.
