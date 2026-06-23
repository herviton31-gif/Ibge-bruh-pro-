
UPDATE public.topics SET resumo = $$
## Interpretação de Texto

**Ideia principal**: é a tese que o autor defende. Aparece geralmente no 1º parágrafo (tópico frasal) ou na conclusão.

**Tipos de questão mais cobrados**:
- Inferência (o que se deduz, sem estar escrito literalmente)
- Pressuposto (ideia implícita aceita como verdadeira)
- Síntese (qual frase resume melhor o texto)
- Função do parágrafo (introduzir, exemplificar, refutar...)

**Dicas de prova IBGE**:
1. Leia o enunciado ANTES do texto — saiba o que procurar.
2. Marque conectivos: "porém", "logo", "entretanto" mudam a direção do raciocínio.
3. Cuidado com extrapolações: a alternativa correta NÃO traz informações fora do texto.
4. "Pode-se inferir" ≠ "está afirmado". Inferência exige base textual.

**Pegadinhas clássicas**:
- Trocar uma palavra por sinônimo errado (mudando o sentido).
- Generalizar ("sempre", "todos") quando o texto usou "geralmente".
$$ WHERE nome = 'Interpretação de Texto';

UPDATE public.topics SET resumo = $$
## Ortografia e Acentuação (Acordo Ortográfico)

**Mudanças principais**:
- Caiu o trema (exceto nomes próprios estrangeiros)
- Caiu o acento de "ditongos abertos ei/oi" em paroxítonas: ideia, heroico, jiboia
- Caiu o acento diferencial: pelo/pêlo → pelo (substantivo); para/pára → para
- Hiatos "oo" e "ee" perdem acento: voo, creem, leem

**Mantêm acento**:
- Oxítonas terminadas em a(s), e(s), o(s), em, ens: café, parabéns, refém
- Paroxítonas terminadas em l, n, r, x, ps, ã, um, ditongo: fácil, hífen, caráter
- Proparoxítonas: TODAS são acentuadas

**Hífen — usar quando**:
- Prefixo terminar com a mesma letra que inicia a 2ª palavra: micro-ondas, anti-inflamatório
- Antes de h: super-homem, anti-herói
- Prefixos "sub", "ab", "ob" + r: sub-região

**Não usar hífen**:
- Letras diferentes: autoescola, antirreligioso (dobra o r/s)
$$ WHERE nome = 'Ortografia e Acentuação';

UPDATE public.topics SET resumo = $$
## Concordância Verbal e Nominal

### Verbal — regras-chave
1. **Verbo concorda com o sujeito** em pessoa e número.
2. **Sujeito composto antes do verbo** → plural: "João e Maria chegaram".
3. **"Fazer" indicando tempo decorrido** → impessoal: "Faz 3 anos" (nunca "fazem").
4. **"Haver" no sentido de existir** → impessoal: "Havia muitos alunos" (nunca "haviam").
5. **Expressões "a maioria de", "grande parte de" + plural** → admite verbo no singular ou plural: "A maioria dos alunos passou/passaram".

### Nominal — regras-chave
1. **Adjetivo após substantivos** → concorda com o mais próximo ou vai para o plural masculino: "rapaz e moça bonita" / "rapaz e moça bonitos".
2. **"É proibido", "é necessário"** → invariável SEM artigo: "É proibido entrada". COM artigo: "É proibida a entrada".
3. **"Anexo, incluso, obrigado"** → concordam com o substantivo: "Seguem anexas as planilhas".
4. **"Bastante"** como adjetivo varia: "Há bastantes motivos". Como advérbio NÃO varia: "Estudei bastante".
$$ WHERE nome = 'Concordância Verbal e Nominal';

UPDATE public.topics SET resumo = $$
## Proporção e Regra de Três

### Direta (grandezas variam no mesmo sentido)
Se A aumenta, B aumenta. Ex.: trabalhadores × produção.
`A1/A2 = B1/B2` → multiplique cruzado.

### Inversa (grandezas variam em sentidos opostos)
Se A aumenta, B diminui. Ex.: trabalhadores × tempo.
`A1/A2 = B2/B1` → invertem-se as razões antes de cruzar.

### Composta (3+ grandezas)
1. Fixe a coluna do que você quer descobrir.
2. Compare cada outra coluna com a fixa: é direta ou inversa?
3. Inverta as inversas e multiplique tudo.

**Exemplo IBGE**: 5 recenseadores fazem 200 entrevistas em 4 dias. Quantos dias 10 recenseadores fazem 800 entrevistas?

| Recens. | Entrev. | Dias |
|---------|---------|------|
| 5       | 200     | 4    |
| 10      | 800     | x    |

- Recens. × Dias → INVERSA (inverte: 10/5)
- Entrev. × Dias → DIRETA (mantém: 800/200)

`4/x = (5/10) × (800/200) = 0,5 × 4 = 2` → x = 4/2... corrigindo: `x/4 = (5/10) × (800/200) = 2` → x = 8 dias.
$$ WHERE nome = 'Proporção e Regra de Três';

UPDATE public.topics SET resumo = $$
## Porcentagem

**Conversões**:
- 25% = 25/100 = 0,25
- "x%" de N = (x/100) × N

**Aumentos sucessivos** — NÃO some os percentuais!
- Aumento de 10% e depois 20% → multiplique: 1,10 × 1,20 = 1,32 → aumento total de 32% (não 30%).

**Descontos sucessivos**:
- Desconto de 10% e 20% → 0,90 × 0,80 = 0,72 → desconto total de 28%.

**Aumento seguido de desconto do mesmo % volta ao original?** NÃO.
- 100 → +10% = 110 → -10% = 99. Sempre fica menor.

**Variação percentual**: `(Vf - Vi)/Vi × 100%`.

**Fator multiplicativo**:
- Aumento de x% → multiplique por (1 + x/100).
- Desconto de x% → multiplique por (1 - x/100).
$$ WHERE nome = 'Porcentagem';

UPDATE public.topics SET resumo = $$
## Lógica Proposicional

### Conectivos e símbolos
| Nome | Símbolo | Lê-se |
|------|---------|-------|
| Negação | ~p ou ¬p | "não p" |
| Conjunção | p ∧ q | "p e q" |
| Disjunção | p ∨ q | "p ou q" |
| Condicional | p → q | "se p então q" |
| Bicondicional | p ↔ q | "p se e somente se q" |

### Tabela-verdade resumida
- **∧ (E)**: só é V quando AMBAS são V.
- **∨ (OU)**: só é F quando AMBAS são F.
- **→ (SE..ENTÃO)**: só é F quando V → F.
- **↔ (SSE)**: V quando ambas têm o mesmo valor.

### Equivalências MUITO cobradas
- `p → q` ≡ `~q → ~p` (contrapositiva)
- `p → q` ≡ `~p ∨ q`
- `~(p ∧ q)` ≡ `~p ∨ ~q` (De Morgan)
- `~(p ∨ q)` ≡ `~p ∧ ~q`

### Negação de quantificadores
- "Todo A é B" → "Existe A que NÃO é B"
- "Algum A é B" → "Nenhum A é B"
$$ WHERE nome = 'Lógica Proposicional';

UPDATE public.topics SET resumo = $$
## Lei 8.112/90 — Regime Jurídico dos Servidores Federais

### Provimento
- Formas: nomeação, promoção, readaptação, reversão, aproveitamento, reintegração, recondução.
- **Estabilidade**: 3 anos de efetivo exercício + avaliação de desempenho.
- **Estágio probatório**: 3 anos (alinhado com EC 19/98).

### Direitos e Vantagens
- Vencimento, vantagens (indenizações, gratificações, adicionais).
- Férias: 30 dias, com adicional de 1/3.
- Licenças: tratamento de saúde, gestante (120 dias), paternidade (5 dias), capacitação, interesse particular.

### Deveres (Art. 116)
- Exercer com zelo, ser leal, observar normas, atender com presteza, levar irregularidades ao conhecimento da autoridade.

### Proibições (Art. 117)
- Ausentar-se sem prévia autorização, retirar documento sem autorização, valer-se do cargo, participar de gerência de empresa privada.

### Penalidades (Art. 127)
1. Advertência
2. Suspensão (até 90 dias)
3. Demissão
4. Cassação de aposentadoria
5. Destituição de cargo em comissão

### Demissão (Art. 132) — hipóteses
Crime contra a administração, abandono de cargo (30+ dias), inassiduidade habitual (60 dias intercalados em 12 meses), improbidade, insubordinação grave, ofensa física em serviço, corrupção.
$$ WHERE nome = 'Lei 8.112/90';

UPDATE public.topics SET resumo = $$
## Código de Ética — Decreto 1.171/94

### Princípios fundamentais
- **Dignidade, decoro, zelo, eficácia e consciência** dos princípios morais.
- O equilíbrio entre LEGALIDADE e MORALIDADE é a base da decisão do servidor.

### Deveres (Seção II)
- Ser probo, reto, leal e justo.
- Tratar com urbanidade.
- Ser cortês, ter disponibilidade e atenção.
- Manter sigilo.
- Comunicar imediatamente irregularidades.
- Apresentar-se com vestuário adequado.

### Vedações
- Usar cargo para obter vantagem indevida.
- Prejudicar deliberadamente colega.
- Pleitear como advogado/procurador contra a Administração.
- Aceitar presentes/comissões.
- Alterar conteúdo de documentos.
- Deixar de utilizar avanços técnicos disponíveis.

### Comissão de Ética
Toda repartição deve ter uma. Aplica a única penalidade: **CENSURA**. Encaminha outras propostas à autoridade competente.
$$ WHERE nome = 'Código de Ética (Decreto 1.171/94)';

UPDATE public.topics SET resumo = $$
## Censo Demográfico

**O que é**: maior operação estatística do Brasil, realizada pelo **IBGE** a cada **10 anos** (decenal).

**Objetivos**:
- Contar a população.
- Identificar características demográficas, sociais e econômicas.
- Subsidiar políticas públicas e a distribuição de recursos do FPM (Fundo de Participação dos Municípios).

**Estrutura operacional**:
- **Recenseador**: coleta os dados em campo, casa a casa.
- **Agente Censitário Supervisor (ACS)**: coordena, treina e supervisiona equipe de recenseadores.
- **Agente Censitário de Informática (ACI)**: instala, configura e dá suporte aos equipamentos (DMC, redes, sistemas) do posto censitário.
- **Agente Censitário Municipal/Regional**: gestão local da operação.

**Instrumentos de coleta**:
- **DMC** (Dispositivo Móvel de Coleta) — smartphone/tablet utilizado pelo recenseador.
- **Questionário Básico** (curto, aplicado a TODOS os domicílios).
- **Questionário da Amostra** (mais detalhado, aplicado a uma amostra).

**Setor censitário**: menor unidade territorial usada na coleta. Cada município é dividido em setores, cabendo um recenseador por setor (em média).

**Sigilo (Lei 5.534/68)**: as informações coletadas são de uso EXCLUSIVAMENTE estatístico. Não podem ser usadas para fins fiscais, judiciais ou de investigação.
$$ WHERE nome = 'Censo Demográfico';

UPDATE public.topics SET resumo = $$
## Componentes de Hardware

### CPU (Processador)
- **ULA** (Unidade Lógica e Aritmética): executa operações.
- **UC** (Unidade de Controle): coordena instruções.
- **Registradores**: memória ultra-rápida interna.
- **Cache** L1/L2/L3: memória rápida entre CPU e RAM.

### Memórias
| Tipo | Volátil? | Função |
|------|----------|--------|
| RAM | Sim | Processamento ativo |
| ROM/BIOS/UEFI | Não | Boot e firmware |
| Cache | Sim | Acesso rápido pela CPU |
| HD/SSD | Não | Armazenamento permanente |

**SSD vs HD**: SSD é mais rápido, sem partes móveis, mais caro por GB.

### Barramentos
- **Frontside Bus**: liga CPU à memória.
- **PCI Express**: conecta placas (GPU, rede).
- **SATA/NVMe**: discos.

### Periféricos
- **Entrada**: teclado, mouse, scanner, leitor biométrico.
- **Saída**: monitor, impressora, alto-falante.
- **Mistos**: tela touch, modem, placa de rede, multifuncional.

### Unidades
1 KB = 1024 B • 1 MB = 1024 KB • 1 GB = 1024 MB • 1 TB = 1024 GB
$$ WHERE nome = 'Componentes de Hardware';

UPDATE public.topics SET resumo = $$
## Redes TCP/IP

### Modelo OSI (7 camadas) × TCP/IP (4 camadas)
| OSI | TCP/IP | Exemplos |
|-----|--------|----------|
| Aplicação, Apresentação, Sessão | **Aplicação** | HTTP, HTTPS, FTP, DNS, SMTP, SSH |
| Transporte | **Transporte** | TCP, UDP |
| Rede | **Internet** | IP, ICMP, ARP |
| Enlace, Física | **Acesso à Rede** | Ethernet, Wi-Fi |

### TCP vs UDP
- **TCP**: orientado a conexão, confiável, ordenado (HTTP, FTP, SMTP).
- **UDP**: sem conexão, rápido, sem garantia (DNS, streaming, VoIP).

### Endereçamento IPv4
- 32 bits, formato `192.168.1.10`.
- **Máscara /24** = 255.255.255.0 → 256 endereços (254 utilizáveis).
- **Privados (RFC 1918)**: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.

### Portas comuns
| Serviço | Porta |
|---------|-------|
| HTTP | 80 |
| HTTPS | 443 |
| SSH | 22 |
| FTP | 21 |
| DNS | 53 |
| SMTP | 25 |

### Equipamentos por camada
- **Hub**: camada 1 (física).
- **Switch**: camada 2 (enlace, usa MAC).
- **Roteador**: camada 3 (rede, usa IP).
$$ WHERE nome = 'Redes TCP/IP';

UPDATE public.topics SET resumo = $$
## Windows 10/11 para Concursos

### Atalhos essenciais
| Atalho | Ação |
|--------|------|
| Win + E | Explorador de Arquivos |
| Win + R | Executar |
| Win + L | Bloquear |
| Win + D | Mostrar desktop |
| Win + I | Configurações |
| Ctrl + Shift + Esc | Gerenciador de Tarefas |
| Ctrl + Alt + Del | Tela de segurança |
| Alt + Tab | Alternar janelas |
| Print Screen | Captura de tela |

### Comandos "Executar" (Win+R)
- `cmd` — Prompt
- `powershell` — PowerShell
- `regedit` — Editor do Registro
- `msconfig` — Configuração do sistema
- `services.msc` — Serviços
- `diskmgmt.msc` — Gerenciamento de disco
- `gpedit.msc` — Política de grupo

### Estrutura de arquivos
- **NTFS**: sistema de arquivos padrão (suporta permissões, criptografia EFS, compressão).
- **FAT32**: limite de 4GB por arquivo, usado em pendrives antigos.
- **exFAT**: para mídia removível grande.

### Permissões NTFS
Controle total, Modificar, Ler e executar, Listar conteúdo, Leitura, Gravar.

### PowerShell — comandos básicos
- `Get-Process`, `Get-Service`, `Get-EventLog`, `Test-Connection` (ping).
$$ WHERE nome = 'Windows 10/11';

UPDATE public.topics SET resumo = $$
## Linux Básico

### Estrutura de diretórios (FHS)
| Diretório | Conteúdo |
|-----------|----------|
| `/` | Raiz |
| `/bin` | Binários essenciais (ls, cp, mv) |
| `/sbin` | Binários do sistema (root) |
| `/etc` | Arquivos de **configuração** |
| `/home` | Diretórios dos usuários |
| `/root` | Home do superusuário |
| `/var` | Logs, caches, dados variáveis |
| `/tmp` | Temporários (apagado no boot) |
| `/usr` | Programas instalados |
| `/dev` | Dispositivos |
| `/proc` | Processos e kernel (virtual) |
| `/boot` | Kernel e bootloader |

### Comandos essenciais
- `ls -la` — lista todos, formato longo
- `cd`, `pwd` — navegar
- `cp`, `mv`, `rm` — copiar, mover, remover
- `mkdir`, `rmdir`, `touch` — criar
- `cat`, `less`, `head`, `tail` — visualizar
- `grep`, `find`, `locate` — buscar
- `chmod`, `chown` — permissões e dono
- `ps`, `top`, `htop`, `kill` — processos
- `df -h`, `du -sh` — espaço
- `sudo`, `su` — privilégios

### Permissões — chmod numérico
- 4 = read (r), 2 = write (w), 1 = execute (x).
- `chmod 755` → rwx r-x r-x (dono/grupo/outros).
- `chmod 644` → rw- r-- r--.

### Pipes e redirecionamento
- `|` — saída de um vira entrada do outro: `ps aux | grep apache`.
- `>` — redireciona para arquivo (sobrescreve).
- `>>` — anexa ao arquivo.
$$ WHERE nome = 'Linux básico';

UPDATE public.topics SET resumo = $$
## SQL — SELECT e JOIN

### SELECT básico
```sql
SELECT coluna1, coluna2 FROM tabela
WHERE condicao
ORDER BY coluna ASC|DESC
LIMIT n;
```

### Cláusulas e ordem lógica
1. FROM
2. JOIN
3. WHERE
4. GROUP BY
5. HAVING (filtra GRUPOS)
6. SELECT
7. ORDER BY
8. LIMIT

> **WHERE** filtra linhas; **HAVING** filtra grupos (após GROUP BY).

### DISTINCT — remove duplicatas
`SELECT DISTINCT cidade FROM clientes;`

### JOINS
| Tipo | Retorna |
|------|---------|
| INNER JOIN | Só registros com correspondência nas duas tabelas |
| LEFT JOIN | Todos da esquerda + correspondentes da direita |
| RIGHT JOIN | Todos da direita + correspondentes da esquerda |
| FULL JOIN | Todos de ambas |
| CROSS JOIN | Produto cartesiano |

```sql
SELECT p.nome, c.descricao
FROM produtos p
INNER JOIN categorias c ON p.categoria_id = c.id;
```

### Funções de agregação
- `COUNT(*)`, `SUM(coluna)`, `AVG(coluna)`, `MAX()`, `MIN()`.

```sql
SELECT categoria, COUNT(*) AS total
FROM produtos
GROUP BY categoria
HAVING COUNT(*) > 10
ORDER BY total DESC;
```
$$ WHERE nome = 'SQL - SELECT/JOIN';

UPDATE public.topics SET resumo = $$
## Princípios da Segurança da Informação (CID)

### Tríade clássica
- **Confidencialidade**: só quem é autorizado acessa a informação. Garantida por: criptografia, controle de acesso, senhas.
- **Integridade**: a informação não pode ser alterada de forma não autorizada. Garantida por: hash (MD5, SHA-256), assinatura digital, controle de versão.
- **Disponibilidade**: a informação está acessível quando necessária. Garantida por: redundância, backup, failover, proteção contra DDoS.

### Princípios complementares
- **Autenticidade**: garantir que a origem é quem diz ser (assinatura digital, certificado).
- **Não-repúdio**: o autor não pode negar que enviou (assinatura digital).
- **Legalidade**: conformidade com leis (LGPD).

### Mecanismos
| Objetivo | Mecanismo |
|----------|-----------|
| Confidencialidade | Criptografia simétrica (AES) ou assimétrica (RSA) |
| Integridade | Hash (SHA-256) |
| Autenticidade | Certificado digital (ICP-Brasil) |
| Disponibilidade | Backup, redundância, balanceamento |

### Criptografia
- **Simétrica**: mesma chave criptografa e descriptografa. Rápida. Ex.: AES.
- **Assimétrica**: par de chaves (pública + privada). Lenta, segura. Ex.: RSA.
- **Híbrida** (HTTPS): assimétrica para trocar a chave, simétrica para os dados.
$$ WHERE nome = 'Princípios CID';

UPDATE public.topics SET resumo = $$
## Backup e Malware

### Tipos de Backup
| Tipo | O que copia | Tempo | Restauração |
|------|-------------|-------|-------------|
| **Completo (Full)** | TODOS os dados | Lento | Rápida (1 mídia) |
| **Incremental** | Alterados desde o ÚLTIMO backup (qualquer tipo) | Rápido | Lenta (full + todos incrementais) |
| **Diferencial** | Alterados desde o último FULL | Médio | Média (full + último diferencial) |

> Regra prática: combine 1 Full semanal + Incrementais ou Diferenciais diários.

### Regra 3-2-1
- **3** cópias dos dados
- **2** mídias diferentes
- **1** cópia off-site (fora do prédio/em nuvem)

### Principais Malwares
| Tipo | O que faz |
|------|-----------|
| Vírus | Se anexa a arquivos legítimos, requer execução |
| Worm | Se replica sozinho pela rede |
| Trojan | Disfarçado de software legítimo |
| Ransomware | Criptografa dados e exige resgate |
| Spyware | Espiona o usuário |
| Keylogger | Captura teclas digitadas |
| Adware | Exibe propaganda invasiva |
| Rootkit | Esconde a presença de outros malwares |
| Backdoor | Cria porta dos fundos de acesso |
| Botnet | Rede de máquinas zumbis controladas remotamente |

### Engenharia Social
- **Phishing**: e-mail/site falso para roubar credenciais.
- **Spear phishing**: phishing direcionado a uma pessoa específica.
- **Vishing**: phishing por voz/telefone.
- **Smishing**: phishing por SMS.

### Defesas
Antivírus atualizado, firewall, EDR, MFA (autenticação de múltiplos fatores), patches em dia, conscientização do usuário.
$$ WHERE nome = 'Backup e Malware';
