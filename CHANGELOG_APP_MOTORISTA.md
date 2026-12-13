# Alterações do Navigator para corridas locais

## 12 de dezembro de 2026 — Proposta do motorista

- A etapa final de Nova ordem oferece o envio de tarifa fixa quando a empresa habilita a função e publica um teto positivo em centavos.
- O motorista seleciona um passageiro já cadastrado, uma origem e um destino, informa o valor em reais e envia a proposta pelo endpoint autenticado `POST /v1/navigator/fare-proposals`.
- A validação local impede valor inválido ou acima do teto, vendedor/cliente novo, trajeto incompleto e múltiplas paradas. O servidor valida novamente identidade, valor, empresa e rota.
- A proposta não entra na fila offline porque vence em 15 minutos. Em caso de resposta perdida, o rascunho conserva a mesma chave de idempotência para nova tentativa; só sai do telefone após confirmação do servidor.
- Incluídos textos da função nos catálogos existentes e testes para valores, escopo do passageiro, rota, chave estável e ausência de enfileiramento.

Pendente: testar os três aplicativos juntos em ambiente de homologação, oferecer consulta/revogação da proposta ao motorista e concluir a tradução geral do Navigator para português brasileiro.

## 13 de dezembro de 2026 — Sem teto de tarifa

- A proposta agora aparece pela permissão da empresa, sem teto monetário pré-configurado. O motorista informa o preço da corrida concreta; valores positivos e dentro da precisão numérica suportada continuam exigidos.
- Atualizados testes e textos da função. A referência a um teto na entrada de 12 de dezembro descreve a versão intermediária, já substituída.
