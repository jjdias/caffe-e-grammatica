# Áudio das histórias (voz sintética, provisório)

Este é um **piloto**: as histórias ganham áudio gerado por computador, com uma voz por personagem, para testar como o áudio funciona no site. O plano é trocar, aos poucos, por gravações de falantes nativos.

## Como funciona

- `genera_audio.py` lê uma história (`.mdx`), separa a narração e as falas (`<Battuta chi="…">`), gera cada trecho com a voz do personagem e junta tudo num `.mp3`.
- Ao lado do `.mp3` fica um `.json` com o início e o fim de cada trecho. O site usa esse arquivo para destacar a fala que está tocando e para tocar uma fala só, quando o aluno clica nela.
- As vozes de cada personagem ficam em `voci.json`:
  - `motore`: `piper` ou `kokoro`;
  - `voce`: o nome do modelo de voz;
  - `velocita`: 1 = normal;
  - `semitoni`: muda o tom (negativo = mais grave);
  - `straniero` (Piper): uma voz de outra língua lê os fonemas do italiano, o que dá sotaque estrangeiro (Olga);
  - `fonemi` (Kokoro): troca fonemas, por exemplo para o nome Júlio dito à brasileira.
- Personagens sem voz própria usam `_altro`. Um nome com título ("Signora Pina") usa a voz da última palavra ("Pina"), se existir.
- O player só aparece nas páginas que têm áudio em `public/audio/<livello>/<unita>/<sezione>.mp3`.

## Gerar

Precisa de Python 3, `ffmpeg` (com `rubberband`) e:

```bash
python3 -m venv venv
./venv/bin/pip install piper-tts kokoro-onnx soundfile
```

Baixe os modelos para `scripts/audio/modelli/` (pasta fora do Git):

- Piper (https://huggingface.co/rhasspy/piper-voices): `it_IT-serena-high`, `it_IT-paola-medium`, `it_IT-riccardo-x_low`, `uk_UA-tetiana-high` (`.onnx` e `.onnx.json`);
- Kokoro (https://github.com/thewh1teagle/kokoro-onnx/releases, `model-files-v1.0`): `kokoro-v1.0.onnx` e `voices-v1.0.bin`.

Depois:

```bash
./venv/bin/python scripts/audio/genera_audio.py src/content/corso/a1/03-al-bar-da-davide/3-storia-1.mdx
```

Se você mudar o texto de uma história, gere o áudio de novo. Se o número de trechos do texto e do áudio não bater, o site mostra só o player, sem destacar as falas.

## Licenças das vozes

- Kokoro-82M: Apache 2.0.
- Piper: o programa é de código aberto. Licença dos dados de cada voz: Serena, CC BY 4.0 (exige atribuição, feita na página Sobre); Paola, CC0; Tetiana, Apache 2.0; Riccardo, conjunto M-AILABS (REVISAR a licença antes de publicar em definitivo).
