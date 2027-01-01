<h1 align="center"><img src="assets/banner.svg" width="100%" alt="Waguri Agents"></h1>

<p align="center"><strong>Quem aprova a mudança quando o DEV e o QA são agentes de IA?</strong></p>
<p align="center"><a href="https://mariathdev.github.io/WaguriAgents/">Explorar as duas rodadas</a> · <a href="#executar">Executar</a> · <a href="workflow.test.mjs">Ler os testes</a></p>

[![QA identifica uma cobrança de R$ 15 em uma compra de R$ 200](assets/falha.png)](https://mariathdev.github.io/WaguriAgents/)

Uma loja fictícia oferece frete grátis **a partir de R$ 200**. O DEV implementa a condição `subtotal > 20000`, em centavos. Uma compra de R$ 200,01 passa. A de R$ 200,00 ainda paga frete.

<details>
<summary>A fronteira dos R$ 200</summary>

Compare a regra que dispara a correção com o teste que impede a aprovação de uma cobrança indevida.

[Orquestração](workflow.mjs) · [Casos de teste](workflow.test.mjs)

</details>

## O ciclo de correção

| Subtotal | Frete esperado | Primeira entrega | Após a correção |
| ---: | ---: | ---: | ---: |
| R$ 199,99 | R$ 15,00 | R$ 15,00 | R$ 15,00 |
| R$ 200,00 | R$ 0,00 | **R$ 15,00** | R$ 0,00 |
| R$ 200,01 | R$ 0,00 | R$ 0,00 | R$ 0,00 |

1. **DEV** recebe o pedido e propõe uma regra estruturada com operador, limite e valor do frete.
2. **QA** recebe o pedido e a regra em outro contexto. Propõe subtotais para testar.
3. **Orquestrador** combina os casos extras com cinco exemplos obrigatórios. Calcula o valor esperado de forma independente e devolve ao DEV a regra e os casos que falharam.
4. **DEV** troca `>` por `>=`. O QA revisa a nova proposta e o orquestrador executa os testes outra vez.

[Ver a segunda rodada](assets/correcao.png)

O critério de aprovação fica em [workflow.mjs](workflow.mjs). Os agentes não podem apagar testes obrigatórios nem executar código arbitrário. Depois de três tentativas sem sucesso, o fluxo encaminha a tarefa para revisão humana. Respostas inválidas e erros do modelo interrompem a execução.

## Executar

Use Node.js 24. Não há dependências para instalar.

```sh
node --test
node cli.mjs
```

O terminal imprime um relatório JSON com as regras, entradas e resultados por rodada. A CLI sem argumentos e a página pública usam uma **simulação determinística** para que qualquer pessoa consiga reproduzir a falha.

### Com um modelo local

Com o Ollama em execução na porta 11434 e um modelo já instalado, passe o nome listado por `ollama list` ao comando abaixo.

```sh
node cli.mjs NOME_DO_MODELO
```

O [adaptador local](local.mjs) cria duas conversas independentes por rodada. O modelo pode acertar de primeira. O teste do adaptador usa respostas simuladas e roda sem rede.

## Escopo

Construí este exemplo do zero para demonstrar a orquestração entre desenvolvimento e QA. A tarefa, as regras e os dados são fictícios. O exercício cobre uma regra de negócio pequena e não altera repositórios nem faz deploy.

<p align="center"><a href="https://waguri.dev/"><img src="assets/waguri-mark.svg" alt="" width="17" height="19"></a> &nbsp;<sub>Desenvolvido por <a href="https://waguri.dev/">Waguri.dev</a></sub></p>
