#!/bin/bash
# Instala ou atualiza o SamaNitro:
#   curl -fsSL https://movemontes.github.io/samanitro/instalar.sh | bash
# Baixa a versao mais nova e roda o instalador que vem dentro dela.
principal() {
    [ "$(uname)" = Darwin ] || { echo "O SamaNitro so funciona no Mac."; return 1; }
    local url="${SAMANITRO_ZIP:-https://github.com/movemontes/samanitro/releases/latest/download/SamaNitro-Mac.zip}"
    PASTA=$(mktemp -d) || return 1
    trap 'rm -rf "$PASTA"' EXIT
    echo "Baixando o SamaNitro (cerca de 80 MB)..."
    if ! curl -fL --progress-bar "$url" -o "$PASTA/samanitro.zip"; then
        echo "Nao consegui baixar. Confira a internet e cole a linha de novo."; return 1
    fi
    ditto -x -k "$PASTA/samanitro.zip" "$PASTA/pacote" || { echo "O download veio com defeito. Cole a linha de novo."; return 1; }
    local inst
    inst=$(find "$PASTA/pacote" -maxdepth 2 -name "Instalar SamaNitro.command" | head -1)
    [ -n "$inst" ] || { echo "Nao achei o instalador dentro do pacote."; return 1; }
    bash "$inst" </dev/null
}
principal
