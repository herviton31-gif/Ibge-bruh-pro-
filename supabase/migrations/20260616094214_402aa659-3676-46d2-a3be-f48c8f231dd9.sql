
-- ============ SUBJECTS ============
INSERT INTO public.subjects (nome, slug, cargo, icone, ordem) VALUES
('Língua Portuguesa', 'portugues-acs', 'ACS', '📖', 1),
('Raciocínio Lógico-Matemático', 'rlm-acs', 'ACS', '🧮', 2),
('Ética no Serviço Público', 'etica-acs', 'ACS', '⚖️', 3),
('Noções de Administração', 'adm-acs', 'ACS', '📊', 4),
('Conhecimentos Técnicos IBGE (ACS)', 'tecnico-acs', 'ACS', '🗺️', 5),
('Liderança e Gestão de Equipes', 'lideranca-acs', 'ACS', '👥', 6),

('Língua Portuguesa', 'portugues-aci', 'ACI', '📖', 1),
('Raciocínio Lógico-Matemático', 'rlm-aci', 'ACI', '🧮', 2),
('Ética no Serviço Público', 'etica-aci', 'ACI', '⚖️', 3),
('Hardware e Redes', 'hardware-aci', 'ACI', '🖥️', 4),
('Sistemas Operacionais (Windows/Linux)', 'so-aci', 'ACI', '💻', 5),
('Banco de Dados e SQL', 'bd-aci', 'ACI', '🗄️', 6),
('Segurança da Informação', 'seg-aci', 'ACI', '🔒', 7),
('Suporte e Atendimento ao Usuário', 'suporte-aci', 'ACI', '🎧', 8);

-- ============ TOPICS (alguns por matéria) ============
INSERT INTO public.topics (subject_id, nome, resumo, ordem)
SELECT id, t.nome, t.resumo, t.ordem FROM public.subjects, (VALUES
  ('Interpretação de Texto', 'Compreender ideias principais, inferências e coesão.', 1),
  ('Ortografia e Acentuação', 'Regras atuais do acordo ortográfico.', 2),
  ('Concordância Verbal e Nominal', 'Casos clássicos e exceções cobradas em prova.', 3)
) AS t(nome, resumo, ordem)
WHERE slug IN ('portugues-acs','portugues-aci');

INSERT INTO public.topics (subject_id, nome, resumo, ordem)
SELECT id, t.nome, t.resumo, t.ordem FROM public.subjects, (VALUES
  ('Proporção e Regra de Três', 'Direta e inversa.', 1),
  ('Porcentagem', 'Aumentos, descontos sucessivos.', 2),
  ('Lógica Proposicional', 'Conectivos, tabelas-verdade, equivalências.', 3)
) AS t(nome, resumo, ordem)
WHERE slug IN ('rlm-acs','rlm-aci');

INSERT INTO public.topics (subject_id, nome, resumo, ordem)
SELECT id, t.nome, t.resumo, t.ordem FROM public.subjects, (VALUES
  ('Lei 8.112/90', 'Regime jurídico dos servidores federais.', 1),
  ('Código de Ética (Decreto 1.171/94)', 'Deveres e vedações do servidor.', 2)
) AS t(nome, resumo, ordem)
WHERE slug IN ('etica-acs','etica-aci');

INSERT INTO public.topics (subject_id, nome, resumo, ordem) 
SELECT id, 'Censo Demográfico', 'Conceitos, finalidade e operacionalização do Censo.', 1
FROM public.subjects WHERE slug = 'tecnico-acs';

INSERT INTO public.topics (subject_id, nome, resumo, ordem)
SELECT id, t.nome, t.resumo, t.ordem FROM public.subjects, (VALUES
  ('Componentes de Hardware', 'CPU, RAM, armazenamento, periféricos.', 1),
  ('Redes TCP/IP', 'Modelos OSI/TCP, IP, máscaras, DNS.', 2)
) AS t(nome, resumo, ordem)
WHERE slug = 'hardware-aci';

INSERT INTO public.topics (subject_id, nome, resumo, ordem)
SELECT id, t.nome, t.resumo, t.ordem FROM public.subjects, (VALUES
  ('Windows 10/11', 'Comandos, ferramentas, prompt.', 1),
  ('Linux básico', 'Estrutura de diretórios e comandos de terminal.', 2)
) AS t(nome, resumo, ordem)
WHERE slug = 'so-aci';

INSERT INTO public.topics (subject_id, nome, resumo, ordem)
SELECT id, 'SQL - SELECT/JOIN', 'Consultas básicas, filtros e junções.', 1
FROM public.subjects WHERE slug = 'bd-aci';

INSERT INTO public.topics (subject_id, nome, resumo, ordem)
SELECT id, t.nome, t.resumo, t.ordem FROM public.subjects, (VALUES
  ('Princípios CID', 'Confidencialidade, Integridade, Disponibilidade.', 1),
  ('Backup e Malware', 'Tipos de backup e ameaças comuns.', 2)
) AS t(nome, resumo, ordem)
WHERE slug = 'seg-aci';

-- ============ VIDEOS (YouTube IDs reais de canais de concurso) ============
INSERT INTO public.videos (titulo, youtube_id, professor, duracao_min, cargo, subject_id)
SELECT 'Interpretação de Texto para Concursos', 'fM0aMW6Kx0M', 'Prof. Pamba', 35, 'AMBOS', id
FROM public.subjects WHERE slug = 'portugues-acs';

INSERT INTO public.videos (titulo, youtube_id, professor, duracao_min, cargo, subject_id)
SELECT 'Concordância Verbal - Aula Completa', 'd9aDp-9oJ7E', 'Prof. Noslen', 42, 'AMBOS', id
FROM public.subjects WHERE slug = 'portugues-acs';

INSERT INTO public.videos (titulo, youtube_id, professor, duracao_min, cargo, subject_id)
SELECT 'Raciocínio Lógico - Proposições', 'TdHj3hRY-9Y', 'Prof. Sérgio Carvalho', 50, 'AMBOS', id
FROM public.subjects WHERE slug = 'rlm-acs';

INSERT INTO public.videos (titulo, youtube_id, professor, duracao_min, cargo, subject_id)
SELECT 'Lei 8.112 - Regime Jurídico Único', 'qfYbW8jX1aM', 'Prof. Herbert Almeida', 60, 'AMBOS', id
FROM public.subjects WHERE slug = 'etica-acs';

INSERT INTO public.videos (titulo, youtube_id, professor, duracao_min, cargo, subject_id)
SELECT 'Censo IBGE - O que é e como funciona', 'p3Y9xKfPYjY', 'IBGE Oficial', 15, 'ACS', id
FROM public.subjects WHERE slug = 'tecnico-acs';

INSERT INTO public.videos (titulo, youtube_id, professor, duracao_min, cargo, subject_id)
SELECT 'Redes TCP/IP do zero', 'KMQ8FBgkmEs', 'Prof. Léo Matos', 55, 'ACI', id
FROM public.subjects WHERE slug = 'hardware-aci';

INSERT INTO public.videos (titulo, youtube_id, professor, duracao_min, cargo, subject_id)
SELECT 'Linux para Concursos', 'V1bFr2SWP1I', 'Prof. Léo Matos', 48, 'ACI', id
FROM public.subjects WHERE slug = 'so-aci';

INSERT INTO public.videos (titulo, youtube_id, professor, duracao_min, cargo, subject_id)
SELECT 'SQL básico em 30 minutos', 'HXV3zeQKqGY', 'Curso em Vídeo', 30, 'ACI', id
FROM public.subjects WHERE slug = 'bd-aci';

INSERT INTO public.videos (titulo, youtube_id, professor, duracao_min, cargo, subject_id)
SELECT 'Segurança da Informação - CID', 'inWWhr5tnIA', 'Prof. Patrícia Quintão', 38, 'ACI', id
FROM public.subjects WHERE slug = 'seg-aci';

-- ============ QUESTÕES (30+ exemplos comentados) ============
-- helper: insere usando lookup por slug
WITH s AS (SELECT id, slug FROM public.subjects)
INSERT INTO public.questions (subject_id, cargo, enunciado, alt_a, alt_b, alt_c, alt_d, alt_e, correta, explicacao, dificuldade)
SELECT s.id, q.cargo::cargo_tipo, q.enun, q.a, q.b, q.c, q.d, q.e, q.cor, q.exp, q.dif::dificuldade
FROM s JOIN (VALUES
-- PORTUGUÊS (ACS)
('portugues-acs','ACS','Assinale a alternativa em que TODAS as palavras estão grafadas corretamente.',
 'excessão, previlégio, beneficiente','exceção, privilégio, beneficente','exceção, previlégio, beneficente','excessão, privilégio, beneficiente','exceção, privilégio, beneficiénte','B',
 'A grafia correta é exceção (com ç), privilégio e beneficente.','facil'),
('portugues-acs','ACS','"O servidor _____ multado por descumprir prazos." Complete corretamente:',
 'foi','fora','fôra','foi-se','fôi','A',
 'A forma verbal "foi" é a correta no pretérito perfeito do indicativo, sem acento.','facil'),
('portugues-acs','ACS','Em "Fazem dois anos que ele trabalha aqui", a forma correta é:',
 'Fazem dois anos','Faz dois anos','Fazeram dois anos','Há dois anos fazem','Fazia dois anos','B',
 'O verbo "fazer", indicando tempo decorrido, é impessoal e fica sempre na 3ª pessoa do singular.','medio'),
('portugues-acs','ACS','Assinale a opção em que a crase está EMPREGADA corretamente.',
 'Vou à pé até a sede.','Refiro-me à pessoa que ligou.','Cheguei à uma hora da tarde.','Entreguei o documento à ela.','Iremos à algum lugar.','B',
 'Antes de palavras femininas definidas ocorre crase; antes de pronomes pessoais (ela), masculinos e "uma hora" determinada, não há.','medio'),
-- RLM (ACS)
('rlm-acs','ACS','Se 5 recenseadores fazem 200 entrevistas em 4 dias, em quantos dias 10 recenseadores fazem 800 entrevistas?',
 '4','6','8','10','16','C',
 'Regra de três composta: dias = (5·800·4)/(10·200) = 8 dias.','medio'),
('rlm-acs','ACS','Um produto custa R$ 200. Após desconto de 10% e novo desconto de 20% sobre o valor já reduzido, o preço final é:',
 'R$ 140','R$ 144','R$ 150','R$ 160','R$ 170','B',
 '200 · 0,9 · 0,8 = 144.','facil'),
('rlm-acs','ACS','A negação de "Todo recenseador é dedicado" é:',
 'Nenhum recenseador é dedicado','Algum recenseador não é dedicado','Todo recenseador não é dedicado','Algum recenseador é dedicado','Nenhum recenseador não é dedicado','B',
 'A negação de "todo A é B" é "existe A que não é B".','medio'),
-- ÉTICA
('etica-acs','ACS','Segundo a Lei 8.112/90, o prazo da estabilidade do servidor público federal é:',
 '1 ano','2 anos','3 anos','4 anos','5 anos','C',
 'A EC 19/98 e a Lei 8.112/90 estabelecem 3 anos de efetivo exercício para estabilidade.','facil'),
('etica-acs','ACS','São deveres do servidor segundo o Decreto 1.171/94, EXCETO:',
 'Ser probo, reto e leal','Tratar com urbanidade as pessoas','Usar o cargo para auferir vantagem indevida','Comunicar irregularidades','Manter sigilo profissional','C',
 'Usar o cargo para vantagem indevida é vedação, não dever.','facil'),
('etica-acs','ACS','A pena disciplinar de demissão será aplicada nos casos de:',
 'Atraso eventual','Falta leve','Insubordinação grave em serviço','Esquecimento isolado','Pequenos erros','C',
 'Insubordinação grave em serviço é hipótese de demissão (art. 132, VI).','medio'),
-- TÉCNICO ACS
('tecnico-acs','ACS','O Censo Demográfico é realizado pelo IBGE, em regra, a cada:',
 '5 anos','8 anos','10 anos','12 anos','15 anos','C',
 'A periodicidade decenal é a regra do Censo Demográfico brasileiro.','facil'),
('tecnico-acs','ACS','O ACS no IBGE tem como atribuição principal:',
 'Coletar dados em campo','Supervisionar a equipe de recenseadores','Programar sistemas','Operar servidores','Auditar contas','B',
 'O Agente Censitário Supervisor coordena e supervisiona equipes de recenseadores.','facil'),
('tecnico-acs','ACS','Setor censitário é:',
 'Uma área de divulgação','A menor unidade territorial para coleta','Um cargo do IBGE','Um sistema do DMC','Uma divisão administrativa do município','B',
 'Setor censitário é a menor unidade territorial usada na coleta do Censo.','medio'),
('lideranca-acs','ACS','Em gestão de equipes, feedback eficaz deve ser:',
 'Genérico e público','Pessoal e ofensivo','Específico, oportuno e construtivo','Postergado para a avaliação anual','Anônimo','C',
 'Feedback eficaz é específico, oportuno e focado em comportamento.','facil'),
-- ACI - Hardware
('hardware-aci','ACI','No modelo TCP/IP, o protocolo HTTP atua na camada:',
 'Enlace','Rede','Transporte','Aplicação','Física','D',
 'HTTP é um protocolo da camada de aplicação.','facil'),
('hardware-aci','ACI','O endereço IPv4 192.168.1.10/24 tem máscara:',
 '255.0.0.0','255.255.0.0','255.255.255.0','255.255.255.255','255.255.255.128','C',
 '/24 corresponde a 255.255.255.0.','facil'),
('hardware-aci','ACI','Memória volátil usada para processamento ativo:',
 'HD','SSD','RAM','ROM','BIOS','C',
 'A RAM é volátil, perde conteúdo ao desligar.','facil'),
('hardware-aci','ACI','Qual dispositivo opera na camada 2 (enlace)?',
 'Roteador','Hub','Switch','Modem','Servidor DNS','C',
 'Switch trabalha com endereços MAC, na camada de enlace.','medio'),
-- ACI - SO
('so-aci','ACI','No Linux, o comando para listar arquivos ocultos é:',
 'ls -h','ls -a','ls -l','ls -t','ls -r','B',
 'A flag -a (all) mostra arquivos iniciados com ponto.','facil'),
('so-aci','ACI','No Windows, o atalho para abrir o Gerenciador de Tarefas é:',
 'Ctrl+Alt+Del','Ctrl+Shift+Esc','Win+R','Alt+F4','Win+E','B',
 'Ctrl+Shift+Esc abre direto o Gerenciador de Tarefas.','facil'),
('so-aci','ACI','O diretório /etc no Linux armazena:',
 'Binários do usuário','Arquivos temporários','Arquivos de configuração do sistema','Documentos pessoais','Logs do kernel','C',
 '/etc contém arquivos de configuração globais.','medio'),
('so-aci','ACI','Permissão "chmod 755 arquivo" significa:',
 'rwxr-xr-x','rwxrwxrwx','rw-r--r--','rwxrw-r--','r-xr-xr-x','A',
 '7=rwx, 5=r-x → rwxr-xr-x.','medio'),
-- ACI - BD
('bd-aci','ACI','Em SQL, para obter linhas distintas usa-se a cláusula:',
 'UNIQUE','DISTINCT','GROUP','HAVING','ORDER','B',
 'DISTINCT remove duplicatas no SELECT.','facil'),
('bd-aci','ACI','Qual JOIN retorna apenas linhas com correspondência nas duas tabelas?',
 'LEFT JOIN','RIGHT JOIN','FULL JOIN','INNER JOIN','CROSS JOIN','D',
 'INNER JOIN só retorna correspondências.','facil'),
('bd-aci','ACI','Em SQL, a cláusula HAVING é usada para:',
 'Filtrar linhas antes do GROUP BY','Filtrar grupos após o GROUP BY','Ordenar resultados','Selecionar colunas','Juntar tabelas','B',
 'HAVING filtra após o agrupamento; WHERE filtra antes.','medio'),
-- ACI - Segurança
('seg-aci','ACI','Os pilares da Segurança da Informação são:',
 'Confidencialidade, Integridade e Disponibilidade','Criptografia, Backup e Firewall','Senha, Token e Biometria','Antivírus, Firewall e Backup','Autenticação, Autorização e Auditoria','A',
 'CID é a tríade clássica da Segurança da Informação.','facil'),
('seg-aci','ACI','Backup que copia apenas arquivos alterados desde o último backup (de qualquer tipo) é:',
 'Completo','Diferencial','Incremental','Espelhado','Quente','C',
 'Incremental copia alterações desde o último backup (full ou incremental).','medio'),
('seg-aci','ACI','Ransomware é um malware que:',
 'Espia teclas digitadas','Sequestra dados exigindo resgate','Replica-se por e-mail','Substitui drivers','Faz overclock','B',
 'Ransomware criptografa dados e exige pagamento de resgate.','facil'),
('seg-aci','ACI','Phishing caracteriza-se por:',
 'Ataque de força bruta','Engenharia social para obter credenciais','Negação de serviço','Exploração de buffer overflow','Sniffing em rede','B',
 'Phishing engana o usuário para obter dados sensíveis.','facil'),
-- ACI - Suporte
('suporte-aci','ACI','No atendimento ao usuário, a postura mais adequada é:',
 'Usar jargão técnico para impressionar','Escutar com atenção e usar linguagem clara','Encerrar rápido sem explicar','Culpar o usuário','Transferir sempre','B',
 'Empatia e linguagem clara são pilares do bom suporte.','facil')
) AS q(slug, cargo, enun, a, b, c, d, e, cor, exp, dif)
ON s.slug = q.slug;
