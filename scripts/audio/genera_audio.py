"""Gera o áudio (voz sintética, provisório) de uma história do curso, com uma voz por personagem.

Uso (com o ambiente descrito em scripts/audio/README.md):
    python scripts/audio/genera_audio.py src/content/corso/a1/03-al-bar-da-davide/3-storia-1.mdx

Saída: public/audio/<livello>/<unita>/<sezione>.mp3 e .json (início e fim de cada trecho, em segundos).
"""
import json
import os
import re
import subprocess
import sys
import tempfile

import numpy as np
import soundfile as sf

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.abspath(os.path.join(QUI, '..', '..'))
MODELLI = os.environ.get('VOCI_DIR', os.path.join(QUI, 'modelli'))
SR = 24000

VOCI = json.load(open(os.path.join(QUI, 'voci.json'), encoding='utf-8'))

# ---------- leitura do MDX ----------

def pulisci(t: str) -> str:
    t = re.sub(r'\{/\*.*?\*/\}', '', t, flags=re.S)
    t = re.sub(r'<G\b[^>]*>(.*?)</G>', r'\1', t, flags=re.S)
    t = re.sub(r'<[^>]+>', '', t)
    t = re.sub(r'\*\*?([^*]+)\*\*?', r'\1', t)
    t = re.sub(r'\s+', ' ', t)
    return t.strip()


def salta(par: str) -> bool:
    """Títulos, listas, tabelas, citações e blocos que não são parágrafos de narração."""
    p = par.lstrip()
    return p.startswith(('#', '|', '>', '- ', '* ', '1.')) or re.match(r'<(Box|Battuta|div|aside|table|img)\b', p) is not None


def segmenti(mdx: str):
    """Lista de (quem, texto, tipo): tipo = 'narrazione' ou 'battuta'."""
    corpo = re.split(r'^---\s*$', mdx, maxsplit=2, flags=re.M)[2]
    corpo = re.sub(r'<Box\b.*?</Box>', '', corpo, flags=re.S)  # caixas em português
    corpo = re.sub(r'\{/\*.*?\*/\}', '', corpo, flags=re.S)
    out = []
    pos = 0
    for m in re.finditer(r'<Battuta chi="([^"]+)">(.*?)</Battuta>', corpo, flags=re.S):
        prima = corpo[pos:m.start()]
        for par in re.split(r'\n\s*\n', prima):
            if not par.strip() or salta(par):
                continue
            t = pulisci(par)
            if t:
                out.append(('Narratore', t, 'narrazione'))
        out.append((m.group(1), pulisci(m.group(2)), 'battuta'))
        pos = m.end()
    for par in re.split(r'\n\s*\n', corpo[pos:]):
        t = pulisci(par)
        if t and not salta(par):
            out.append(('Narratore', t, 'narrazione'))
    return out

# ---------- síntese ----------

_kokoro = None


def kokoro():
    global _kokoro
    if _kokoro is None:
        from kokoro_onnx import Kokoro
        _kokoro = Kokoro(os.path.join(MODELLI, 'kokoro-v1.0.onnx'), os.path.join(MODELLI, 'voices-v1.0.bin'))
    return _kokoro


def per_tts(testo: str) -> str:
    """Ajustes só para a pronúncia da voz sintética."""
    for a, b in VOCI.get('pronuncia', {}).items():
        testo = re.sub(rf'\b{re.escape(a)}\b', b, testo)
    return testo


def sintetizza(voce: dict, testo: str) -> np.ndarray:
    testo = per_tts(testo)
    if voce['motore'] == 'kokoro':
        k = kokoro()
        fonemi = k.tokenizer.phonemize(testo, 'it')
        for x, y in voce.get('fonemi', {}).items():  # ex.: o nome Júlio dito por um brasileiro
            fonemi = fonemi.replace(x, y)
        audio, sr = k.create(fonemi, voice=voce['voce'], speed=voce.get('velocita', 1.0), is_phonemes=True)
    else:  # piper
        with tempfile.NamedTemporaryFile(suffix='.wav') as f:
            modello = os.path.join(MODELLI, voce['voce'] + '.onnx')
            scala = 1 / voce.get('velocita', 1.0)
            cmd = [os.path.join(os.path.dirname(sys.executable), 'piper'), '-m', modello, '-f', f.name, '--length-scale', str(scala)]
            if voce.get('straniero'):
                # Voz de outra língua lendo os fonemas do italiano: dá um sotaque estrangeiro.
                cfg = json.load(open(modello + '.json', encoding='utf-8'))
                cfg['espeak']['voice'] = 'it'
                c = f.name + '.json'
                json.dump(cfg, open(c, 'w'))
                cmd += ['-c', c]
            subprocess.run(cmd, input=testo.encode(), check=True, capture_output=True)
            audio, sr = sf.read(f.name, dtype='float32')
    return ritocca(audio, sr, voce.get('semitoni', 0))


def ritocca(audio: np.ndarray, sr: int, semitoni: float) -> np.ndarray:
    """Converte para SR e, se pedido, muda o tom (sem mudar a velocidade)."""
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, 'a.wav'), os.path.join(d, 'b.wav')
        sf.write(a, audio, sr)
        filtri = [f'aresample={SR}']
        if semitoni:
            filtri.insert(0, f'rubberband=pitch={2 ** (semitoni / 12):.5f}')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', a, '-af', ','.join(filtri), '-ac', '1', b], check=True)
        out, _ = sf.read(b, dtype='float32')
    return out


def voce_di(chi: str) -> dict:
    p = VOCI['personaggi']
    return p.get(chi) or p.get(chi.split()[-1]) or p['_altro']


def genera(percorso_mdx: str) -> None:
    rel = os.path.relpath(os.path.abspath(percorso_mdx), os.path.join(RADICE, 'src', 'content', 'corso'))
    livello, unita, file = rel.split(os.sep)
    sezione = re.sub(r'^\d+-', '', os.path.splitext(file)[0])
    segs = segmenti(open(percorso_mdx, encoding='utf-8').read())
    pezzi, tempi, t = [], [], 0.0
    pausa = lambda s: np.zeros(int(SR * s), dtype='float32')
    pezzi.append(pausa(0.3)); t += 0.3
    for i, (chi, testo, tipo) in enumerate(segs):
        a = sintetizza(voce_di(chi), testo)
        tempi.append({'chi': chi, 'tipo': tipo, 'inizio': round(t, 2), 'fine': round(t + len(a) / SR, 2)})
        pezzi.append(a); t += len(a) / SR
        p = 0.6 if tipo == 'narrazione' or (i + 1 < len(segs) and segs[i + 1][2] == 'narrazione') else 0.35
        pezzi.append(pausa(p)); t += p
        print(f'{tempi[-1]["inizio"]:7.2f}  {chi:12} {testo[:70]}')
    dest = os.path.join(RADICE, 'public', 'audio', livello, unita)
    os.makedirs(dest, exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        sf.write(f.name, np.concatenate(pezzi), SR)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f.name, '-af', 'loudnorm=I=-18:TP=-1.5',
                        '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '48k', os.path.join(dest, sezione + '.mp3')], check=True)
    json.dump({'durata': round(t, 2), 'segmenti': tempi}, open(os.path.join(dest, sezione + '.json'), 'w'), ensure_ascii=False)
    print('→', os.path.relpath(os.path.join(dest, sezione + '.mp3'), RADICE), f'({t:.0f} s)')


if __name__ == '__main__':
    for p in sys.argv[1:]:
        genera(p)
